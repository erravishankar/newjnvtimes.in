'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';
import {
  BANK_ACCOUNT_REGEX,
  IFSC_REGEX,
  REQUESTED_CODE_RE,
  UPI_REGEX,
  hashPayoutRef,
  maskAccountNumber,
  maskUpiId
} from '../../../lib/payout-mask';

export interface AffiliateApplicationInput {
  requestedCode: string;
  payoutMethod: 'upi' | 'bank';
  upiId?: string;
  accountNumber?: string;
  ifsc?: string;
  channelNote?: string;
  acceptedTerms: boolean;
}

export type AffiliateApplicationResult =
  | {
      ok: true;
      applicationId: string;
      status: 'pending_review';
      requestedCode: string;
      payoutRefMasked: string;
    }
  | {
      ok: false;
      reason:
        | 'unauthorized'
        | 'admin_sdk_unconfigured'
        | 'terms_required'
        | 'invalid_code'
        | 'code_taken'
        | 'invalid_upi'
        | 'invalid_bank_account'
        | 'invalid_ifsc';
      httpStatus: 400 | 401 | 409 | 503;
    };

export async function submitAffiliateApplicationAction(
  input: AffiliateApplicationInput
): Promise<AffiliateApplicationResult> {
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

  let uid: string;
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    return { ok: false, reason: 'unauthorized', httpStatus: 401 };
  }

  if (!input.acceptedTerms) {
    return { ok: false, reason: 'terms_required', httpStatus: 400 };
  }

  const requestedCode = (input.requestedCode || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  if (!REQUESTED_CODE_RE.test(requestedCode)) {
    return { ok: false, reason: 'invalid_code', httpStatus: 400 };
  }

  let payoutRefMasked = '';
  let payoutRefHash = '';
  let ifsc: string | null = null;

  if (input.payoutMethod === 'upi') {
    const upi = (input.upiId || '').trim();
    if (!UPI_REGEX.test(upi)) {
      return { ok: false, reason: 'invalid_upi', httpStatus: 400 };
    }
    payoutRefMasked = maskUpiId(upi);
    payoutRefHash = hashPayoutRef(upi);
  } else {
    const acc = (input.accountNumber || '').replace(/\s+/g, '');
    const cleanedIfsc = (input.ifsc || '').trim().toUpperCase();
    if (!BANK_ACCOUNT_REGEX.test(acc)) {
      return { ok: false, reason: 'invalid_bank_account', httpStatus: 400 };
    }
    if (!IFSC_REGEX.test(cleanedIfsc)) {
      return { ok: false, reason: 'invalid_ifsc', httpStatus: 400 };
    }
    payoutRefMasked = maskAccountNumber(acc);
    payoutRefHash = hashPayoutRef(`${acc}:${cleanedIfsc}`);
    ifsc = cleanedIfsc;
  }

  // Reject codes already owned by another user in `affiliates`
  const codeSnap = await db
    .collection('affiliates')
    .where('code', '==', requestedCode)
    .limit(1)
    .get();
  if (!codeSnap.empty) {
    const ownerId = String(codeSnap.docs[0].data()?.userId || '');
    if (ownerId && ownerId !== uid) {
      return { ok: false, reason: 'code_taken', httpStatus: 409 };
    }
  }

  const applicationId = `app_${uid}`;
  const nowIso = new Date().toISOString();
  const channelNote = (input.channelNote || '').trim().slice(0, 300);

  await db.collection('affiliateApplications').doc(applicationId).set(
    {
      id: applicationId,
      userId: uid,
      requestedCode,
      payoutMethod: input.payoutMethod,
      payoutRefMasked,
      payoutRefHash,
      ifsc,
      channelNote,
      acceptedTerms: true,
      status: 'pending_review',
      rejectionReasonCode: null,
      rejectionReason: null,
      createdAt: nowIso,
      updatedAt: nowIso
    },
    { merge: true }
  );

  revalidatePath('/affiliate/apply');

  return {
    ok: true,
    applicationId,
    status: 'pending_review',
    requestedCode,
    payoutRefMasked
  };
}
