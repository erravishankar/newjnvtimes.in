/* ==========================================================================
   Admin Affiliate Approval & Code Lock Helper (/lib/affiliate-approval.ts)
   - Runs inside a Firestore transaction to lock `affiliateCodes/{code}` for
     race-free uniqueness.
   - Preserves idempotency when application is already approved and affiliate
     document exists.
   - Persists strictly masked & hashed payout references (zero raw PII).
   ========================================================================== */

import type { AdminFirestoreLike } from './firebase-admin';
import { REQUESTED_CODE_RE } from './payout-mask';

export const DEFAULT_COMMISSION_RATE = 0.2;
export const MAX_COMMISSION_RATE = 0.5;

export interface ApproveAffiliateInput {
  applicationId: string;
  approvedByAdminUid: string;
  commissionRate?: number;
  codeOverride?: string;
}

export type ApproveAffiliateResult =
  | {
      ok: true;
      alreadyApproved: boolean;
      applicationId: string;
      affiliateId: string;
      code: string;
      commissionRate: number;
    }
  | {
      ok: false;
      reason:
        | 'invalid_application_id'
        | 'invalid_commission_rate'
        | 'invalid_code'
        | 'application_not_found'
        | 'missing_user_id'
        | 'code_taken';
      httpStatus: 400 | 404 | 409;
    };

export function normalizeAffiliateCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function validateCommissionRate(rate?: number): { ok: true; value: number } | { ok: false } {
  const value = rate === undefined ? DEFAULT_COMMISSION_RATE : Number(rate);
  if (!Number.isFinite(value) || value < 0 || value > MAX_COMMISSION_RATE) {
    return { ok: false };
  }
  return { ok: true, value: Number(value.toFixed(4)) };
}

export async function approveAffiliateApplication(
  db: AdminFirestoreLike,
  input: ApproveAffiliateInput
): Promise<ApproveAffiliateResult> {
  const applicationId = (input.applicationId || '').trim();
  if (!applicationId || !/^[a-zA-Z0-9_-]{3,128}$/.test(applicationId)) {
    return { ok: false, reason: 'invalid_application_id', httpStatus: 400 };
  }

  const rateCheck = validateCommissionRate(input.commissionRate);
  if (!rateCheck.ok) {
    return { ok: false, reason: 'invalid_commission_rate', httpStatus: 400 };
  }
  const commissionRate = rateCheck.value;

  const hasOverride =
    typeof input.codeOverride === 'string' && input.codeOverride.trim().length > 0;
  const overrideCode = hasOverride ? normalizeAffiliateCode(input.codeOverride!) : '';
  if (hasOverride && !REQUESTED_CODE_RE.test(overrideCode)) {
    return { ok: false, reason: 'invalid_code', httpStatus: 400 };
  }

  const nowIso = new Date().toISOString();

  return db.runTransaction(async (tx) => {
    const appRef = db.collection('affiliateApplications').doc(applicationId);
    const appSnap = await tx.get(appRef);
    if (!appSnap.exists) {
      return { ok: false as const, reason: 'application_not_found' as const, httpStatus: 404 as const };
    }

    const appData = appSnap.data() || {};
    const appUserId = String(appData.userId || '').trim();
    if (!appUserId) {
      return { ok: false as const, reason: 'missing_user_id' as const, httpStatus: 400 as const };
    }

    const affiliateId = `aff_${appUserId}`;
    const affRef = db.collection('affiliates').doc(affiliateId);
    const affSnap = await tx.get(affRef);

    const rawCode = hasOverride ? overrideCode : String(appData.requestedCode || '');
    const code = normalizeAffiliateCode(rawCode);
    if (!REQUESTED_CODE_RE.test(code)) {
      return { ok: false as const, reason: 'invalid_code' as const, httpStatus: 400 as const };
    }

    // Idempotent re-approval check (all reads before writes)
    if (String(appData.status || '') === 'approved' && affSnap.exists) {
      const existingAff = affSnap.data() || {};
      return {
        ok: true as const,
        alreadyApproved: true,
        applicationId,
        affiliateId,
        code: String(existingAff.code || code),
        commissionRate: Number(existingAff.commissionRate ?? commissionRate)
      };
    }

    const codeRef = db.collection('affiliateCodes').doc(code);
    const codeSnap = await tx.get(codeRef);
    if (codeSnap.exists) {
      const lockOwnerId = String(codeSnap.data()?.userId || '');
      const lockAffiliateId = String(codeSnap.data()?.affiliateId || '');
      if (
        (lockOwnerId && lockOwnerId !== appUserId) ||
        (lockAffiliateId && lockAffiliateId !== affiliateId)
      ) {
        return { ok: false as const, reason: 'code_taken' as const, httpStatus: 409 as const };
      }
    }

    const payoutRefMasked = String(appData.payoutRefMasked || '****');
    const payoutRefHash = String(appData.payoutRefHash || '');
    const payoutMethod = appData.payoutMethod === 'bank' ? 'bank' : 'upi';
    const ifsc = typeof appData.ifsc === 'string' && appData.ifsc.trim() ? appData.ifsc.trim().toUpperCase() : null;
    const applicantName = typeof appData.applicantName === 'string' ? appData.applicantName : '';
    const accountHolderName =
      typeof appData.accountHolderName === 'string' ? appData.accountHolderName : applicantName;
    const channelType = typeof appData.channelType === 'string' ? appData.channelType : '';
    const promotionUrl = typeof appData.promotionUrl === 'string' ? appData.promotionUrl : '';
    const cityState = typeof appData.cityState === 'string' ? appData.cityState : '';
    const panMasked = typeof appData.panMasked === 'string' ? appData.panMasked : null;
    const kycTier = typeof appData.kycTier === 'string' ? appData.kycTier : 'standard';

    // Lock code document atomically for uniqueness
    tx.set(
      codeRef,
      {
        code,
        affiliateId,
        userId: appUserId,
        lockedAt: nowIso
      },
      { merge: true }
    );

    // Upsert active affiliate with masked & hashed payout refs ONLY (zero raw UPI/account PII)
    tx.set(
      affRef,
      {
        id: affiliateId,
        userId: appUserId,
        code,
        status: 'active',
        applicantName,
        accountHolderName,
        channelType,
        promotionUrl,
        cityState,
        panMasked,
        kycTier,
        commissionRate,
        commissionRatePct: Number((commissionRate * 100).toFixed(2)),
        payoutMethod,
        payoutRefMasked,
        upiOrPayoutRefMasked: payoutRefMasked,
        payoutRefHash,
        ifsc,
        approvedByAdminUid: input.approvedByAdminUid,
        approvedAt: nowIso,
        updatedAt: nowIso
      },
      { merge: true }
    );

    // Transition application to approved
    tx.update(appRef, {
      status: 'approved',
      affiliateId,
      approvedCode: code,
      commissionRate,
      approvedByAdminUid: input.approvedByAdminUid,
      approvedAt: nowIso,
      updatedAt: nowIso
    });

    return {
      ok: true as const,
      alreadyApproved: false,
      applicationId,
      affiliateId,
      code,
      commissionRate
    };
  });
}
