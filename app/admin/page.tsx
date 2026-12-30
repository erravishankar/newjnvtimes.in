'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../components/AuthProvider';
import { signOutUser } from '../../lib/auth';
import {
  fetchAlumni,
  fetchNotices,
  fetchQuizzes,
  fetchResources,
  fetchSchools,
  fetchSubmissions,
  removeNotice,
  removeSubmission,
  setSubmissionStatus,
  type SubmissionDoc
} from '../../lib/firestore';

export default function AdminDashboardPage() {
  const { user, loading, isAdmin, openModal } = useAuth();
  const [counts, setCounts] = useState({ notices: 0, schools: 0, resources: 0, quizzes: 0, alumni: 0, pending: 0 });
  const [subs, setSubs] = useState<SubmissionDoc[]>([]);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');

  const refresh = async () => {
    const [n, s, r, q, a, sub] = await Promise.all([
      fetchNotices(), fetchSchools(), fetchResources(), fetchQuizzes(), fetchAlumni(), fetchSubmissions()
    ]);
    setCounts({
      notices: n.length,
      schools: s.length,
      resources: r.length,
      quizzes: q.length,
      alumni: a.length,
      pending: sub.filter((x) => x.status === 'pending').length
    });
    setSubs(sub);
  };

  useEffect(() => {
    if (user && isAdmin) {
      refresh();
    }
  }, [user, isAdmin]);

  if (loading) {
    return (
      <main className="page-shell">
        <div className="container max-w-lg">
          <div className="panel-card glass h-40 animate-pulse" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="page-shell">
        <div className="container max-w-md">
          <section className="panel-card glass p-8 text-center">
            <span className="badge badge-new mx-auto w-fit">Protected Admin Console</span>
            <h1 className="page-title text-3xl">Admin Sign-In Required</h1>
            <p className="panel-desc">Sign in with an allowlisted admin account to manage notices, schools, and submissions.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" className="btn btn-primary" onClick={() => openModal('signin')}>
                Sign In
              </button>
              <Link href="/admin/login" className="btn btn-ghost">Direct Login Page</Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="page-shell">
        <div className="container max-w-lg">
          <section className="panel-card glass p-8 text-center">
            <ShieldAlert size={36} className="mx-auto" style={{ color: 'var(--urgent)' }} />
            <h1 className="page-title text-2xl">Access Restricted</h1>
            <p className="panel-desc">
              Signed in as <strong>{user.email}</strong>, which is a standard member account.
              Admin CRUD is restricted to custom-claim admins or emails listed in{' '}
              <code>NEXT_PUBLIC_ADMIN_EMAILS</code>.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/resources" className="btn btn-primary btn-sm">Go to Resources</Link>
              <Link href="/contribute" className="btn btn-ghost btn-sm">Submit Campus News</Link>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => signOutUser()}>
                Sign Out
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const visibleSubs = subs.filter((x) => filter === 'all' || x.status === filter);

  return (
    <main className="page-shell">
      <div className="container flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="badge badge-verified">Admin: {user.email}</span>
            <h1 className="page-title mt-2 text-3xl">JNV Times Admin Console</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/seed" className="btn btn-primary btn-sm">Seed Data</Link>
            <Link href="/admin/backup" className="btn btn-ghost btn-sm">Backup JSON</Link>
            <button type="button" className="btn btn-amber btn-sm" onClick={() => signOutUser()}>Sign Out</button>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Object.entries(counts).map(([k, v]) => (
            <div key={k} className="modal-info-box">
              <span>{k}</span>
              <strong className="text-xl">{v}</strong>
            </div>
          ))}
        </div>

        <section className="panel-card glass">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="panel-title">Moderation Queue</h2>
            <div className="flex flex-wrap gap-2">
              {(['pending', 'approved', 'rejected', 'all'] as const).map((st) => (
                <button key={st} type="button" className={`btn btn-sm ${filter === st ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(st)}>
                  {st}
                </button>
              ))}
            </div>
          </div>
          {visibleSubs.map((s) => (
            <div key={s.id} className="modal-info-box flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="badge badge-neutral">{s.status}</span>
                <strong className="mt-1">{s.title}</strong>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.name} · {s.schoolName}</div>
              </div>
              <div className="flex gap-2">
                {s.status !== 'approved' ? (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setSubmissionStatus(s.id, 'approved').then(refresh)}>Approve</button>
                ) : null}
                {s.status !== 'rejected' ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSubmissionStatus(s.id, 'rejected').then(refresh)}>Reject</button>
                ) : null}
                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeSubmission(s.id).then(refresh)}>Delete</button>
              </div>
            </div>
          ))}
          {visibleSubs.length === 0 ? <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No {filter} submissions.</p> : null}
        </section>

        <div className="text-xs" style={{ color: 'var(--text-subtle)' }}>
          Quick delete helper wired for notices (`removeNotice` available: {typeof removeNotice === 'function' ? 'yes' : 'no'}).
        </div>
      </div>
    </main>
  );
}
