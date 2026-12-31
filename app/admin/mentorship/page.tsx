import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  AdminMentorshipQueue,
  type MentorshipAdminRow
} from '../../../components/AdminMentorshipQueue';
import { AdminNav } from '../../../components/AdminNav';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Mentorship Requests | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin/mentorship' },
  robots: { index: false, follow: false }
};

export default async function AdminMentorshipPage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/admin/mentorship');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <h1 className="page-title">Admin Mentorship Unavailable</h1>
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
    redirect('/login?next=/admin/mentorship');
  }

  if (decoded.admin !== true) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <span className="badge badge-amber w-fit">403 Forbidden</span>
            <h1 className="page-title">Admin Access Required</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Your account does not have the <code>admin: true</code> custom claim required to moderate mentorship requests.
            </p>
            <Link href="/alumni" className="btn btn-primary btn-sm w-fit min-h-[44px]">
              Back to Alumni Portal
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const snap = await db.collection('mentorshipRequests').orderBy('createdAt', 'desc').limit(100).get();
  const rows: MentorshipAdminRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      requestId: doc.id,
      alumniName: String(d.alumniName || 'Alumnus'),
      alumniUserId: String(d.alumniUserId || ''),
      studentUserId: String(d.studentUserId || ''),
      topic: String(d.topic || 'General'),
      message: String(d.message || ''),
      status: String(d.status || 'pending'),
      createdAt: String(d.createdAt || '')
    };
  });

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <AdminNav />
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
          <h1 className="page-title">Admin Mentorship Requests</h1>
          <p className="page-subtitle">
            Monitor and moderate student mentorship requests without exposing private contact details.
          </p>
        </header>
        <AdminMentorshipQueue rows={rows} />
      </div>
    </main>
  );
}
