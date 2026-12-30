'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseReady } from '../../../lib/firebase';
import { fetchNotices, fetchResources, fetchSchools, fetchSubmissions } from '../../../lib/firestore';

export default function AdminStatusPage() {
  const [email, setEmail] = useState('');
  const [counts, setCounts] = useState({ notices: 0, schools: 0, resources: 0, pending: 0 });

  useEffect(() => {
    if (auth) {
      const unsub = onAuthStateChanged(auth, (u) => setEmail(u?.email || 'Not signed in'));
      Promise.all([fetchNotices(), fetchSchools(), fetchResources(), fetchSubmissions()]).then(([n, s, r, sub]) => {
        setCounts({
          notices: n.length,
          schools: s.length,
          resources: r.length,
          pending: sub.filter((x) => x.status === 'pending').length
        });
      });
      return () => unsub();
    }
  }, []);

  return (
    <main className="page-shell">
      <div className="container max-w-3xl">
        <section className="panel-card glass">
          <span className={`badge w-fit ${isFirebaseReady ? 'badge-verified' : 'badge-amber'}`}>
            {isFirebaseReady ? 'Firebase Spark Ready (jnvtimes-in)' : 'Fallback Mode'}
          </span>
          <h1 className="page-title text-3xl">Launch Status</h1>
          <div className="modal-info-grid sm:grid-cols-4">
            <div className="modal-info-box"><span>notices</span><strong>{counts.notices}</strong></div>
            <div className="modal-info-box"><span>schools</span><strong>{counts.schools}</strong></div>
            <div className="modal-info-box"><span>resources</span><strong>{counts.resources}</strong></div>
            <div className="modal-info-box"><span>pending</span><strong>{counts.pending}</strong></div>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Auth: <strong>{email}</strong></p>
          <div className="flex flex-wrap gap-2">
            <Link href="/updates" className="btn btn-ghost btn-sm">/updates</Link>
            <Link href="/resources" className="btn btn-ghost btn-sm">/resources</Link>
            <Link href="/directory" className="btn btn-ghost btn-sm">/directory</Link>
            <a href="/feed.xml" className="btn btn-primary btn-sm">/feed.xml</a>
            <a href="/sitemap.xml" className="btn btn-primary btn-sm">/sitemap.xml</a>
            <a href="/api/health" className="btn btn-amber btn-sm">/api/health</a>
          </div>
        </section>
      </div>
    </main>
  );
}
