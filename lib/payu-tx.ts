/* ==========================================================================
   PayU Order, Commission & Refund Transaction Engine (/lib/payu-tx.ts)
   - Shared idempotent Firestore transactions for `/api/payu/callback` and
     `/api/payu/webhook`.
   - Blocks self-referrals, creates `payoutAlerts` for locked/paid refunds,
     and enforces +7 day unlock window with affiliate-specific rate override.
   ========================================================================== */

import type { AdminFirestoreLike } from './firebase-admin';
import { getAdminFieldValue } from './firebase-admin';

const DEFAULT_COMMISSION_RATE = 0.2;
const UNLOCK_DAYS = 7;
const VALID_REF_RE = /^[A-Z0-9_-]{3,24}$/;

export interface PayUTxOutcome {
  ok: true;
  duplicate?: boolean;
  eventType: 'payment' | 'refund';
  effectiveStatus: 'paid' | 'failed' | 'refunded' | 'partially_refunded';
  couponIncremented?: boolean;
  commissionAction:
    | 'none'
    | 'created'
    | 'skipped_self_referral'
    | 'skipped_existing'
    | 'skipped_duplicate'
    | 'partially_reversed'
    | 'reversed'
    | 'alert_created'
    | 'skipped_already_reversed';
}

function addDaysIso(baseIso: string, days: number): string {
  const ms = Date.parse(baseIso) + days * 24 * 60 * 60 * 1000;
  return new Date(ms).toISOString();
}

export function isRefundPayload(payload: Record<string, string>): boolean {
  const status = (payload.status || payload.event || '').trim().toLowerCase();
  return (
    status === 'refund' ||
    status === 'refunded' ||
    status === 'partial_refund' ||
    status === 'partially_refunded' ||
    status === 'refund.processed' ||
    Boolean((payload.refund_id || '').trim())
  );
}

export async function processPayUEventTransaction(
  db: AdminFirestoreLike,
  payload: Record<string, string>,
  source: 'callback' | 'webhook',
  incrementOneOverride?: unknown
): Promise<PayUTxOutcome> {
  const txnid = (payload.txnid || '').trim();
  const nowIso = new Date().toISOString();
  const mihpayid = (payload.mihpayid || '').trim();
  const paymentMode = (payload.mode || '').trim();
  const rawRef = (payload.udf1 || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const refCode = VALID_REF_RE.test(rawRef) ? rawRef : '';
  const buyerUserIdFromUdf = (payload.udf3 || '').trim();
  const refundEvent = isRefundPayload(payload);
  const fieldValue = incrementOneOverride === undefined ? await getAdminFieldValue() : null;

  return db.runTransaction(async (tx) => {
    const orderRef = db.collection('orders').doc(txnid);
    const commRef = db.collection('affiliateCommissions').doc(txnid);
    const [orderSnap, commSnap] = await Promise.all([
      tx.get(orderRef),
      tx.get(commRef)
    ]);

    const orderData = orderSnap.exists ? orderSnap.data?.() || {} : {};
    const orderAmount = Number(orderData.amount ?? payload.amount ?? 0);
    const buyerUserId = String(orderData.buyerUserId || buyerUserIdFromUdf || '').trim();
    const courseId = String(orderData.itemId || payload.udf2 || 'jnvst-prep');

    if (refundEvent) {
      const refundId = (
        payload.refund_id ||
        payload.request_id ||
        payload.bank_ref_num ||
        payload.mihpayid ||
        `rf_${Date.now()}`
      ).trim();
      const processedRefundIds = Array.isArray(orderData.processedRefundIds)
        ? orderData.processedRefundIds.map((x: unknown) => String(x))
        : [];

      // Idempotency guard: ignore duplicate refund webhooks for the same refundId
      if (processedRefundIds.includes(refundId)) {
        const currentStatus =
          String(orderData.status || '') === 'partially_refunded'
            ? ('partially_refunded' as const)
            : ('refunded' as const);
        return {
          ok: true as const,
          duplicate: true,
          eventType: 'refund' as const,
          effectiveStatus: currentStatus,
          commissionAction: 'skipped_duplicate' as const
        };
      }

      const existingRefunded = Number(orderData.refundedAmount ?? 0);
      const safeExistingRefunded =
        Number.isFinite(existingRefunded) && existingRefunded > 0 ? existingRefunded : 0;
      const remainingRefundable =
        orderAmount > 0
          ? Math.max(0, Number((orderAmount - safeExistingRefunded).toFixed(2)))
          : 0;

      const rawRefundAmt = Number(
        payload.refund_amount || payload.amt || payload.amount || remainingRefundable
      );
      const parsedRefundAmt =
        Number.isFinite(rawRefundAmt) && rawRefundAmt > 0 ? rawRefundAmt : remainingRefundable;
      const refundAmount =
        orderAmount > 0
          ? Math.min(remainingRefundable, Number(parsedRefundAmt.toFixed(2)))
          : Number(parsedRefundAmt.toFixed(2));
      const newRefundedTotal = Number((safeExistingRefunded + refundAmount).toFixed(2));

      const isFullRefund =
        orderAmount > 0 ? newRefundedTotal >= orderAmount - 0.01 : true;
      const effectiveStatus = isFullRefund ? 'refunded' : 'partially_refunded';

      tx.set(
        orderRef,
        {
          id: txnid,
          gateway: 'payu',
          status: effectiveStatus,
          refundId,
          processedRefundIds: [...processedRefundIds, refundId],
          refundedAmount: newRefundedTotal,
          lastRefundAt: nowIso,
          ...(source === 'webhook' ? { webhookReceivedAt: nowIso } : {}),
          updatedAt: nowIso
        },
        { merge: true }
      );

      if (!commSnap.exists) {
        return {
          ok: true as const,
          eventType: 'refund' as const,
          effectiveStatus,
          commissionAction: 'none' as const
        };
      }

      const comm = commSnap.data?.() || {};
      const prevStatus = String(comm.status || '');
      if (prevStatus === 'reversed') {
        return {
          ok: true as const,
          eventType: 'refund' as const,
          effectiveStatus,
          commissionAction: 'skipped_already_reversed' as const
        };
      }

      const commAmount = Number(comm.commissionAmount || 0);
      const prevReversed = Number(comm.reversedAmount ?? 0);
      const safePrevReversed =
        Number.isFinite(prevReversed) && prevReversed > 0 ? prevReversed : 0;
      const ratio = orderAmount > 0 ? Math.min(1, refundAmount / orderAmount) : 1;
      const reversalAmount = Number((commAmount * ratio).toFixed(2));
      const newReversedTotal = Number((safePrevReversed + reversalAmount).toFixed(2));

      // Case B: Commission is already locked or paid out -> create clawback & admin payoutAlert
      if (prevStatus === 'locked' || prevStatus === 'paid') {
        const clawbackId = `${txnid}_${refundId}`;
        const clawbackRef = db.collection('affiliateClawbacks').doc(clawbackId);
        const alertRef = db.collection('payoutAlerts').doc(clawbackId);
        const affiliateId = typeof comm.affiliateId === 'string' ? comm.affiliateId : null;
        const affiliateUserId =
          typeof comm.affiliateUserId === 'string' ? comm.affiliateUserId : null;

        tx.set(
          clawbackRef,
          {
            id: clawbackId,
            affiliateId,
            affiliateUserId,
            txnid,
            refundId,
            orderAmount,
            refundAmount,
            clawbackAmount: reversalAmount,
            status: 'pending',
            reason: isFullRefund ? 'full_refund' : 'partial_refund',
            createdAt: nowIso
          },
          { merge: true }
        );

        tx.set(
          alertRef,
          {
            id: clawbackId,
            type: 'clawback_required',
            orderId: txnid,
            txnid,
            commissionId: txnid,
            payoutId: typeof comm.payoutId === 'string' ? comm.payoutId : null,
            affiliateId,
            affiliateUserId,
            previousStatus: prevStatus,
            amount: reversalAmount,
            reversedAmount: reversalAmount,
            refundId,
            resolved: false,
            createdAt: nowIso
          },
          { merge: true }
        );

        tx.set(
          commRef,
          {
            clawbackRequired: true,
            reversedAmount: newReversedTotal,
            refundId,
            updatedAt: nowIso
          },
          { merge: true }
        );

        return {
          ok: true as const,
          eventType: 'refund' as const,
          effectiveStatus,
          commissionAction: 'alert_created' as const
        };
      }

      // Case A: Commission is still pending/approved (not locked or paid) -> proportional reversal
      const remainingCommission = Math.max(0, Number((commAmount - reversalAmount).toFixed(2)));
      const fullyReversed = isFullRefund || remainingCommission <= 0;

      tx.set(
        commRef,
        {
          status: fullyReversed ? 'reversed' : prevStatus || 'pending',
          commissionAmount: fullyReversed ? 0 : remainingCommission,
          reversedAmount: newReversedTotal,
          refundId,
          ...(fullyReversed ? { reversedAt: nowIso } : {}),
          updatedAt: nowIso
        },
        { merge: true }
      );

      return {
        ok: true as const,
        eventType: 'refund' as const,
        effectiveStatus,
        commissionAction: fullyReversed
          ? ('reversed' as const)
          : ('partially_reversed' as const)
      };
    }

    // Standard payment success / failure event
    const isSuccess = (payload.status || '').trim().toLowerCase() === 'success';
    const effectiveStatus = isSuccess ? 'paid' : 'failed';
    const wasAlreadyPaid = String(orderData.status || '') === 'paid';

    // Preserve already-paid state against out-of-order failure retries
    const finalOrderStatus = wasAlreadyPaid && !isSuccess ? 'paid' : effectiveStatus;

    tx.set(
      orderRef,
      {
        id: txnid,
        gateway: 'payu',
        status: finalOrderStatus,
        ...(mihpayid ? { payuMihpayid: mihpayid } : {}),
        ...(paymentMode ? { paymentMode } : {}),
        ...(source === 'webhook' ? { webhookReceivedAt: nowIso } : {}),
        updatedAt: nowIso
      },
      { merge: true }
    );

    // Atomically increment coupon usedCount ONLY on non-paid -> paid transition
    let couponIncremented = false;
    const orderCouponCode = String(orderData.couponCode || '').trim().toUpperCase();
    if (isSuccess && !wasAlreadyPaid && orderCouponCode) {
      const couponRef = db.collection('coupons').doc(orderCouponCode);
      const incVal =
        incrementOneOverride !== undefined
          ? incrementOneOverride
          : fieldValue?.increment(1);
      if (incVal !== undefined) {
        tx.set(couponRef, { usedCount: incVal, updatedAt: nowIso }, { merge: true });
        couponIncremented = true;
      }
    }

    if (!isSuccess) {
      return {
        ok: true as const,
        eventType: 'payment' as const,
        effectiveStatus: finalOrderStatus === 'paid' ? 'paid' : 'failed',
        couponIncremented: false,
        commissionAction: 'none' as const
      };
    }

    if (commSnap.exists) {
      return {
        ok: true as const,
        eventType: 'payment' as const,
        effectiveStatus: 'paid' as const,
        couponIncremented,
        commissionAction: 'skipped_existing' as const
      };
    }

    const effectiveRefCode = String(orderData.refCode || refCode || '').trim().toUpperCase();
    if (!effectiveRefCode) {
      return {
        ok: true as const,
        eventType: 'payment' as const,
        effectiveStatus: 'paid' as const,
        couponIncremented,
        commissionAction: 'none' as const
      };
    }

    const codeRef = db.collection('affiliateCodes').doc(effectiveRefCode);
    const codeSnap = await tx.get(codeRef);
    let affiliateUserId = '';
    let affiliateId = '';
    let affSnap: Awaited<ReturnType<typeof tx.get>> | null = null;

    if (codeSnap.exists) {
      const codeData = codeSnap.data?.() || {};
      affiliateUserId = String(codeData.userId || '').trim();
      affiliateId = String(codeData.affiliateId || `aff_${affiliateUserId}`).trim();
    } else {
      const directAffRef = db.collection('affiliates').doc(effectiveRefCode);
      const directAffSnap = await tx.get(directAffRef);
      if (!directAffSnap.exists) {
        return {
          ok: true as const,
          eventType: 'payment' as const,
          effectiveStatus: 'paid' as const,
          couponIncremented,
          commissionAction: 'none' as const
        };
      }
      affSnap = directAffSnap;
      affiliateId = effectiveRefCode;
      affiliateUserId = String(directAffSnap.data?.()?.userId || '').trim();
    }

    if (affiliateUserId && buyerUserId && affiliateUserId === buyerUserId) {
      return {
        ok: true as const,
        eventType: 'payment' as const,
        effectiveStatus: 'paid' as const,
        couponIncremented,
        commissionAction: 'skipped_self_referral' as const
      };
    }

    if (!affSnap) {
      const affRef = db.collection('affiliates').doc(affiliateId);
      affSnap = await tx.get(affRef);
    }
    const affData = affSnap.exists ? affSnap.data?.() || {} : {};
    const affStatus = String(affData.status || '').trim().toLowerCase();
    if (
      affSnap.exists &&
      (affData.active === false ||
        (affStatus && affStatus !== 'active' && affStatus !== 'approved'))
    ) {
      return {
        ok: true as const,
        eventType: 'payment' as const,
        effectiveStatus: 'paid' as const,
        couponIncremented,
        commissionAction: 'none' as const
      };
    }

    const rawRate = Number(affData.commissionRate ?? DEFAULT_COMMISSION_RATE);
    const normalizedRate =
      Number.isFinite(rawRate) && rawRate > 0.5 && rawRate <= 50
        ? rawRate / 100
        : rawRate;
    const commissionRate =
      Number.isFinite(normalizedRate) && normalizedRate >= 0 && normalizedRate <= 0.5
        ? normalizedRate
        : DEFAULT_COMMISSION_RATE;
    const grossAmount = Number.isFinite(orderAmount) ? orderAmount : 0;
    const commissionAmount = Number((grossAmount * commissionRate).toFixed(2));

    tx.set(commRef, {
      id: txnid,
      orderId: txnid,
      courseId,
      refCode: effectiveRefCode,
      affiliateId,
      affiliateUserId,
      grossAmount: Number(grossAmount.toFixed(2)),
      commissionRate,
      commissionAmount,
      status: 'pending',
      payoutId: null,
      unlockAt: addDaysIso(nowIso, UNLOCK_DAYS),
      createdAt: nowIso,
      updatedAt: nowIso
    });

    return {
      ok: true as const,
      eventType: 'payment' as const,
      effectiveStatus: 'paid' as const,
      couponIncremented,
      commissionAction: 'created' as const
    };
  });
}
