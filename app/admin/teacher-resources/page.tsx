import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  AdminTeacherResourcesQueue,
  type PendingTeacherResourceRow
} from '../../../components/AdminTeacherResourcesQueue';
import { AdminNav } from '../../../components/AdminNav';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Teacher Resources Moderation | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin/teacher-resources' },
  robots: { index: false, follow: false }
};

export default async function AdminTeacherResourcesPage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/admin/teacher-resources');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <h1 className="page-title">Admin Teacher Resources Unavailable</h1>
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
    redirect('/login?next=/admin/teacher-resources');
  }

  if (decoded.admin !== true) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <span className="badge badge-amber w-fit">403 Forbidden</span>
            <h1 className="page-title">Admin Access Required</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Your account does not have the <code>admin: true</code> custom claim required to moderate teacher resources.
            </p>
            <Link href="/teacher" className="btn btn-primary btn-sm w-fit min-h-[44px]">
              Back to Teacher Portal
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const snap = await db
    .collection('teacherResources')
    .where('status', '==', 'pending')
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get();

  const rows: PendingTeacherResourceRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      resourceId: doc.id,
      title: String(d.title || 'Untitled Resource'),
      subject: String(d.subject || ''),
      examCategory: String(d.examCategory || 'General'),
      resourceType: String(d.resourceType || 'Notes'),
      resourceUrl: String(d.resourceUrl || ''),
      teacherName: String(d.teacherName || 'Educator'),
      schoolOrAffiliation: String(d.schoolOrAffiliation || ''),
      description: String(d.description || ''),
      createdAt: String(d.createdAt || '')
    };
  });

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <AdminNav />
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
          <h1 className="page-title">Admin Teacher Resources Queue</h1>
          <p className="page-subtitle">
            Review pending lesson plans, question banks, and HTTPS study links before publishing to /teacher.
          </p>
        </header>
        <AdminTeacherResourcesQueue rows={rows} />
      </div>
    </main>
  );
}
