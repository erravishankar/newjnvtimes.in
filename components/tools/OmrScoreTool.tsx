'use client';

import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { useLanguage } from '../../app/components/LanguageProvider';
import { ToolLayout, type ToolFaqItem } from '../ToolLayout';

const EXAM_SCHEMES = [
  { id: 'jnvst', label: 'JNVST Class 6 (+1.25 / 0)', total: 80, pos: 1.25, neg: 0 },
  { id: 'ssc', label: 'SSC CGL Tier 1 (+2 / -0.5)', total: 100, pos: 2, neg: 0.5 },
  { id: 'neet', label: 'NEET UG (+4 / -1)', total: 180, pos: 4, neg: 1 },
  { id: 'jee', label: 'JEE Main (+4 / -1)', total: 75, pos: 4, neg: 1 },
  { id: 'upsc', label: 'UPSC Prelims (+2 / -0.66)', total: 100, pos: 2, neg: 0.6667 },
  { id: 'bpsc', label: 'BPSC CCE (+1 / -0.33)', total: 150, pos: 1, neg: 0.3333 }
];

export const OMR_SCORE_FAQS: ToolFaqItem[] = [
  {
    qEn: 'How is negative marking calculated in SSC, NEET, JEE, and BPSC?',
    qHi: 'SSC, NEET, JEE और BPSC में नेगेटिव मार्किंग कैसे जुड़ती है?',
    aEn: 'Final Score = (Correct Answers × Positive Marks) − (Wrong Answers × Negative Penalty). Unattempted questions carry zero marks.',
    aHi: 'अंतिम स्कोर = (सही उत्तर × सही अंक) − (गलत उत्तर × नेगेटिव अंक)। छोड़े गए प्रश्नों के 0 अंक होते हैं।'
  }
];

export function OmrScoreTool() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [schemeId, setSchemeId] = useState('ssc');
  const [totalQ, setTotalQ] = useState(100);
  const [correct, setCorrect] = useState(72);
  const [wrong, setWrong] = useState(16);
  const [posMark, setPosMark] = useState(2);
  const [negMark, setNegMark] = useState(0.5);

  const selectScheme = (id: string) => {
    setSchemeId(id);
    const s = EXAM_SCHEMES.find((e) => e.id === id);
    if (s) {
      setTotalQ(s.total);
      setPosMark(s.pos);
      setNegMark(s.neg);
    }
  };

  const result = useMemo(() => {
    const safeTotal = Math.max(1, Number(totalQ) || 1);
    const safeCorrect = Math.max(0, Math.min(safeTotal, Number(correct) || 0));
    const safeWrong = Math.max(0, Math.min(safeTotal - safeCorrect, Number(wrong) || 0));
    const attempted = safeCorrect + safeWrong;
    const unattempted = safeTotal - attempted;
    const positiveScore = safeCorrect * posMark;
    const penaltyScore = safeWrong * negMark;
    const finalScore = Number((positiveScore - penaltyScore).toFixed(2));
    const maxScore = Number((safeTotal * posMark).toFixed(2));
    const pct = maxScore > 0 ? Number(((Math.max(0, finalScore) / maxScore) * 100).toFixed(1)) : 0;
    const accuracy = attempted > 0 ? Number(((safeCorrect / attempted) * 100).toFixed(1)) : 0;
    return { attempted, unattempted, positiveScore, penaltyScore, finalScore, maxScore, pct, accuracy, safeCorrect, safeWrong };
  }, [totalQ, correct, wrong, posMark, negMark]);

  const shareText = `OMR Score Report: ${result.finalScore} / ${result.maxScore} (${result.pct}%) | Accuracy: ${result.accuracy}% | Correct: ${result.safeCorrect}, Wrong: ${result.safeWrong}`;

  return (
    <ToolLayout
      canonicalPath="/tools/omr-score-calculator"
      badgeEn="Negative Marking & Accuracy Breakdown"
      badgeHi="नेगेटिव मार्किंग व सटीकता विश्लेषण"
      titleEn="OMR Score & Negative Marking Calculator"
      titleHi="OMR स्कोर व नेगेटिव मार्किंग कैलकुलेटर"
      subtitleEn="Compute exact final marks, penalty deduction, and attempt accuracy for JNVST, SSC, NEET, JEE, UPSC & BPSC."
      subtitleHi="JNVST, SSC, NEET, JEE, UPSC व BPSC परीक्षाओं के लिए सटीक अंक, कटौती और सटीकता निकालें।"
      shareText={shareText}
      faqs={OMR_SCORE_FAQS}
    >
      <section className="panel-card glass flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {EXAM_SCHEMES.map((s) => (
            <button key={s.id} type="button" onClick={() => selectScheme(s.id)} className={`btn btn-sm text-xs ${schemeId === s.id ? 'btn-primary' : 'btn-ghost'}`}>
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-5">
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{isHi ? 'कुल प्रश्न' : 'Total Qs'}</span>
            <input type="number" min={1} max={500} value={totalQ} onChange={(e) => setTotalQ(Number(e.target.value))} className="control-input text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{isHi ? 'सही उत्तर' : 'Correct'}</span>
            <input type="number" min={0} value={correct} onChange={(e) => setCorrect(Number(e.target.value))} className="control-input text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{isHi ? 'गलत उत्तर' : 'Wrong'}</span>
            <input type="number" min={0} value={wrong} onChange={(e) => setWrong(Number(e.target.value))} className="control-input text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{isHi ? '+ अंक' : '+ Marks'}</span>
            <input type="number" step="0.25" min={0} value={posMark} onChange={(e) => setPosMark(Number(e.target.value))} className="control-input text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{isHi ? '− कटौती' : '− Penalty'}</span>
            <input type="number" step="0.01" min={0} value={negMark} onChange={(e) => setNegMark(Number(e.target.value))} className="control-input text-sm" />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-4 text-center pt-1">
          <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            <div className="text-2xl font-extrabold font-mono" style={{ color: 'var(--cyan-text)' }}>{result.finalScore}</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Final / {result.maxScore}</div>
          </div>
          <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            <div className="text-2xl font-extrabold font-mono" style={{ color: 'var(--verified)' }}>{result.accuracy}%</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Accuracy</div>
          </div>
          <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            <div className="text-2xl font-extrabold font-mono">{result.pct}%</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Percentage</div>
          </div>
          <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            <div className="text-2xl font-extrabold font-mono text-red-400">−{result.penaltyScore.toFixed(2)}</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Negative Loss</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
          <span className="inline-flex items-center gap-1.5 font-semibold"><Calculator size={13} /> Attempted: {result.attempted} · Unattempted: {result.unattempted}</span>
          <span>Gross Positive: +{result.positiveScore.toFixed(2)}</span>
        </div>
      </section>
    </ToolLayout>
  );
}
