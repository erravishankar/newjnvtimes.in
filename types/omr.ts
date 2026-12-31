/* ==========================================================================
   Digital OMR Sheet Types & Class 6 JNVST Sections (/types/omr.ts)
   - Bounded Spark-safe localStorage persistence constants (max 20 records).
   ========================================================================== */

export type BubbleChoice = 'A' | 'B' | 'C' | 'D' | null;

export const BUBBLE_CHOICES: readonly Exclude<BubbleChoice, null>[] = ['A', 'B', 'C', 'D'];

export interface OmrState {
  attemptId: string;
  answers: Record<number, BubbleChoice>;
  flagged: number[];
  startedAt: number;
  durationSec: number;
}

export type OmrSectionId = 'mat' | 'arithmetic' | 'language';

export interface OmrSectionDef {
  id: OmrSectionId;
  labelEn: string;
  labelHi: string;
  start: number;
  end: number;
  total: number;
}

export const CLASS6_OMR_SECTIONS: readonly OmrSectionDef[] = [
  {
    id: 'mat',
    labelEn: 'Mental Ability',
    labelHi: 'मानसिक योग्यता',
    start: 1,
    end: 40,
    total: 40
  },
  {
    id: 'arithmetic',
    labelEn: 'Arithmetic',
    labelHi: 'अंकगणित',
    start: 41,
    end: 60,
    total: 20
  },
  {
    id: 'language',
    labelEn: 'Language',
    labelHi: 'भाषा',
    start: 61,
    end: 80,
    total: 20
  }
];

export const CLASS6_TOTAL_QUESTIONS = 80;
export const DEFAULT_OMR_DURATION_SEC = 120 * 60; // 2 hours (Class 6 JNVST official duration)

export interface OmrFinishedAttempt {
  attemptId: string;
  finishedAt: string;
  autoSubmitted: boolean;
  elapsedSec: number;
  durationSec: number;
  attemptedCount: number;
  unattemptedCount: number;
  flaggedCount: number;
  gradedCount: number;
  correctCount: number;
  wrongCount: number;
  skippedGradedCount: number;
}

export interface OmrMistakeItem {
  id: string;
  questionNumber: number;
  subject: string;
  status: 'wrong' | 'skipped';
  selected: BubbleChoice;
  correct: Exclude<BubbleChoice, null>;
  questionEn: string;
  questionHi: string;
  explanationEn: string;
  explanationHi: string;
  savedAt: string;
}

export const OMR_DRAFT_KEY = 'jnvtimes-omr-draft-v2';
export const OMR_HISTORY_KEY = 'jnvtimes-omr-history-v2';
export const OMR_MISTAKES_KEY = 'jnvtimes-mistake-notebook-v1';
export const OMR_MAX_SAVED_ATTEMPTS = 20;
export const OMR_MAX_MISTAKES = 20;
