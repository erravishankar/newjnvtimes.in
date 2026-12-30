'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  XCircle
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { JNVST_ALL_QUESTIONS, type JnvstPrepQuestion } from '../data/jnvst-prep';

const MISTAKES_KEY = 'jnvtimes-mistake-notebook-v1';
const MAX_MISTAKES = 40;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface MistakeEntry {
  id: string;
  classLevel: 6 | 9;
  subject: string;
  questionEn: string;
  questionHi: string;
  selectedIndex: number;
  correctIndex: number;
  hintEn: string;
  hintHi: string;
  explanationEn: string;
  explanationHi: string;
  savedAt: string;
}

export function OmrMistakeNotebookClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [classLevel, setClassLevel] = useState<6 | 9>(6);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [printMode, setPrintMode] = useState<'blank' | 'mistakes'>('blank');

  const sheetQuestions: JnvstPrepQuestion[] = useMemo(
    () => JNVST_ALL_QUESTIONS.filter((q) => q.classLevel === classLevel).slice(0, 12),
    [classLevel]
  );

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(MISTAKES_KEY) || '[]');
      if (Array.isArray(saved)) setMistakes(saved.slice(0, MAX_MISTAKES));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (submitted) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [submitted]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelect = (qId: string, idx: number) => {
    if (submitted) return;
    setAnswers((prev) => {
      if (prev[qId] === idx) {
        const copy = { ...prev };
        delete copy[qId];
        return copy;
      }
      return { ...prev, [qId]: idx };
    });
  };

  const handleReset = (nextClass?: 6 | 9) => {
    if (nextClass) setClassLevel(nextClass);
    setAnswers({});
    setSubmitted(false);
    setElapsedSec(0);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const today = new Date().toLocaleDateString(isHi ? 'hi-IN' : 'en-IN');
    const wrongEntries: MistakeEntry[] = [];

    for (const q of sheetQuestions) {
      const picked = answers[q.id];
      if (picked !== undefined && picked !== q.correctIndex) {
        wrongEntries.push({
          id: q.id,
          classLevel: q.classLevel,
          subject: q.subject,
          questionEn: q.questionEn,
          questionHi: q.questionHi,
          selectedIndex: picked,
          correctIndex: q.correctIndex,
          hintEn: q.hintEn,
          hintHi: q.hintHi,
          explanationEn: q.explanationEn,
          explanationHi: q.explanationHi,
          savedAt: today
        });
      }
    }

    if (wrongEntries.length > 0) {
      setMistakes((prev) => {
        const deduped = [
          ...wrongEntries,
          ...prev.filter((m) => !wrongEntries.some((w) => w.id === m.id))
        ].slice(0, MAX_MISTAKES);
        try {
          localStorage.setItem(MISTAKES_KEY, JSON.stringify(deduped));
        } catch {
          // ignore
        }
        return deduped;
      });
    }
  };

  const removeMistake = (id: string) => {
    setMistakes((prev) => {
      const next = prev.filter((m) => m.id !== id);
      try {
        localStorage.setItem(MISTAKES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const clearMistakes = () => {
    setMistakes([]);
    try {
      localStorage.removeItem(MISTAKES_KEY);
    } catch {
      // ignore
    }
  };

  const askNavoForHint = (m: MistakeEntry) => {
    const prompt = isHi
      ? `इस कक्षा ${m.classLevel} (${m.subject}) प्रश्न के लिए आसान हिंट व हल दें: "${m.questionHi}"`
      : `Give a step-by-step hint and solution for this Class ${m.classLevel} (${m.subject}) question: "${m.questionEn}"`;
    window.dispatchEvent(new CustomEvent('jnvtimes:ask-navo', { detail: { question: prompt } }));
  };

  const handlePrint = (mode: 'blank' | 'mistakes') => {
    setPrintMode(mode);
    setTimeout(() => window.print(), 60);
  };

  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const q of sheetQuestions) {
      const picked = answers[q.id];
      if (picked === undefined) continue;
      if (picked === q.correctIndex) correct += 1;
      else wrong += 1;
    }
    const attempted = correct + wrong;
    const unattempted = sheetQuestions.length - attempted;
    const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
    return { correct, wrong, unattempted, accuracy };
  }, [sheetQuestions, answers]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header className="page-hero no-print" style={{ marginBottom: 0 }}>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/jnvst-prep" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} />
            {isHi ? 'JNVST तैयारी हब' : 'JNVST Prep Hub'}
          </Link>
          <span className="badge badge-new">
            <ClipboardCheck size={12} />
            {isHi ? 'OMR अभ्यास + गलती नोटबुक' : 'OMR Practice + Mistake Notebook'}
          </span>
        </div>

        <h1 className="page-title">
          {isHi ? (
            <>
              टाइम्ड <span className="text-gradient">OMR अभ्यास</span> व गलती नोटबुक
            </>
          ) : (
            <>
              Timed <span className="text-gradient">OMR Practice</span> &amp; Mistake Notebook
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'कक्षा 6/9 के प्रश्नों पर OMR बबल भरें, तुरंत स्कोर देखें और गलत प्रश्नों को Navo से हिंट लेने हेतु स्वतः नोटबुक में सेव करें।'
            : 'Bubble Class 6 or 9 questions on a timed OMR sheet, get instant score analytics, and auto-queue wrong answers to open directly in Navo.'}
        </p>
      </header>

      {/* Toolbar */}
      <div className="no-print glass flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleReset(6)}
            className={`btn btn-sm ${classLevel === 6 ? 'btn-primary' : 'btn-ghost'}`}
          >
            {isHi ? 'कक्षा 6 (12 प्रश्न)' : 'Class 6 (12 Qs)'}
          </button>
          <button
            type="button"
            onClick={() => handleReset(9)}
            className={`btn btn-sm ${classLevel === 9 ? 'btn-primary' : 'btn-ghost'}`}
          >
            {isHi ? 'कक्षा 9 (12 प्रश्न)' : 'Class 9 (12 Qs)'}
          </button>
          <span className="badge badge-amber">
            <Clock size={12} /> {formatTime(elapsedSec)}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => handlePrint('blank')} className="btn btn-ghost btn-sm">
            <Printer size={13} />
            {isHi ? 'A4 OMR शीट प्रिंट' : 'Print A4 Blank OMR'}
          </button>
          <button type="button" onClick={() => handleReset()} className="btn btn-ghost btn-sm">
            <RotateCcw size={13} />
            {isHi ? 'रीसेट' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Score Breakdown */}
      {submitted ? (
        <section className="panel-card glass">
          <h2 className="panel-title">
            {isHi ? 'ऑटो-स्कोर विश्लेषण' : 'Auto-Score Breakdown'}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="modal-info-box">
              <span>{isHi ? 'सही' : 'Correct'}</span>
              <strong style={{ color: 'var(--verified)' }}>{stats.correct}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'गलत (नोटबुक में सेव)' : 'Wrong (Queued)'}</span>
              <strong style={{ color: 'var(--urgent)' }}>{stats.wrong}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'बिना हल किए' : 'Unattempted'}</span>
              <strong>{stats.unattempted}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'सटीकता' : 'Accuracy'}</span>
              <strong style={{ color: 'var(--cyan-text)' }}>{stats.accuracy}%</strong>
            </div>
          </div>
        </section>
      ) : null}

      {/* Question Grid + Bubble Sheet */}
      <div className="no-print grid gap-5 lg:grid-cols-[1.45fr_0.9fr]">
        <section className="panel-card glass" style={{ gap: 14 }}>
          <h2 className="panel-title">
            {isHi ? `कक्षा ${classLevel} प्रश्न पत्र` : `Class ${classLevel} Question Set`}
          </h2>
          {sheetQuestions.map((q, idx) => {
            const picked = answers[q.id];
            const isCorrect = submitted && picked === q.correctIndex;
            const isWrong = submitted && picked !== undefined && picked !== q.correctIndex;
            return (
              <article
                key={q.id}
                className="rounded-xl border p-3.5 text-sm"
                style={{
                  borderColor: isCorrect
                    ? 'var(--verified-border)'
                    : isWrong
                      ? 'var(--urgent-border)'
                      : 'var(--border-subtle)',
                  background: 'var(--bg-input)'
                }}
              >
                <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                  <span className="badge badge-new">
                    Q{idx + 1} · {isHi ? q.subjectHi : q.subject}
                  </span>
                  {isCorrect ? <CheckCircle2 size={15} style={{ color: 'var(--verified)' }} /> : null}
                  {isWrong ? <XCircle size={15} style={{ color: 'var(--urgent)' }} /> : null}
                </div>
                <p className="mb-2 font-semibold">{isHi ? q.questionHi : q.questionEn}</p>
                <div className="grid gap-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {(isHi ? q.optionsHi : q.optionsEn).map((opt, oi) => (
                    <span key={oi}>
                      <strong>{LETTERS[oi]})</strong> {opt}
                    </span>
                  ))}
                </div>
                {submitted ? (
                  <p className="mt-2 text-xs" style={{ color: 'var(--cyan-text)' }}>
                    {isHi ? `सही उत्तर: ${LETTERS[q.correctIndex]}) — ${q.explanationHi}` : `Answer: ${LETTERS[q.correctIndex]}) — ${q.explanationEn}`}
                  </p>
                ) : null}
              </article>
            );
          })}
        </section>

        {/* Interactive OMR Bubble Column */}
        <aside className="panel-card glass h-fit lg:sticky lg:top-20">
          <h2 className="panel-title">
            {isHi ? 'OMR उत्तर पत्रक' : 'OMR Bubble Sheet'}
          </h2>
          <p className="panel-desc">
            {isHi
              ? 'हर प्रश्न के लिए केवल एक गोला चुनें (दोबारा दबाने पर हटाएँ)।'
              : 'Shade one circle per question (click again to clear).'}
          </p>

          <div className="flex flex-col gap-2">
            {sheetQuestions.map((q, idx) => {
              const picked = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-input)' }}
                >
                  <strong className="w-9 text-xs">Q{idx + 1}</strong>
                  <div className="flex gap-2">
                    {LETTERS.map((letter, oi) => {
                      const active = picked === oi;
                      const showRight = submitted && oi === q.correctIndex;
                      const showWrong = submitted && active && oi !== q.correctIndex;
                      return (
                        <button
                          key={letter}
                          type="button"
                          aria-label={`Q${idx + 1} option ${letter}`}
                          aria-pressed={active}
                          onClick={() => handleSelect(q.id, oi)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition"
                          style={{
                            borderColor: showRight
                              ? 'var(--verified)'
                              : showWrong
                                ? 'var(--urgent)'
                                : active
                                  ? 'var(--cyan)'
                                  : 'var(--border-subtle)',
                            background: showRight
                              ? 'var(--verified)'
                              : showWrong
                                ? 'var(--urgent)'
                                : active
                                  ? '#2563EB'
                                  : 'transparent',
                            color: active || showRight || showWrong ? '#fff' : 'var(--text-primary)'
                          }}
                        >
                          {letter}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={submitted}
            onClick={handleSubmit}
            className="btn btn-primary w-full"
          >
            {submitted
              ? isHi ? 'स्कोर तैयार है' : 'Submitted'
              : isHi ? 'OMR जमा करें व जाँचें' : 'Submit & Check OMR'}
          </button>
        </aside>
      </div>

      {/* Auto-Queued Mistake Notebook */}
      <section className="panel-card glass no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="panel-title">
              {isHi ? `गलती नोटबुक (${mistakes.length})` : `Mistake Notebook (${mistakes.length})`}
            </h2>
            <p className="panel-desc">
              {isHi
                ? 'आपके ब्राउज़र (localStorage) में अधिकतम 40 गलत प्रश्न सहेजे जाते हैं — 0 Firestore राइट।'
                : 'Stores up to 40 wrong questions locally in your browser with zero Firestore writes.'}
            </p>
          </div>
          {mistakes.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handlePrint('mistakes')}
                className="btn btn-ghost btn-sm"
              >
                <Printer size={13} />
                {isHi ? 'नोटबुक प्रिंट' : 'Print Mistakes'}
              </button>
              <button type="button" onClick={clearMistakes} className="btn btn-ghost btn-sm">
                <Trash2 size={13} />
                {isHi ? 'सब साफ़ करें' : 'Clear All'}
              </button>
            </div>
          ) : null}
        </div>

        {mistakes.length === 0 ? (
          <div className="empty-state">
            {isHi
              ? 'अभी कोई गलत प्रश्न नहीं है। ऊपर OMR जमा करने पर गलत उत्तर यहाँ स्वतः जुड़ जाएँगे।'
              : 'No queued mistakes yet. Wrong answers after submitting an OMR sheet automatically appear here.'}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {mistakes.map((m) => (
              <article key={m.id} className="modal-info-box flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="badge badge-urgent">
                    C{m.classLevel} · {m.subject}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeMistake(m.id)}
                    aria-label={isHi ? 'हटाएँ' : 'Remove mistake'}
                    style={{ color: 'var(--urgent)' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <strong className="text-sm">{isHi ? m.questionHi : m.questionEn}</strong>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {isHi
                    ? `सही उत्तर: ${LETTERS[m.correctIndex]} · आपका चयन: ${LETTERS[m.selectedIndex]}`
                    : `Correct: ${LETTERS[m.correctIndex]} · Your pick: ${LETTERS[m.selectedIndex]}`}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {isHi ? `हिंट: ${m.hintHi}` : `Hint: ${m.hintEn}`}
                </p>
                <button
                  type="button"
                  onClick={() => askNavoForHint(m)}
                  className="btn btn-primary btn-sm w-fit"
                >
                  <Sparkles size={13} />
                  {isHi ? 'नवो (Navo) से हिंट लें' : 'Ask Navo for Hint'}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Clean A4 Printable Sheet (visible only in @media print) */}
      <section className="print-only omr-print-sheet">
        {printMode === 'blank' ? (
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
              JNV Times (jnvtimes.in) — A4 Blank OMR Practice Sheet (Class {classLevel})
            </h1>
            <p style={{ fontSize: 11, marginBottom: 12 }}>
              Name: __________________________ &nbsp; Roll No.: __________________ &nbsp; Date: ____________
            </p>
            <div className="omr-print-grid">
              {Array.from({ length: 40 }, (_, i) => (
                <div key={i} className="omr-print-row">
                  <span style={{ width: 26, fontWeight: 700 }}>{i + 1}.</span>
                  {LETTERS.map((l) => (
                    <span key={l} className="omr-print-bubble">
                      {l}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <p style={{ marginTop: 14, fontSize: 10 }}>
              Tip: Shade one circle completely with a blue/black ballpoint pen. Practice free at https://jnvtimes.in/jnvst-prep/omr
            </p>
          </div>
        ) : (
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
              JNV Times — Mistake Notebook Revision Sheet ({mistakes.length} Questions)
            </h1>
            {mistakes.map((m, i) => (
              <div key={m.id} style={{ marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid #cbd5e1', fontSize: 11 }}>
                <strong>
                  {i + 1}. [Class {m.classLevel} · {m.subject}] {isHi ? m.questionHi : m.questionEn}
                </strong>
                <div>
                  Correct: {LETTERS[m.correctIndex]} | Hint: {isHi ? m.hintHi : m.hintEn}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
