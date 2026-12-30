'use client';

import { useEffect, useState } from 'react';
import { Flame, Share2, Trophy } from 'lucide-react';
import { fetchQuizzes, type QuizDoc } from '../../lib/firestore';
import { useLanguage } from '../components/LanguageProvider';
import { AdUnit } from '../../components/AdUnit';

const STREAK_KEY = 'jnvtimes-quiz-streak-v2';

interface QuizHistoryItem {
  date: string;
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

  const [questions, setQuestions] = useState<QuizDoc[]>([]);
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
    fetchQuizzes().then((qs) => setQuestions(qs.slice(0, 5)));
    try {
      const saved = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}') as Partial<StoredStreak>;
      setStreakData({
        streak: Number(saved.streak) || 0,
        bestScore: Number(saved.bestScore) || 0,
        lastDate: saved.lastDate || '',
        history: Array.isArray(saved.history) ? saved.history.slice(0, 5) : []
      });
    } catch {
      // ignore
    }
  }, []);

  if (!questions.length) {
    return (
      <main className="page-shell">
        <div className="container max-w-2xl">
          <div className="glass h-64 animate-pulse" />
        </div>
      </main>
    );
  }

  const finished = idx >= questions.length;
  const q = questions[idx];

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
        { date: today, score: finalScore, total: questions.length },
        ...streakData.history
      ].slice(0, 5)
    };
    setStreakData(nextData);
    try {
      localStorage.setItem(STREAK_KEY, JSON.stringify(nextData));
    } catch {
      // ignore
    }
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
      <div className="container flex max-w-2xl flex-col gap-6">
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <div className="flex flex-wrap gap-2">
            <span className="badge badge-amber">
              <Flame size={12} /> {streakData.streak} {isHi ? 'दिन की स्ट्रीक' : 'Day Streak'}
            </span>
            <span className="badge badge-verified">
              <Trophy size={12} /> {isHi ? `सर्वश्रेष्ठ: ${streakData.bestScore}/${questions.length}` : `Best: ${streakData.bestScore}/${questions.length}`}
            </span>
            <span className="badge badge-new">
              {isHi ? `स्कोर: ${score}/${questions.length}` : `Score: ${score}/${questions.length}`}
            </span>
          </div>
          <h1 className="page-title">
            {isHi ? (
              <>
                दैनिक JNVST <span className="text-gradient">क्विक क्विज़</span>
              </>
            ) : (
              <>
                Daily JNVST <span className="text-gradient">Quick Quiz</span>
              </>
            )}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'मानसिक योग्यता, अंकगणित और भाषा के 5 दैनिक प्रश्नों का तुरंत अभ्यास करें और अपनी स्ट्रीक बनाए रखें।'
              : 'Practice 5 daily Mental Ability, Arithmetic, and Language questions with instant explanations and streak tracking.'}
          </p>
        </header>

        {finished ? (
          <section className="panel-card glass items-center text-center">
            <h2 className="text-4xl font-extrabold">
              {score} / {questions.length}
            </h2>
            <p className="panel-desc">
              {isHi
                ? 'शाबाश! अपनी नवोदयन तैयारी स्ट्रीक जारी रखें।'
                : 'Great job keeping your Navodayan prep streak alive!'}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `I scored ${score}/${questions.length} on JNV Times Daily Quiz! Streak: ${streakData.streak} days 🔥 https://jnvtimes.in/quiz`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                <Share2 size={15} />
                {isHi ? 'WhatsApp पर स्कोर शेयर करें' : 'Share My Score on WhatsApp'}
              </a>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setIdx(0);
                  setScore(0);
                  setChosen(null);
                }}
              >
                {isHi ? 'फिर से अभ्यास करें' : 'Practice Again'}
              </button>
            </div>
          </section>
        ) : (
          <section className="panel-card glass">
            <span className="badge badge-neutral w-fit">
              {q.section} · Q{idx + 1}/{questions.length}
            </span>
            <h2 className="text-xl font-bold leading-snug">
              {isHi && q.questionHi ? q.questionHi : q.question}
            </h2>
            <div className="flex flex-col gap-2.5">
              {q.options.map((opt, optIdx) => {
                const isRight = chosen !== null && optIdx === q.correctIndex;
                const isWrong = chosen === optIdx && optIdx !== q.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(optIdx)}
                    className={`modal-info-box text-left transition ${
                      isRight ? '!border-emerald-500' : isWrong ? '!border-rose-500' : ''
                    }`}
                  >
                    <strong>
                      {String.fromCharCode(65 + optIdx)}. {opt}
                    </strong>
                  </button>
                );
              })}
            </div>
            {chosen !== null ? (
              <div className={`eligibility-result ${chosen === q.correctIndex ? 'eligible' : 'ineligible'}`}>
                <strong>
                  {chosen === q.correctIndex
                    ? isHi
                      ? 'सही उत्तर!'
                      : 'Correct!'
                    : isHi
                      ? 'गलत उत्तर'
                      : 'Not quite right'}
                </strong>
                <span className="text-sm">
                  {isHi && q.explanationHi ? q.explanationHi : q.explanation}
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm mt-2 w-fit"
                  onClick={() => {
                    setIdx((i) => i + 1);
                    setChosen(null);
                  }}
                >
                  {idx + 1 === questions.length
                    ? isHi
                      ? 'स्कोर देखें →'
                      : 'See Score →'
                    : isHi
                      ? 'अगला प्रश्न →'
                      : 'Next Question →'}
                </button>
              </div>
            ) : null}
          </section>
        )}

        {streakData.history.length > 0 ? (
          <section className="panel-card glass">
            <h2 className="panel-title">{isHi ? 'हाल के स्कोर (Recent History)' : 'Recent Score History'}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {streakData.history.map((h, i) => (
                <div key={`${h.date}-${i}`} className="modal-info-box text-center">
                  <span>{h.date}</span>
                  <strong>
                    {h.score}/{h.total}
                  </strong>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <AdUnit slot="quiz-bottom-banner" variant="banner" />
      </div>
    </main>
  );
}
