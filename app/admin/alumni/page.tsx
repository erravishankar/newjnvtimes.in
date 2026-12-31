import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminAlumniQueue, type PendingAlumniRow } from '../../../components/AdminAlumniQueue';
import { AdminNav } from '../../../components/AdminNav';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Alumni Moderation | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin/alumni' },
  robots: { index: false, follow: false }
};

export default async function AdminAlumniPage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/admin/alumni');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <h1 className="page-title">Admin Alumni Unavailable</h1>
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
    redirect('/login?next=/admin/alumni');
  }

  if (decoded.admin !== true) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <span className="badge badge-amber w-fit">403 Forbidden</span>
            <h1 className="page-title">Admin Access Required</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Your account does not have the <code>admin: true</code> custom claim required to moderate alumni profiles.
            </p>
            <Link href="/alumni" className="btn btn-primary btn-sm w-fit min-h-[44px]">
              Back to Alumni Portal
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const snap = await db
    .collection('alumniProfiles')
    .where('status', '==', 'pending')
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get();

  const rows: PendingAlumniRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      profileId: doc.id,
      fullName: String(d.fullName || 'Alumnus'),
      jnvName: String(d.jnvName || 'JNV'),
      passoutYear: Number(d.passoutYear || 0),
      currentRole: String(d.currentRole || ''),
      organization: String(d.organization || ''),
      city: String(d.city || ''),
      mentorshipAvailable: Boolean(d.mentorshipAvailable),
      mentorshipTopics: Array.isArray(d.mentorshipTopics) ? d.mentorshipTopics.map(String) : [],
      linkedinUrl: String(d.linkedinUrl || ''),
      shortBio: String(d.shortBio || ''),
      createdAt: String(d.createdAt || '')
    };
  });

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <AdminNav />
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
          <h1 className="page-title">Admin Alumni Moderation Queue</h1>
          <p className="page-subtitle">
            Review pending JNV alumni &amp; mentorship applications before publishing to the public directory.
          </p>
        </header>
        <AdminAlumniQueue rows={rows} />
      </div>
    </main>
  );
}
