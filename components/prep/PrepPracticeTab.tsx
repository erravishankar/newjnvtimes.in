'use client';

import { useMemo, useState } from 'react';
import { Bookmark, Lightbulb, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../app/components/LanguageProvider';
import { JNVST_ALL_QUESTIONS } from '../../data/jnvst-prep';
import type { PrepClassLevel, PrepDifficulty } from '../../data/jnvst-types';

interface PrepPracticeTabProps {
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
}

export function PrepPracticeTab({ bookmarkedIds, onToggleBookmark }: PrepPracticeTabProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [classLevel, setClassLevel] = useState<'All' | PrepClassLevel>('All');
  const [subject, setSubject] = useState<string>('All');
  const [difficulty, setDifficulty] = useState<'All' | PrepDifficulty>('All');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});

  const subjects = useMemo(() => {
    const pool =
      classLevel === 'All'
        ? JNVST_ALL_QUESTIONS
        : JNVST_ALL_QUESTIONS.filter((q) => q.classLevel === classLevel);
    return Array.from(new Set(pool.map((q) => q.subject)));
  }, [classLevel]);

  const filtered = useMemo(() => {
    return JNVST_ALL_QUESTIONS.filter((q) => {
      if (classLevel !== 'All' && q.classLevel !== classLevel) return false;
      if (subject !== 'All' && q.subject !== subject) return false;
      if (difficulty !== 'All' && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [classLevel, subject, difficulty]);

  const resetPractice = () => {
    setAnswers({});
    setShownHints({});
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Filters */}
      <section className="glass p-4" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            className="control-select"
            value={classLevel}
            onChange={(e) => {
              const val = e.target.value;
              setClassLevel(val === 'All' ? 'All' : (Number(val) as PrepClassLevel));
              setSubject('All');
            }}
          >
            <option value="All">{isHi ? 'सभी कक्षाएँ (6 व 9)' : 'All Classes (6 & 9)'}</option>
            <option value="6">{isHi ? 'कक्षा 6 (JNVST)' : 'Class 6 (JNVST)'}</option>
            <option value="9">{isHi ? 'कक्षा 9 (LEST)' : 'Class 9 (LEST)'}</option>
          </select>

          <select className="control-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="All">{isHi ? 'सभी विषय' : 'All Subjects'}</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            className="control-select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as 'All' | PrepDifficulty)}
          >
            <option value="All">{isHi ? 'सभी स्तर' : 'All Difficulties'}</option>
            <option value="Easy">{isHi ? 'आसान (Easy)' : 'Easy'}</option>
            <option value="Medium">{isHi ? 'मध्यम (Medium)' : 'Medium'}</option>
            <option value="Hard">{isHi ? 'कठिन (Hard)' : 'Hard'}</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span>
            {isHi
              ? `${filtered.length} प्रश्न दिखाए जा रहे हैं`
              : `Showing ${filtered.length} questions (untimed learning mode)`}
          </span>
          <button type="button" onClick={resetPractice} className="btn btn-ghost btn-sm">
            <RotateCcw size={13} />
            {isHi ? 'उत्तर रीसेट करें' : 'Reset Answers'}
          </button>
        </div>
      </section>

      {/* Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {filtered.length ? (
          filtered.map((q, idx) => {
            const picked = answers[q.id];
            const isAnswered = picked !== undefined;
            const isCorrect = isAnswered && picked === q.correctIndex;
            const isBookmarked = bookmarkedIds.includes(q.id);
            const hintOpen = Boolean(shownHints[q.id]);
            const opts = isHi ? q.optionsHi : q.optionsEn;

            return (
              <article key={q.id} className="panel-card glass" style={{ gap: 12 }}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="badge badge-new">
                      Q{idx + 1} · {isHi ? `कक्षा ${q.classLevel}` : `Class ${q.classLevel}`}
                    </span>
                    <span className="badge badge-neutral">
                      {isHi ? q.subjectHi : q.subject}
                    </span>
                    <span
                      className={`badge ${
                        q.difficulty === 'Easy'
                          ? 'badge-verified'
                          : q.difficulty === 'Hard'
                            ? 'badge-urgent'
                            : 'badge-amber'
                      }`}
                    >
                      {q.difficulty}
                    </span>
                    <span className="badge badge-neutral">{q.topic}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={isHi ? 'प्रश्न बुकमार्क करें' : 'Bookmark weak question'}
                    onClick={() => onToggleBookmark(q.id)}
                    className="rounded-full p-2"
                    style={{ color: isBookmarked ? 'var(--amber-text)' : 'var(--text-muted)' }}
                  >
                    <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <h3 className="text-base font-bold leading-snug">
                  {isHi ? q.questionHi : q.questionEn}
                </h3>

                {!isAnswered ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm w-fit"
                    onClick={() =>
                      setShownHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                  >
                    <Lightbulb size={14} />
                    {hintOpen
                      ? isHi
                        ? 'संकेत छिपाएँ'
                        : 'Hide Hint'
                      : isHi
                        ? 'संकेत देखें'
                        : 'Show Hint'}
                  </button>
                ) : null}

                {hintOpen && !isAnswered ? (
                  <div className="eligibility-result verify text-xs">
                    <strong>{isHi ? 'संकेत:' : 'Hint:'}</strong>{' '}
                    <span>{isHi ? q.hintHi : q.hintEn}</span>
                  </div>
                ) : null}

                <div className="grid gap-2 sm:grid-cols-2">
                  {opts.map((opt, optIdx) => {
                    const rightOpt = isAnswered && optIdx === q.correctIndex;
                    const wrongOpt = isAnswered && optIdx === picked && optIdx !== q.correctIndex;
                    return (
                      <button
                        key={`${q.id}-${optIdx}`}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className="rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition"
                        style={{
                          borderColor: rightOpt
                            ? 'var(--verified-border)'
                            : wrongOpt
                              ? 'var(--urgent-border)'
                              : 'var(--border-subtle)',
                          background: rightOpt
                            ? 'var(--verified-soft)'
                            : wrongOpt
                              ? 'var(--urgent-soft)'
                              : 'var(--bg-input)',
                          color: rightOpt
                            ? 'var(--verified)'
                            : wrongOpt
                              ? 'var(--urgent)'
                              : 'var(--text-primary)'
                        }}
                      >
                        {String.fromCharCode(65 + optIdx)}. {opt}
                      </button>
                    );
                  })}
                </div>

                {isAnswered ? (
                  <div className={`eligibility-result ${isCorrect ? 'eligible' : 'ineligible'}`}>
                    <strong>
                      {isCorrect
                        ? isHi
                          ? 'सही उत्तर!'
                          : 'Correct!'
                        : isHi
                          ? 'गलत उत्तर — व्याख्या:'
                          : 'Incorrect — Explanation:'}
                    </strong>
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {isHi ? q.explanationHi : q.explanationEn}
                    </span>
                  </div>
                ) : null}
              </article>
            );
          })
        ) : (
          <div className="empty-state">
            {isHi
              ? 'इस फ़िल्टर के लिए कोई प्रश्न उपलब्ध नहीं है।'
              : 'No questions match the selected filters.'}
          </div>
        )}
      </div>
    </div>
  );
}
