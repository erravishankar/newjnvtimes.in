'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';
import {
  BANK_ACCOUNT_REGEX,
  IFSC_REGEX,
  PAN_REGEX,
  PHONE_REGEX,
  REQUESTED_CODE_RE,
  UPI_REGEX,
  hashPayoutRef,
  maskAccountNumber,
  maskPan,
  maskPhone,
  maskUpiId
} from '../../../lib/payout-mask';

const ALLOWED_CHANNELS = new Set([
  'YouTube',
  'Telegram',
  'Instagram',
  'Blog/Website',
  'WhatsApp Group',
  'Coaching/School',
  'Other'
]);

export interface AffiliateApplicationInput {
  fullName: string;
  phone: string;
  cityState: string;
  jnvAlumni?: string;
  requestedCode: string;
  channelType: string;
  channelUrl: string;
  audienceSize?: string;
  promotionPlan: string;
  payoutMethod: 'upi' | 'bank';
  accountHolderName: string;
  upiId?: string;
  accountNumber?: string;
  ifsc?: string;
  panNumber?: string;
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
        | 'invalid_name'
        | 'invalid_phone'
        | 'invalid_city'
        | 'invalid_code'
        | 'code_taken'
        | 'invalid_channel'
        | 'invalid_channel_url'
        | 'invalid_promotion_plan'
        | 'invalid_account_holder'
        | 'invalid_upi'
        | 'invalid_bank_account'
        | 'invalid_ifsc'
        | 'invalid_pan';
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
  let email = '';
  try {
    const decoded = (await adminAuth.verifySessionCookie(sessionCookie, true)) as {
      uid: string;
      email?: unknown;
    };
    uid = decoded.uid;
    email = typeof decoded.email === 'string' ? decoded.email : '';
  } catch {
    return { ok: false, reason: 'unauthorized', httpStatus: 401 };
  }

  if (!input.acceptedTerms) {
    return { ok: false, reason: 'terms_required', httpStatus: 400 };
  }

  const fullName = String(input.fullName || '').trim().slice(0, 80);
  if (fullName.length < 2) {
    return { ok: false, reason: 'invalid_name', httpStatus: 400 };
  }

  const rawPhone = String(input.phone || '').replace(/\D/g, '').slice(-10);
  if (!PHONE_REGEX.test(rawPhone)) {
    return { ok: false, reason: 'invalid_phone', httpStatus: 400 };
  }

  const cityState = String(input.cityState || '').trim().slice(0, 80);
  if (cityState.length < 2) {
    return { ok: false, reason: 'invalid_city', httpStatus: 400 };
  }

  const requestedCode = (input.requestedCode || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  if (!REQUESTED_CODE_RE.test(requestedCode)) {
    return { ok: false, reason: 'invalid_code', httpStatus: 400 };
  }

  const channelType = String(input.channelType || 'YouTube').trim();
  if (!ALLOWED_CHANNELS.has(channelType)) {
    return { ok: false, reason: 'invalid_channel', httpStatus: 400 };
  }

  const channelUrl = String(input.channelUrl || '').trim().slice(0, 300);
  if (!channelUrl.startsWith('https://') || channelUrl.length < 12) {
    return { ok: false, reason: 'invalid_channel_url', httpStatus: 400 };
  }

  const promotionPlan = String(input.promotionPlan || input.channelNote || '').trim().slice(0, 400);
  if (promotionPlan.length < 10) {
    return { ok: false, reason: 'invalid_promotion_plan', httpStatus: 400 };
  }

  const accountHolderName = String(input.accountHolderName || fullName).trim().slice(0, 80);
  if (accountHolderName.length < 2) {
    return { ok: false, reason: 'invalid_account_holder', httpStatus: 400 };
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

  const rawPan = String(input.panNumber || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  let panMasked: string | null = null;
  let panHash: string | null = null;
  if (rawPan) {
    if (!PAN_REGEX.test(rawPan)) {
      return { ok: false, reason: 'invalid_pan', httpStatus: 400 };
    }
    panMasked = maskPan(rawPan);
    panHash = hashPayoutRef(rawPan);
  }

  // Reject codes already owned by another user in `affiliateCodes` or `affiliates`
  const [codeLockSnap, codeSnap] = await Promise.all([
    db.collection('affiliateCodes').doc(requestedCode).get(),
    db.collection('affiliates').where('code', '==', requestedCode).limit(1).get()
  ]);

  if (codeLockSnap.exists) {
    const lockOwner = String(codeLockSnap.data()?.userId || '');
    if (lockOwner && lockOwner !== uid) {
      return { ok: false, reason: 'code_taken', httpStatus: 409 };
    }
  }
  if (!codeSnap.empty) {
    const ownerId = String(codeSnap.docs[0].data()?.userId || '');
    if (ownerId && ownerId !== uid) {
      return { ok: false, reason: 'code_taken', httpStatus: 409 };
    }
  }

  const applicationId = `app_${uid}`;
  const nowIso = new Date().toISOString();
  const jnvAlumni = String(input.jnvAlumni || '').trim().slice(0, 80);
  const audienceSize = String(input.audienceSize || '').trim().slice(0, 60);

  await db.collection('affiliateApplications').doc(applicationId).set(
    {
      id: applicationId,
      userId: uid,
      applicantName: fullName,
      emailMasked: email ? email.replace(/(^.).*(@.*$)/, '$1***$2') : null,
      phoneMasked: maskPhone(rawPhone),
      phoneHash: hashPayoutRef(rawPhone),
      cityState,
      jnvAlumni: jnvAlumni || null,
      requestedCode,
      channelType,
      promotionUrl: channelUrl,
      audienceSize: audienceSize || null,
      channelNote: promotionPlan,
      payoutMethod: input.payoutMethod,
      accountHolderName,
      payoutRefMasked,
      payoutRefHash,
      ifsc,
      panMasked,
      panHash,
      kycTier: panMasked ? 'pan_verified_format' : 'standard',
      acceptedTerms: true,
      status: 'pending_review',
      rejectionReasonCode: null,
      rejectionReason: null,
      createdAt: nowIso,
      updatedAt: nowIso
    },
    { merge: true }
  );

  revalidatePath('/affiliate');
  revalidatePath('/affiliate/apply');
  revalidatePath('/admin/affiliates');

  return {
    ok: true,
    applicationId,
    status: 'pending_review',
    requestedCode,
    payoutRefMasked
  };
}
