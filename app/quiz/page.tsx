'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Flame, RotateCcw, Share2, Trophy, XCircle } from 'lucide-react';
import {
  DAILY_QUIZ_BANK,
  QUIZ_SUBJECTS,
  type DailyQuizQuestion,
  type QuizSubjectId
} from '../../data/dailyQuizBank';
import { useLanguage } from '../components/LanguageProvider';
import { AdUnit } from '../../components/AdUnit';

const STREAK_KEY = 'jnvtimes-quiz-streak-v3';

interface QuizHistoryItem {
  date: string;
  subject: string;
  score: number;
  total: number;
}

interface StoredStreak {
  streak: number;
  bestScore: number;
  lastDate: string;
  history: QuizHistoryItem[];
}

export default function QuizPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [subject, setSubject] = useState<'all' | QuizSubjectId>('all');
  const [count, setCount] = useState<5 | 10>(5);
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [streakData, setStreakData] = useState<StoredStreak>({
    streak: 0,
    bestScore: 0,
    lastDate: '',
    history: []
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}') as Partial<StoredStreak>;
      setStreakData({
        streak: Number(saved.streak) || 0,
        bestScore: Number(saved.bestScore) || 0,
        lastDate: saved.lastDate || '',
        history: Array.isArray(saved.history) ? saved.history.slice(0, 6) : []
      });
    } catch {
      // ignore
    }
  }, []);

  const questions: DailyQuizQuestion[] = useMemo(() => {
    const pool =
      subject === 'all'
        ? DAILY_QUIZ_BANK
        : DAILY_QUIZ_BANK.filter((q) => q.subject === subject);
    const rotated = [...pool];
    if (seed > 0) {
      rotated.sort(() => Math.random() - 0.5);
    }
    return rotated.slice(0, subject === 'all' ? count : pool.length);
  }, [subject, count, seed]);

  const activeSubjectLabel =
    subject === 'all'
      ? isHi
        ? 'सभी विषय (मिक्स)'
        : 'All Subjects (Daily Mix)'
      : (() => {
          const found = QUIZ_SUBJECTS.find((s) => s.id === subject);
          return found ? (isHi ? found.labelHi : found.labelEn) : subject;
        })();

  const startQuiz = (nextSubject: 'all' | QuizSubjectId, nextCount: 5 | 10 = count, shuffle = false) => {
    setSubject(nextSubject);
    setCount(nextCount);
    setIdx(0);
    setScore(0);
    setChosen(null);
    if (shuffle) setSeed((s) => s + 1);
  };

  const finishQuiz = (finalScore: number) => {
    const today = new Date().toISOString().slice(0, 10);
    const nextStreak =
      streakData.lastDate === today
        ? Math.max(1, streakData.streak || 1)
        : (streakData.streak || 0) + 1;
    const nextData: StoredStreak = {
      streak: nextStreak,
      bestScore: Math.max(streakData.bestScore || 0, finalScore),
      lastDate: today,
      history: [
        { date: today, subject: activeSubjectLabel, score: finalScore, total: questions.length },
        ...streakData.history
      ].slice(0, 6)
    };
    setStreakData(nextData);
    try {
      localStorage.setItem(STREAK_KEY, JSON.stringify(nextData));
    } catch {
      // ignore
    }
  };

  const finished = idx >= questions.length;
  const q = questions[idx];

  const handleAnswer = (optIdx: number) => {
    if (chosen !== null || !q) return;
    setChosen(optIdx);
    const nextScore = optIdx === q.correctIndex ? score + 1 : score;
    setScore(nextScore);
    if (idx + 1 === questions.length) finishQuiz(nextScore);
  };

  const shareText = `I scored ${score}/${questions.length} in JNVTimes Daily Quiz (${activeSubjectLabel})! Try now: https://jnvtimes.in/quiz`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <main className="page-shell">
      <div className="container flex max-w-3xl flex-col gap-5">
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">
            {isHi ? '10 विषय · 50 द्विभाषी प्रश्न · व्याख्या सहित' : '10 Subjects · 50 Bilingual Qs · Explanations'}
          </span>
          <h1 className="page-title">
            {isHi ? 'दैनिक विषयवार क्विज़ (Daily Quiz)' : 'Subject-Wise Daily Quiz'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'JNVST, SSC, BPSC, NEET व रेलवे के लिए गणित, विज्ञान, रीजनिंग, हिंदी, अंग्रेजी, इतिहास, राजव्यवस्था, भूगोल, अर्थशास्त्र व कंप्यूटर।'
              : 'Practice Maths, Reasoning, Science, English, Hindi, History, Polity, Geography, Economics & Computer GK.'}
          </p>
        </header>

        {/* Streak KPI Strip */}
        <section className="grid grid-cols-3 gap-3 text-center">
          <div className="panel-card glass p-3">
            <div className="inline-flex items-center justify-center gap-1 text-lg font-extrabold" style={{ color: '#fbbf24' }}>
              <Flame size={16} /> {streakData.streak}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {isHi ? 'दैनिक स्ट्रीक' : 'Day Streak'}
            </div>
          </div>
          <div className="panel-card glass p-3">
            <div className="inline-flex items-center justify-center gap-1 text-lg font-extrabold" style={{ color: 'var(--verified)' }}>
              <Trophy size={16} /> {streakData.bestScore}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {isHi ? 'सर्वश्रेष्ठ स्कोर' : 'Best Score'}
            </div>
          </div>
          <div className="panel-card glass p-3">
            <div className="text-lg font-extrabold" style={{ color: 'var(--cyan-text)' }}>
              {score}/{questions.length}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {isHi ? 'वर्तमान स्कोर' : 'Current Score'}
            </div>
          </div>
        </section>

        {/* Subject Selector Pills */}
        <section className="panel-card glass flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'विषय चुनें (10 Subjects)' : 'Choose Subject (10 Subjects)'}
            </span>
            {subject === 'all' ? (
              <div className="flex gap-1.5">
                <button type="button" onClick={() => startQuiz('all', 5)} className={`btn btn-sm text-[11px] ${count === 5 ? 'btn-primary' : 'btn-ghost'}`}>
                  5 Qs
                </button>
                <button type="button" onClick={() => startQuiz('all', 10)} className={`btn btn-sm text-[11px] ${count === 10 ? 'btn-primary' : 'btn-ghost'}`}>
                  10 Qs
                </button>
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => startQuiz('all', count)}
              className={`btn btn-sm text-xs ${subject === 'all' ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? 'सभी विषय (Mix)' : 'All Subjects'}
            </button>
            {QUIZ_SUBJECTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => startQuiz(s.id)}
                className={`btn btn-sm text-xs ${subject === s.id ? 'btn-primary' : 'btn-ghost'}`}
              >
                {isHi ? s.labelHi : s.labelEn}
              </button>
            ))}
          </div>
        </section>

        {/* Active Quiz Card */}
        {finished ? (
          <section className="panel-card glass flex flex-col items-center gap-4 text-center py-8">
            <Trophy size={36} style={{ color: '#fbbf24' }} />
            <h2 className="text-2xl font-extrabold">
              {isHi ? 'क्विज़ पूर्ण हुआ!' : 'Quiz Completed!'}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {activeSubjectLabel} — <strong>{score} / {questions.length}</strong> ({Math.round((score / Math.max(1, questions.length)) * 100)}%)
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => startQuiz(subject, count, true)} className="btn btn-primary btn-sm inline-flex items-center gap-1.5">
                <RotateCcw size={14} /> {isHi ? 'दोबारा खेलें' : 'Retry & Shuffle'}
              </button>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-sm inline-flex items-center gap-1.5" style={{ background: 'rgba(16,185,129,0.16)', color: '#34d399', border: '1px solid rgba(16,185,129,0.4)' }}>
                <Share2 size={14} /> {isHi ? 'WhatsApp पर शेयर करें' : 'Share Score'}
              </a>
              <Link href="/tools/omr-score-calculator" className="btn btn-ghost btn-sm">
                {isHi ? 'OMR स्कोर कैलकुलेटर →' : 'OMR Score Calc →'}
              </Link>
            </div>
          </section>
        ) : q ? (
          <section className="panel-card glass flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="badge badge-new uppercase">{q.difficulty} · {activeSubjectLabel}</span>
              <span className="font-mono font-bold" style={{ color: 'var(--text-muted)' }}>
                Q {idx + 1} / {questions.length}
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full transition-all"
                style={{ width: `${((idx + 1) / questions.length) * 100}%`, background: 'var(--cyan-text)' }}
              />
            </div>

            <h2 className="text-base sm:text-lg font-extrabold leading-snug">
              {isHi ? q.questionHi : q.questionEn}
            </h2>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {(isHi ? q.optionsHi : q.optionsEn).map((opt, oi) => {
                const isSelected = chosen === oi;
                const isCorrect = oi === q.correctIndex;
                let borderColor = 'var(--border-subtle)';
                let bg = 'var(--bg-chip)';
                if (chosen !== null) {
                  if (isCorrect) {
                    borderColor = '#34d399';
                    bg = 'rgba(16,185,129,0.14)';
                  } else if (isSelected) {
                    borderColor = '#f87171';
                    bg = 'rgba(248,113,113,0.14)';
                  }
                }
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={chosen !== null}
                    onClick={() => handleAnswer(oi)}
                    className="rounded-xl border px-3.5 py-3 text-left text-sm font-semibold flex items-center justify-between gap-2 transition hover:brightness-110"
                    style={{ borderColor, background: bg }}
                  >
                    <span>
                      ({String.fromCharCode(65 + oi)}) {opt}
                    </span>
                    {chosen !== null && isCorrect ? <CheckCircle2 size={16} style={{ color: '#34d399' }} /> : null}
                    {chosen !== null && isSelected && !isCorrect ? <XCircle size={16} style={{ color: '#f87171' }} /> : null}
                  </button>
                );
              })}
            </div>

            {chosen !== null ? (
              <div className="flex flex-col gap-3 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="rounded-xl border p-3 text-xs leading-relaxed" style={{ borderColor: 'rgba(34,211,238,0.35)', background: 'rgba(34,211,238,0.08)' }}>
                  <strong style={{ color: 'var(--cyan-text)' }}>
                    {isHi ? 'व्याख्या:' : 'Explanation:'}
                  </strong>{' '}
                  {isHi ? q.explanationHi : q.explanationEn}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIdx((i) => i + 1);
                    setChosen(null);
                  }}
                  className="btn btn-primary btn-sm w-fit"
                >
                  {idx + 1 === questions.length
                    ? isHi
                      ? 'परिणाम देखें →'
                      : 'View Result →'
                    : isHi
                      ? 'अगला प्रश्न →'
                      : 'Next Question →'}
                </button>
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Recent History */}
        {streakData.history.length > 0 ? (
          <section className="panel-card glass flex flex-col gap-2">
            <h3 className="text-sm font-extrabold">{isHi ? 'हाल के स्कोर' : 'Recent Quiz Attempts'}</h3>
            <div className="grid gap-1.5 text-xs">
              {streakData.history.map((h, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-1.5">
                  <span>{h.date} · {h.subject}</span>
                  <strong style={{ color: 'var(--cyan-text)' }}>{h.score}/{h.total}</strong>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <AdUnit slot="quiz-bottom" />
      </div>
    </main>
  );
}
