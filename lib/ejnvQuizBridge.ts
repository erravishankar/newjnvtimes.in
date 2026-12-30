/* ==========================================================================
   e-JNV Doubt-to-Flashcard & Topic Jump Bridge (/lib/ejnvQuizBridge.ts)
   - Converts saved tutor answers into localStorage flashcards (0 DB writes).
   - Detects relevant JNVST subject for jumping directly to /jnvst-prep.
   ========================================================================== */

export type BridgeSubject = 'MAT' | 'Arithmetic' | 'Language' | 'Maths' | 'Science';

export interface EjnvFlashcard {
  id: string;
  subject: BridgeSubject;
  promptEn: string;
  promptHi: string;
  answerEn: string;
  answerHi: string;
  createdAt: string;
}

const FLASHCARDS_KEY = 'jnvtimes-ejnv-flashcards-v1';
const MAX_CARDS = 30;

export function detectSubjectForQuery(text: string): BridgeSubject {
  const q = text.toLowerCase();
  if (/science|cell|curd|lacto|force|pressure|sound|light|mirror|electric/.test(q)) {
    return 'Science';
  }
  if (/equation|exponent|cube|quadrilateral|compound|class 9|2x/.test(q)) {
    return 'Maths';
  }
  if (/arith|percent|interest|perimeter|area|lcm|hcf|profit|speed|train|smallest 4/.test(q)) {
    return 'Arithmetic';
  }
  if (/language|antonym|synonym|spelling|passage|grammar|adjective|environment/.test(q)) {
    return 'Language';
  }
  return 'MAT';
}

export function readFlashcards(): EjnvFlashcard[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FLASHCARDS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.slice(0, MAX_CARDS) : [];
  } catch {
    return [];
  }
}

export function saveFlashcardFromReply(input: {
  id: string;
  textEn: string;
  textHi: string;
}): EjnvFlashcard[] {
  const existing = readFlashcards();
  if (existing.some((c) => c.id === input.id)) return existing;
  const subject = detectSubjectForQuery(`${input.textEn} ${input.textHi}`);
  const nextCard: EjnvFlashcard = {
    id: input.id,
    subject,
    promptEn: `Quick Revision (${subject}): Recall the key rule from this Navo tip.`,
    promptHi: `त्वरित रिवीज़न (${subject}): इस नवो नोट के मुख्य नियम को याद करें।`,
    answerEn: input.textEn,
    answerHi: input.textHi,
    createdAt: new Date().toISOString().slice(0, 10)
  };
  const next = [nextCard, ...existing].slice(0, MAX_CARDS);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FLASHCARDS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function removeFlashcard(id: string): EjnvFlashcard[] {
  const next = readFlashcards().filter((c) => c.id !== id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FLASHCARDS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}
