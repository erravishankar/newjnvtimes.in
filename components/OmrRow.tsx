'use client';

import Link from 'next/link';
import { Flag, RotateCcw, Sparkles } from 'lucide-react';
import { BUBBLE_CHOICES, type BubbleChoice } from '../types/omr';

interface OmrRowProps {
  questionNumber: number;
  choice: BubbleChoice;
  flagged: boolean;
  active: boolean;
  submitted: boolean;
  hasKey: boolean;
  correctChoice: Exclude<BubbleChoice, null> | null;
  isHi: boolean;
  onFocus: (qNum: number) => void;
  onSelect: (qNum: number, choice: Exclude<BubbleChoice, null>) => void;
  onClear: (qNum: number) => void;
  onToggleFlag: (qNum: number) => void;
}

export function OmrRow({
  questionNumber,
  choice,
  flagged,
  active,
  submitted,
  hasKey,
  correctChoice,
  isHi,
  onFocus,
  onSelect,
  onClear,
  onToggleFlag
}: OmrRowProps) {
  const rowStatus: 'correct' | 'wrong' | 'skipped' | 'self' | null = !submitted
    ? null
    : !hasKey
      ? 'self'
      : choice === null
        ? 'skipped'
        : choice === correctChoice
          ? 'correct'
          : 'wrong';

  const rowBg =
    rowStatus === 'correct'
      ? 'rgba(16, 185, 129, 0.08)'
      : rowStatus === 'wrong'
        ? 'rgba(239, 68, 68, 0.09)'
        : rowStatus === 'skipped'
          ? 'rgba(148, 163, 184, 0.08)'
          : active
            ? 'rgba(0, 240, 255, 0.08)'
            : 'transparent';

  const rowBorder =
    rowStatus === 'correct'
      ? 'rgba(16, 185, 129, 0.35)'
      : rowStatus === 'wrong'
        ? 'rgba(239, 68, 68, 0.35)'
        : active
          ? 'rgba(0, 240, 255, 0.45)'
          : 'var(--border)';

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-2 py-1.5 transition"
      style={{ background: rowBg, border: `1px solid ${rowBorder}` }}
    >
      {/* Question number focus target (>= 44px touch) */}
      <button
        type="button"
        onClick={() => onFocus(questionNumber)}
        aria-label={isHi ? `प्रश्न ${questionNumber} देखें` : `View question ${questionNumber}`}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-sm font-bold"
        style={{
          color: active ? 'var(--cyan-text)' : 'var(--text-primary)',
          background: active ? 'rgba(0, 240, 255, 0.12)' : 'rgba(255,255,255,0.03)',
          border: '1px solid var(--border)'
        }}
      >
        {String(questionNumber).padStart(2, '0')}
      </button>

      {/* A / B / C / D Bubbles (>= 44px touch targets) */}
      <div className="flex items-center gap-1" role="group" aria-label={`Question ${questionNumber} options`}>
        {BUBBLE_CHOICES.map((letter) => {
          const isSelected = choice === letter;
          const isCorrectBubble = submitted && hasKey && letter === correctChoice;
          const isWrongBubble = submitted && hasKey && isSelected && letter !== correctChoice;

          let bg = 'rgba(255,255,255,0.02)';
          let border = 'var(--border)';
          let color = 'var(--text-primary)';

          if (submitted && hasKey) {
            if (isCorrectBubble) {
              bg = 'rgba(16, 185, 129, 0.25)';
              border = '#10b981';
              color = '#10b981';
            } else if (isWrongBubble) {
              bg = 'rgba(239, 68, 68, 0.25)';
              border = '#ef4444';
              color = '#ef4444';
            } else if (choice === null) {
              bg = 'rgba(148, 163, 184, 0.12)';
              border = 'rgba(148, 163, 184, 0.45)';
              color = 'var(--text-muted)';
            }
          } else if (isSelected) {
            bg = 'var(--cyan)';
            border = 'var(--cyan)';
            color = '#090D16';
          }

          return (
            <button
              key={letter}
              type="button"
              disabled={submitted}
              aria-pressed={isSelected}
              aria-label={`Q${questionNumber} ${letter}`}
              onClick={() => onSelect(questionNumber, letter)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-xs font-extrabold transition"
              style={{
                background: bg,
                border: `2px solid ${border}`,
                color,
                cursor: submitted ? 'default' : 'pointer'
              }}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {/* Clear / Flag / Review CTA */}
      <div className="flex items-center gap-1">
        {!submitted ? (
          <>
            <button
              type="button"
              onClick={() => onClear(questionNumber)}
              disabled={choice === null}
              aria-label={isHi ? `प्रश्न ${questionNumber} साफ़ करें` : `Clear Q${questionNumber}`}
              title={isHi ? 'साफ़ करें' : 'Clear'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-2 text-xs font-medium transition disabled:opacity-35"
              style={{
                border: '1px solid var(--border)',
                color: 'var(--text-muted)',
                background: 'rgba(255,255,255,0.02)'
              }}
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              aria-pressed={flagged}
              onClick={() => onToggleFlag(questionNumber)}
              aria-label={
                isHi
                  ? `प्रश्न ${questionNumber} समीक्षा के लिए चिह्नित करें`
                  : `Mark Q${questionNumber} for review`
              }
              title={isHi ? 'समीक्षा के लिए चिह्नित करें' : 'Mark for Review'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition"
              style={{
                border: `1px solid ${flagged ? '#f59e0b' : 'var(--border)'}`,
                background: flagged ? 'rgba(245, 158, 11, 0.18)' : 'rgba(255,255,255,0.02)',
                color: flagged ? '#f59e0b' : 'var(--text-muted)'
              }}
            >
              <Flag size={14} fill={flagged ? 'currentColor' : 'none'} />
            </button>
          </>
        ) : (
          <Link
            href={`/e-jnv?topic=omr-q${questionNumber}`}
            className="flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold"
            style={{
              border: '1px solid rgba(0, 240, 255, 0.35)',
              background: 'rgba(0, 240, 255, 0.08)',
              color: 'var(--cyan-text)'
            }}
          >
            <Sparkles size={12} />
            {isHi ? 'नवो' : 'Ask Navo'}
          </Link>
        )}
      </div>
    </div>
  );
}
