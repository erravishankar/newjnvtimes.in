'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Share2 } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';

export interface ToolFaqItem {
  qEn: string;
  qHi: string;
  aEn: string;
  aHi: string;
}

export interface ToolLayoutProps {
  canonicalPath: string;
  badgeEn: string;
  badgeHi: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  shareText?: string;
  faqs?: ToolFaqItem[];
  children: ReactNode;
}

const RELATED_COURSES = [
  { slug: 'jnvst-class-6', titleEn: 'JNVST Class 6 Mastery', titleHi: 'JNVST कक्षा 6 मास्टरी', tag: 'JNVST' },
  { slug: 'ssc-cgl-foundation', titleEn: 'SSC CGL Foundation', titleHi: 'SSC CGL फाउंडेशन', tag: 'SSC' },
  { slug: 'bpsc-tre-prep', titleEn: 'BPSC TRE Teacher Prep', titleHi: 'BPSC TRE तैयारी', tag: 'BPSC' }
];

const RELATED_ROADMAPS = [
  { slug: 'jnvst-class-6-9', titleEn: 'JNVST Class 6 & 9 Roadmap', titleHi: 'JNVST रोडमैप' },
  { slug: 'ssc-cgl', titleEn: 'SSC CGL Tier 1 + 2 Roadmap', titleHi: 'SSC CGL रोडमैप' },
  { slug: 'neet-ug', titleEn: 'NEET UG Preparation Roadmap', titleHi: 'NEET UG रोडमैप' }
];

export function ToolLayout({
  canonicalPath,
  badgeEn,
  badgeHi,
  titleEn,
  titleHi,
  subtitleEn,
  subtitleHi,
  shareText,
  faqs = [],
  children
}: ToolLayoutProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [refCode, setRefCode] = useState('');

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const r = (sp.get('ref') || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (r) setRefCode(r);
    } catch {
      // ignore
    }
  }, []);

  const withRef = (path: string) => (refCode ? `${path}${path.includes('?') ? '&' : '?'}ref=${encodeURIComponent(refCode)}` : path);
  const fullUrl = `https://jnvtimes.in${withRef(canonicalPath)}`;
  const waMessage = shareText
    ? `${shareText}\n\nTry free on JNVTimes: ${fullUrl}`
    : `${isHi ? titleHi : titleEn} — Free tool on JNVTimes!\n${fullUrl}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

  return (
    <main className="page-shell">
      <div className="container max-w-4xl flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href={withRef('/tools')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold"
            style={{ color: 'var(--cyan-text)' }}
          >
            <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
          </Link>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm text-xs inline-flex items-center gap-1.5"
            style={{ background: 'rgba(16,185,129,0.16)', color: '#34d399', border: '1px solid rgba(16,185,129,0.4)' }}
          >
            <Share2 size={13} /> {isHi ? 'WhatsApp पर शेयर करें' : 'Share on WhatsApp'}
          </a>
        </div>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">{isHi ? badgeHi : badgeEn}</span>
          <h1 className="page-title">{isHi ? titleHi : titleEn}</h1>
          <p className="page-subtitle">{isHi ? subtitleHi : subtitleEn}</p>
        </header>

        {children}

        {faqs.length > 0 ? (
          <section className="panel-card glass flex flex-col gap-3">
            <h2 className="text-base font-extrabold">{isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}</h2>
            <div className="flex flex-col gap-2.5">
              {faqs.map((faq, idx) => (
                <div key={idx} className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                  <div className="text-sm font-bold">{isHi ? faq.qHi : faq.qEn}</div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {isHi ? faq.aHi : faq.aEn}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Related Courses & Roadmaps Strip (preserves ?ref=CODE) */}
        <section className="panel-card glass flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen size={16} style={{ color: 'var(--cyan-text)' }} />
              <h2 className="text-sm font-extrabold">
                {isHi ? 'संबंधित कोर्सेस व परीक्षा रोडमैप' : 'Related Courses & Exam Roadmaps'}
              </h2>
            </div>
            <Link href={withRef('/affiliate/apply')} className="text-[11px] font-semibold underline" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'एफिलिएट बनकर कमाएं →' : 'Earn with Affiliate Program →'}
            </Link>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {RELATED_COURSES.map((c) => (
              <Link
                key={c.slug}
                href={withRef(`/courses/${c.slug}`)}
                className="rounded-xl border p-3 flex flex-col gap-1 transition hover:brightness-110"
                style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              >
                <span className="badge badge-new w-fit text-[10px]">{c.tag}</span>
                <span className="text-xs font-bold">{isHi ? c.titleHi : c.titleEn}</span>
                <span className="text-[11px] inline-flex items-center gap-1" style={{ color: 'var(--cyan-text)' }}>
                  {isHi ? 'कोर्स देखें' : 'Explore Course'} <ArrowRight size={11} />
                </span>
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {RELATED_ROADMAPS.map((r) => (
              <Link
                key={r.slug}
                href={withRef(`/roadmap/${r.slug}`)}
                className="btn btn-ghost btn-sm text-[11px]"
              >
                {isHi ? r.titleHi : r.titleEn}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
