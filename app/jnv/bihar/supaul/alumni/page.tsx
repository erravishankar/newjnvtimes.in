import type { Metadata } from 'next';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { SupaulSubNav } from '../../../../../components/SupaulSubNav';
import { JNV_SUPAUL_PROFILE } from '../../../../../data/jnv-supaul';

export const revalidate = 86400;

// Sparse/pending alumni seed data → keep out of Google index until populated (no thin/soft-404 pages)
export const metadata: Metadata = {
  title: { absolute: 'JNV Supaul Alumni & Mentorship (Updating Soon) | JNVTimes' },
  description:
    'JNV Supaul alumni batch wall and mentorship directory — updating soon with verified community submissions.',
  alternates: { canonical: 'https://jnvtimes.in/jnv/bihar/supaul/alumni' },
  robots: { index: false, follow: true }
};

export default function JnvSupaulAlumniPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <SupaulSubNav active="alumni" verificationStatus={JNV_SUPAUL_PROFILE.verificationStatus} />

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-amber w-fit">Updating soon</span>
          <h1 className="page-title inline-flex items-center gap-2">
            <Users size={24} style={{ color: 'var(--cyan-text)' }} />
            JNV Supaul — Alumni & Mentorship Wall
          </h1>
          <p className="page-subtitle">
            This sub-tab is intentionally marked updating soon until verified JNV Supaul alumni opt in with consent. Zero unverified names or contacts are published.
          </p>
        </header>

        <section className="panel-card glass">
          <h2 className="text-base font-bold">Batches Accepting Verified Submissions</h2>
          <div className="flex flex-wrap gap-2">
            {JNV_SUPAUL_PROFILE.alumniBatches.filter((b) => b !== 'All').map((batch) => (
              <span key={batch} className="badge badge-neutral">{batch}</span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href="/contribute" className="btn btn-primary btn-sm">Submit Alumni Story / Mentorship</Link>
            <Link href="/alumni" className="btn btn-ghost btn-sm">All-India Alumni Directory</Link>
            <Link href="/careers" className="btn btn-ghost btn-sm">Career Guidance Hub</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
