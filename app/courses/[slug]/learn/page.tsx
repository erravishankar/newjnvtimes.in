import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import {
  CoursePlayerClient,
  type PlayerLessonItem
} from '../../../../components/CoursePlayerClient';
import { getCourseSeedBySlug } from '../../../../data/courseCatalog';
import { getCourseBySlug } from '../../../../data/courses-catalog';
import { getAdminAuth, getAdminDb } from '../../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Course Player | JNV Times' },
  robots: { index: false, follow: false }
};

type Params = Promise<{ slug: string }>;

export default async function CourseLearnPage({ params }: { params: Params }) {
  const { slug } = await params;
  const cleanSlug = decodeURIComponent(slug || '').trim();
  if (!cleanSlug) notFound();

  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect(`/login?next=${encodeURIComponent(`/courses/${cleanSlug}/learn`)}`);
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    redirect(`/login?next=${encodeURIComponent(`/courses/${cleanSlug}/learn`)}`);
  }

  let uid = '';
  let isAdmin = false;
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
    isAdmin = decoded.admin === true;
  } catch {
    redirect(`/login?next=${encodeURIComponent(`/courses/${cleanSlug}/learn`)}`);
  }

  // Resolve course from Firestore or static catalog/seed fallback
  const courseSnap = await db.collection('courses').doc(cleanSlug).get();
  const staticCourse = getCourseBySlug(cleanSlug);
  const seedCourse = getCourseSeedBySlug(cleanSlug);
  if (!courseSnap.exists && !staticCourse && !seedCourse) {
    notFound();
  }

  const courseData = courseSnap.exists ? courseSnap.data() || {} : {};
  if (courseSnap.exists && courseData.active === false) {
    notFound();
  }

  const courseId = courseSnap.exists ? courseSnap.id : cleanSlug;
  const courseTitle = String(
    courseData.title || seedCourse?.title || staticCourse?.titleEn || courseId
  );

  // Strict zero-trust enrollment guard
  if (!isAdmin) {
    const enrollSnap = await db
      .collection('enrollments')
      .doc(`${uid}_${courseId}`)
      .get();
    if (!enrollSnap.exists || String(enrollSnap.data?.()?.status || '') !== 'active') {
      redirect(`/courses/${encodeURIComponent(cleanSlug)}?error=not_enrolled`);
    }
  }

  const [lessonsSnap, progressSnap] = await Promise.all([
    db
      .collection(`courses/${courseId}/lessons`)
      .orderBy('order', 'asc')
      .limit(200)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('studentProgress')
      .doc(`${uid}_${courseId}`)
      .get()
      .catch(() => null)
  ]);

  let lessons: PlayerLessonItem[] = lessonsSnap.docs.map((doc, idx) => {
    const d = doc.data() || {};
    const rawType = String(d.type || 'article').toLowerCase();
    const type: PlayerLessonItem['type'] =
      rawType === 'video' || rawType === 'pdf' ? rawType : 'article';
    return {
      id: doc.id,
      order: Number(d.order ?? idx + 1),
      title: String(d.title || `Lesson ${idx + 1}`),
      type,
      duration: String(d.duration || '10 min'),
      videoUrl: typeof d.videoUrl === 'string' ? d.videoUrl : undefined,
      pdfUrl: typeof d.pdfUrl === 'string' ? d.pdfUrl : undefined,
      content: typeof d.content === 'string' ? d.content : undefined
    };
  });

  if (lessons.length === 0 && seedCourse) {
    lessons = seedCourse.lessons.map((l) => ({
      id: l.id,
      order: l.order,
      title: l.title,
      type: l.type,
      duration: `${l.durationMinutes} min`,
      videoUrl: l.videoUrl,
      pdfUrl: l.pdfUrl,
      content: l.contentMarkdown
    }));
  } else if (lessons.length === 0 && staticCourse) {
    lessons = staticCourse.syllabusEn.map((topic, idx) => ({
      id: `lesson-${idx + 1}`,
      order: idx + 1,
      title: topic,
      type: 'article',
      duration: '15 min',
      content: `${staticCourse.titleEn} — Module ${idx + 1}: ${topic}. Review key formulas, practice PYQs, and mark this lesson complete to track your progress.`
    }));
  }

  const progData = progressSnap && progressSnap.exists ? progressSnap.data?.() || {} : {};
  const completedIds = Array.isArray(progData.completedLessonIds)
    ? progData.completedLessonIds.map(String)
    : [];
  const lastLessonId = typeof progData.lastLessonId === 'string' ? progData.lastLessonId : '';

  return (
    <main className="page-shell">
      <div className="container">
        <CoursePlayerClient
          courseId={courseId}
          courseSlug={cleanSlug}
          courseTitle={courseTitle}
          lessons={lessons}
          initialCompletedIds={completedIds}
          initialLastLessonId={lastLessonId}
        />
      </div>
    </main>
  );
}
