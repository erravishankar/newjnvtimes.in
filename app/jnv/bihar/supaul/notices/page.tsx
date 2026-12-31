import type { Metadata } from 'next';
import Link from 'next/link';
import { Bell, ExternalLink } from 'lucide-react';
import { SupaulSubNav } from '../../../../../components/SupaulSubNav';
import { JNV_SUPAUL_PROFILE } from '../../../../../data/jnv-supaul';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: 'JNV Supaul Notices, TC & Migration Updates | JNVTimes' },
  description:
    'Supaul district JNV admission circulars, Transfer Certificate (TC) & migration notes, and official Navodaya Vidyalaya Samiti portal references.',
  alternates: { canonical: 'https://jnvtimes.in/jnv/bihar/supaul/notices' }
};

export default function JnvSupaulNoticesPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <SupaulSubNav active="notices" verificationStatus={JNV_SUPAUL_PROFILE.verificationStatus} />

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Bell size={12} /> Last Verified: {JNV_SUPAUL_PROFILE.lastVerifiedAt}
          </span>
          <h1 className="page-title">JNV Supaul — Notices, Circulars & TC / Migration</h1>
          <p className="page-subtitle">
            Reference circulars for parents and students. Always verify official deadlines directly on the Navodaya Vidyalaya Samiti portal.
          </p>
        </header>

        <section className="panel-card glass">
          <div className="grid gap-3">
            {JNV_SUPAUL_PROFILE.notices.map((n) => (
              <article
                key={n.id}
                className="flex flex-col gap-2 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="badge badge-new text-[10px]">{n.tagEn}</span>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{n.date}</span>
                  </div>
                  <h2 className="text-sm font-semibold">{n.titleEn}</h2>
                </div>
                <a href={n.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm shrink-0">
                  navodaya.gov.in <ExternalLink size={12} />
                </a>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <a href="https://navodaya.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              Navodaya Vidyalaya Samiti <ExternalLink size={13} />
            </a>
            <Link href="/alerts" className="btn btn-ghost btn-sm">Open Alerts Hub</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
