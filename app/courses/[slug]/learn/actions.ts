'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getCourseSeedBySlug } from '../../../../data/courseCatalog';
import { getCourseBySlug } from '../../../../data/courses-catalog';
import { getAdminAuth, getAdminDb } from '../../../../lib/firebase-admin';

export interface ToggleLessonResult {
  ok: boolean;
  error?: string;
  completedLessonIds?: string[];
  progressPercent?: number;
}

export async function toggleLessonCompleteAction(
  courseId: string,
  slug: string,
  lessonId: string,
  completed: boolean
): Promise<ToggleLessonResult> {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return { ok: false, error: 'Please sign in to save progress.' };
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return { ok: false, error: 'Server configuration unavailable.' };
  }

  let uid = '';
  let isAdmin = false;
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
    isAdmin = decoded.admin === true;
  } catch {
    return { ok: false, error: 'Session expired. Please sign in again.' };
  }

  const cleanCourseId = (courseId || '').trim().slice(0, 100);
  const cleanLessonId = (lessonId || '').trim().slice(0, 100);
  const cleanSlug = (slug || cleanCourseId).trim().slice(0, 100);
  if (!cleanCourseId || !cleanLessonId) {
    return { ok: false, error: 'Invalid course or lesson ID.' };
  }

  // Re-verify active enrollment (or admin bypass)
  if (!isAdmin) {
    const enrollSnap = await db
      .collection('enrollments')
      .doc(`${uid}_${cleanCourseId}`)
      .get();
    if (!enrollSnap.exists || String(enrollSnap.data?.()?.status || '') !== 'active') {
      return { ok: false, error: 'Active enrollment required.' };
    }
  }

  // Validate lessonId exists and count total lessons server-side
  const lessonsSnap = await db
    .collection(`courses/${cleanCourseId}/lessons`)
    .orderBy('order', 'asc')
    .limit(200)
    .get()
    .catch(() => ({ docs: [] }));

  let validLessonIds: string[] = lessonsSnap.docs.map((d) => d.id);
  if (validLessonIds.length === 0) {
    const seedCourse = getCourseSeedBySlug(cleanSlug) || getCourseSeedBySlug(cleanCourseId);
    const staticCourse = getCourseBySlug(cleanSlug) || getCourseBySlug(cleanCourseId);
    if (seedCourse) {
      validLessonIds = seedCourse.lessons.map((l) => l.id);
    } else if (staticCourse) {
      validLessonIds = staticCourse.syllabusEn.map((_, idx) => `lesson-${idx + 1}`);
    }
  }

  if (validLessonIds.length === 0 || !validLessonIds.includes(cleanLessonId)) {
    return { ok: false, error: 'Lesson not found in this course.' };
  }

  const totalLessons = validLessonIds.length;
  const nowIso = new Date().toISOString();
  const progressRef = db.collection('studentProgress').doc(`${uid}_${cleanCourseId}`);

  const txOutcome = await db.runTransaction(async (tx) => {
    const snap = await tx.get(progressRef);
    const prevList =
      snap.exists && Array.isArray(snap.data?.()?.completedLessonIds)
        ? (snap.data?.()?.completedLessonIds as unknown[]).map(String)
        : [];
    const validSet = new Set(validLessonIds);
    const currentSet = new Set(prevList.filter((id) => validSet.has(id)));

    if (completed) currentSet.add(cleanLessonId);
    else currentSet.delete(cleanLessonId);

    const nextIds = Array.from(currentSet);
    const progressPercent = Math.min(
      100,
      Math.max(0, Math.round((nextIds.length / totalLessons) * 100))
    );

    tx.set(
      progressRef,
      {
        userId: uid,
        courseId: cleanCourseId,
        completedLessonIds: nextIds,
        lastLessonId: cleanLessonId,
        progressPercent,
        updatedAt: nowIso
      },
      { merge: true }
    );

    return { completedLessonIds: nextIds, progressPercent };
  });

  revalidatePath(`/courses/${cleanSlug}/learn`);
  revalidatePath('/my-courses');

  return {
    ok: true,
    completedLessonIds: txOutcome.completedLessonIds,
    progressPercent: txOutcome.progressPercent
  };
}
