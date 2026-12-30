export type PrepClassLevel = 6 | 9;
export type PrepDifficulty = 'Easy' | 'Medium' | 'Hard';
export type PrepSubject =
  | 'MAT'
  | 'Arithmetic'
  | 'Language'
  | 'Maths'
  | 'Science'
  | 'English'
  | 'Hindi';

export interface JnvstPrepQuestion {
  id: string;
  classLevel: PrepClassLevel;
  subject: PrepSubject;
  subjectHi: string;
  topic: string;
  difficulty: PrepDifficulty;
  questionEn: string;
  questionHi: string;
  optionsEn: [string, string, string, string];
  optionsHi: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hintEn: string;
  hintHi: string;
  explanationEn: string;
  explanationHi: string;
}

export interface PrepTip {
  id: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

export interface PrepAttemptRecord {
  id: string;
  date: string;
  classLevel: PrepClassLevel;
  score: number;
  total: number;
  accuracyPct: number;
  timeTakenSec: number;
  weakSubject: string;
}

/**
 * Helper to safely validate and merge external JSON PYQ packs without
 * touching Firestore read/write quotas.
 */
export function mergeExtraQuestionsJson(
  base: JnvstPrepQuestion[],
  extra: unknown
): JnvstPrepQuestion[] {
  if (!Array.isArray(extra)) return base;
  const seen = new Set(base.map((q) => q.id));
  const out = [...base];
  for (const item of extra) {
    if (
      item &&
      typeof item === 'object' &&
      'id' in item &&
      'questionEn' in item &&
      'optionsEn' in item &&
      'correctIndex' in item &&
      typeof (item as JnvstPrepQuestion).id === 'string' &&
      !seen.has((item as JnvstPrepQuestion).id)
    ) {
      seen.add((item as JnvstPrepQuestion).id);
      out.push(item as JnvstPrepQuestion);
    }
  }
  return out;
}
