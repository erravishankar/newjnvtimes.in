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

export async function markCommissionPaidAction(
  txnid: string,
  payoutRef: string,
  payoutNote = ''
): Promise<{
  ok: boolean;
  reason?: string;
}> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) return { ok: false, reason: 'unauthorized' };

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) return { ok: false, reason: 'admin_sdk_unconfigured' };

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return { ok: false, reason: 'unauthorized' };
  }
  if (decoded.admin !== true) return { ok: false, reason: 'forbidden' };

  const cleanTxn = (txnid || '').trim();
  const cleanRef = (payoutRef || '').trim().slice(0, 100);
  if (!cleanTxn) return { ok: false, reason: 'missing_txnid' };
  if (!cleanRef) return { ok: false, reason: 'missing_payout_ref' };

  const nowIso = new Date().toISOString();
  const txResult = await db.runTransaction(async (tx) => {
    const commRef = db.collection('affiliateCommissions').doc(cleanTxn);
    const snap = await tx.get(commRef);
    if (!snap.exists) {
      return { ok: false, reason: 'commission_not_found' };
    }
    const data = snap.data?.() || {};
    if (String(data.status || '') !== 'locked') {
      return { ok: false, reason: `invalid_status_${String(data.status || 'unknown')}` };
    }

    tx.set(
      commRef,
      {
        status: 'paid',
        payoutRef: cleanRef,
        payoutNote: String(payoutNote || '').trim().slice(0, 300),
        paidAt: nowIso,
        paidBy: decoded.uid,
        updatedAt: nowIso
      },
      { merge: true }
    );
    return { ok: true };
  });

  if (txResult.ok) {
    revalidatePath('/admin/payouts');
    revalidatePath('/affiliate/dashboard');
  }
  return txResult;
}

export async function unlockEligibleCommissionsAction(): Promise<{
  ok: boolean;
  unlockedCount?: number;
  reason?: string;
}> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) return { ok: false, reason: 'unauthorized' };

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) return { ok: false, reason: 'admin_sdk_unconfigured' };

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return { ok: false, reason: 'unauthorized' };
  }
  if (decoded.admin !== true) return { ok: false, reason: 'forbidden' };

  const nowIso = new Date().toISOString();
  const eligibleSnap = await db
    .collection('affiliateCommissions')
    .where('status', '==', 'pending')
    .where('unlockAt', '<=', nowIso)
    .limit(100)
    .get();

  let unlockedCount = 0;
  for (const doc of eligibleSnap.docs) {
    const d = doc.data() || {};
    if (Number(d.reversedAmount || 0) > 0 || d.clawbackRequired === true) continue;
    await db
      .collection('affiliateCommissions')
      .doc(doc.id)
      .set(
        {
          status: 'locked',
          lockedAt: nowIso,
          unlockedBy: decoded.uid,
          updatedAt: nowIso
        },
        { merge: true }
      );
    unlockedCount += 1;
  }

  revalidatePath('/admin/payouts');
  return { ok: true, unlockedCount };
}

export async function releaseHeldCommissionAction(txnid: string): Promise<{
  ok: boolean;
  reason?: string;
}> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) return { ok: false, reason: 'unauthorized' };

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) return { ok: false, reason: 'admin_sdk_unconfigured' };

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return { ok: false, reason: 'unauthorized' };
  }
  if (decoded.admin !== true) return { ok: false, reason: 'forbidden' };

  const cleanTxn = (txnid || '').trim();
  if (!cleanTxn) return { ok: false, reason: 'missing_txnid' };

  const nowIso = new Date().toISOString();
  const res = await db.runTransaction(async (tx) => {
    const commRef = db.collection('affiliateCommissions').doc(cleanTxn);
    const snap = await tx.get(commRef);
    if (!snap.exists) return { ok: false, reason: 'commission_not_found' };
    const data = snap.data?.() || {};
    if (String(data.status || '') !== 'held_review') {
      return { ok: false, reason: 'not_held_review' };
    }

    const unlockAt = String(data.unlockAt || '');
    const nextStatus = unlockAt && unlockAt <= nowIso ? 'locked' : 'pending';
    tx.set(
      commRef,
      {
        status: nextStatus,
        releasedBy: decoded.uid,
        releasedAt: nowIso,
        updatedAt: nowIso
      },
      { merge: true }
    );

    const fraudAlertRef = db.collection('payoutAlerts').doc(`${cleanTxn}_fraud`);
    tx.set(
      fraudAlertRef,
      {
        resolved: true,
        resolution: 'released',
        resolvedByAdminUid: decoded.uid,
        resolvedAt: nowIso
      },
      { merge: true }
    );
    return { ok: true };
  });

  if (res.ok) {
    revalidatePath('/admin/payouts');
    revalidatePath('/admin/clawbacks');
  }
  return res;
}

export async function rejectHeldCommissionAction(txnid: string): Promise<{
  ok: boolean;
  reason?: string;
}> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) return { ok: false, reason: 'unauthorized' };

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) return { ok: false, reason: 'admin_sdk_unconfigured' };

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return { ok: false, reason: 'unauthorized' };
  }
  if (decoded.admin !== true) return { ok: false, reason: 'forbidden' };

  const cleanTxn = (txnid || '').trim();
  if (!cleanTxn) return { ok: false, reason: 'missing_txnid' };

  const nowIso = new Date().toISOString();
  const res = await db.runTransaction(async (tx) => {
    const commRef = db.collection('affiliateCommissions').doc(cleanTxn);
    const snap = await tx.get(commRef);
    if (!snap.exists) return { ok: false, reason: 'commission_not_found' };
    const data = snap.data?.() || {};
    if (String(data.status || '') !== 'held_review') {
      return { ok: false, reason: 'not_held_review' };
    }

    tx.set(
      commRef,
      {
        status: 'reversed',
        rejectedBy: decoded.uid,
        reversedAt: nowIso,
        updatedAt: nowIso
      },
      { merge: true }
    );

    const fraudAlertRef = db.collection('payoutAlerts').doc(`${cleanTxn}_fraud`);
    tx.set(
      fraudAlertRef,
      {
        resolved: true,
        resolution: 'rejected_fraud',
        resolvedByAdminUid: decoded.uid,
        resolvedAt: nowIso
      },
      { merge: true }
    );
    return { ok: true };
  });

  if (res.ok) {
    revalidatePath('/admin/payouts');
    revalidatePath('/admin/clawbacks');
  }
  return res;
}
