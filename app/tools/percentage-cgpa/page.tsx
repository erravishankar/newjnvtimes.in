'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Percent, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

interface SubjectRow {
  id: string;
  name: string;
  obtained: number;
  max: number;
}

const DEFAULT_SUBJECTS: SubjectRow[] = [
  { id: 's1', name: 'Mathematics', obtained: 92, max: 100 },
  { id: 's2', name: 'Science', obtained: 88, max: 100 },
  { id: 's3', name: 'English', obtained: 85, max: 100 },
  { id: 's4', name: 'Hindi', obtained: 90, max: 100 },
  { id: 's5', name: 'Social Science', obtained: 89, max: 100 }
];

export default function PercentageCgpaPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [cgpa, setCgpa] = useState('9.2');
  const [boardFormula, setBoardFormula] = useState<'cbse' | 'vtu' | 'ten'>('cbse');
  const [subjects, setSubjects] = useState<SubjectRow[]>(DEFAULT_SUBJECTS);

  const cgpaNum = Math.min(10, Math.max(0, Number(cgpa) || 0));
  const cgpaToPct =
    boardFormula === 'cbse'
      ? Number((cgpaNum * 9.5).toFixed(2))
      : boardFormula === 'vtu'
        ? Number(Math.max(0, (cgpaNum - 0.75) * 10).toFixed(2))
        : Number((cgpaNum * 10).toFixed(2));

  const totalObtained = subjects.reduce((s, r) => s + (Number(r.obtained) || 0), 0);
  const totalMax = Math.max(1, subjects.reduce((s, r) => s + (Number(r.max) || 0), 0));
  const marksPct = Number(Math.min(100, (totalObtained / totalMax) * 100).toFixed(2));
  const marksToCgpa = Number((marksPct / 9.5).toFixed(2));

  const division =
    marksPct >= 75
      ? 'Distinction (75%+)'
      : marksPct >= 60
        ? 'First Division (60%+)'
        : marksPct >= 45
          ? 'Second Division (45%+)'
          : marksPct >= 33
            ? 'Third Division (Pass)'
            : 'Below Passing (33%)';

  return (
    <main className="page-shell">
      <div className="container max-w-4xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Percent size={12} /> CBSE · VTU · University · State Boards
          </span>
          <h1 className="page-title">
            {isHi ? 'प्रतिशत, CGPA व विषयवार अंक कैलकुलेटर' : 'Percentage, CGPA & Marksheet Calculator'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'CBSE 9.5x, VTU या 10x फॉर्मूला से CGPA बदलें और विषयवार कुल प्रतिशत व डिवीजन निकालें।'
              : 'Convert CGPA with CBSE/VTU/10× formulas and build a full multi-subject marksheet summary.'}
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold">{isHi ? 'CGPA से प्रतिशत कन्वर्टर' : 'CGPA → Percentage Converter'}</h2>
            <select value={boardFormula} onChange={(e) => setBoardFormula(e.target.value as 'cbse' | 'vtu' | 'ten')} className="control-input text-xs w-auto">
              <option value="cbse">CBSE (CGPA × 9.5)</option>
              <option value="vtu">VTU / AICTE ((CGPA − 0.75) × 10)</option>
              <option value="ten">10-Point Direct (CGPA × 10)</option>
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 items-center">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'CGPA दर्ज करें (0–10)' : 'Enter CGPA (0–10)'}</span>
              <input type="number" step="0.01" min={0} max={10} value={cgpa} onChange={(e) => setCgpa(e.target.value)} className="control-input text-sm" />
            </label>
            <div className="rounded-xl border p-4 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-3xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>{cgpaToPct}%</div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Converted Percentage</div>
            </div>
          </div>
        </section>

        <section className="panel-card glass flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold">{isHi ? 'विषयवार मार्कशीट कैलकुलेटर' : 'Multi-Subject Marksheet Calculator'}</h2>
            <button
              type="button"
              onClick={() => setSubjects((prev) => [...prev, { id: `s-${Date.now()}`, name: `Subject ${prev.length + 1}`, obtained: 0, max: 100 }])}
              className="btn btn-ghost btn-sm text-xs inline-flex items-center gap-1"
            >
              <Plus size={13} /> Add Subject
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {subjects.map((sub) => (
              <div key={sub.id} className="grid grid-cols-[1fr_90px_90px_36px] gap-2 items-center">
                <input
                  type="text"
                  value={sub.name}
                  onChange={(e) => setSubjects((prev) => prev.map((r) => (r.id === sub.id ? { ...r, name: e.target.value } : r)))}
                  className="control-input text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={sub.obtained}
                  onChange={(e) => setSubjects((prev) => prev.map((r) => (r.id === sub.id ? { ...r, obtained: Number(e.target.value) } : r)))}
                  className="control-input text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={sub.max}
                  onChange={(e) => setSubjects((prev) => prev.map((r) => (r.id === sub.id ? { ...r, max: Number(e.target.value) } : r)))}
                  className="control-input text-xs"
                />
                <button
                  type="button"
                  onClick={() => setSubjects((prev) => prev.filter((r) => r.id !== sub.id))}
                  className="text-red-400 flex items-center justify-center"
                  aria-label="Delete subject"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3 pt-2 text-center">
            <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold">{totalObtained} / {totalMax}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Marks</div>
            </div>
            <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>{marksPct}%</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>≈ {marksToCgpa} CGPA</div>
            </div>
            <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-sm font-extrabold" style={{ color: 'var(--cyan-text)' }}>{division}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Result Division</div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
