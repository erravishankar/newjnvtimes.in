import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '../../../../lib/firebase-admin';
import { PHONE_REGEX, hashPayoutRef, maskPhone } from '../../../../lib/payout-mask';
import {
  evaluateUserProfileCompleteness,
  type ProfilePurpose
} from '../../../../lib/profileCompleteness';
import { sendWhatsAppWelcomeIfEligible } from '../../../../lib/whatsappWelcome';

export const dynamic = 'force-dynamic';

const VALID_PURPOSES = new Set<ProfilePurpose>(['student', 'affiliate', 'alumni', 'teacher']);

export async function GET() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json({ ok: false, error: 'unavailable' }, { status: 503 });
  }

  try {
    const decoded = (await adminAuth.verifySessionCookie(sessionCookie, true)) as {
      uid: string;
      name?: string;
      email?: string;
    };
    const result = await evaluateUserProfileCompleteness(db, decoded.uid, {
      name: decoded.name,
      email: decoded.email
    });
    return NextResponse.json({ ok: true, ...result }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json({ ok: false, error: 'unavailable' }, { status: 503 });
  }

  let uid = '';
  let authName = '';
  let authEmail = '';
  try {
    const decoded = (await adminAuth.verifySessionCookie(sessionCookie, true)) as {
      uid: string;
      name?: string;
      email?: string;
    };
    uid = decoded.uid;
    authName = decoded.name || '';
    authEmail = decoded.email || '';
  } catch {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    purpose?: string;
    displayName?: string;
    phone?: string;
    cityState?: string;
    targetExam?: string;
    jnvName?: string;
    emailRemindersOptIn?: boolean;
  };

  const nowIso = new Date().toISOString();
  const updates: Record<string, unknown> = {
    uid,
    updatedAt: nowIso
  };

  if (typeof body.purpose === 'string' && VALID_PURPOSES.has(body.purpose as ProfilePurpose)) {
    updates.purpose = body.purpose;
  }
  if (typeof body.displayName === 'string' && body.displayName.trim().length >= 2) {
    updates.displayName = body.displayName.trim().slice(0, 80);
  }
  if (typeof body.cityState === 'string' && body.cityState.trim().length >= 2) {
    updates.cityState = body.cityState.trim().slice(0, 80);
  }
  if (typeof body.targetExam === 'string' && body.targetExam.trim().length >= 2) {
    updates.targetExam = body.targetExam.trim().slice(0, 60);
  }
  if (typeof body.jnvName === 'string' && body.jnvName.trim().length >= 2) {
    updates.jnvName = body.jnvName.trim().slice(0, 80);
  }
  if (typeof body.emailRemindersOptIn === 'boolean') {
    updates.emailRemindersOptIn = body.emailRemindersOptIn;
  }
  let phone10ForWa = '';
  if (typeof body.phone === 'string' && body.phone.trim()) {
    const digits = body.phone.replace(/\D/g, '').slice(-10);
    if (!PHONE_REGEX.test(digits)) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }
    updates.phoneMasked = maskPhone(digits);
    updates.phoneHash = hashPayoutRef(digits);
    phone10ForWa = digits;
  }

  await db.collection('users').doc(uid).set(updates, { merge: true });

  if (phone10ForWa) {
    await sendWhatsAppWelcomeIfEligible({
      db,
      uid,
      phone10: phone10ForWa,
      displayName: typeof updates.displayName === 'string' ? updates.displayName : authName,
      purpose: typeof updates.purpose === 'string' ? updates.purpose : undefined
    }).catch(() => null);
  }

  if (typeof updates.targetExam === 'string') {
    await db
      .collection('studentProgress')
      .doc(uid)
      .set({ userId: uid, targetExam: updates.targetExam, updatedAt: nowIso }, { merge: true })
      .catch(() => null);
  }

  const result = await evaluateUserProfileCompleteness(db, uid, {
    name: authName,
    email: authEmail
  });

  return NextResponse.json({ ok: true, ...result }, { headers: { 'Cache-Control': 'no-store' } });
}
