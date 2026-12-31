import { NextResponse } from 'next/server';
import { getAdminAuth } from '../../../../lib/firebase-admin';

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
    await adminAuth.verifyIdToken(idToken);
    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_MAX_AGE_MS
    });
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
