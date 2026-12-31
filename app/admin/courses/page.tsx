import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminCoursesClient, type AdminCourseRow } from '../../../components/AdminCoursesClient';
import { AdminNav } from '../../../components/AdminNav';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Courses Catalog | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin/courses' },
  robots: { index: false, follow: false }
};

export default async function AdminCoursesPage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/admin/courses');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <h1 className="page-title">Admin Courses Unavailable</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Firebase Admin SDK is not configured on this environment.
            </p>
          </section>
        </div>
      </main>
    );
  }

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    redirect('/login?next=/admin/courses');
  }

  if (decoded.admin !== true) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <span className="badge badge-amber w-fit">403 Forbidden</span>
            <h1 className="page-title">Admin Access Required</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Your account does not have the <code>admin: true</code> custom claim required to manage courses.
            </p>
            <Link href="/courses" className="btn btn-primary btn-sm w-fit min-h-[44px]">
              Browse Courses
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const snap = await db.collection('courses').orderBy('createdAt', 'desc').limit(200).get();
  const courses: AdminCourseRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      courseId: doc.id,
      title: String(d.title || doc.id),
      description: String(d.description || ''),
      price: Number(d.price || 0),
      active: d.active !== false,
      updatedAt: String(d.updatedAt || d.createdAt || '')
    };
  });

  const totalCourses = courses.length;
  const activeCount = courses.filter((c) => c.active).length;
  const inactiveCount = totalCourses - activeCount;

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <AdminNav />
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
          <h1 className="page-title">Admin Courses Catalog Management</h1>
          <p className="page-subtitle">
            Create courses, update authoritative INR prices used by PayU checkout, and toggle active status instantaneously.
          </p>
        </header>

        {/* Summary KPI Row */}
        <section className="grid gap-3 sm:grid-cols-3">
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Courses</span>
            <strong className="text-2xl">{totalCourses}</strong>
          </div>
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Active Count</span>
            <strong className="text-2xl" style={{ color: '#10b981' }}>{activeCount}</strong>
          </div>
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Inactive Count</span>
            <strong className="text-2xl" style={{ color: inactiveCount > 0 ? '#f59e0b' : 'inherit' }}>
              {inactiveCount}
            </strong>
          </div>
        </section>

        <AdminCoursesClient courses={courses} />
      </div>
    </main>
  );
}
