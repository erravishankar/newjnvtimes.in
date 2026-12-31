/* ==========================================================================
   Transactional Affiliate Payout Request Helper (/lib/affiliate-payout.ts)
   - Enforces MAX_LOCK_DOCS = 200 so Firestore transactions stay bounded.
   - Exports both pure evaluator (`evaluatePayoutEligibility`) and full
     transactional helper (`createAffiliatePayoutRequest`).
   ========================================================================== */

import type { AdminFirestoreLike } from './firebase-admin';

export const MAX_LOCK_DOCS = 200;
export const DEFAULT_MIN_THRESHOLD_INR = 500;

export interface EligibleAffiliateInfo {
  id: string;
  userId: string;
  status: 'active' | 'suspended';
  minPayoutThreshold?: number;
  upiOrPayoutRefMasked?: string;
}

export interface CommissionCandidate {
  id: string;
  affiliateUserId: string;
  status: string;
  unlockAt?: string;
  payoutId?: string | null;
  commissionAmount: number;
  reversedAt?: string;
  clawbackRequired?: boolean;
}

export type PayoutFailureReason =
  | 'affiliate_not_found'
  | 'affiliate_inactive'
  | 'no_approved_commissions'
  | 'below_threshold';

export type PayoutEvaluationResult =
  | {
      ok: false;
      code: PayoutFailureReason;
      amount: number;
      minThreshold: number;
      httpStatus: 400 | 403 | 404;
    }
  | {
      ok: true;
      lockedDocs: CommissionCandidate[];
      amount: number;
      commissionCount: number;
      minThreshold: number;
    };

export function sanitizeIdempotencyKey(raw: unknown, fallbackKey: string): string {
  if (typeof raw !== 'string') return fallbackKey.slice(0, 64);
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned.length >= 6 ? cleaned : fallbackKey.slice(0, 64);
}

export function evaluatePayoutEligibility(params: {
  affiliate: EligibleAffiliateInfo | null;
  authenticatedUserId: string;
  commissions: CommissionCandidate[];
  nowIso: string;
}): PayoutEvaluationResult {
  const { affiliate, authenticatedUserId, commissions, nowIso } = params;
  const minThreshold = Number(affiliate?.minPayoutThreshold || DEFAULT_MIN_THRESHOLD_INR);

  if (!affiliate) {
    return {
      ok: false,
      code: 'affiliate_not_found',
      amount: 0,
      minThreshold,
      httpStatus: 404
    };
  }

  if (affiliate.userId !== authenticatedUserId || affiliate.status !== 'active') {
    return {
      ok: false,
      code: 'affiliate_inactive',
      amount: 0,
      minThreshold,
      httpStatus: 403
    };
  }

  const eligible = commissions
    .filter(
      (c) =>
        c.affiliateUserId === authenticatedUserId &&
        c.status === 'approved' &&
        (c.payoutId === null || c.payoutId === undefined || c.payoutId === '') &&
        !c.reversedAt &&
        !c.clawbackRequired &&
        Boolean(c.unlockAt) &&
        String(c.unlockAt) <= nowIso &&
        Number(c.commissionAmount) > 0
    )
    .slice(0, MAX_LOCK_DOCS);

  if (eligible.length === 0) {
    return {
      ok: false,
      code: 'no_approved_commissions',
      amount: 0,
      minThreshold,
      httpStatus: 400
    };
  }

  const amount = Number(
    eligible.reduce((sum, c) => sum + Number(c.commissionAmount || 0), 0).toFixed(2)
  );

  if (amount < minThreshold) {
    return {
      ok: false,
      code: 'below_threshold',
      amount,
      minThreshold,
      httpStatus: 400
    };
  }

  return {
    ok: true,
    lockedDocs: eligible,
    amount,
    commissionCount: eligible.length,
    minThreshold
  };
}

export async function createAffiliatePayoutRequest(
  db: AdminFirestoreLike,
  input: {
    affiliateId: string;
    affiliateUserId: string;
    minThreshold?: number;
    idempotencyKey?: string;
  }
): Promise<
  | { ok: true; alreadyExists: boolean; payoutId: string; amount: number; commissionCount: number }
  | { ok: false; reason: PayoutFailureReason; amount: number; minThreshold: number; httpStatus: 400 | 403 | 404 }
> {
  const nowIso = new Date().toISOString();
  const datePart = nowIso.slice(0, 10);
  const payoutId = sanitizeIdempotencyKey(
    input.idempotencyKey,
    `po_${input.affiliateId}_${datePart}`
  );

  return db.runTransaction(async (tx) => {
    const payoutRef = db.collection('payoutRequests').doc(payoutId);
    const existingPayout = await tx.get(payoutRef);
    if (existingPayout.exists) {
      const existingData = existingPayout.data?.() || {};
      return {
        ok: true as const,
        alreadyExists: true,
        payoutId,
        amount: Number(existingData.amount || 0),
        commissionCount: Number(existingData.commissionCount || 0)
      };
    }

    const affRef = db.collection('affiliates').doc(input.affiliateId);
    const affSnap = await tx.get(affRef);
    const affData = affSnap.exists ? affSnap.data?.() || {} : null;

    const commQuery = db
      .collection('affiliateCommissions')
      .where('affiliateUserId', '==', input.affiliateUserId)
      .limit(MAX_LOCK_DOCS);
    const commSnap = await tx.get(commQuery);
    const commDocs = commSnap.docs || [];

    const candidates: CommissionCandidate[] = commDocs.map((doc) => {
      const d = doc.data() || {};
      return {
        id: doc.id,
        affiliateUserId: String(d.affiliateUserId || ''),
        status: String(d.status || ''),
        unlockAt: typeof d.unlockAt === 'string' ? d.unlockAt : undefined,
        payoutId: typeof d.payoutId === 'string' ? d.payoutId : null,
        commissionAmount: Number(d.commissionAmount || 0),
        reversedAt: typeof d.reversedAt === 'string' ? d.reversedAt : undefined,
        clawbackRequired: Boolean(d.clawbackRequired)
      };
    });

    const evaluation = evaluatePayoutEligibility({
      affiliate: affData
        ? {
            id: input.affiliateId,
            userId: String(affData.userId || ''),
            status: affData.status === 'active' ? 'active' : 'suspended',
            minPayoutThreshold: Number(
              affData.minPayoutThreshold || input.minThreshold || DEFAULT_MIN_THRESHOLD_INR
            ),
            upiOrPayoutRefMasked: String(affData.upiOrPayoutRefMasked || '****')
          }
        : null,
      authenticatedUserId: input.affiliateUserId,
      commissions: candidates,
      nowIso
    });

    if (!evaluation.ok) {
      return {
        ok: false as const,
        reason: evaluation.code,
        amount: evaluation.amount,
        minThreshold: evaluation.minThreshold,
        httpStatus: evaluation.httpStatus
      };
    }

    const byId = new Map(commDocs.map((d) => [d.id, d]));
    for (const item of evaluation.lockedDocs) {
      const target = byId.get(item.id);
      if (target) {
        tx.update(target.ref, {
          status: 'locked',
          payoutId,
          lockedAt: nowIso
        });
      }
    }

    tx.set(payoutRef, {
      id: payoutId,
      affiliateId: input.affiliateId,
      affiliateUserId: input.affiliateUserId,
      userId: input.affiliateUserId,
      amount: evaluation.amount,
      commissionCount: evaluation.commissionCount,
      referenceMasked: String(affData?.upiOrPayoutRefMasked || '****'),
      status: 'pending_review',
      requestedAt: nowIso
    });

    tx.update(affRef, {
      pendingPayoutId: payoutId,
      updatedAt: nowIso
    });

    return {
      ok: true as const,
      alreadyExists: false,
      payoutId,
      amount: evaluation.amount,
      commissionCount: evaluation.commissionCount
    };
  });
}
