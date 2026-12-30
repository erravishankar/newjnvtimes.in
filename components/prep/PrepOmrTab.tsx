'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../app/components/LanguageProvider';

const DEMO_ROWS = [1, 2, 3, 4, 5];
const BUBBLES = ['A', 'B', 'C', 'D'];

export function PrepOmrTab() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [pen, setPen] = useState<'blue' | 'black'>('blue');
  const [marks, setMarks] = useState<Record<number, string[]>>({ 1: ['B'] });

  const toggleBubble = (row: number, letter: string) => {
    setMarks((prev) => {
      const existing = prev[row] ?? [];
      const next = existing.includes(letter)
        ? existing.filter((x) => x !== letter)
        : [...existing, letter];
      return { ...prev, [row]: next };
    });
  };

  const doubleMarkedRows = DEMO_ROWS.filter((r) => (marks[r]?.length ?? 0) > 1);
  const penColor = pen === 'blue' ? '#2563EB' : '#0F172A';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="panel-title">
              {isHi ? 'इंटरैक्टिव मिनी-OMR अभ्यास' : 'Interactive Mini-OMR Bubble Trainer'}
            </h2>
            <p className="panel-desc">
              {isHi
                ? 'कक्षा 6 के छात्रों के लिए गोले सही से भरने और डबल-मार्किंग से बचने का अभ्यास।'
                : 'Teaches Class 6 students how to shade a single circle cleanly without double-marking.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/jnvst-prep/omr" className="btn btn-primary btn-sm">
              {isHi ? 'पूर्ण टाइम्ड OMR + नोटबुक' : 'Full Timed OMR + Notebook'}
            </Link>
            <button
              type="button"
              onClick={() => setPen('blue')}
              className={`btn btn-sm ${pen === 'blue' ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? 'नीला पेन' : 'Blue Pen'}
            </button>
            <button
              type="button"
              onClick={() => setPen('black')}
              className={`btn btn-sm ${pen === 'black' ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? 'काला पेन' : 'Black Pen'}
            </button>
            <button
              type="button"
              onClick={() => setMarks({})}
              className="btn btn-ghost btn-sm"
            >
              <RotateCcw size={13} />
              {isHi ? 'साफ़ करें' : 'Clear'}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border p-5" style={{ background: '#F8FAFC', color: '#0F172A', borderColor: '#CBD5E1' }}>
          {DEMO_ROWS.map((row) => {
            const picked = marks[row] ?? [];
            const isDouble = picked.length > 1;
            return (
              <div
                key={row}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-2"
                style={{
                  background: isDouble ? '#FEE2E2' : picked.length === 1 ? '#DCFCE7' : 'transparent',
                  border: isDouble ? '1px solid #EF4444' : '1px solid transparent'
                }}
              >
                <strong className="w-10 font-mono text-sm">Q{row}</strong>
                <div className="flex items-center gap-3">
                  {BUBBLES.map((letter) => {
                    const active = picked.includes(letter);
                    return (
                      <button
                        key={letter}
                        type="button"
                        aria-label={`Q${row} option ${letter}`}
                        onClick={() => toggleBubble(row, letter)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border-2 font-bold transition"
                        style={{
                          borderColor: active ? penColor : '#64748B',
                          background: active ? penColor : '#FFFFFF',
                          color: active ? '#FFFFFF' : '#334155'
                        }}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-semibold">
                  {isDouble ? (
                    <span className="inline-flex items-center gap-1 text-rose-700">
                      <AlertTriangle size={14} />
                      {isHi ? 'डबल-मार्क! अमान्य' : 'Double-marked! Invalid'}
                    </span>
                  ) : picked.length === 1 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <CheckCircle2 size={14} />
                      {isHi ? 'सही भरा' : 'Valid'}
                    </span>
                  ) : (
                    <span className="text-slate-500">{isHi ? 'खाली' : 'Blank'}</span>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {doubleMarkedRows.length > 0 ? (
          <div className="eligibility-result ineligible text-xs">
            <strong>{isHi ? 'सावधानी:' : 'Warning:'}</strong>{' '}
            {isHi
              ? `प्रश्न ${doubleMarkedRows.join(', ')} में एक से अधिक गोले भरे गए हैं। असली OMR परीक्षा में ऐसा उत्तर अमान्य माना जाता है।`
              : `Rows ${doubleMarkedRows.join(', ')} have more than one shaded bubble. On the real OMR sheet, double-marked answers earn zero marks.`}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Link href="/tracker" className="btn btn-primary btn-sm">
            {isHi ? 'पूर्ण दस्तावेज़ चेकलिस्ट देखें (/tracker) →' : 'Open Document Checklist (/tracker) →'}
          </Link>
        </div>
      </section>
    </div>
  );
}
