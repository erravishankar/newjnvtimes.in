'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getCourseBySlug } from '../../data/courses-catalog';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';

export async function enrollFreeCourseAction(courseId: string): Promise<{
  ok: boolean;
  error?: string;
  courseId?: string;
}> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return { ok: false, error: 'Please sign in to enroll.' };
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return { ok: false, error: 'Server configuration unavailable.' };
  }

  let uid = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    return { ok: false, error: 'Session expired. Please sign in again.' };
  }

  const cleanId = (courseId || '').trim().slice(0, 100);
  if (!cleanId) return { ok: false, error: 'Invalid course ID.' };

  const snap = await db.collection('courses').doc(cleanId).get();
  const staticCourse = !snap.exists ? getCourseBySlug(cleanId) : undefined;
  if (!snap.exists && !staticCourse) {
    return { ok: false, error: 'Course not found.' };
  }

  const price = snap.exists ? Number(snap.data()?.price ?? 0) : Number(staticCourse?.priceInr ?? 0);
  if (price > 0) {
    return { ok: false, error: 'Paid courses must be completed via PayU checkout.' };
  }

  const nowIso = new Date().toISOString();
  await db
    .collection('enrollments')
    .doc(`${uid}_${cleanId}`)
    .set(
      {
        userId: uid,
        courseId: cleanId,
        status: 'active',
        source: 'free',
        enrolledAt: nowIso,
        updatedAt: nowIso
      },
      { merge: true }
    );

  revalidatePath('/courses');
  revalidatePath(`/courses/${cleanId}`);
  revalidatePath('/student');
  return { ok: true, courseId: cleanId };
}
