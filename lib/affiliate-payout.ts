/* ==========================================================================
   Transactional Affiliate Payout Request Helper (/lib/affiliate-payout.ts)
   - Enforces MAX_LOCK_DOCS = 200 so Firestore transactions stay bounded.
   - Pure evaluation helper (`evaluatePayoutEligibility`) is unit-testable
     with zero network/emulator dependency.
   ========================================================================== */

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

export type PayoutEvaluationResult =
  | { ok: false; code: 'inactive_affiliate' | 'no_eligible_commissions' | 'below_threshold'; amount: number; minThreshold: number; httpStatus: 400 | 409 }
  | {
      ok: true;
      lockedDocs: CommissionCandidate[];
      amount: number;
      commissionCount: number;
      minThreshold: number;
    };

export function sanitizeIdempotencyKey(raw: unknown, fallbackKey: string): string {
  if (typeof raw !== 'string') return fallbackKey;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  return cleaned.length >= 6 ? cleaned : fallbackKey;
}

export function evaluatePayoutEligibility(params: {
  affiliate: EligibleAffiliateInfo | null;
  authenticatedUserId: string;
  commissions: CommissionCandidate[];
  nowIso: string;
}): PayoutEvaluationResult {
  const { affiliate, authenticatedUserId, commissions, nowIso } = params;
  const minThreshold = Number(affiliate?.minPayoutThreshold || DEFAULT_MIN_THRESHOLD_INR);

  if (
    !affiliate ||
    affiliate.userId !== authenticatedUserId ||
    affiliate.status !== 'active'
  ) {
    return {
      ok: false,
      code: 'inactive_affiliate',
      amount: 0,
      minThreshold,
      httpStatus: 409
    };
  }

  // Strictly lock only approved, unlocked, non-reversed commissions (capped at MAX_LOCK_DOCS)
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
      code: 'no_eligible_commissions',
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
