import Link from 'next/link';
import { fetchAlumni, fetchNotices, fetchResources, fetchSchools } from '../lib/firestore';
import { AdUnit } from '../components/AdUnit';

export const revalidate = 300;

export default async function HomePage() {
  const [notices, schools, resources, alumni] = await Promise.all([
    fetchNotices(),
    fetchSchools(),
    fetchResources(),
    fetchAlumni()
  ]);

  const ticker = [...notices, ...notices];

  return (
    <main className="page-shell">
      <div className="container flex flex-col gap-14">
        {/* Hero */}
        <section className="flex flex-col items-center gap-5 pt-4 text-center">
          <span className="badge badge-new">Independent Navodaya Hub · 8 NVS Regions · 648+ JNVs</span>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            The Pulse of Every <span className="text-gradient">Navodayan</span>
          </h1>
          <p className="max-w-2xl text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Fast JNVST updates, lateral entry guides, PYQ archives, 8-region JNV explorer, daily quiz streaks, and alumni spotlights—engineered for Indian mobile networks.
          </p>

          {/* Live Ticker */}
          <div className="glass w-full max-w-4xl overflow-hidden rounded-full px-4 py-2">
            <div className="ticker-track">
              {ticker.map((n, idx) => (
                <Link
                  key={`${n.slug}-${idx}`}
                  href={`/updates/${n.slug}`}
                  className="whitespace-nowrap text-sm hover:underline"
                >
                  <strong style={{ color: 'var(--amber-text)' }}>[{n.category}]</strong> {n.title}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/tracker" className="btn btn-primary">Exam Tracker &amp; Eligibility</Link>
            <Link href="/quiz" className="btn btn-amber">Daily JNVST Quiz</Link>
            <Link href="/resources" className="btn btn-ghost">Study Vault</Link>
          </div>
        </section>

        {/* Live Updates */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold">Live Updates</h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Latest JNVST, Lateral Entry &amp; CBSE notices</p>
            </div>
            <Link href="/updates" className="btn btn-ghost btn-sm">All Notices →</Link>
          </div>
          <div className="updates-grid">
            {notices.slice(0, 6).map((n) => (
              <Link key={n.slug} href={`/updates/${n.slug}`} className="update-card glass glass-interactive">
                <div className="flex flex-wrap gap-2">
                  {n.isPinned ? <span className="badge badge-amber">Pinned</span> : null}
                  <span className={`badge ${n.priority === 'Urgent' ? 'badge-urgent' : n.priority === 'Verified' ? 'badge-verified' : 'badge-new'}`}>
                    {n.priority}
                  </span>
                  <span className="badge badge-neutral">{n.category}</span>
                </div>
                <h3 className="update-title">{n.title}</h3>
                <p className="update-summary">{n.summary}</p>
              </Link>
            ))}
          </div>
        </section>

        <AdUnit slot="home-mid-banner" variant="banner" />

        {/* JNV Explorer Preview */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold">JNV Explorer (8 Regions)</h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Representative Vidyalayas across India</p>
            </div>
            <Link href="/directory" className="btn btn-ghost btn-sm">Full Directory →</Link>
          </div>
          <div className="schools-grid">
            {schools.slice(0, 6).map((s) => (
              <Link key={s.slug} href={`/directory/${s.slug}`} className="school-card glass glass-interactive">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="school-name">{s.name}</h3>
                  <span className="badge badge-new">{s.region}</span>
                </div>
                <p className="school-loc">{s.district}, {s.state} · Est. {s.establishedYear}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Alumni Spotlight */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold">Alumni Spotlight</h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Navodayans across Civil Services, Tech &amp; Medicine</p>
            </div>
            <Link href="/alumni" className="btn btn-ghost btn-sm">Alumni Directory →</Link>
          </div>
          <div className="schools-grid">
            {alumni.slice(0, 3).map((a) => (
              <article key={a.slug} className="school-card glass">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="school-name">{a.name}</h3>
                  <span className="badge badge-amber">Batch {a.batchYear}</span>
                </div>
                <p className="school-loc">{a.role} · {a.homeJnv}</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{a.bio}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Resource Hub + Community CTA */}
        <section className="glass p-8 text-center" style={{ borderColor: 'var(--border-glass)' }}>
          <h2 className="text-2xl font-extrabold sm:text-3xl">Study Vault &amp; Community</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm" style={{ color: 'var(--text-muted)' }}>
            Access {resources.length}+ curated PYQ packs, daily practice quizzes, and instant WhatsApp exam alerts.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href="https://whatsapp.com/channel/jnvtimes-in"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              Join WhatsApp Channel
            </a>
            <Link href="/contribute" className="btn btn-primary">Submit Campus News</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
