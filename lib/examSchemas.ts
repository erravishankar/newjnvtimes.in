/* ==========================================================================
   Spark-Safe Exam / Question / Attempt Schemas (/lib/examSchemas.ts)
   - Matches firestore.rules:
       exams/{examId}
       questions/{questionId}
       attempts/{attemptId} (request.auth != null && request.auth.uid == userId)
   - Guests use bounded localStorage (max 20 entries, 0 Firestore writes).
   ========================================================================== */

export type ExamSectionName = 'Mental Ability' | 'Arithmetic' | 'Language';

export interface ExamDoc {
  examId: string;
  title: string;
  duration: number; // minutes
  totalMarks: number;
}

export interface QuestionDoc {
  questionId: string;
  examId: string;
  section: ExamSectionName;
  questionText: string;
  imageUrl?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AttemptDoc {
  userId: string;
  examId: string;
  score: number;
  timeTaken: number; // seconds
  submittedAt: string; // ISO string
}

const GUEST_ATTEMPTS_KEY = 'jnvtimes-attempts-v1';
const MAX_ATTEMPTS = 20;

export function saveGuestAttempt(entry: Omit<AttemptDoc, 'userId'>): AttemptDoc[] {
  const rec: AttemptDoc = { userId: 'guest-local', ...entry };
  if (typeof window === 'undefined') return [rec];
  try {
    const prev = JSON.parse(localStorage.getItem(GUEST_ATTEMPTS_KEY) || '[]');
    const next = [rec, ...(Array.isArray(prev) ? prev : [])].slice(0, MAX_ATTEMPTS);
    localStorage.setItem(GUEST_ATTEMPTS_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [rec];
  }
}

export function readGuestAttempts(): AttemptDoc[] {
  if (typeof window === 'undefined') return [];
  try {
    const prev = JSON.parse(localStorage.getItem(GUEST_ATTEMPTS_KEY) || '[]');
    return Array.isArray(prev) ? prev.slice(0, MAX_ATTEMPTS) : [];
  } catch {
    return [];
  }
}
