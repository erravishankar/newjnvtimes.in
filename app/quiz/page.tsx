'use client';

import { useEffect, useState } from 'react';
import { fetchQuizzes, type QuizDoc } from '../../lib/firestore';

const STREAK_KEY = 'jnvtimes-quiz-streak-v1';

export default function QuizPage() {
  const [questions, setQuestions] = useState<QuizDoc[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    fetchQuizzes().then((qs) => setQuestions(qs.slice(0, 5)));
    try {
      const saved = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}');
      setStreak(Number(saved.streak) || 0);
    } catch { /* ignore */ }
  }, []);

  if (!questions.length) {
    return <main className="page-shell"><div className="container"><div className="glass h-64 animate-pulse" /></div></main>;
  }

  const finished = idx >= questions.length;
  const q = questions[idx];

  const finishQuiz = (finalScore: number) => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const prev = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}');
      const nextStreak = prev.lastDate === today ? Math.max(1, prev.streak || 1) : (prev.streak || 0) + 1;
      localStorage.setItem(STREAK_KEY, JSON.stringify({ streak: nextStreak, lastDate: today, bestScore: Math.max(prev.bestScore || 0, finalScore) }));
      setStreak(nextStreak);
    } catch { /* ignore */ }
  };

  const handleAnswer = (optIdx: number) => {
    if (chosen !== null) return;
    setChosen(optIdx);
    const nextScore = optIdx === q.correctIndex ? score + 1 : score;
    setScore(nextScore);
    if (idx + 1 === questions.length) finishQuiz(nextScore);
  };

  return (
    <main className="page-shell">
      <div className="container max-w-2xl">
        <header className="page-hero">
          <div className="flex flex-wrap gap-2">
            <span className="badge badge-amber">🔥 {streak} Day Streak</span>
            <span className="badge badge-verified">Score: {score}/{questions.length}</span>
          </div>
          <h1 className="page-title">Daily JNVST <span className="text-gradient">Quick Quiz</span></h1>
        </header>

        {finished ? (
          <section className="panel-card glass items-center text-center">
            <h2 className="text-4xl font-extrabold">{score} / {questions.length}</h2>
            <p className="panel-desc">Great job keeping your Navodayan streak alive!</p>
            <div className="flex flex-wrap justify-center gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`I scored ${score}/${questions.length} on JNV Times Daily Quiz! Streak: ${streak} days 🔥 https://jnvtimes.in/quiz`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Share My Score on WhatsApp
              </a>
              <button type="button" className="btn btn-primary" onClick={() => { setIdx(0); setScore(0); setChosen(null); }}>
                Practice Again
              </button>
            </div>
          </section>
        ) : (
          <section className="panel-card glass">
            <span className="badge badge-neutral w-fit">{q.section} · Q{idx + 1}/{questions.length}</span>
            <h2 className="text-xl font-bold">{q.question}</h2>
            <div className="flex flex-col gap-2.5">
              {q.options.map((opt, optIdx) => {
                const isRight = chosen !== null && optIdx === q.correctIndex;
                const isWrong = chosen === optIdx && optIdx !== q.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(optIdx)}
                    className={`modal-info-box text-left transition ${isRight ? '!border-emerald-500' : isWrong ? '!border-rose-500' : ''}`}
                  >
                    <strong>{String.fromCharCode(65 + optIdx)}. {opt}</strong>
                  </button>
                );
              })}
            </div>
            {chosen !== null ? (
              <div className={`eligibility-result ${chosen === q.correctIndex ? 'eligible' : 'ineligible'}`}>
                <strong>{chosen === q.correctIndex ? 'Correct!' : 'Not quite right'}</strong>
                <span className="text-sm">{q.explanation}</span>
                <button type="button" className="btn btn-primary btn-sm mt-2 w-fit" onClick={() => { setIdx((i) => i + 1); setChosen(null); }}>
                  {idx + 1 === questions.length ? 'See Score →' : 'Next →'}
                </button>
              </div>
            ) : null}
          </section>
        )}
      </div>
    </main>
  );
}
