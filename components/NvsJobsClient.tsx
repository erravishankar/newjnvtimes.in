'use client';

import Link from 'next/link';
import { ArrowLeft, Briefcase, ExternalLink, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { NVS_JOBS_CATALOG } from '../data/jnv-high-traffic';

export function NvsJobsClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="no-print flex flex-wrap gap-2">
        <Link href="/careers" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /> {isHi ? 'करियर हब' : 'Careers Hub'}</Link>
        <Link href="/alerts" className="btn btn-amber btn-sm">{isHi ? 'भर्ती अलर्ट' : 'Job Alerts'}</Link>
      </div>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit"><Briefcase size={12} /> {isHi ? 'शिक्षण व गैर-शिक्षण भर्ती' : 'NVS Recruitment Reference'}</span>
        <h1 className="page-title">{isHi ? 'NVS शिक्षक व स्टाफ भर्ती (TGT/PGT/Principal)' : 'NVS Teacher & Staff Jobs'}</h1>
        <p className="page-subtitle">
          {isHi
            ? 'TGT, PGT, प्राचार्य और गैर-शिक्षण पदों का सिलेबस, परीक्षा पैटर्न और आधिकारिक लिंक। रिक्तियों व अंतिम तिथि की पुष्टि सदैव navodaya.gov.in पर करें।'
            : 'Overview of TGT, PGT, Principal, and Non-Teaching exam patterns and eligibility. Verify live vacancies strictly at navodaya.gov.in.'}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {NVS_JOBS_CATALOG.map((job) => (
          <article key={job.id} className="panel-card glass flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-2">
              <span className="badge badge-amber w-fit">{job.cadre}</span>
              <h2 className="text-lg font-bold">{isHi ? job.titleHi : job.titleEn}</h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <strong>{isHi ? 'पैटर्न:' : 'Pattern:'}</strong> {isHi ? job.patternHi : job.patternEn}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                <strong>{isHi ? 'पात्रता:' : 'Eligibility:'}</strong> {isHi ? job.eligibilityHi : job.eligibilityEn}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={job.officialUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                navodaya.gov.in <ExternalLink size={12} />
              </a>
              <Link href={`/e-jnv?q=${encodeURIComponent(`Guide me on NVS ${job.cadre} recruitment pattern`)}`} className="btn btn-ghost btn-sm">
                <Sparkles size={12} /> {isHi ? 'नवो से पूछें' : 'Ask Navo'}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
