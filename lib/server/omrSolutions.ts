/* ==========================================================================
   Server-Only OMR Answer Key & Explanations (/lib/server/omrSolutions.ts)
   - NEVER import this module from any 'use client' component.
   - Mirrors the `questionSolutions/{questionId}` server-only Firestore model.
   ========================================================================== */

import { JNVST_CLASS6_QUESTIONS } from '../../data/jnvst-prep';
import { BUBBLE_CHOICES, type BubbleChoice, type OmrSectionId } from '../../types/omr';

export interface ServerOmrSolution {
  questionNumber: number;
  questionId: string;
  section: OmrSectionId;
  correctChoice: Exclude<BubbleChoice, null>;
  explanationEn: string;
  explanationHi: string;
}

let cachedSolutions: Map<number, ServerOmrSolution> | null = null;

export function getServerClass6Solutions(): Map<number, ServerOmrSolution> {
  if (cachedSolutions) return cachedSolutions;
  const map = new Map<number, ServerOmrSolution>();

  const mat = JNVST_CLASS6_QUESTIONS.filter((q) => q.subject === 'MAT');
  const arith = JNVST_CLASS6_QUESTIONS.filter((q) => q.subject === 'Arithmetic');
  const langQs = JNVST_CLASS6_QUESTIONS.filter((q) => q.subject === 'Language');

  mat.forEach((q, i) => {
    const qNum = 1 + i;
    if (qNum <= 40) {
      map.set(qNum, {
        questionNumber: qNum,
        questionId: q.id,
        section: 'mat',
        correctChoice: BUBBLE_CHOICES[q.correctIndex],
        explanationEn: q.explanationEn,
        explanationHi: q.explanationHi
      });
    }
  });

  arith.forEach((q, i) => {
    const qNum = 41 + i;
    if (qNum <= 60) {
      map.set(qNum, {
        questionNumber: qNum,
        questionId: q.id,
        section: 'arithmetic',
        correctChoice: BUBBLE_CHOICES[q.correctIndex],
        explanationEn: q.explanationEn,
        explanationHi: q.explanationHi
      });
    }
  });

  langQs.forEach((q, i) => {
    const qNum = 61 + i;
    if (qNum <= 80) {
      map.set(qNum, {
        questionNumber: qNum,
        questionId: q.id,
        section: 'language',
        correctChoice: BUBBLE_CHOICES[q.correctIndex],
        explanationEn: q.explanationEn,
        explanationHi: q.explanationHi
      });
    }
  });

  cachedSolutions = map;
  return map;
}
