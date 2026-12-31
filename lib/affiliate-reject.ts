/* ==========================================================================
   Admin Affiliate Application Rejection Helper (/lib/affiliate-reject.ts)
   - Blocks overwriting already-approved partners (`already_approved` -> 409).
   - Handles already-rejected applications idempotently (`alreadyRejected: true`).
   - Writes an immutable audit entry to `affiliateApplicationAudits`.
   - NEVER modifies `affiliateCodes/{code}` (rejected apps never reserve codes).
   ========================================================================== */

import type { AdminFirestoreLike } from './firebase-admin';

export const REJECTION_REASON_CODES = [
  'invalid_payout_details',
  'code_unavailable',
  'low_reach_or_spam',
  'policy_violation',
  'other'
] as const;

export type RejectionReasonCode = (typeof REJECTION_REASON_CODES)[number];

export interface RejectAffiliateInput {
  applicationId: string;
  reasonCode: string;
  reasonNote: string;
  adminUid: string;
}

export type RejectAffiliateResult =
  | {
      ok: true;
      alreadyRejected: boolean;
      applicationId: string;
      reasonCode: RejectionReasonCode;
      reasonNote: string;
      auditId?: string;
    }
  | {
      ok: false;
      reason:
        | 'invalid_application_id'
        | 'invalid_reason_code'
        | 'missing_reason'
        | 'application_not_found'
        | 'already_approved';
      httpStatus: 400 | 404 | 409;
    };

export function isValidReasonCode(code: string): code is RejectionReasonCode {
  return (REJECTION_REASON_CODES as readonly string[]).includes(code);
}

export async function rejectAffiliateApplication(
  db: AdminFirestoreLike,
  input: RejectAffiliateInput
): Promise<RejectAffiliateResult> {
  const applicationId = (input.applicationId || '').trim();
  if (!applicationId || !/^[a-zA-Z0-9_-]{3,128}$/.test(applicationId)) {
    return { ok: false, reason: 'invalid_application_id', httpStatus: 400 };
  }

  const rawCode = (input.reasonCode || '').trim();
  if (!isValidReasonCode(rawCode)) {
    return { ok: false, reason: 'invalid_reason_code', httpStatus: 400 };
  }
  const reasonCode: RejectionReasonCode = rawCode;

  const reasonNote = (input.reasonNote || '').trim();
  if (reasonNote.length < 5 || reasonNote.length > 500) {
    return { ok: false, reason: 'missing_reason', httpStatus: 400 };
  }

  const nowIso = new Date().toISOString();

  return db.runTransaction(async (tx) => {
    const appRef = db.collection('affiliateApplications').doc(applicationId);
    const appSnap = await tx.get(appRef);
    if (!appSnap.exists) {
      return {
        ok: false as const,
        reason: 'application_not_found' as const,
        httpStatus: 404 as const
      };
    }

    const appData = appSnap.data() || {};
    const status = String(appData.status || '');

    if (status === 'approved') {
      return {
        ok: false as const,
        reason: 'already_approved' as const,
        httpStatus: 409 as const
      };
    }

    if (status === 'rejected') {
      return {
        ok: true as const,
        alreadyRejected: true,
        applicationId,
        reasonCode: isValidReasonCode(String(appData.rejectionReasonCode || ''))
          ? (String(appData.rejectionReasonCode) as RejectionReasonCode)
          : reasonCode,
        reasonNote: String(appData.rejectionReason || reasonNote)
      };
    }

    const safePrefix = applicationId.slice(0, 12).replace(/[^a-zA-Z0-9_-]/g, '');
    const auditId = `aud_${Date.now()}_${safePrefix}`;
    const auditRef = db.collection('affiliateApplicationAudits').doc(auditId);

    tx.update(appRef, {
      status: 'rejected',
      rejectionReasonCode: reasonCode,
      rejectionReason: reasonNote,
      rejectedByAdminUid: input.adminUid,
      rejectedAt: nowIso,
      updatedAt: nowIso
    });

    tx.set(auditRef, {
      applicationId,
      userId: String(appData.userId || ''),
      requestedCode: String(appData.requestedCode || ''),
      action: 'rejected',
      reasonCode,
      reasonNote,
      adminUid: input.adminUid,
      createdAt: nowIso
    });

    return {
      ok: true as const,
      alreadyRejected: false,
      applicationId,
      reasonCode,
      reasonNote,
      auditId
    };
  });
}
