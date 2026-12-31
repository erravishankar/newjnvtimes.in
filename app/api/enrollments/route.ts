import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return NextResponse.json(
      { ok: true, signedIn: false, courseIds: [] },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json(
      { ok: true, signedIn: false, courseIds: [] },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let uid = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    return NextResponse.json(
      { ok: true, signedIn: false, courseIds: [] },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const snap = await db
    .collection('enrollments')
    .where('userId', '==', uid)
    .where('status', '==', 'active')
    .limit(100)
    .get()
    .catch(() => ({ docs: [] }));

  const courseIds = snap.docs
    .map((doc) => String(doc.data()?.courseId || ''))
    .filter(Boolean);

  return NextResponse.json(
    { ok: true, signedIn: true, courseIds },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
