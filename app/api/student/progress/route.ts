import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '../../../../lib/firebase-admin';
import {
  isPlainObject,
  sanitizeBookmarks,
  sanitizeProgressMap,
  sanitizeTargetExam
} from '../../../../lib/student-progress';

export const dynamic = 'force-dynamic';

async function authenticateStudent(): Promise<
  | { ok: true; uid: string; db: NonNullable<Awaited<ReturnType<typeof getAdminDb>>> }
  | { ok: false; response: NextResponse }
> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: 'unauthorized' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      )
    };
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: 'admin_sdk_unconfigured' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      )
    };
  }

  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    return { ok: true, uid: decoded.uid, db };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: 'unauthorized' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      )
    };
  }
}

export async function GET() {
  const auth = await authenticateStudent();
  if (!auth.ok) return auth.response;

  const snap = await auth.db.collection('studentProgress').doc(auth.uid).get();
  const data = snap.exists ? snap.data() || {} : {};
  const progress = sanitizeProgressMap(data.progress);
  const targetExam = sanitizeTargetExam(data.targetExam);
  const bookmarks = sanitizeBookmarks(data.bookmarks);
  const updatedAt = typeof data.updatedAt === 'string' ? data.updatedAt : null;

  return NextResponse.json(
    { progress, targetExam, bookmarks, updatedAt },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: Request) {
  const auth = await authenticateStudent();
  if (!auth.ok) return auth.response;

  let body: { progress?: unknown; targetExam?: unknown; bookmarks?: unknown };
  try {
    body = (await req.json()) as {
      progress?: unknown;
      targetExam?: unknown;
      bookmarks?: unknown;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: 'invalid_json' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (!isPlainObject(body?.progress)) {
    return NextResponse.json(
      { ok: false, error: 'invalid_progress_map' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const progress = sanitizeProgressMap(body.progress);
  const targetExam =
    body.targetExam !== undefined ? sanitizeTargetExam(body.targetExam) : undefined;
  const bookmarks =
    body.bookmarks !== undefined ? sanitizeBookmarks(body.bookmarks) : undefined;
  const updatedAt = new Date().toISOString();

  await auth.db.collection('studentProgress').doc(auth.uid).set(
    {
      userId: auth.uid,
      progress,
      ...(targetExam !== undefined ? { targetExam } : {}),
      ...(bookmarks !== undefined ? { bookmarks } : {}),
      updatedAt
    },
    { merge: true }
  );

  return NextResponse.json(
    { ok: true, updatedAt },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
