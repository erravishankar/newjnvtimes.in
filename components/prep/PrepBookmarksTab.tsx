'use client';

import { useState } from 'react';
import { BookmarkX, History, Trash2 } from 'lucide-react';
import { useLanguage } from '../../app/components/LanguageProvider';
import { JNVST_ALL_QUESTIONS } from '../../data/jnvst-prep';
import type { PrepAttemptRecord } from '../../data/jnvst-types';

interface PrepBookmarksTabProps {
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
  history: PrepAttemptRecord[];
  onClearHistory: () => void;
}

export function PrepBookmarksTab({
  bookmarkedIds,
  onToggleBookmark,
  history,
  onClearHistory
}: PrepBookmarksTabProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const savedQuestions = JNVST_ALL_QUESTIONS.filter((q) => bookmarkedIds.includes(q.id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Saved Weak Questions */}
      <section className="panel-card glass">
        <h2 className="panel-title">
          {isHi ? `बुकमार्क किए गए प्रश्न (${savedQuestions.length})` : `Saved Weak Questions (${savedQuestions.length})`}
        </h2>
        {savedQuestions.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {savedQuestions.map((q) => {
              const isOpen = Boolean(revealed[q.id]);
              const opts = isHi ? q.optionsHi : q.optionsEn;
              return (
                <div key={q.id} className="modal-info-box flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="badge badge-new">
                        {isHi ? `कक्षा ${q.classLevel}` : `Class ${q.classLevel}`}
                      </span>
                      <span className="badge badge-neutral">{isHi ? q.subjectHi : q.subject}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(q.id)}
                      className="btn btn-danger btn-sm"
                    >
                      <BookmarkX size={13} />
                      {isHi ? 'हटाएँ' : 'Remove'}
                    </button>
                  </div>
                  <strong className="text-sm">{isHi ? q.questionHi : q.questionEn}</strong>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm w-fit"
                    onClick={() => setRevealed((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  >
                    {isOpen
                      ? isHi
                        ? 'उत्तर छिपाएँ'
                        : 'Hide Answer'
                      : isHi
                        ? 'उत्तर व व्याख्या देखें'
                        : 'Reveal Answer & Explanation'}
                  </button>
                  {isOpen ? (
                    <div className="eligibility-result eligible text-xs">
                      <strong>
                        {isHi ? 'उत्तर:' : 'Answer:'} {opts[q.correctIndex]}
                      </strong>
                      <span>{isHi ? q.explanationHi : q.explanationEn}</span>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            {isHi
              ? 'अभी कोई प्रश्न बुकमार्क नहीं है। Practice टैब से कठिन प्रश्न सेव करें!'
              : 'No bookmarked questions yet. Save tricky questions from the Practice tab for quick revision.'}
          </div>
        )}
      </section>

      {/* Past Mock Test Attempts */}
      <section className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="panel-title">
            <History size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
            {isHi ? 'पिछले मॉक टेस्ट परिणाम' : 'Past Mock Test Attempts'}
          </h2>
          {history.length > 0 ? (
            <button type="button" onClick={onClearHistory} className="btn btn-ghost btn-sm">
              <Trash2 size={13} />
              {isHi ? 'इतिहास साफ़ करें' : 'Clear History'}
            </button>
          ) : null}
        </div>
        {history.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {history.map((h) => (
              <div key={h.id} className="modal-info-box flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="badge badge-new">
                    {isHi ? `कक्षा ${h.classLevel}` : `Class ${h.classLevel}`}
                  </span>
                  <span className="text-[11px]">{h.date}</span>
                </div>
                <strong className="text-lg">
                  {h.score}/{h.total} ({h.accuracyPct}%)
                </strong>
                <span style={{ textTransform: 'none', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                  {isHi ? 'समय:' : 'Time:'} {Math.floor(h.timeTakenSec / 60)}m {h.timeTakenSec % 60}s ·{' '}
                  {isHi ? 'कमज़ोर विषय:' : 'Focus:'} {h.weakSubject}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            {isHi
              ? 'अभी कोई मॉक टेस्ट इतिहास नहीं है। Mock Test टैब से पहला टेस्ट दें।'
              : 'No mock test attempts recorded yet. Try your first timed test in the Mock Test tab.'}
          </div>
        )}
      </section>
    </div>
  );
}
