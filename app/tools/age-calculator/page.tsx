'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, CheckCircle2, Copy, XCircle } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

const CUTOFF_PRESETS = [
  { label: 'SSC CGL / CHSL (01 Aug 2026)', cutoff: '2026-08-01', minAge: 18, maxAge: 30 },
  { label: 'BPSC CCE (01 Aug 2026)', cutoff: '2026-08-01', minAge: 21, maxAge: 37 },
  { label: 'UPSC CSE (01 Aug 2026)', cutoff: '2026-08-01', minAge: 21, maxAge: 32 },
  { label: 'SSC GD / Police (01 Jan 2026)', cutoff: '2026-01-01', minAge: 18, maxAge: 23 },
  { label: 'NEET UG (31 Dec 2026)', cutoff: '2026-12-31', minAge: 17, maxAge: 99 },
  { label: 'Today (Current Age)', cutoff: new Date().toISOString().slice(0, 10), minAge: 0, maxAge: 120 }
];

const RELAXATIONS = [
  { id: 'gen', label: 'General / EWS (+0 yrs)', add: 0 },
  { id: 'obc', label: 'OBC-NCL (+3 yrs)', add: 3 },
  { id: 'scst', label: 'SC / ST (+5 yrs)', add: 5 },
  { id: 'pwbd', label: 'PwBD (+10 yrs)', add: 10 },
  { id: 'esm', label: 'Ex-Servicemen (+5 yrs)', add: 5 }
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
  const totalMonths = years * 12 + months;
  const totalWeeks = Math.floor(totalDays / 7);

  const nextBday = new Date(ref.getFullYear(), dob.getMonth(), dob.getDate());
  if (nextBday < ref) nextBday.setFullYear(ref.getFullYear() + 1);
  const daysToNextBday = Math.ceil((nextBday.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24));

  return { years, months, days, totalDays, totalMonths, totalWeeks, daysToNextBday };
}

export default function AgeCalculatorPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [dob, setDob] = useState('2004-05-15');
  const [cutoff, setCutoff] = useState('2026-08-01');
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [relaxId, setRelaxId] = useState('gen');
  const [copied, setCopied] = useState(false);

  const age = useMemo(() => calcExactAge(dob, cutoff), [dob, cutoff]);
  const preset = CUTOFF_PRESETS[selectedPreset];
  const relaxation = RELAXATIONS.find((r) => r.id === relaxId) || RELAXATIONS[0];
  const effectiveMaxAge = preset ? Math.min(120, preset.maxAge + relaxation.add) : 120;

  const isEligible = useMemo(() => {
    if (!age || !preset) return null;
    if (age.years < preset.minAge) return false;
    if (age.years > effectiveMaxAge) return false;
    if (age.years === effectiveMaxAge && (age.months > 0 || age.days > 0)) return false;
    return true;
  }, [age, preset, effectiveMaxAge]);

  const copySummary = async () => {
    if (!age) return;
    const text = `DOB: ${dob} | Cut-off: ${cutoff} | Age: ${age.years}y ${age.months}m ${age.days}d (${age.totalDays} days) | Exam: ${preset.label} | Category: ${relaxation.label} | Status: ${isEligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}`;
    await navigator.clipboard.writeText(text).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="page-shell">
      <div className="container max-w-3xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Calendar size={12} /> Enterprise Age &amp; Eligibility Checker
          </span>
          <h1 className="page-title">
            {isHi ? 'सरकारी परीक्षा आयु कट-ऑफ कैलकुलेटर' : 'Exam Age Cut-Off Calculator'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'श्रेणी छूट (OBC/SC/ST/PwBD) के साथ SSC, BPSC, UPSC व NEET पात्रता की सटीक जांच करें।'
              : 'Exact age in years, months & days with category relaxation eligibility check.'}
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

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'जन्म तिथि (DOB)' : 'Date of Birth'}</span>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="control-input text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'कट-ऑफ तिथि' : 'Cut-off Date'}</span>
              <input type="date" value={cutoff} onChange={(e) => setCutoff(e.target.value)} className="control-input text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'श्रेणी छूट (Relaxation)' : 'Category Relaxation'}</span>
              <select value={relaxId} onChange={(e) => setRelaxId(e.target.value)} className="control-input text-sm">
                {RELAXATIONS.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
              </select>
            </label>
          </div>

          {age ? (
            <>
              <div className="grid gap-3 sm:grid-cols-4 pt-1">
                <div className="rounded-xl border p-3 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                  <div className="text-3xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>{age.years}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{isHi ? 'वर्ष' : 'Years'}</div>
                </div>
                <div className="rounded-xl border p-3 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                  <div className="text-3xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>{age.months}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{isHi ? 'माह' : 'Months'}</div>
                </div>
                <div className="rounded-xl border p-3 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                  <div className="text-3xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>{age.days}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{isHi ? 'दिन' : 'Days'}</div>
                </div>
                <div className="rounded-xl border p-3 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                  <div className="text-2xl font-extrabold">{age.daysToNextBday}d</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{isHi ? 'अगला जन्मदिन' : 'Next Birthday'}</div>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3 text-xs text-center">
                <div className="rounded-lg bg-white/5 p-2">Total Months: <strong>{age.totalMonths.toLocaleString('en-IN')}</strong></div>
                <div className="rounded-lg bg-white/5 p-2">Total Weeks: <strong>{age.totalWeeks.toLocaleString('en-IN')}</strong></div>
                <div className="rounded-lg bg-white/5 p-2">Total Days: <strong>{age.totalDays.toLocaleString('en-IN')}</strong></div>
              </div>

              <div
                className="rounded-xl border px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2"
                style={{
                  borderColor: isEligible ? 'rgba(16,185,129,0.5)' : 'rgba(248,113,113,0.5)',
                  background: isEligible ? 'rgba(16,185,129,0.1)' : 'rgba(248,113,113,0.1)'
                }}
              >
                <div className="flex items-center gap-2 font-bold" style={{ color: isEligible ? 'var(--verified)' : '#f87171' }}>
                  {isEligible ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  <span>
                    {isEligible
                      ? `ELIGIBLE for ${preset.label} (Allowed: ${preset.minAge}–${effectiveMaxAge} yrs)`
                      : `NOT ELIGIBLE for ${preset.label} (Allowed: ${preset.minAge}–${effectiveMaxAge} yrs)`}
                  </span>
                </div>
                <button type="button" onClick={() => void copySummary()} className="btn btn-ghost btn-sm text-[11px] inline-flex items-center gap-1">
                  <Copy size={12} /> {copied ? 'Copied!' : 'Copy Result'}
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-red-400">
              {isHi ? 'जन्म तिथि कट-ऑफ तिथि से पहले होनी चाहिए।' : 'Date of Birth must be earlier than the Cut-off Date.'}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
