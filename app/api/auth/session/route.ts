import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '../../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

const SESSION_MAX_AGE_MS = 5 * 24 * 60 * 60 * 1000; // 5 days
const SESSION_MAX_AGE_SEC = Math.floor(SESSION_MAX_AGE_MS / 1000);

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { idToken?: string };
  const idToken = typeof body.idToken === 'string' ? body.idToken.trim() : '';
  if (!idToken) {
    return NextResponse.json(
      { ok: false, error: 'idToken_required' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const adminAuth = await getAdminAuth();
  if (!adminAuth || typeof adminAuth.createSessionCookie !== 'function') {
    return NextResponse.json(
      { ok: false, error: 'admin_sdk_unconfigured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const decoded = (await adminAuth.verifyIdToken(idToken)) as {
      uid: string;
      email?: string;
      name?: string;
    };
    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_MAX_AGE_MS
    });

    // Non-fatal user profile bootstrap for onboarding completeness & weekly reminders
    try {
      const db = await getAdminDb();
      if (db && decoded.uid) {
        const userRef = db.collection('users').doc(decoded.uid);
        const snap = await userRef.get();
        const nowIso = new Date().toISOString();
        const existing = snap.exists ? snap.data() || {} : {};
        await userRef.set(
          {
            uid: decoded.uid,
            email: typeof decoded.email === 'string' ? decoded.email : existing.email || null,
            displayName:
              existing.displayName ||
              (typeof decoded.name === 'string' && decoded.name.trim() ? decoded.name.trim() : null),
            emailRemindersOptIn:
              typeof existing.emailRemindersOptIn === 'boolean'
                ? existing.emailRemindersOptIn
                : true,
            createdAt: existing.createdAt || nowIso,
            lastLoginAt: nowIso,
            updatedAt: nowIso
          },
          { merge: true }
        );
      }
    } catch {
      // Non-fatal
    }
    const res = NextResponse.json(
      { ok: true },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
    res.cookies.set('__session', sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SEC
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'invalid_token' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json(
    { ok: true },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
  res.cookies.set('__session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  });
  return res;
}
