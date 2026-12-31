'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { settleAffiliatePayout, type SettleResult } from '../../../lib/affiliate-payout-settle';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export type SettleActionResult =
  | SettleResult
  | { ok: false; reason: 'unauthorized' | 'forbidden' | 'admin_sdk_unconfigured'; httpStatus: 401 | 403 | 503 };

export async function settlePayoutAction(input: {
  payoutId: string;
  utrOrRef: string;
  note?: string;
}): Promise<SettleActionResult> {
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

  const result = await settleAffiliatePayout(db, {
    payoutId: input.payoutId,
    utrOrRef: input.utrOrRef,
    settledByAdminUid: decoded.uid,
    note: input.note
  });

  if (result.ok) {
    revalidatePath('/admin/payouts');
  }

  return result;
}
