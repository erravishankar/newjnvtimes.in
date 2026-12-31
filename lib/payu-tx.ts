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
  eventType: 'payment' | 'refund';
  effectiveStatus: 'paid' | 'failed' | 'refunded' | 'partially_refunded';
  couponIncremented?: boolean;
  commissionAction:
    | 'none'
    | 'created'
    | 'skipped_self_referral'
    | 'skipped_existing'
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
      const refundId = (payload.refund_id || payload.mihpayid || `rf_${Date.now()}`).trim();
      const rawRefundAmt = Number(payload.refund_amount || payload.amount || orderAmount);
      const refundAmount = Number.isFinite(rawRefundAmt) && rawRefundAmt > 0 ? rawRefundAmt : orderAmount;
      const isPartial =
        (payload.status || '').toLowerCase() === 'partial_refund' ||
        (orderAmount > 0 && refundAmount + 0.01 < orderAmount);
      const effectiveStatus = isPartial ? 'partially_refunded' : 'refunded';

      tx.set(
        orderRef,
        {
          id: txnid,
          gateway: 'payu',
          status: effectiveStatus,
          refundId,
          refundedAmount: Number(refundAmount.toFixed(2)),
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
      const ratio = orderAmount > 0 ? Math.min(1, refundAmount / orderAmount) : 1;
      const reversedAmount = Number((commAmount * ratio).toFixed(2));

      if (prevStatus === 'locked' || prevStatus === 'paid') {
        const alertRef = db.collection('payoutAlerts').doc(`${txnid}_${refundId}`);
        tx.set(
          alertRef,
          {
            id: `${txnid}_${refundId}`,
            orderId: txnid,
            commissionId: txnid,
            payoutId: typeof comm.payoutId === 'string' ? comm.payoutId : null,
            affiliateId: typeof comm.affiliateId === 'string' ? comm.affiliateId : null,
            affiliateUserId: typeof comm.affiliateUserId === 'string' ? comm.affiliateUserId : null,
            previousStatus: prevStatus,
            reversedAmount,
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
            reversedAmount,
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

      tx.set(
        commRef,
        {
          status: 'reversed',
          reversedAmount,
          refundId,
          reversedAt: nowIso,
          updatedAt: nowIso
        },
        { merge: true }
      );
      return {
        ok: true as const,
        eventType: 'refund' as const,
        effectiveStatus,
        commissionAction: 'reversed' as const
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
    if (!codeSnap.exists) {
      return {
        ok: true as const,
        eventType: 'payment' as const,
        effectiveStatus: 'paid' as const,
        couponIncremented,
        commissionAction: 'none' as const
      };
    }

    const codeData = codeSnap.data?.() || {};
    const affiliateUserId = String(codeData.userId || '').trim();
    const affiliateId = String(codeData.affiliateId || `aff_${affiliateUserId}`).trim();

    if (affiliateUserId && buyerUserId && affiliateUserId === buyerUserId) {
      return {
        ok: true as const,
        eventType: 'payment' as const,
        effectiveStatus: 'paid' as const,
        couponIncremented,
        commissionAction: 'skipped_self_referral' as const
      };
    }

    const affRef = db.collection('affiliates').doc(affiliateId);
    const affSnap = await tx.get(affRef);
    const affData = affSnap.exists ? affSnap.data?.() || {} : {};
    const rawRate = Number(affData.commissionRate ?? DEFAULT_COMMISSION_RATE);
    const commissionRate =
      Number.isFinite(rawRate) && rawRate >= 0 && rawRate <= 0.5
        ? rawRate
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
