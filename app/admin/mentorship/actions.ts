'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export type MentorshipModerationResult =
  | { ok: true; requestId: string; status: 'approved' | 'rejected' | 'resolved' }
  | {
      ok: false;
      reason:
        | 'unauthorized'
        | 'forbidden'
        | 'admin_sdk_unconfigured'
        | 'invalid_request_id'
        | 'invalid_status'
        | 'request_not_found';
      httpStatus: 400 | 401 | 403 | 404 | 503;
    };

export async function reviewMentorshipRequestAction(
  requestId: string,
  nextStatus: 'approved' | 'rejected' | 'resolved'
): Promise<MentorshipModerationResult> {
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

  const cleanId = (requestId || '').trim();
  if (!cleanId || !/^[a-zA-Z0-9_-]{3,128}$/.test(cleanId)) {
    return { ok: false, reason: 'invalid_request_id', httpStatus: 400 };
  }

  if (nextStatus !== 'approved' && nextStatus !== 'rejected' && nextStatus !== 'resolved') {
    return { ok: false, reason: 'invalid_status', httpStatus: 400 };
  }

  const ref = db.collection('mentorshipRequests').doc(cleanId);
  const snap = await ref.get();
  if (!snap.exists) {
    return { ok: false, reason: 'request_not_found', httpStatus: 404 };
  }

  const nowIso = new Date().toISOString();
  await ref.set(
    {
      status: nextStatus,
      reviewedByAdminUid: decoded.uid,
      reviewedAt: nowIso,
      updatedAt: nowIso
    },
    { merge: true }
  );

  revalidatePath('/admin/mentorship');
  return { ok: true, requestId: cleanId, status: nextStatus };
}
