'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Printer,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  XCircle
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { useAuth } from './AuthProvider';
import { JNVST_CLASS6_QUESTIONS, type JnvstPrepQuestion } from '../data/jnvst-prep';
import {
  BUBBLE_CHOICES,
  CLASS6_OMR_SECTIONS,
  CLASS6_TOTAL_QUESTIONS,
  DEFAULT_OMR_DURATION_SEC,
  OMR_DRAFT_KEY,
  OMR_HISTORY_KEY,
  OMR_MAX_MISTAKES,
  OMR_MAX_SAVED_ATTEMPTS,
  OMR_MISTAKES_KEY,
  type BubbleChoice,
  type OmrFinishedAttempt,
  type OmrMistakeItem,
  type OmrSectionId,
  type OmrState
} from '../types/omr';
import { OmrRow } from './OmrRow';

function createAttemptId(): string {
  return `omr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function createFreshState(durationSec = DEFAULT_OMR_DURATION_SEC): OmrState {
  return {
    attemptId: createAttemptId(),
    answers: {},
    flagged: [],
    startedAt: Date.now(),
    durationSec
  };
}

function formatClock(sec: number): string {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function OmrWorkspace() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const isHi = lang === 'hi';
  const [serverVerified, setServerVerified] = useState<'idle' | 'saved' | 'local'>('idle');

  const [state, setState] = useState<OmrState>(() => createFreshState());
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [activeQ, setActiveQ] = useState<number>(1);
  const [activeSection, setActiveSection] = useState<'all' | OmrSectionId>('all');
  const [mobileQuestionOpen, setMobileQuestionOpen] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const [history, setHistory] = useState<OmrFinishedAttempt[]>([]);
  const [mistakes, setMistakes] = useState<OmrMistakeItem[]>([]);
  const autoSubmitRef = useRef(false);

  // Map verified static Class 6 questions onto real section slots (never invent questions!)
  const questionMap = useMemo(() => {
    const map = new Map<number, JnvstPrepQuestion>();
    const mat = JNVST_CLASS6_QUESTIONS.filter((q) => q.subject === 'MAT');
    const arith = JNVST_CLASS6_QUESTIONS.filter((q) => q.subject === 'Arithmetic');
    const langQs = JNVST_CLASS6_QUESTIONS.filter((q) => q.subject === 'Language');
    mat.forEach((q, i) => {
      if (1 + i <= 40) map.set(1 + i, q);
    });
    arith.forEach((q, i) => {
      if (41 + i <= 60) map.set(41 + i, q);
    });
    langQs.forEach((q, i) => {
      if (61 + i <= 80) map.set(61 + i, q);
    });
    return map;
  }, []);

  // Hydrate bounded draft, finished attempts & mistake notebook from localStorage
  useEffect(() => {
    try {
      const rawDraft = localStorage.getItem(OMR_DRAFT_KEY);
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft) as OmrState;
        if (parsed && typeof parsed.attemptId === 'string' && typeof parsed.durationSec === 'number') {
          setState({
            attemptId: parsed.attemptId,
            answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
            flagged: Array.isArray(parsed.flagged) ? parsed.flagged.slice(0, CLASS6_TOTAL_QUESTIONS) : [],
            startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : Date.now(),
            durationSec: parsed.durationSec > 0 ? parsed.durationSec : DEFAULT_OMR_DURATION_SEC
          });
        }
      }
      const rawHist = JSON.parse(localStorage.getItem(OMR_HISTORY_KEY) || '[]');
      if (Array.isArray(rawHist)) setHistory(rawHist.slice(0, OMR_MAX_SAVED_ATTEMPTS));

      const rawMistakes = JSON.parse(localStorage.getItem(OMR_MISTAKES_KEY) || '[]');
      if (Array.isArray(rawMistakes)) setMistakes(rawMistakes.slice(0, OMR_MAX_MISTAKES));
    } catch {
      // Ignore corrupt localStorage entries
    }
    setNowMs(Date.now());
    setHydrated(true);
  }, []);

  // Local autosave on every bubble/flag/state change
  useEffect(() => {
    if (!hydrated || submitted) return;
    try {
      localStorage.setItem(OMR_DRAFT_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, state, submitted]);

  const elapsedSec = hydrated
    ? Math.max(0, Math.floor((nowMs - state.startedAt) / 1000))
    : 0;
  const remainingSec = Math.max(0, state.durationSec - elapsedSec);

  const finalizeSubmit = useCallback(
    (isAuto: boolean) => {
      if (autoSubmitRef.current && isAuto) return;
      autoSubmitRef.current = true;
      setConfirmOpen(false);
      setSubmitted(true);
      setAutoSubmitted(isAuto);

      let attempted = 0;
      let gradedCount = 0;
      let correctCount = 0;
      let wrongCount = 0;
      let skippedGradedCount = 0;
      const newMistakes: OmrMistakeItem[] = [];
      const today = new Date().toLocaleDateString(isHi ? 'hi-IN' : 'en-IN');

      for (let qNum = 1; qNum <= CLASS6_TOTAL_QUESTIONS; qNum += 1) {
        const picked = state.answers[qNum] ?? null;
        if (picked !== null) attempted += 1;

        const qDoc = questionMap.get(qNum);
        if (!qDoc) continue;
        gradedCount += 1;
        const correctLetter = BUBBLE_CHOICES[qDoc.correctIndex];
        if (picked === correctLetter) {
          correctCount += 1;
        } else {
          if (picked === null) skippedGradedCount += 1;
          else wrongCount += 1;
          newMistakes.push({
            id: qDoc.id,
            questionNumber: qNum,
            subject: qDoc.subject,
            status: picked === null ? 'skipped' : 'wrong',
            selected: picked,
            correct: correctLetter,
            questionEn: qDoc.questionEn,
            questionHi: qDoc.questionHi,
            explanationEn: qDoc.explanationEn,
            explanationHi: qDoc.explanationHi,
            savedAt: today
          });
        }
      }

      const finished: OmrFinishedAttempt = {
        attemptId: state.attemptId,
        finishedAt: new Date().toISOString(),
        autoSubmitted: isAuto,
        elapsedSec: Math.min(state.durationSec, Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000))),
        durationSec: state.durationSec,
        attemptedCount: attempted,
        unattemptedCount: CLASS6_TOTAL_QUESTIONS - attempted,
        flaggedCount: state.flagged.length,
        gradedCount,
        correctCount,
        wrongCount,
        skippedGradedCount
      };

      setHistory((prev) => {
        const next = [finished, ...prev.filter((a) => a.attemptId !== finished.attemptId)].slice(
          0,
          OMR_MAX_SAVED_ATTEMPTS
        );
        try {
          localStorage.setItem(OMR_HISTORY_KEY, JSON.stringify(next));
          localStorage.removeItem(OMR_DRAFT_KEY);
        } catch {
          // ignore
        }
        return next;
      });

      if (user) {
        void (async () => {
          try {
            const idToken = await user.getIdToken();
            const res = await fetch('/api/omr/submit', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`
              },
              body: JSON.stringify({
                attemptId: state.attemptId,
                examId: 'jnvst-class6-omr',
                startedAt: state.startedAt,
                durationSec: state.durationSec,
                answers: state.answers
              })
            });
            setServerVerified(res.ok ? 'saved' : 'local');
          } catch {
            setServerVerified('local');
          }
        })();
      } else {
        setServerVerified('local');
      }

      if (newMistakes.length > 0) {
        setMistakes((prev) => {
          const deduped = [
            ...newMistakes,
            ...prev.filter((m) => !newMistakes.some((nm) => nm.id === m.id))
          ].slice(0, OMR_MAX_MISTAKES);
          try {
            localStorage.setItem(OMR_MISTAKES_KEY, JSON.stringify(deduped));
          } catch {
            // ignore
          }
          return deduped;
        });
      }
    },
    [isHi, questionMap, state, user]
  );

  // Tick timer every second & trigger clean auto-submit on expiry
  useEffect(() => {
    if (!hydrated || submitted) return;
    const id = setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      const secLeft = state.durationSec - Math.floor((now - state.startedAt) / 1000);
      if (secLeft <= 0) {
        finalizeSubmit(true);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [finalizeSubmit, hydrated, state.durationSec, state.startedAt, submitted]);

  const sectionStats = useMemo(() => {
    return CLASS6_OMR_SECTIONS.map((sec) => {
      let attempted = 0;
      let flagged = 0;
      for (let i = sec.start; i <= sec.end; i += 1) {
        if ((state.answers[i] ?? null) !== null) attempted += 1;
        if (state.flagged.includes(i)) flagged += 1;
      }
      return {
        ...sec,
        attempted,
        unattempted: sec.total - attempted,
        flagged
      };
    });
  }, [state.answers, state.flagged]);

  const totals = useMemo(() => {
    const attempted = sectionStats.reduce((sum, s) => sum + s.attempted, 0);
    return {
      attempted,
      unattempted: CLASS6_TOTAL_QUESTIONS - attempted,
      flagged: state.flagged.length
    };
  }, [sectionStats, state.flagged.length]);

  const visibleNumbers = useMemo(() => {
    const target =
      activeSection === 'all'
        ? { start: 1, end: CLASS6_TOTAL_QUESTIONS }
        : CLASS6_OMR_SECTIONS.find((s) => s.id === activeSection) ?? { start: 1, end: 80 };
    const arr: number[] = [];
    for (let i = target.start; i <= target.end; i += 1) arr.push(i);
    return arr;
  }, [activeSection]);

  const handleSelect = (qNum: number, choice: Exclude<BubbleChoice, null>) => {
    if (submitted) return;
    setActiveQ(qNum);
    setState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [qNum]: prev.answers[qNum] === choice ? null : choice
      }
    }));
  };

  const handleClear = (qNum: number) => {
    if (submitted) return;
    setState((prev) => ({
      ...prev,
      answers: { ...prev.answers, [qNum]: null }
    }));
  };

  const handleToggleFlag = (qNum: number) => {
    if (submitted) return;
    setState((prev) => ({
      ...prev,
      flagged: prev.flagged.includes(qNum)
        ? prev.flagged.filter((n) => n !== qNum)
        : [...prev.flagged, qNum].sort((a, b) => a - b)
    }));
  };

  const handleStartFresh = (durationSec = DEFAULT_OMR_DURATION_SEC) => {
    autoSubmitRef.current = false;
    const fresh = createFreshState(durationSec);
    setState(fresh);
    setNowMs(Date.now());
    setSubmitted(false);
    setAutoSubmitted(false);
    setServerVerified('idle');
    setConfirmOpen(false);
    setActiveQ(1);
    try {
      localStorage.setItem(OMR_DRAFT_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  };

  const clearMistakes = () => {
    setMistakes([]);
    try {
      localStorage.removeItem(OMR_MISTAKES_KEY);
    } catch {
      // ignore
    }
  };

  const activeQuestion = questionMap.get(activeQ) ?? null;
  const activeSectionMeta = CLASS6_OMR_SECTIONS.find(
    (s) => activeQ >= s.start && activeQ <= s.end
  )!;
  const activePicked = state.answers[activeQ] ?? null;
  const activeCorrect = activeQuestion ? BUBBLE_CHOICES[activeQuestion.correctIndex] : null;
  const latestResult = submitted ? history[0] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Actions (hidden in print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <Link href="/jnvst-prep" className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} /> {isHi ? 'JNVST तैयारी हब' : 'JNVST Prep Hub'}
        </Link>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
            <Printer size={14} /> {isHi ? 'A4 OMR प्रिंट करें' : 'Print A4 OMR Sheet'}
          </button>
          <button
            type="button"
            onClick={() => handleStartFresh(state.durationSec)}
            className="btn btn-ghost btn-sm"
          >
            <RotateCcw size={14} /> {isHi ? 'नया प्रयास' : 'New Attempt'}
          </button>
        </div>
      </div>

      {/* Hero + Timer Header (hidden in print) */}
      <header className="page-hero no-print" style={{ marginBottom: 0 }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="badge badge-new w-fit">
              {isHi ? 'कक्षा 6 JNVST · 80-प्रश्न डिजिटल OMR' : 'Class 6 JNVST · 80-Question Digital OMR'}
            </span>
            <h1 className="page-title">
              {isHi ? 'डिजिटल OMR शीट अभ्यास' : 'Digital OMR Sheet Practice'}
            </h1>
            <p className="page-subtitle">
              {isHi
                ? 'मानसिक योग्यता (1–40), अंकगणित (41–60) व भाषा (61–80) — प्रत्येक बदलाव लोकल ऑटो-सेव होता है।'
                : 'Mental Ability (1–40), Arithmetic (41–60), and Language (61–80) — every bubble and flag autosaves locally.'}
            </p>
          </div>

          <div
            className="flex flex-col items-end gap-1.5 rounded-xl px-4 py-3"
            style={{
              background: remainingSec < 300 && !submitted ? 'rgba(239, 68, 68, 0.14)' : 'rgba(0, 240, 255, 0.08)',
              border: `1px solid ${remainingSec < 300 && !submitted ? 'rgba(239, 68, 68, 0.45)' : 'rgba(0, 240, 255, 0.25)'}`
            }}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              <Clock size={14} /> {isHi ? 'शेष समय' : 'Time Remaining'}
            </span>
            <strong className="font-mono text-2xl" style={{ color: remainingSec < 300 && !submitted ? '#ef4444' : 'var(--cyan-text)' }}>
              {hydrated ? formatClock(remainingSec) : '02:00:00'}
            </strong>
            {!submitted && (
              <div className="flex gap-1">
                {[
                  { label: '20m', sec: 20 * 60 },
                  { label: '60m', sec: 60 * 60 },
                  { label: '120m', sec: 120 * 60 }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleStartFresh(preset.sec)}
                    className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      border: '1px solid var(--border)',
                      background: state.durationSec === preset.sec ? 'rgba(0,240,255,0.2)' : 'transparent',
                      color: 'var(--text-primary)'
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Per-Section Unattempted & Flagged Counters */}
      <section className="grid gap-3 sm:grid-cols-3 no-print">
        {sectionStats.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => {
              setActiveSection(sec.id);
              setActiveQ(sec.start);
            }}
            className="panel-card glass text-left transition hover:border-cyan-400"
            style={{
              padding: 14,
              borderColor: activeSection === sec.id ? 'rgba(0, 240, 255, 0.5)' : undefined
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm">{isHi ? sec.labelHi : sec.labelEn}</strong>
              <span className="badge badge-neutral text-[10px]">
                {sec.start}–{sec.end}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--cyan-text)' }}>
                {isHi ? 'भरे' : 'Filled'}: <strong>{sec.attempted}</strong>
              </span>
              <span>
                {isHi ? 'शेष' : 'Unattempted'}: <strong>{sec.unattempted}</strong>
              </span>
              <span style={{ color: '#f59e0b' }}>
                {isHi ? 'फ़्लैग' : 'Flagged'}: <strong>{sec.flagged}</strong>
              </span>
            </div>
          </button>
        ))}
      </section>

      {/* Post-Submit Summary Banner */}
      {submitted && latestResult && (
        <section
          className="panel-card glass no-print"
          style={{ borderColor: 'rgba(16, 185, 129, 0.4)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong className="inline-flex items-center gap-2 text-base">
                <CheckCircle2 size={18} style={{ color: '#10b981' }} />
                {autoSubmitted
                  ? isHi ? 'समय समाप्त — OMR ऑटो-सबमिट हुई!' : 'Time Up — OMR Auto-Submitted!'
                  : isHi ? 'OMR समीक्षा मोड सक्रिय' : 'OMR Review Mode Active'}
                {serverVerified === 'saved' && (
                  <span className="badge badge-verified text-[10px]">
                    {isHi ? 'सर्वर सत्यापित' : 'Server Verified'}
                  </span>
                )}
                {serverVerified === 'local' && (
                  <span className="badge badge-neutral text-[10px]">
                    {isHi ? 'लोकल गेस्ट मोड' : 'Local Guest Mode'}
                  </span>
                )}
              </strong>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                {isHi
                  ? 'हरा = सही, लाल = गलत, स्लेटी = छोड़े गए। बैंक-आधारित गलत/छोड़े प्रश्न Mistake Notebook में जोड़े गए।'
                  : 'Green = correct, Red = wrong, Grey = skipped. Verified-bank wrong/skipped items queued into Mistake Notebook.'}
              </p>
            </div>
            <button type="button" onClick={() => handleStartFresh()} className="btn btn-primary btn-sm">
              <RotateCcw size={14} /> {isHi ? 'दोबारा अभ्यास करें' : 'Practice Again'}
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-4 text-xs">
            <div className="modal-info-box">
              <span>{isHi ? 'कुल भरे / शेष' : 'Filled / Unattempted'}</span>
              <strong>{latestResult.attemptedCount} / {latestResult.unattemptedCount}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'बैंक स्कोर (सही)' : 'Verified Bank Score'}</span>
              <strong style={{ color: '#10b981' }}>{latestResult.correctCount} / {latestResult.gradedCount}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'गलत / छोड़े (बैंक)' : 'Wrong / Skipped (Bank)'}</span>
              <strong style={{ color: '#ef4444' }}>{latestResult.wrongCount} / {latestResult.skippedGradedCount}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'समय लगा' : 'Time Taken'}</span>
              <strong>{formatClock(latestResult.elapsedSec)}</strong>
            </div>
          </div>
        </section>
      )}

      {/* Main Responsive Split Workspace: Desktop Left Question + Right Sticky OMR; Mobile Collapsible Top + Bottom Sheet */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_440px] no-print items-start">
        {/* Left / Top Collapsible Question Card */}
        <section className="panel-card glass lg:sticky lg:top-20">
          <button
            type="button"
            onClick={() => setMobileQuestionOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 text-left lg:cursor-default"
            aria-expanded={mobileQuestionOpen}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-new">
                Q{String(activeQ).padStart(2, '0')}
              </span>
              <span className="text-sm font-bold">
                {isHi ? activeSectionMeta.labelHi : activeSectionMeta.labelEn}
              </span>
              {state.flagged.includes(activeQ) && (
                <span className="badge badge-amber">
                  <Flag size={11} /> {isHi ? 'समीक्षा' : 'Flagged'}
                </span>
              )}
            </div>
            <span className="lg:hidden">
              {mobileQuestionOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </span>
          </button>

          <div className={`${mobileQuestionOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-3 mt-2`}>
            {activeQuestion ? (
              <>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {activeQuestion.topic} · {activeQuestion.difficulty}
                </span>
                <p className="text-base font-medium leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {isHi ? activeQuestion.questionHi : activeQuestion.questionEn}
                </p>
                <div className="grid gap-2">
                  {(isHi ? activeQuestion.optionsHi : activeQuestion.optionsEn).map((opt, idx) => {
                    const letter = BUBBLE_CHOICES[idx];
                    const picked = activePicked === letter;
                    const isRight = submitted && letter === activeCorrect;
                    const isWrong = submitted && picked && letter !== activeCorrect;
                    return (
                      <button
                        key={letter}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelect(activeQ, letter)}
                        className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition"
                        style={{
                          border: `1px solid ${
                            isRight ? '#10b981' : isWrong ? '#ef4444' : picked ? 'var(--cyan)' : 'var(--border)'
                          }`,
                          background: isRight
                            ? 'rgba(16, 185, 129, 0.14)'
                            : isWrong
                              ? 'rgba(239, 68, 68, 0.14)'
                              : picked
                                ? 'rgba(0, 240, 255, 0.12)'
                                : 'rgba(255,255,255,0.02)'
                        }}
                      >
                        <strong style={{ color: isRight ? '#10b981' : isWrong ? '#ef4444' : 'var(--cyan-text)' }}>
                          ({letter})
                        </strong>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <div
                    className="rounded-xl p-3 text-xs"
                    style={{ background: 'rgba(0, 240, 255, 0.06)', border: '1px solid rgba(0, 240, 255, 0.2)' }}
                  >
                    <strong>
                      {isHi ? `सही उत्तर: ${activeCorrect}` : `Correct Answer: ${activeCorrect}`}
                    </strong>
                    <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {isHi ? activeQuestion.explanationHi : activeQuestion.explanationEn}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div
                className="rounded-xl p-4 text-sm"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}
              >
                <div className="inline-flex items-center gap-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
                  <BookOpen size={16} style={{ color: 'var(--cyan-text)' }} />
                  {isHi
                    ? `प्रश्न #${activeQ} — ऑफ़लाइन बुकलेट अभ्यास मोड`
                    : `Question #${activeQ} — Offline Booklet Practice Slot`}
                </div>
                <p className="mt-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {isHi
                    ? 'इस स्लॉट के लिए अपना मुद्रित JNVST प्रश्नपत्र या आधिकारिक मॉडल पेपर देखें और दाईं ओर OMR गोला भरें। कोई नकली प्रश्न नहीं जोड़ा गया है।'
                    : 'Use your printed JNVST booklet or official model paper for this slot and bubble your answer on the OMR sheet. No fabricated questions are shown.'}
                </p>
                <Link href="/jnvst-prep" className="btn btn-ghost btn-sm mt-3">
                  {isHi ? 'PYQ / पेपर देखें' : 'Browse PYQ Papers'}
                </Link>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={activeQ <= 1}
                  onClick={() => setActiveQ((q) => Math.max(1, q - 1))}
                  className="btn btn-ghost btn-sm min-h-[44px]"
                >
                  {isHi ? '← पिछला' : '← Prev'}
                </button>
                <button
                  type="button"
                  disabled={activeQ >= CLASS6_TOTAL_QUESTIONS}
                  onClick={() => setActiveQ((q) => Math.min(CLASS6_TOTAL_QUESTIONS, q + 1))}
                  className="btn btn-ghost btn-sm min-h-[44px]"
                >
                  {isHi ? 'अगला →' : 'Next →'}
                </button>
              </div>
              <Link
                href={`/e-jnv?topic=omr-q${activeQ}`}
                className="btn btn-primary btn-sm min-h-[44px]"
              >
                <Sparkles size={14} /> {isHi ? 'नवो से पूछें' : 'Ask e-JNV Tutor'}
              </Link>
            </div>
          </div>
        </section>

        {/* Right / Bottom Sticky OMR Bubble Sheet Panel */}
        <section className="panel-card glass">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-sm">
              {isHi ? 'OMR बबल शीट (80 प्रश्न)' : 'OMR Bubble Sheet (80 Qs)'}
            </strong>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {isHi
                ? `भरे ${totals.attempted} · शेष ${totals.unattempted} · फ़्लैग ${totals.flagged}`
                : `Filled ${totals.attempted} · Unattempted ${totals.unattempted} · Flagged ${totals.flagged}`}
            </span>
          </div>

          {/* Section Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all' as const, en: 'All (1–80)', hi: 'सभी (1–80)' },
              { id: 'mat' as const, en: 'MAT (1–40)', hi: 'MAT (1–40)' },
              { id: 'arithmetic' as const, en: 'Arith (41–60)', hi: 'गणित (41–60)' },
              { id: 'language' as const, en: 'Lang (61–80)', hi: 'भाषा (61–80)' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`btn btn-sm min-h-[44px] ${activeSection === tab.id ? 'btn-primary' : 'btn-ghost'}`}
              >
                {isHi ? tab.hi : tab.en}
              </button>
            ))}
          </div>

          {/* Scrollable Bubble Rows */}
          <div
            className="flex flex-col gap-1.5 overflow-y-auto pr-1"
            style={{ maxHeight: '62vh' }}
          >
            {visibleNumbers.map((qNum) => {
              const qDoc = questionMap.get(qNum);
              return (
                <OmrRow
                  key={qNum}
                  questionNumber={qNum}
                  choice={state.answers[qNum] ?? null}
                  flagged={state.flagged.includes(qNum)}
                  active={activeQ === qNum}
                  submitted={submitted}
                  hasKey={Boolean(qDoc)}
                  correctChoice={qDoc ? BUBBLE_CHOICES[qDoc.correctIndex] : null}
                  isHi={isHi}
                  onFocus={setActiveQ}
                  onSelect={handleSelect}
                  onClear={handleClear}
                  onToggleFlag={handleToggleFlag}
                />
              );
            })}
          </div>

          {!submitted && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="btn btn-primary w-full min-h-[44px]"
            >
              <Send size={15} />
              {isHi ? 'OMR शीट सबमिट करें' : 'Submit OMR Sheet'}
            </button>
          )}
        </section>
      </div>

      {/* Submit Confirmation Modal */}
      {confirmOpen && !submitted && (
        <div
          role="dialog"
          aria-modal="true"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
        >
          <div className="panel-card glass w-full max-w-md">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold">
              <AlertTriangle size={18} style={{ color: '#f59e0b' }} />
              {isHi ? 'सबमिट की पुष्टि करें' : 'Confirm OMR Submission'}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {isHi
                ? 'सबमिट करने के बाद समीक्षा मोड खुल जाएगा और आप उत्तर नहीं बदल पाएँगे।'
                : 'Submitting opens Review Mode and locks your bubbles for this attempt.'}
            </p>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="modal-info-box">
                <span>{isHi ? 'भरे हुए' : 'Attempted'}</span>
                <strong style={{ color: 'var(--cyan-text)' }}>{totals.attempted}</strong>
              </div>
              <div className="modal-info-box">
                <span>{isHi ? 'बिना हल किए' : 'Unattempted'}</span>
                <strong>{totals.unattempted}</strong>
              </div>
              <div className="modal-info-box">
                <span>{isHi ? 'समीक्षा फ़्लैग' : 'Flagged'}</span>
                <strong style={{ color: '#f59e0b' }}>{totals.flagged}</strong>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setConfirmOpen(false)} className="btn btn-ghost min-h-[44px]">
                {isHi ? 'वापस जाएँ' : 'Keep Bubbling'}
              </button>
              <button type="button" onClick={() => finalizeSubmit(false)} className="btn btn-primary min-h-[44px]">
                {isHi ? 'हाँ, सबमिट करें' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mistake Notebook (bounded to 20 entries) */}
      <section className="panel-card glass no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">
              {isHi ? `गलतियाँ नोटबुक (${mistakes.length}/${OMR_MAX_MISTAKES})` : `Mistake Notebook (${mistakes.length}/${OMR_MAX_MISTAKES})`}
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {isHi
                ? 'गलत या छोड़े गए बैंक प्रश्न स्वतः यहाँ सहेजे जाते हैं (अधिकतम 20)।'
                : 'Wrong or skipped verified-bank questions auto-queue here locally (max 20).'}
            </p>
          </div>
          {mistakes.length > 0 && (
            <button type="button" onClick={clearMistakes} className="btn btn-ghost btn-sm">
              <Trash2 size={13} /> {isHi ? 'साफ़ करें' : 'Clear All'}
            </button>
          )}
        </div>
        {mistakes.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'अभी कोई गलती सहेजी नहीं गई है।' : 'No mistakes queued yet — submit an OMR attempt to populate review items.'}
          </p>
        ) : (
          <div className="grid gap-2 md:grid-cols-2">
            {mistakes.map((m) => (
              <div
                key={m.id}
                className="flex flex-col gap-1.5 rounded-xl p-3 text-xs"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-bold">
                    {m.status === 'wrong' ? (
                      <XCircle size={13} style={{ color: '#ef4444' }} />
                    ) : (
                      <Clock size={13} style={{ color: '#94a3b8' }} />
                    )}
                    Q{m.questionNumber || '—'} · {m.subject}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {m.savedAt}
                  </span>
                </div>
                <p style={{ color: 'var(--text-primary)' }}>{isHi ? m.questionHi : m.questionEn}</p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span style={{ color: 'var(--text-muted)' }}>
                    {isHi ? `आपने: ${m.selected ?? 'छोड़ा'} · सही: ${m.correct}` : `You: ${m.selected ?? 'Skipped'} · Key: ${m.correct}`}
                  </span>
                  <Link href={`/e-jnv?topic=omr-q${m.questionNumber || 1}`} className="font-semibold underline" style={{ color: 'var(--cyan-text)' }}>
                    {isHi ? 'नवो से समझें →' : 'Ask Navo →'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Saved Attempts (max 20) */}
      {history.length > 0 && (
        <section className="panel-card glass no-print">
          <h2 className="text-base font-bold">
            {isHi ? `हाल के सहेजे प्रयास (${history.length}/${OMR_MAX_SAVED_ATTEMPTS})` : `Recent Saved Attempts (${history.length}/${OMR_MAX_SAVED_ATTEMPTS})`}
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 text-xs">
            {history.slice(0, 6).map((a) => (
              <div
                key={a.attemptId}
                className="rounded-xl p-3"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
              >
                <div className="font-semibold">
                  {a.attemptedCount}/80 {isHi ? 'भरे' : 'filled'}
                  {a.autoSubmitted ? (isHi ? ' (ऑटो)' : ' (auto)') : ''}
                </div>
                <div className="mt-1" style={{ color: 'var(--text-muted)' }}>
                  {isHi ? `सही (बैंक): ${a.correctCount}/${a.gradedCount}` : `Bank Score: ${a.correctCount}/${a.gradedCount}`} · {formatClock(a.elapsedSec)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Printable A4 OMR Practice Sheet (@media print only) */}
      <section className="hidden print:block print:bg-white print:text-black p-4">
        <div className="border-2 border-black p-4">
          <div className="flex items-start justify-between border-b-2 border-black pb-2 mb-3">
            <div>
              <h2 className="text-lg font-bold">JNVST Class 6 — 80-Question Practice OMR Sheet</h2>
              <p className="text-xs">jnvtimes.in · Independent Practice Sheet (Not Official NVS Form)</p>
            </div>
            <div className="text-right text-xs">
              <div>Roll No: [ ][ ][ ][ ][ ][ ][ ]</div>
              <div>Date: ____ / ____ / ______</div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-x-4 gap-y-1 text-[10px]">
            {Array.from({ length: CLASS6_TOTAL_QUESTIONS }, (_, i) => i + 1).map((n) => (
              <div key={n} className="flex items-center justify-between border-b border-gray-300 py-0.5">
                <span className="font-bold w-6">{String(n).padStart(2, '0')}</span>
                <div className="flex gap-1.5">
                  {BUBBLE_CHOICES.map((ch) => (
                    <span
                      key={ch}
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-black text-[8px] font-bold"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-gray-700">
            Sections: 1–40 Mental Ability · 41–60 Arithmetic · 61–80 Language. Use blue/black ballpoint pen for offline practice.
          </p>
        </div>
      </section>
    </div>
  );
}
