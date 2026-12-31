'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export type ReviewTeacherResourceResult =
  | { ok: true; resourceId: string; status: 'approved' | 'rejected' }
  | {
      ok: false;
      reason:
        | 'unauthorized'
        | 'forbidden'
        | 'admin_sdk_unconfigured'
        | 'invalid_resource_id'
        | 'invalid_status'
        | 'resource_not_found';
      httpStatus: 400 | 401 | 403 | 404 | 503;
    };

export async function reviewTeacherResourceAction(
  resourceId: string,
  nextStatus: 'approved' | 'rejected'
): Promise<ReviewTeacherResourceResult> {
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

  const cleanId = (resourceId || '').trim();
  if (!cleanId || !/^[a-zA-Z0-9_-]{3,128}$/.test(cleanId)) {
    return { ok: false, reason: 'invalid_resource_id', httpStatus: 400 };
  }

  if (nextStatus !== 'approved' && nextStatus !== 'rejected') {
    return { ok: false, reason: 'invalid_status', httpStatus: 400 };
  }

  const ref = db.collection('teacherResources').doc(cleanId);
  const snap = await ref.get();
  if (!snap.exists) {
    return { ok: false, reason: 'resource_not_found', httpStatus: 404 };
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

  revalidatePath('/admin/teacher-resources');
  revalidatePath('/teacher');

  return { ok: true, resourceId: cleanId, status: nextStatus };
}
