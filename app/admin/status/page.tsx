'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { onAuthStateChanged } from 'firebase/auth';
import { RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { clearJnvTimesCaches } from '../../../components/ServiceWorkerRegister';
import { auth, isFirebaseReady } from '../../../lib/firebase';
import { fetchNotices, fetchResources, fetchSchools, fetchSubmissions } from '../../../lib/firestore';
import { readEjnvStats, resetLocalEjnvStats, type EjnvAnalyticsState } from '../../../lib/ejnvAnalytics';
import { useLanguage } from '../../../app/components/LanguageProvider';
import { ModerationPackCard } from '../../../components/ModerationPackCard';

export default function AdminStatusPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [email, setEmail] = useState('');
  const [counts, setCounts] = useState({ notices: 0, schools: 0, resources: 0, pending: 0 });
  const [tutorOk, setTutorOk] = useState<boolean | null>(null);
  const [cacheMsg, setCacheMsg] = useState('');
  const [stats, setStats] = useState<EjnvAnalyticsState>({
    queries: 0,
    topicCounts: {},
    studyPlanGenerations: 0,
    pinnedCount: 0,
    lastUpdated: ''
  });

  useEffect(() => {
    setStats(readEjnvStats());

    fetch('/api/ejnv-tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'Class 6 pattern' })
    })
      .then((res) => setTutorOk(res.ok))
      .catch(() => setTutorOk(false));

    if (auth) {
      const unsub = onAuthStateChanged(auth, (u) => setEmail(u?.email || 'Not signed in'));
      Promise.all([fetchNotices(), fetchSchools(), fetchResources(), fetchSubmissions()]).then(
        ([n, s, r, sub]) => {
          setCounts({
            notices: n.length,
            schools: s.length,
            resources: r.length,
            pending: sub.filter((x) => x.status === 'pending').length
          });
        }
      );
      return () => unsub();
    }
  }, []);

  const topTopics = Object.entries(stats.topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <main className="page-shell">
      <div className="container max-w-3xl" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="panel-card glass">
          <span className={`badge w-fit ${isFirebaseReady ? 'badge-verified' : 'badge-amber'}`}>
            {isFirebaseReady ? 'Firebase Spark Ready (jnvtimes-in)' : 'Fallback Mode'}
          </span>
          <h1 className="page-title text-3xl">
            {isHi ? 'लॉन्च स्थिति (Launch Status)' : 'Launch Status'}
          </h1>
          <div className="modal-info-grid sm:grid-cols-4">
            <div className="modal-info-box"><span>notices</span><strong>{counts.notices}</strong></div>
            <div className="modal-info-box"><span>schools</span><strong>{counts.schools}</strong></div>
            <div className="modal-info-box"><span>resources</span><strong>{counts.resources}</strong></div>
            <div className="modal-info-box"><span>pending</span><strong>{counts.pending}</strong></div>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Auth: <strong>{email}</strong>
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/updates" className="btn btn-ghost btn-sm">/updates</Link>
            <Link href="/resources" className="btn btn-ghost btn-sm">/resources</Link>
            <Link href="/directory" className="btn btn-ghost btn-sm">/directory</Link>
            <Link href="/jnvst-prep" className="btn btn-ghost btn-sm">/jnvst-prep</Link>
            <Link href="/e-jnv" className="btn btn-primary btn-sm">/e-jnv</Link>
            <a href="/feed.xml" className="btn btn-primary btn-sm">/feed.xml</a>
            <a href="/sitemap.xml" className="btn btn-primary btn-sm">/sitemap.xml</a>
            <a href="/api/health" className="btn btn-amber btn-sm">/api/health</a>
          </div>
        </section>

        {/* Navo & Auth Readiness Diagnostics */}
        <section className="panel-card glass">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="panel-title">
              <Sparkles size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
              {isHi ? 'नवो (Navo) व Auth तैयारी' : 'Navo & Auth Readiness'}
            </h2>
            <span className={`badge ${tutorOk ? 'badge-verified' : tutorOk === false ? 'badge-amber' : 'badge-neutral'}`}>
              {tutorOk
                ? isHi
                  ? '/api/ejnv-tutor: सक्रिय'
                  : '/api/ejnv-tutor: Healthy'
                : tutorOk === false
                  ? isHi
                    ? 'लोकल फ़ॉलबैक मोड'
                    : 'Local Fallback Mode'
                  : isHi
                    ? 'जाँच जारी…'
                    : 'Checking…'}
            </span>
          </div>

          <div className="modal-info-grid sm:grid-cols-3">
            <div className="modal-info-box">
              <span>{isHi ? 'लोकल प्रश्न' : 'Local Queries'}</span>
              <strong>{stats.queries}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'अध्ययन प्लान' : 'Plans Generated'}</span>
              <strong>{stats.studyPlanGenerations}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'सेव किए नोट्स' : 'Pinned Notes'}</span>
              <strong>{stats.pinnedCount}</strong>
            </div>
          </div>

          {topTopics.length ? (
            <div className="flex flex-wrap gap-1.5 text-xs">
              {topTopics.map(([topic, cnt]) => (
                <span key={topic} className="badge badge-neutral">
                  {topic}: {cnt}
                </span>
              ))}
            </div>
          ) : null}

          <div className="eligibility-result verify text-xs leading-relaxed">
            <strong className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} />
              {isHi ? 'डोमेन व परिनियोजन जाँचसूची' : 'Domain & Deployment Checklist'}
            </strong>
            <span>
              {isHi
                ? '1) Firebase Console → Authentication → Settings → Authorized domains में jnvtimes.in और www.jnvtimes.in जोड़ना सुनिश्चित करें (Email/Password और Google पहले से jnvtimes-in पर सक्षम हैं)।'
                : '1) Confirm jnvtimes.in and www.jnvtimes.in are added under Firebase Console → Authentication → Settings → Authorized domains (Email/Password and Google providers are already enabled on jnvtimes-in).'}
            </span>
            <span>
              {isHi
                ? '2) Antigravity/Vercel से डिप्लॉय करते समय GitHub Codespace प्रीव्यू टैब बंद रहने दें।'
                : '2) Keep the stopped GitHub Codespace preview tab untouched when deploying via Antigravity/Vercel.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setStats(resetLocalEjnvStats())}
            >
              {isHi ? 'लोकल आँकड़े रीसेट करें' : 'Reset Local Stats'}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={async () => {
                const count = await clearJnvTimesCaches();
                setCacheMsg(
                  isHi
                    ? `ब्राउज़र कैश साफ़ हुआ (${count} बकेट) — नवीनतम डेटा लोड होगा।`
                    : `Cleared ${count} browser cache bucket(s) and refreshed Service Worker.`
                );
                setTimeout(() => setCacheMsg(''), 3500);
              }}
            >
              <RefreshCw size={13} />
              {isHi ? 'कैश रीफ़्रेश / साफ़ करें' : 'Refresh / Clear Cache'}
            </button>
            {cacheMsg ? (
              <span className="text-xs" style={{ color: 'var(--verified)' }}>
                {cacheMsg}
              </span>
            ) : null}
          </div>
        </section>

        <ModerationPackCard />
      </div>
    </main>
  );
}
