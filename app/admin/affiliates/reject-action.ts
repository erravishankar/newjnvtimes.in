'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import {
  rejectAffiliateApplication,
  type RejectAffiliateResult
} from '../../../lib/affiliate-reject';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export type RejectAffiliateActionResult =
  | RejectAffiliateResult
  | {
      ok: false;
      reason: 'unauthorized' | 'forbidden' | 'admin_sdk_unconfigured';
      httpStatus: 401 | 403 | 503;
    };

export async function rejectAffiliateApplicationAction(input: {
  applicationId: string;
  reasonCode: string;
  reasonNote: string;
}): Promise<RejectAffiliateActionResult> {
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

  const result = await rejectAffiliateApplication(db, {
    applicationId: input.applicationId,
    reasonCode: input.reasonCode,
    reasonNote: input.reasonNote,
    adminUid: decoded.uid
  });

  if (result.ok) {
    revalidatePath('/admin/affiliates');
    revalidatePath('/affiliate/apply');
  }

  return result;
}
