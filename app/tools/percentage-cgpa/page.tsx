'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Percent } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

export default function PercentageCgpaPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [cgpa, setCgpa] = useState('9.2');
  const [obtained, setObtained] = useState('445');
  const [maxMarks, setMaxMarks] = useState('500');

  const cgpaNum = Math.min(10, Math.max(0, Number(cgpa) || 0));
  const cgpaToPct = Number((cgpaNum * 9.5).toFixed(2));

  const obtNum = Math.max(0, Number(obtained) || 0);
  const maxNum = Math.max(1, Number(maxMarks) || 1);
  const marksPct = Number(Math.min(100, (obtNum / maxNum) * 100).toFixed(2));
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
      <div className="container max-w-3xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Percent size={12} /> CBSE · State Boards · University
          </span>
          <h1 className="page-title">
            {isHi ? 'प्रतिशत, CGPA व अंक कन्वर्टर' : 'Percentage, CGPA & Marks Converter'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'CBSE 9.5x फॉर्मूला से CGPA को प्रतिशत में बदलें और कुल अंकों से डिवीजन जांचें।'
              : 'Convert CBSE 9.5x CGPA to Percentage and calculate exact marks percentage & division.'}
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="panel-card glass flex flex-col gap-3">
            <h2 className="text-base font-extrabold">
              {isHi ? 'CGPA से प्रतिशत (CBSE 9.5×)' : 'CGPA → Percentage (CBSE 9.5×)'}
            </h2>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'CGPA दर्ज करें (0–10)' : 'Enter CGPA (0–10)'}</span>
              <input
                type="number"
                step="0.01"
                min={0}
                max={10}
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                className="control-input text-sm"
              />
            </label>
            <div className="rounded-xl border p-4 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-3xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
                {cgpaToPct}%
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Formula: CGPA × 9.5
              </div>
            </div>
          </section>

          <section className="panel-card glass flex flex-col gap-3">
            <h2 className="text-base font-extrabold">
              {isHi ? 'अंक से प्रतिशत व डिवीजन' : 'Marks → Percentage & CGPA'}
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>{isHi ? 'प्राप्तांक' : 'Marks Obtained'}</span>
                <input
                  type="number"
                  min={0}
                  value={obtained}
                  onChange={(e) => setObtained(e.target.value)}
                  className="control-input text-sm"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>{isHi ? 'पूर्णांक' : 'Total Marks'}</span>
                <input
                  type="number"
                  min={1}
                  value={maxMarks}
                  onChange={(e) => setMaxMarks(e.target.value)}
                  className="control-input text-sm"
                />
              </label>
            </div>
            <div className="rounded-xl border p-4 text-center" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-3xl font-extrabold" style={{ color: 'var(--verified)' }}>
                {marksPct}%
              </div>
              <div className="text-xs mt-1 font-semibold">
                ≈ {marksToCgpa} CGPA · {division}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
