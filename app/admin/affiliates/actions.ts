'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import {
  approveAffiliateApplication,
  type ApproveAffiliateResult
} from '../../../lib/affiliate-approval';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export type ApproveAffiliateActionResult =
  | ApproveAffiliateResult
  | {
      ok: false;
      reason: 'unauthorized' | 'forbidden' | 'admin_sdk_unconfigured';
      httpStatus: 401 | 403 | 503;
    };

export async function approveAffiliateAction(input: {
  applicationId: string;
  commissionRate?: number;
  codeOverride?: string;
}): Promise<ApproveAffiliateActionResult> {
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

  const result = await approveAffiliateApplication(db, {
    applicationId: input.applicationId,
    approvedByAdminUid: decoded.uid,
    commissionRate: input.commissionRate,
    codeOverride: input.codeOverride
  });

  if (result.ok) {
    revalidatePath('/admin/affiliates');
    revalidatePath('/affiliate/apply');
    revalidatePath('/affiliate/dashboard');
  }

  return result;
}
