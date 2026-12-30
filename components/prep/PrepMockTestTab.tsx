'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Clock, Copy, Flag, RotateCcw, Share2 } from 'lucide-react';
import { useLanguage } from '../../app/components/LanguageProvider';
import { JNVST_ALL_QUESTIONS } from '../../data/jnvst-prep';
import type { JnvstPrepQuestion, PrepAttemptRecord, PrepClassLevel } from '../../data/jnvst-types';

interface PrepMockTestTabProps {
  onSaveAttempt: (record: PrepAttemptRecord) => void;
}

type Stage = 'setup' | 'active' | 'result';

export function PrepMockTestTab({ onSaveAttempt }: PrepMockTestTabProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [stage, setStage] = useState<Stage>('setup');
  const [classLevel, setClassLevel] = useState<PrepClassLevel>(6);
  const [modeLength, setModeLength] = useState<'10' | 'full'>('10');
  const [questions, setQuestions] = useState<JnvstPrepQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [durationSec, setDurationSec] = useState(900);
  const [remainingSec, setRemainingSec] = useState(900);
  const [copied, setCopied] = useState(false);

  const startTest = () => {
    const pool = JNVST_ALL_QUESTIONS.filter((q) => q.classLevel === classLevel);
    const chosen = modeLength === '10' ? pool.slice(0, 10) : pool;
    const totalSeconds = chosen.length * 90; // 1.5 min per question
    setQuestions(chosen);
    setAnswers({});
    setMarked({});
    setCurrentIdx(0);
    setDurationSec(totalSeconds);
    setRemainingSec(totalSeconds);
    setCopied(false);
    setStage('active');
  };

  const finishTest = useCallback(() => {
    const total = questions.length || 1;
    const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const accuracyPct = Math.round((score / total) * 100);
    const timeTakenSec = Math.max(1, durationSec - remainingSec);

    const bySubject = new Map<string, { right: number; total: number }>();
    for (const q of questions) {
      const entry = bySubject.get(q.subject) ?? { right: 0, total: 0 };
      entry.total++;
      if (answers[q.id] === q.correctIndex) entry.right++;
      bySubject.set(q.subject, entry);
    }
    let weakSubject = 'None';
    let lowest = 2;
    bySubject.forEach((v, k) => {
      const ratio = v.right / v.total;
      if (ratio < lowest) {
        lowest = ratio;
        weakSubject = k;
      }
    });

    onSaveAttempt({
      id: `att-${Date.now().toString(36)}`,
      date: new Date().toISOString().slice(0, 10),
      classLevel,
      score,
      total: questions.length,
      accuracyPct,
      timeTakenSec,
      weakSubject
    });
    setStage('result');
  }, [answers, classLevel, durationSec, onSaveAttempt, questions, remainingSec]);

  useEffect(() => {
    if (stage !== 'active') return;
    const id = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  useEffect(() => {
    if (stage === 'active' && remainingSec === 0) {
      finishTest();
    }
  }, [finishTest, remainingSec, stage]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const breakdown = useMemo(() => {
    const map = new Map<string, { subject: string; subjectHi: string; right: number; total: number }>();
    for (const q of questions) {
      const cur = map.get(q.subject) ?? {
        subject: q.subject,
        subjectHi: q.subjectHi,
        right: 0,
        total: 0
      };
      cur.total++;
      if (answers[q.id] === q.correctIndex) cur.right++;
      map.set(q.subject, cur);
    }
    return Array.from(map.values());
  }, [answers, questions]);

  if (stage === 'setup') {
    const availCount = JNVST_ALL_QUESTIONS.filter((q) => q.classLevel === classLevel).length;
    return (
      <section className="panel-card glass mx-auto w-full max-w-2xl">
        <span className="badge badge-new w-fit">
          {isHi ? 'टाइम्ड परीक्षा सिम्युलेटर' : 'Timed CBT / OMR Simulator'}
        </span>
        <h2 className="panel-title">
          {isHi ? 'मॉक टेस्ट शुरू करें' : 'Configure Your Mock Test'}
        </h2>
        <p className="panel-desc">
          {isHi
            ? 'कोई विज्ञापन नहीं, सटीक टाइमर, प्रश्न पैलेट और तुरंत विषयवार विश्लेषण।'
            : 'Distraction-free exam screen (no ads inside active test), auto-submit timer, question palette, and instant analytics.'}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="mock-class" className="field-label">
              {isHi ? 'कक्षा चुनें' : 'Select Class'}
            </label>
            <select
              id="mock-class"
              className="control-select"
              value={classLevel}
              onChange={(e) => setClassLevel(Number(e.target.value) as PrepClassLevel)}
            >
              <option value={6}>{isHi ? 'कक्षा 6 (JNVST)' : 'Class 6 (JNVST)'}</option>
              <option value={9}>{isHi ? 'कक्षा 9 (LEST)' : 'Class 9 (LEST)'}</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="mock-len" className="field-label">
              {isHi ? 'टेस्ट लंबाई' : 'Test Length'}
            </label>
            <select
              id="mock-len"
              className="control-select"
              value={modeLength}
              onChange={(e) => setModeLength(e.target.value as '10' | 'full')}
            >
              <option value="10">{isHi ? '10 प्रश्न · 15 मिनट' : '10 Questions · 15 mins'}</option>
              <option value="full">
                {isHi
                  ? `पूर्ण बैंक (${availCount} प्रश्न · ${Math.round(availCount * 1.5)} मिनट)`
                  : `Full Bank (${availCount} Questions · ${Math.round(availCount * 1.5)} mins)`}
              </option>
            </select>
          </div>
        </div>

        <button type="button" onClick={startTest} className="btn btn-primary w-full">
          {isHi ? 'टाइम्ड मॉक टेस्ट शुरू करें' : 'Start Timed Mock Test'}
        </button>
      </section>
    );
  }

  if (stage === 'active') {
    const q = questions[currentIdx];
    const opts = isHi ? q.optionsHi : q.optionsEn;
    const picked = answers[q.id];
    const isMarked = Boolean(marked[q.id]);

    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        {/* Active Question Card (STRICTLY NO ADS INSIDE) */}
        <section className="panel-card glass">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <span className="badge badge-new">
              Q{currentIdx + 1}/{questions.length} · {isHi ? q.subjectHi : q.subject}
            </span>
            <span
              className={`badge font-mono ${remainingSec < 120 ? 'badge-urgent' : 'badge-amber'}`}
            >
              <Clock size={12} /> {formatTimer(remainingSec)}
            </span>
          </div>

          <h2 className="text-lg font-bold leading-snug">
            {isHi ? q.questionHi : q.questionEn}
          </h2>

          <div className="flex flex-col gap-2.5">
            {opts.map((opt, optIdx) => {
              const selected = picked === optIdx;
              return (
                <button
                  key={`${q.id}-${optIdx}`}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                  className="rounded-xl border px-4 py-3 text-left text-sm font-semibold transition"
                  style={{
                    borderColor: selected ? 'var(--cyan)' : 'var(--border-subtle)',
                    background: selected ? 'var(--cyan-soft)' : 'var(--bg-input)',
                    color: selected ? 'var(--cyan-text)' : 'var(--text-primary)'
                  }}
                >
                  {String.fromCharCode(65 + optIdx)}. {opt}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                {isHi ? '← पिछला' : '← Previous'}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${isMarked ? 'btn-amber' : 'btn-ghost'}`}
                onClick={() => setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              >
                <Flag size={13} />
                {isMarked ? (isHi ? 'चिह्नित' : 'Marked') : isHi ? 'समीक्षा हेतु चिह्नित' : 'Mark for Review'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentIdx + 1 < questions.length ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                >
                  {isHi ? 'अगला →' : 'Next →'}
                </button>
              ) : (
                <button type="button" className="btn btn-amber btn-sm" onClick={finishTest}>
                  {isHi ? 'टेस्ट सबमिट करें' : 'Submit Test'}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Question Palette */}
        <aside className="panel-card glass">
          <h3 className="text-sm font-bold">{isHi ? 'प्रश्न पैलेट' : 'Question Palette'}</h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((item, idx) => {
              const ans = answers[item.id] !== undefined;
              const mk = Boolean(marked[item.id]);
              const isCur = idx === currentIdx;
              const bg = mk
                ? 'var(--amber-soft)'
                : ans
                  ? 'var(--verified-soft)'
                  : 'var(--bg-input)';
              const bd = isCur
                ? 'var(--cyan)'
                : mk
                  ? 'var(--border-amber)'
                  : ans
                    ? 'var(--verified-border)'
                    : 'var(--border-subtle)';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className="flex h-10 items-center justify-center rounded-lg border text-xs font-bold"
                  style={{ background: bg, borderColor: bd }}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            <span>🟢 {isHi ? 'उत्तरित' : 'Answered'} · 🟠 {isHi ? 'समीक्षा' : 'Review'} · ⚪ {isHi ? 'शेष' : 'Unvisited'}</span>
          </div>
          <button type="button" className="btn btn-primary btn-sm w-full" onClick={finishTest}>
            {isHi ? 'टेस्ट समाप्त कर स्कोर देखें' : 'Submit & View Result'}
          </button>
        </aside>
      </div>
    );
  }

  /* Result & Analytics Screen */
  const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const accuracyPct = Math.round((score / Math.max(1, questions.length)) * 100);
  const timeTakenSec = Math.max(1, durationSec - remainingSec);
  const weak = breakdown.slice().sort((a, b) => a.right / a.total - b.right / b.total)[0];
  const scoreCardText = `JNV Times Mock Test (Class ${classLevel}): ${score}/${questions.length} (${accuracyPct}%) in ${formatTimer(timeTakenSec)}! Weak topic to revise: ${weak?.subject ?? 'None'}. Practice free at https://jnvtimes.in/jnvst-prep`;

  const copyCard = async () => {
    try {
      await navigator.clipboard.writeText(scoreCardText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="panel-card glass">
        <span className="badge badge-verified w-fit">
          {isHi ? 'मॉक टेस्ट परिणाम' : 'Mock Test Analytics'}
        </span>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="modal-info-box">
            <span>{isHi ? 'कुल स्कोर' : 'Total Score'}</span>
            <strong className="text-2xl" style={{ color: 'var(--cyan-text)' }}>
              {score} / {questions.length}
            </strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'सटीकता' : 'Accuracy'}</span>
            <strong className="text-2xl" style={{ color: 'var(--verified)' }}>
              {accuracyPct}%
            </strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'लगा समय' : 'Time Taken'}</span>
            <strong className="font-mono text-2xl">{formatTimer(timeTakenSec)}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'ध्यान देने योग्य विषय' : 'Focus Subject'}</span>
            <strong style={{ color: 'var(--amber-text)' }}>
              {weak ? (isHi ? weak.subjectHi : weak.subject) : '—'}
            </strong>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 className="text-sm font-bold">{isHi ? 'विषयवार प्रदर्शन' : 'Subject-Wise Breakdown'}</h3>
          {breakdown.map((b) => {
            const pct = Math.round((b.right / b.total) * 100);
            return (
              <div key={b.subject} className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <strong>{isHi ? b.subjectHi : b.subject}</strong>
                  <span>
                    {b.right}/{b.total} ({pct}%)
                  </span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: 'var(--bg-input)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: pct >= 70 ? 'var(--verified)' : pct >= 40 ? 'var(--amber)' : 'var(--urgent)'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(scoreCardText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm"
          >
            <Share2 size={14} />
            {isHi ? 'WhatsApp पर शेयर' : 'Share Score Card'}
          </a>
          <button type="button" onClick={copyCard} className="btn btn-ghost btn-sm">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? (isHi ? 'कॉपी हुआ' : 'Copied') : isHi ? 'स्कोर कार्ड कॉपी' : 'Copy Score Card'}
          </button>
          <button type="button" onClick={() => setStage('setup')} className="btn btn-primary btn-sm">
            <RotateCcw size={14} />
            {isHi ? 'नया मॉक टेस्ट' : 'New Mock Test'}
          </button>
        </div>
      </section>

      {/* Answer Review */}
      <section className="panel-card glass">
        <h3 className="panel-title">{isHi ? 'उत्तर समीक्षा' : 'Full Answer Review'}</h3>
        <div className="flex flex-col gap-3">
          {questions.map((q, idx) => {
            const picked = answers[q.id];
            const ok = picked === q.correctIndex;
            const opts = isHi ? q.optionsHi : q.optionsEn;
            return (
              <div
                key={q.id}
                className={`eligibility-result ${ok ? 'eligible' : 'ineligible'}`}
              >
                <strong className="text-sm">
                  Q{idx + 1}. {isHi ? q.questionHi : q.questionEn}
                </strong>
                <span className="text-xs">
                  {isHi ? 'सही उत्तर:' : 'Correct:'}{' '}
                  <strong>{opts[q.correctIndex]}</strong>
                  {picked !== undefined
                    ? ` · ${isHi ? 'आपका उत्तर:' : 'Yours:'} ${opts[picked]}`
                    : ` · ${isHi ? 'छोड़ा गया' : 'Skipped'}`}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? q.explanationHi : q.explanationEn}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
