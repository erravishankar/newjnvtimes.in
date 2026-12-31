'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

const COURSE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type CourseActionResult =
  | { ok: true; courseId: string; price?: number; active?: boolean }
  | {
      ok: false;
      reason:
        | 'unauthorized'
        | 'forbidden'
        | 'admin_sdk_unconfigured'
        | 'invalid_course_id'
        | 'invalid_title'
        | 'invalid_price'
        | 'duplicate_course'
        | 'course_not_found';
      httpStatus: 400 | 401 | 403 | 404 | 409 | 503;
    };

async function requireAdminSession(): Promise<
  | { ok: true; uid: string; db: NonNullable<Awaited<ReturnType<typeof getAdminDb>>> }
  | {
      ok: false;
      reason: 'unauthorized' | 'forbidden' | 'admin_sdk_unconfigured';
      httpStatus: 401 | 403 | 503;
    }
> {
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

  return { ok: true, uid: decoded.uid, db };
}

function slugifyCourseId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 80);
}

export async function createCourseAction(formData: FormData): Promise<CourseActionResult> {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth;

  const courseId = slugifyCourseId(String(formData.get('courseId') || ''));
  if (!courseId || !COURSE_SLUG_RE.test(courseId) || courseId.length < 3) {
    return { ok: false, reason: 'invalid_course_id', httpStatus: 400 };
  }

  const title = String(formData.get('title') || '').trim().slice(0, 120);
  if (title.length < 3) {
    return { ok: false, reason: 'invalid_title', httpStatus: 400 };
  }

  const price = Number(formData.get('price'));
  if (!Number.isFinite(price) || price <= 0) {
    return { ok: false, reason: 'invalid_price', httpStatus: 400 };
  }

  const description = String(formData.get('description') || '').trim().slice(0, 500);

  const ref = auth.db.collection('courses').doc(courseId);
  const existing = await ref.get();
  if (existing.exists) {
    return { ok: false, reason: 'duplicate_course', httpStatus: 409 };
  }

  const nowIso = new Date().toISOString();
  const safePrice = Number(price.toFixed(2));
  await ref.set({
    title,
    description,
    price: safePrice,
    active: true,
    createdAt: nowIso,
    updatedAt: nowIso,
    updatedBy: auth.uid
  });

  revalidatePath('/admin/courses');
  revalidatePath('/');
  return { ok: true, courseId, price: safePrice, active: true };
}

export async function updateCoursePriceAction(
  courseId: string,
  price: number
): Promise<CourseActionResult> {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth;

  const cleanId = slugifyCourseId(courseId || '');
  if (!cleanId || !COURSE_SLUG_RE.test(cleanId)) {
    return { ok: false, reason: 'invalid_course_id', httpStatus: 400 };
  }

  const numPrice = Number(price);
  if (!Number.isFinite(numPrice) || numPrice <= 0) {
    return { ok: false, reason: 'invalid_price', httpStatus: 400 };
  }

  const ref = auth.db.collection('courses').doc(cleanId);
  const existing = await ref.get();
  if (!existing.exists) {
    return { ok: false, reason: 'course_not_found', httpStatus: 404 };
  }

  const safePrice = Number(numPrice.toFixed(2));
  const nowIso = new Date().toISOString();
  await ref.set(
    {
      price: safePrice,
      updatedAt: nowIso,
      updatedBy: auth.uid
    },
    { merge: true }
  );

  revalidatePath('/admin/courses');
  revalidatePath(`/checkout/${cleanId}`);
  return { ok: true, courseId: cleanId, price: safePrice };
}

export async function toggleCourseActiveAction(
  courseId: string,
  nextActive: boolean
): Promise<CourseActionResult> {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth;

  const cleanId = slugifyCourseId(courseId || '');
  if (!cleanId || !COURSE_SLUG_RE.test(cleanId)) {
    return { ok: false, reason: 'invalid_course_id', httpStatus: 400 };
  }

  const ref = auth.db.collection('courses').doc(cleanId);
  const existing = await ref.get();
  if (!existing.exists) {
    return { ok: false, reason: 'course_not_found', httpStatus: 404 };
  }

  const nowIso = new Date().toISOString();
  await ref.set(
    {
      active: Boolean(nextActive),
      updatedAt: nowIso,
      updatedBy: auth.uid
    },
    { merge: true }
  );

  revalidatePath('/admin/courses');
  revalidatePath(`/checkout/${cleanId}`);
  return { ok: true, courseId: cleanId, active: Boolean(nextActive) };
}

async function recomputeCourseLessonStats(
  db: NonNullable<Awaited<ReturnType<typeof getAdminDb>>>,
  courseId: string
) {
  const snap = await db
    .collection(`courses/${courseId}/lessons`)
    .orderBy('order', 'asc')
    .limit(200)
    .get();
  const lessonsCount = snap.docs.length;
  const durationMinutes = snap.docs.reduce(
    (s, d) => s + Number(d.data()?.durationMinutes || 10),
    0
  );
  await db
    .collection('courses')
    .doc(courseId)
    .set(
      {
        lessonsCount,
        durationMinutes,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
}

export async function upsertLessonAction(formData: FormData): Promise<{
  ok: boolean;
  error?: string;
  lessonId?: string;
}> {
  const auth = await requireAdminSession();
  if (!auth.ok) return { ok: false, error: auth.reason };

  const courseId = slugifyCourseId(String(formData.get('courseId') || ''));
  const rawLessonId = slugifyCourseId(String(formData.get('lessonId') || ''));
  const title = String(formData.get('title') || '').trim().slice(0, 120);
  const moduleTitle = String(formData.get('moduleTitle') || 'Module 1').trim().slice(0, 100);
  const type = String(formData.get('type') || 'article').toLowerCase();
  const durationMinutes = Math.max(1, Math.min(300, Math.floor(Number(formData.get('durationMinutes')) || 15)));
  const order = Math.max(1, Math.floor(Number(formData.get('order')) || 1));
  const isPreview = formData.get('isPreview') === 'on';
  const videoUrl = String(formData.get('videoUrl') || '').trim();
  const pdfUrl = String(formData.get('pdfUrl') || '').trim();
  const contentMarkdown = String(formData.get('contentMarkdown') || '').trim();

  if (!courseId || !COURSE_SLUG_RE.test(courseId)) {
    return { ok: false, error: 'Invalid courseId.' };
  }
  if (title.length < 3) {
    return { ok: false, error: 'Lesson title must be at least 3 characters.' };
  }
  const lessonId = rawLessonId || slugifyCourseId(title);
  if (!lessonId || !COURSE_SLUG_RE.test(lessonId)) {
    return { ok: false, error: 'Invalid lessonId.' };
  }
  if (videoUrl && !videoUrl.startsWith('https://')) {
    return { ok: false, error: 'Video URL must start with https://' };
  }
  if (pdfUrl && !pdfUrl.startsWith('https://')) {
    return { ok: false, error: 'PDF URL must start with https://' };
  }

  const nowIso = new Date().toISOString();
  await auth.db
    .collection(`courses/${courseId}/lessons`)
    .doc(lessonId)
    .set(
      {
        id: lessonId,
        order,
        title,
        moduleTitle,
        type: type === 'video' || type === 'pdf' ? type : 'article',
        duration: `${durationMinutes} min`,
        durationMinutes,
        isPreview,
        ...(videoUrl ? { videoUrl } : {}),
        ...(pdfUrl ? { pdfUrl } : {}),
        content: contentMarkdown,
        contentMarkdown,
        updatedAt: nowIso,
        updatedBy: auth.uid
      },
      { merge: true }
    );

  await recomputeCourseLessonStats(auth.db, courseId);
  revalidatePath('/courses');
  revalidatePath(`/courses/${courseId}`);
  revalidatePath(`/courses/${courseId}/learn`);
  revalidatePath(`/admin/courses/${courseId}/lessons`);

  return { ok: true, lessonId };
}

export async function toggleLessonPreviewAction(
  courseId: string,
  lessonId: string,
  nextPreview: boolean
): Promise<{ ok: boolean; error?: string }> {
  const auth = await requireAdminSession();
  if (!auth.ok) return { ok: false, error: auth.reason };

  const cleanCourseId = slugifyCourseId(courseId);
  const cleanLessonId = slugifyCourseId(lessonId);
  if (!cleanCourseId || !cleanLessonId) {
    return { ok: false, error: 'Missing courseId or lessonId.' };
  }

  await auth.db
    .collection(`courses/${cleanCourseId}/lessons`)
    .doc(cleanLessonId)
    .set(
      {
        isPreview: Boolean(nextPreview),
        updatedAt: new Date().toISOString(),
        updatedBy: auth.uid
      },
      { merge: true }
    );

  revalidatePath(`/courses/${cleanCourseId}`);
  revalidatePath(`/courses/${cleanCourseId}/learn`);
  revalidatePath(`/admin/courses/${cleanCourseId}/lessons`);
  return { ok: true };
}

export async function deleteLessonAction(
  courseId: string,
  lessonId: string
): Promise<{ ok: boolean; error?: string }> {
  const auth = await requireAdminSession();
  if (!auth.ok) return { ok: false, error: auth.reason };

  const cleanCourseId = slugifyCourseId(courseId);
  const cleanLessonId = slugifyCourseId(lessonId);
  if (!cleanCourseId || !cleanLessonId) {
    return { ok: false, error: 'Missing courseId or lessonId.' };
  }

  await auth.db
    .collection(`courses/${cleanCourseId}/lessons`)
    .doc(cleanLessonId)
    .set({ deleted: true, active: false, updatedAt: new Date().toISOString() }, { merge: true });

  await recomputeCourseLessonStats(auth.db, cleanCourseId);
  revalidatePath(`/courses/${cleanCourseId}`);
  revalidatePath(`/courses/${cleanCourseId}/learn`);
  revalidatePath(`/admin/courses/${cleanCourseId}/lessons`);
  return { ok: true };
}
