'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';
import {
  BANK_ACCOUNT_REGEX,
  IFSC_REGEX,
  PAN_REGEX,
  UPI_REGEX,
  hashPayoutRef,
  maskAccountNumber,
  maskPan,
  maskUpiId
} from '../../lib/payout-mask';

const REF_CODE_RE = /^[A-Z0-9]{4,16}$/;
const ALLOWED_CHANNELS = new Set([
  'YouTube',
  'Telegram',
  'Instagram',
  'Blog/Website',
  'WhatsApp Group',
  'Coaching/School',
  'Other'
]);

export interface SubmitAffiliateApplicationInput {
  fullName: string;
  preferredRefCode: string;
  channelType: string;
  channelUrl: string;
  audienceSize?: string;
  promotionPlan: string;
  agreeTerms: boolean;
}

export type SubmitAffiliateApplicationResult =
  | { ok: true; refCode: string }
  | { ok: false; error: string; httpStatus?: 400 | 401 | 409 | 503 };

export async function submitAffiliateApplicationAction(
  input: SubmitAffiliateApplicationInput
): Promise<SubmitAffiliateApplicationResult> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return { ok: false, error: 'Please sign in to apply.', httpStatus: 401 };
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return {
      ok: false,
      error: 'Server configuration is unavailable. Please try again shortly.',
      httpStatus: 503
    };
  }

  let uid = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    return { ok: false, error: 'Session expired. Please sign in again.', httpStatus: 401 };
  }

  const fullName = String(input.fullName || '').trim().slice(0, 80);
  const preferredRefCode = String(input.preferredRefCode || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const channelType = String(input.channelType || '').trim();
  const channelUrl = String(input.channelUrl || '').trim().slice(0, 300);
  const audienceSize = String(input.audienceSize || '').trim().slice(0, 60);
  const promotionPlan = String(input.promotionPlan || '').trim().slice(0, 400);
  const agreeTerms = input.agreeTerms === true;

  if (fullName.length < 2) {
    return { ok: false, error: 'Full name must be at least 2 characters.', httpStatus: 400 };
  }
  if (!REF_CODE_RE.test(preferredRefCode)) {
    return {
      ok: false,
      error: 'Preferred referral code must be 4–16 uppercase alphanumeric characters.',
      httpStatus: 400
    };
  }
  if (!ALLOWED_CHANNELS.has(channelType)) {
    return { ok: false, error: 'Please select a valid promotion channel type.', httpStatus: 400 };
  }
  if (!channelUrl.startsWith('https://') || channelUrl.length < 12) {
    return {
      ok: false,
      error: 'Channel URL must be a valid https:// link.',
      httpStatus: 400
    };
  }
  if (promotionPlan.length < 10) {
    return {
      ok: false,
      error: 'Please describe your promotion plan (at least 10 characters).',
      httpStatus: 400
    };
  }
  if (!agreeTerms) {
    return {
      ok: false,
      error: 'You must agree to the affiliate program terms (no self-referrals or spam).',
      httpStatus: 400
    };
  }

  const nowIso = new Date().toISOString();

  try {
    const txResult = await db.runTransaction(async (tx) => {
      const existingAffSnap = await tx.get(
        db.collection('affiliates').where('userId', '==', uid).limit(1)
      );
      if (!existingAffSnap.empty) {
        const existingStatus = String(existingAffSnap.docs[0]?.data()?.status || 'pending');
        if (existingStatus !== 'rejected') {
          return {
            ok: false as const,
            error: `You already have an affiliate application (${existingStatus}).`,
            httpStatus: 409 as const
          };
        }
      }

      const existingAppSnap = await tx.get(
        db.collection('affiliateApplications').where('userId', '==', uid).limit(1)
      );
      if (!existingAppSnap.empty) {
        const existingAppStatus = String(existingAppSnap.docs[0]?.data()?.status || 'pending_review');
        if (existingAppStatus !== 'rejected') {
          return {
            ok: false as const,
            error: 'You already have an affiliate application under review or approved.',
            httpStatus: 409 as const
          };
        }
      }

      const affRef = db.collection('affiliates').doc(preferredRefCode);
      const codeLockRef = db.collection('affiliateCodes').doc(preferredRefCode);
      const [affDoc, codeDoc] = await Promise.all([tx.get(affRef), tx.get(codeLockRef)]);

      if (affDoc.exists || codeDoc.exists) {
        return {
          ok: false as const,
          error: 'Referral code already taken. Please choose another code.',
          httpStatus: 409 as const
        };
      }

      tx.set(affRef, {
        userId: uid,
        refCode: preferredRefCode,
        code: preferredRefCode,
        fullName,
        channelType,
        channelUrl,
        audienceSize,
        promotionPlan,
        status: 'pending',
        active: false,
        commissionRate: 10,
        clickCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso
      });

      const appRef = db.collection('affiliateApplications').doc(preferredRefCode);
      tx.set(appRef, {
        id: preferredRefCode,
        userId: uid,
        applicantName: fullName,
        requestedCode: preferredRefCode,
        channelType,
        promotionUrl: channelUrl,
        audienceSize,
        promotionPlan,
        payoutMethod: 'upi',
        payoutRefMasked: 'pending-setup',
        status: 'pending_review',
        createdAt: nowIso,
        updatedAt: nowIso
      });

      return { ok: true as const, refCode: preferredRefCode };
    });

    if (!txResult.ok) {
      return txResult;
    }

    revalidatePath('/affiliate');
    revalidatePath('/admin/affiliates');
    return { ok: true, refCode: txResult.refCode };
  } catch (err) {
    console.error('[affiliate/actions] submitAffiliateApplicationAction error:', err);
    return {
      ok: false,
      error: 'Unable to submit application right now. Please try again.',
      httpStatus: 503
    };
  }
}

export interface UpdateAffiliatePayoutInput {
  payoutMethod: 'upi' | 'bank';
  accountHolderName: string;
  upiId?: string;
  accountNumber?: string;
  ifsc?: string;
  panNumber?: string;
}

export type UpdateAffiliatePayoutResult =
  | { ok: true; payoutMethod: 'upi' | 'bank'; payoutRefMasked: string; ifsc: string | null }
  | { ok: false; error: string };

export async function updateAffiliatePayoutMethodAction(
  input: UpdateAffiliatePayoutInput
): Promise<UpdateAffiliatePayoutResult> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return { ok: false, error: 'Please sign in again to update payout details.' };
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return { ok: false, error: 'Server configuration unavailable. Please try again.' };
  }

  let uid = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    return { ok: false, error: 'Session expired. Please sign in again.' };
  }

  const accountHolderName = String(input.accountHolderName || '').trim().slice(0, 80);
  if (accountHolderName.length < 2) {
    return { ok: false, error: 'Account holder name must be at least 2 characters.' };
  }

  let payoutRefMasked = '';
  let payoutRefHash = '';
  let ifsc: string | null = null;

  if (input.payoutMethod === 'upi') {
    const upi = String(input.upiId || '').trim();
    if (!UPI_REGEX.test(upi)) {
      return { ok: false, error: 'Please enter a valid UPI ID (e.g., name@okicici).' };
    }
    payoutRefMasked = maskUpiId(upi);
    payoutRefHash = hashPayoutRef(upi);
  } else {
    const acc = String(input.accountNumber || '').replace(/\s+/g, '');
    const cleanedIfsc = String(input.ifsc || '').trim().toUpperCase();
    if (!BANK_ACCOUNT_REGEX.test(acc)) {
      return { ok: false, error: 'Bank account number must be 9 to 18 digits.' };
    }
    if (!IFSC_REGEX.test(cleanedIfsc)) {
      return { ok: false, error: 'IFSC code must be 11 characters (e.g., SBIN0001234).' };
    }
    payoutRefMasked = maskAccountNumber(acc);
    payoutRefHash = hashPayoutRef(`${acc}:${cleanedIfsc}`);
    ifsc = cleanedIfsc;
  }

  const rawPan = String(input.panNumber || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  let panMasked: string | undefined;
  let panHash: string | undefined;
  if (rawPan) {
    if (!PAN_REGEX.test(rawPan)) {
      return { ok: false, error: 'PAN must be 10 characters (e.g., ABCDE1234F).' };
    }
    panMasked = maskPan(rawPan);
    panHash = hashPayoutRef(rawPan);
  }

  const affSnap = await db.collection('affiliates').where('userId', '==', uid).limit(1).get();
  if (affSnap.empty) {
    return { ok: false, error: 'Approved affiliate profile not found.' };
  }

  const affDocId = affSnap.docs[0].id;
  const nowIso = new Date().toISOString();
  const updatePayload: Record<string, unknown> = {
    payoutMethod: input.payoutMethod,
    accountHolderName,
    payoutRefMasked,
    upiOrPayoutRefMasked: payoutRefMasked,
    payoutRefHash,
    ifsc,
    updatedAt: nowIso
  };
  if (panMasked && panHash) {
    updatePayload.panMasked = panMasked;
    updatePayload.panHash = panHash;
    updatePayload.kycTier = 'pan_verified_format';
  }

  await db.collection('affiliates').doc(affDocId).set(updatePayload, { merge: true });
  revalidatePath('/affiliate');
  revalidatePath('/affiliate/dashboard');

  return {
    ok: true,
    payoutMethod: input.payoutMethod,
    payoutRefMasked,
    ifsc
  };
}
