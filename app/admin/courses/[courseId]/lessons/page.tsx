import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import {
  AdminLessonsClient,
  type AdminLessonRow
} from '../../../../../components/AdminLessonsClient';
import { getCourseSeedBySlug } from '../../../../../data/courseCatalog';
import { getAdminDb } from '../../../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Course Lessons | JNV Times' },
  robots: { index: false, follow: false }
};

type Params = Promise<{ courseId: string }>;

export default async function AdminCourseLessonsPage({ params }: { params: Params }) {
  const { courseId } = await params;
  const cleanId = decodeURIComponent(courseId || '').trim();

  const db = await getAdminDb();
  const snap = db
    ? await db
        .collection(`courses/${cleanId}/lessons`)
        .orderBy('order', 'asc')
        .limit(200)
        .get()
        .catch(() => ({ docs: [] }))
    : { docs: [] };

  let lessons: AdminLessonRow[] = snap.docs
    .filter((doc) => doc.data()?.deleted !== true)
    .map((doc, idx) => {
      const d = doc.data() || {};
      return {
        id: doc.id,
        order: Number(d.order ?? idx + 1),
        title: String(d.title || doc.id),
        moduleTitle: String(d.moduleTitle || 'Module 1'),
        type: String(d.type || 'article'),
        durationMinutes: Number(d.durationMinutes || 15),
        isPreview: Boolean(d.isPreview)
      };
    });

  const seedCourse = getCourseSeedBySlug(cleanId);
  if (lessons.length === 0 && seedCourse) {
    lessons = seedCourse.lessons.map((l) => ({
      id: l.id,
      order: l.order,
      title: l.title,
      moduleTitle: l.moduleTitle,
      type: l.type,
      durationMinutes: l.durationMinutes,
      isPreview: l.isPreview
    }));
  }

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <Link href="/admin/courses" className="btn btn-ghost btn-sm inline-flex items-center gap-1">
            <ChevronLeft size={14} />
            <span>Back to Courses</span>
          </Link>
        </div>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Course Curriculum</span>
          <h1 className="page-title">Lessons Manager: {seedCourse?.title || cleanId}</h1>
          <p className="page-subtitle">
            Add, edit, toggle free previews, or archive lessons for <code>{cleanId}</code>.
          </p>
        </header>

        <AdminLessonsClient courseId={cleanId} lessons={lessons} />
      </div>
    </main>
  );
}
