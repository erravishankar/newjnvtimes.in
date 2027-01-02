import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '../../../../lib/firebase-admin';
import { PHONE_REGEX } from '../../../../lib/payout-mask';
import { sendWhatsAppWelcomeIfEligible } from '../../../../lib/whatsappWelcome';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: Request) {
  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json({ ok: false, error: 'unavailable' }, { status: 503 });
  }

  let uid = '';
  let authName = '';
  const authHeader = req.headers.get('authorization') || '';
  if (authHeader.startsWith('Bearer ')) {
    try {
      const decoded = (await adminAuth.verifyIdToken(authHeader.slice(7).trim())) as {
        uid: string;
        name?: string;
      };
      uid = decoded.uid;
      authName = decoded.name || '';
    } catch {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    }
  } else {
    const jar = await cookies();
    const sessionCookie = jar.get('__session')?.value || '';
    if (!sessionCookie) {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    }
    try {
      const decoded = (await adminAuth.verifySessionCookie(sessionCookie, true)) as {
        uid: string;
        name?: string;
      };
      uid = decoded.uid;
      authName = decoded.name || '';
    } catch {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    }
  }

  const body = (await req.json().catch(() => ({}))) as {
    phone?: string;
    displayName?: string;
    purpose?: string;
  };

  const digits = String(body.phone || '').replace(/\D/g, '').slice(-10);
  if (!PHONE_REGEX.test(digits)) {
    return NextResponse.json(
      { ok: false, error: 'Please enter a valid 10-digit Indian mobile number.' },
      { status: 400 }
    );
  }

  const displayName =
    typeof body.displayName === 'string' && body.displayName.trim().length >= 2
      ? body.displayName.trim().slice(0, 80)
      : authName;
  const purpose =
    typeof body.purpose === 'string' &&
    ['student', 'affiliate', 'alumni', 'teacher'].includes(body.purpose)
      ? body.purpose
      : 'student';

  await db
    .collection('users')
    .doc(uid)
    .set(
      {
        uid,
        ...(displayName ? { displayName } : {}),
        purpose,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );

  const result = await sendWhatsAppWelcomeIfEligible({
    db,
    uid,
    phone10: digits,
    displayName,
    purpose
  });

  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
