'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

const CUTOFF_PRESETS = [
  { label: 'SSC CGL / CHSL (01 Aug 2026)', cutoff: '2026-08-01', minAge: 18, maxAge: 30 },
  { label: 'BPSC CCE (01 Aug 2026)', cutoff: '2026-08-01', minAge: 21, maxAge: 37 },
  { label: 'UPSC CSE (01 Aug 2026)', cutoff: '2026-08-01', minAge: 21, maxAge: 32 },
  { label: 'NEET UG (31 Dec 2026)', cutoff: '2026-12-31', minAge: 17, maxAge: 99 },
  { label: 'Today (Current Age)', cutoff: new Date().toISOString().slice(0, 10), minAge: 0, maxAge: 120 }
];

function calcExactAge(dobStr: string, refStr: string) {
  if (!dobStr || !refStr) return null;
  const dob = new Date(`${dobStr}T00:00:00`);
  const ref = new Date(`${refStr}T00:00:00`);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(ref.getTime()) || dob > ref) return null;

  let years = ref.getFullYear() - dob.getFullYear();
  let months = ref.getMonth() - dob.getMonth();
  let days = ref.getDate() - dob.getDate();

  if (days < 0) {
    const prevMonth = new Date(ref.getFullYear(), ref.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.floor((ref.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
  return { years, months, days, totalDays };
}

export default function AgeCalculatorPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [dob, setDob] = useState('2004-05-15');
  const [cutoff, setCutoff] = useState('2026-08-01');
  const [selectedPreset, setSelectedPreset] = useState(0);

  const age = useMemo(() => calcExactAge(dob, cutoff), [dob, cutoff]);
  const preset = CUTOFF_PRESETS[selectedPreset];

  return (
    <main className="page-shell">
      <div className="container max-w-3xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Calendar size={12} /> SSC · BPSC · UPSC · NEET
          </span>
          <h1 className="page-title">
            {isHi ? 'सरकारी परीक्षा आयु कट-ऑफ कैलकुलेटर' : 'Exam Age Cut-Off Calculator'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'जन्म तिथि और परीक्षा की कट-ऑफ तिथि के आधार पर सटीक आयु (वर्ष, माह, दिन) निकालें।'
              : 'Calculate exact age in years, months, and days on any official exam cut-off date.'}
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {CUTOFF_PRESETS.map((p, idx) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setSelectedPreset(idx);
                  setCutoff(p.cutoff);
                }}
                className={`btn btn-sm text-xs ${selectedPreset === idx ? 'btn-primary' : 'btn-ghost'}`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'जन्म तिथि (Date of Birth)' : 'Date of Birth'}</span>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="control-input text-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'कट-ऑफ तिथि (Cut-off Date)' : 'Cut-off / Reference Date'}</span>
              <input
                type="date"
                value={cutoff}
                onChange={(e) => setCutoff(e.target.value)}
                className="control-input text-sm"
              />
            </label>
          </div>

          {age ? (
            <div className="grid gap-3 sm:grid-cols-4 pt-2">
              <div className="rounded-xl border p-3 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <div className="text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>{age.years}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{isHi ? 'वर्ष' : 'Years'}</div>
              </div>
              <div className="rounded-xl border p-3 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <div className="text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>{age.months}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{isHi ? 'माह' : 'Months'}</div>
              </div>
              <div className="rounded-xl border p-3 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <div className="text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>{age.days}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{isHi ? 'दिन' : 'Days'}</div>
              </div>
              <div className="rounded-xl border p-3 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <div className="text-2xl font-extrabold">{age.totalDays.toLocaleString('en-IN')}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{isHi ? 'कुल दिन' : 'Total Days'}</div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-red-400">
              {isHi ? 'जन्म तिथि कट-ऑफ तिथि से पहले होनी चाहिए।' : 'Date of Birth must be earlier than the Cut-off Date.'}
            </p>
          )}

          {age && preset ? (
            <div className="rounded-xl border px-4 py-2.5 text-xs flex items-center gap-2" style={{ borderColor: 'rgba(16,185,129,0.4)', background: 'rgba(16,185,129,0.08)' }}>
              <CheckCircle2 size={14} style={{ color: 'var(--verified)' }} />
              <span>
                {preset.label}: General age window {preset.minAge}–{preset.maxAge} yrs (Relaxation applies for OBC/SC/ST/PwBD as per official notification).
              </span>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
