/* ==========================================================================
   Atomic Admin Affiliate Payout Settlement Helper (/lib/affiliate-payout-settle.ts)
   - Enforces non-empty UTR (`missing_utr` -> 400), idempotent replay
     (`alreadyPaid: true`), status check (`invalid_status` -> 409),
     reversed-commission skipping (`skippedReversedCommissions`), transaction
     cap (`MAX_SETTLE_DOCS = 250`), and immutable `payoutAuditLogs/{payoutId}_settled`.
   ========================================================================== */

import type { AdminFirestoreLike } from './firebase-admin';

export const MAX_SETTLE_DOCS = 250;

export type SettleFailureReason =
  | 'missing_utr'
  | 'payout_not_found'
  | 'invalid_status'
  | 'too_many_commissions';

export type SettleResult =
  | { ok: false; reason: SettleFailureReason; httpStatus: 400 | 404 | 409 }
  | {
      ok: true;
      alreadyPaid: boolean;
      payoutId: string;
      utrOrRef: string;
      settledAmount: number;
      paidCommissionsCount: number;
      skippedReversedCommissions: number;
      paidAt: string;
    };

export async function settleAffiliatePayout(
  db: AdminFirestoreLike,
  input: {
    payoutId: string;
    utrOrRef: string;
    settledByAdminUid: string;
    note?: string;
  }
): Promise<SettleResult> {
  const utrOrRef = (input.utrOrRef || '').trim().slice(0, 80);
  if (!utrOrRef || utrOrRef.length < 4) {
    return { ok: false, reason: 'missing_utr', httpStatus: 400 };
  }

  const paidAt = new Date().toISOString();
  const safeNote = typeof input.note === 'string' ? input.note.trim().slice(0, 300) : '';

  return db.runTransaction(async (tx) => {
    const payoutRef = db.collection('payoutRequests').doc(input.payoutId);
    const payoutSnap = await tx.get(payoutRef);
    if (!payoutSnap.exists) {
      return { ok: false as const, reason: 'payout_not_found' as const, httpStatus: 404 as const };
    }

    const payoutData = payoutSnap.data?.() || {};
    const status = String(payoutData.status || '');

    // Idempotent replay
    if (status === 'paid') {
      return {
        ok: true as const,
        alreadyPaid: true,
        payoutId: input.payoutId,
        utrOrRef: String(payoutData.utrOrRef || utrOrRef),
        settledAmount: Number(payoutData.settledAmount ?? payoutData.amount ?? 0),
        paidCommissionsCount: Number(payoutData.paidCommissionsCount ?? payoutData.commissionCount ?? 0),
        skippedReversedCommissions: Number(payoutData.skippedReversedCommissions ?? 0),
        paidAt: String(payoutData.paidAt || paidAt)
      };
    }

    // Only pending_review / processing payouts can be settled
    if (status !== 'pending_review' && status !== 'processing') {
      return { ok: false as const, reason: 'invalid_status' as const, httpStatus: 409 as const };
    }

    const linkedQuery = db
      .collection('affiliateCommissions')
      .where('payoutId', '==', input.payoutId)
      .limit(MAX_SETTLE_DOCS + 1);
    const linkedSnap = await tx.get(linkedQuery);
    const linkedDocs = linkedSnap.docs || [];

    if (linkedDocs.length > MAX_SETTLE_DOCS) {
      return { ok: false as const, reason: 'too_many_commissions' as const, httpStatus: 409 as const };
    }

    let settledAmount = 0;
    let paidCommissionsCount = 0;
    let skippedReversedCommissions = 0;

    for (const doc of linkedDocs) {
      const cd = doc.data() || {};
      if (cd.status === 'reversed' || cd.reversedAt) {
        skippedReversedCommissions += 1;
        continue;
      }
      settledAmount += Number(cd.commissionAmount || 0);
      paidCommissionsCount += 1;
      tx.update(doc.ref, {
        status: 'paid',
        payoutRef: utrOrRef,
        paidAt
      });
    }

    settledAmount = Number(settledAmount.toFixed(2));

    tx.set(
      payoutRef,
      {
        status: 'paid',
        utrOrRef,
        settledAmount,
        paidCommissionsCount,
        skippedReversedCommissions,
        settledByAdminUid: input.settledByAdminUid,
        ...(safeNote ? { note: safeNote } : {}),
        paidAt
      },
      { merge: true }
    );

    const affiliateId = typeof payoutData.affiliateId === 'string' ? payoutData.affiliateId : '';
    if (affiliateId) {
      const affRef = db.collection('affiliates').doc(affiliateId);
      tx.set(
        affRef,
        {
          lastPayoutId: input.payoutId,
          lastPaidAt: paidAt,
          updatedAt: paidAt
        },
        { merge: true }
      );
    }

    // Immutable audit record (`payoutAuditLogs` locked read/write false on client rules)
    const auditRef = db.collection('payoutAuditLogs').doc(`${input.payoutId}_settled`);
    tx.set(auditRef, {
      payoutId: input.payoutId,
      affiliateId: affiliateId || null,
      utrOrRef,
      settledAmount,
      paidCommissionsCount,
      skippedReversedCommissions,
      settledByAdminUid: input.settledByAdminUid,
      ...(safeNote ? { note: safeNote } : {}),
      paidAt
    });

    return {
      ok: true as const,
      alreadyPaid: false,
      payoutId: input.payoutId,
      utrOrRef,
      settledAmount,
      paidCommissionsCount,
      skippedReversedCommissions,
      paidAt
    };
  });
}
