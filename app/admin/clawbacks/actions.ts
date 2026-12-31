'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export type ClawbackResolution =
  | 'carry_forward_debit'
  | 'waived'
  | 'recovered_external';

export type ResolveClawbackResult =
  | {
      ok: true;
      alreadyResolved: boolean;
      alertId: string;
      resolution: ClawbackResolution;
      debitCreated: boolean;
    }
  | {
      ok: false;
      reason:
        | 'unauthorized'
        | 'forbidden'
        | 'admin_sdk_unconfigured'
        | 'alert_not_found'
        | 'invalid_resolution';
      httpStatus: 400 | 401 | 403 | 404 | 503;
    };

const VALID_RESOLUTIONS = new Set<ClawbackResolution>([
  'carry_forward_debit',
  'waived',
  'recovered_external'
]);

export async function resolveClawbackAlertAction(input: {
  alertId: string;
  resolution: ClawbackResolution;
  resolutionNote?: string;
}): Promise<ResolveClawbackResult> {
  if (!VALID_RESOLUTIONS.has(input.resolution)) {
    return { ok: false, reason: 'invalid_resolution', httpStatus: 400 };
  }

  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return { ok: false, reason: 'unauthorized', httpStatus: 401 };
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return { ok: false, reason: 'admin_sdk_unconfigured', httpStatus: 503 };
  }

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return { ok: false, reason: 'unauthorized', httpStatus: 401 };
  }

  if (decoded.admin !== true) {
    return { ok: false, reason: 'forbidden', httpStatus: 403 };
  }

  const safeNote =
    typeof input.resolutionNote === 'string'
      ? input.resolutionNote.trim().slice(0, 300)
      : '';
  const nowIso = new Date().toISOString();

  const txResult = await db.runTransaction(async (tx) => {
    const alertRef = db.collection('payoutAlerts').doc(input.alertId);
    const alertSnap = await tx.get(alertRef);
    if (!alertSnap.exists) {
      return { ok: false as const, reason: 'alert_not_found' as const, httpStatus: 404 as const };
    }

    const alertData = alertSnap.data?.() || {};
    if (alertData.resolved === true) {
      return {
        ok: true as const,
        alreadyResolved: true,
        alertId: input.alertId,
        resolution: (alertData.resolution as ClawbackResolution) || input.resolution,
        debitCreated: false
      };
    }

    const reversedAmount = Number(alertData.reversedAmount || 0);
    const commissionId = typeof alertData.commissionId === 'string' ? alertData.commissionId : '';
    const payoutId = typeof alertData.payoutId === 'string' ? alertData.payoutId : null;
    const affiliateId = typeof alertData.affiliateId === 'string' ? alertData.affiliateId : null;
    const affiliateUserId =
      typeof alertData.affiliateUserId === 'string' ? alertData.affiliateUserId : null;

    tx.set(
      alertRef,
      {
        resolved: true,
        resolvedAt: nowIso,
        resolvedByAdminUid: decoded.uid,
        resolution: input.resolution,
        ...(safeNote ? { resolutionNote: safeNote } : {})
      },
      { merge: true }
    );

    if (commissionId) {
      const commRef = db.collection('affiliateCommissions').doc(commissionId);
      tx.set(
        commRef,
        {
          clawbackRequired: false,
          clawbackResolvedAt: nowIso,
          clawbackResolution: input.resolution
        },
        { merge: true }
      );
    }

    let debitCreated = false;
    if (input.resolution === 'carry_forward_debit' && reversedAmount > 0) {
      const debitRef = db.collection('affiliateClawbacks').doc(`${input.alertId}_debit`);
      tx.set(
        debitRef,
        {
          alertId: input.alertId,
          status: 'open',
          amount: reversedAmount,
          affiliateId,
          affiliateUserId,
          payoutId,
          commissionId: commissionId || null,
          createdAt: nowIso,
          createdByAdminUid: decoded.uid
        },
        { merge: true }
      );
      debitCreated = true;
    }

    return {
      ok: true as const,
      alreadyResolved: false,
      alertId: input.alertId,
      resolution: input.resolution,
      debitCreated
    };
  });

  if (txResult.ok) {
    revalidatePath('/admin/clawbacks');
    revalidatePath('/admin/payouts');
  }

  return txResult;
}
