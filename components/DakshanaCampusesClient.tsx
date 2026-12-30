'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Building2, ExternalLink, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  DAKSHANA_CAMPUSES,
  DAKSHANA_CAMPUSES_URL,
  DAKSHANA_ROADMAP
} from '../data/partners-dakshana';

export function DakshanaCampusesClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [roadmapTrack, setRoadmapTrack] = useState<'6m' | '12m'>('12m');

  const steps = DAKSHANA_ROADMAP.filter((s) => s.track === roadmapTrack);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="no-print flex flex-wrap gap-2">
        <Link href="/partners/dakshana" className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} /> {isHi ? 'दक्षिणा गाइड' : 'Dakshana Guide'}
        </Link>
        <Link href="/e-jnv?topic=dakshana-ncst" className="btn btn-primary btn-sm">
          <Sparkles size={14} /> {isHi ? 'नवो से पूछें' : 'Ask Navo'}
        </Link>
      </div>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <Building2 size={12} /> {isHi ? 'परिसर व COE संदर्भ' : 'Campuses & COEs'}
        </span>
        <h1 className="page-title">
          {isHi ? 'दक्षिणा कैंपस व NCERT रोडमैप' : 'Dakshana Campuses & Prep Roadmap'}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'प्रमुख आवासीय परिसरों का परिचयात्मक विवरण और 6/12-माह की NCERT + PYQ तैयारी रूपरेखा।'
            : 'Overview of flagship residential hubs & Centres of Excellence plus a 6- or 12-month NCERT + PYQ study roadmap.'}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {DAKSHANA_CAMPUSES.map((c) => (
          <article key={c.id} className="panel-card glass flex flex-col gap-2">
            <span className="badge badge-amber w-fit">{isHi ? c.typeHi : c.typeEn}</span>
            <h2 className="text-lg font-bold">{isHi ? c.nameHi : c.nameEn}</h2>
            <p className="text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? c.locationHi : c.locationEn}
            </p>
            <ul className="mt-1 flex flex-col gap-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {(isHi ? c.highlightsHi : c.highlightsEn).map((h) => (
                <li key={h}>• {h}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <section className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="panel-title">
              {isHi ? 'NCERT + PYQ तैयारी रोडमैप' : 'NCERT + PYQ Study Roadmap'}
            </h2>
            <p className="panel-desc">
              {isHi ? '6 या 12 माह का व्यावहारिक अध्ययन क्रम चुनें।' : 'Toggle between 6-month and 12-month plans.'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRoadmapTrack('6m')}
              className={`btn btn-sm ${roadmapTrack === '6m' ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? '6 माह' : '6 Months'}
            </button>
            <button
              type="button"
              onClick={() => setRoadmapTrack('12m')}
              className={`btn btn-sm ${roadmapTrack === '12m' ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? '12 माह' : '12 Months'}
            </button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.id} className="modal-info-box flex flex-col gap-1.5">
              <strong style={{ color: 'var(--cyan-text)' }}>{isHi ? s.phaseHi : s.phaseEn}</strong>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {isHi ? s.focusHi : s.focusEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="no-print flex flex-wrap gap-2">
        <a href={DAKSHANA_CAMPUSES_URL} target="_blank" rel="noopener noreferrer" className="btn btn-amber btn-sm">
          dakshana.org/campuses/ <ExternalLink size={12} />
        </a>
        <Link href="/partners/dakshana/checklist" className="btn btn-ghost btn-sm">
          {isHi ? 'दस्तावेज़ चेकलिस्ट →' : 'Printable Checklist →'}
        </Link>
      </div>
    </div>
  );
}
