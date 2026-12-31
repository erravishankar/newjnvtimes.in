import { NextResponse } from 'next/server';
import { getServerClass6Solutions } from '../../../../lib/server/omrSolutions';
import {
  CLASS6_OMR_SECTIONS,
  CLASS6_TOTAL_QUESTIONS,
  type BubbleChoice,
  type OmrSectionId
} from '../../../../types/omr';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GRACE_WINDOW_SEC = 30;
const MAX_DURATION_SEC = 3 * 3600;
const VALID_CHOICES = new Set<string>(['A', 'B', 'C', 'D']);

// Lightweight per-process rate limit (bounded map)
const rateMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxReq = 15, windowMs = 60_000): boolean {
  const now = Date.now();
  if (rateMap.size > 500) {
    for (const [k, v] of rateMap) {
      if (v.resetAt < now) rateMap.delete(k);
    }
  }
  const entry = rateMap.get(key);
  if (!entry || entry.resetAt < now) {
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxReq) return false;
  entry.count += 1;
  return true;
}

interface VerifiedFirebaseUser {
  localId: string;
  email?: string;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser | null> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey || apiKey.includes('your_')) return null;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        cache: 'no-store'
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { users?: VerifiedFirebaseUser[] };
    const user = data.users?.[0];
    return user?.localId ? user : null;
  } catch {
    return null;
  }
}

async function persistAttemptRest(
  idToken: string,
  attemptId: string,
  payload: {
    userId: string;
    examId: string;
    score: number;
    accuracy: number;
    timeTaken: number;
    submittedAtIso: string;
    answers: Record<string, string | null>;
    sectionBreakdown: Record<
      OmrSectionId,
      { attempted: number; graded: number; correct: number; wrong: number; skipped: number }
    >;
  }
): Promise<boolean> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId || !attemptId) return false;

  const safeId = attemptId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  if (!safeId) return false;

  const answersFields: Record<string, { stringValue: string } | { nullValue: null }> = {};
  for (const [k, v] of Object.entries(payload.answers)) {
    answersFields[k] = v ? { stringValue: v } : { nullValue: null };
  }

  const sectionFields: Record<string, unknown> = {};
  for (const [sec, stats] of Object.entries(payload.sectionBreakdown)) {
    sectionFields[sec] = {
      mapValue: {
        fields: {
          attempted: { integerValue: String(stats.attempted) },
          graded: { integerValue: String(stats.graded) },
          correct: { integerValue: String(stats.correct) },
          wrong: { integerValue: String(stats.wrong) },
          skipped: { integerValue: String(stats.skipped) }
        }
      }
    };
  }

  const body = {
    fields: {
      userId: { stringValue: payload.userId },
      examId: { stringValue: payload.examId },
      score: { integerValue: String(payload.score) },
      accuracy: { doubleValue: payload.accuracy },
      timeTaken: { integerValue: String(payload.timeTaken) },
      submittedAt: { timestampValue: payload.submittedAtIso },
      answers: { mapValue: { fields: answersFields } },
      sectionBreakdown: { mapValue: { fields: sectionFields } }
    }
  };

  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/attempts?documentId=${encodeURIComponent(safeId)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify(body),
        cache: 'no-store'
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { ok: false, error: 'Too many submissions. Please wait a minute.' },
      { status: 429 }
    );
  }

  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return NextResponse.json(
      { ok: false, error: 'Sign in required for server-verified grading. Use guest mode locally.' },
      { status: 401 }
    );
  }

  const idToken = authHeader.slice(7).trim();
  const user = await verifyFirebaseIdToken(idToken);
  if (!user) {
    return NextResponse.json(
      { ok: false, error: 'Invalid or expired Firebase ID token.' },
      { status: 401 }
    );
  }

  let body: {
    attemptId?: unknown;
    examId?: unknown;
    startedAt?: unknown;
    durationSec?: unknown;
    answers?: unknown;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const attemptId = typeof body.attemptId === 'string' ? body.attemptId.trim().slice(0, 80) : '';
  const examId =
    typeof body.examId === 'string' ? body.examId.trim().slice(0, 40) : 'jnvst-class6-omr';
  const startedAt = typeof body.startedAt === 'number' ? body.startedAt : NaN;
  const durationSec = typeof body.durationSec === 'number' ? body.durationSec : NaN;
  const rawAnswers =
    body.answers && typeof body.answers === 'object' && !Array.isArray(body.answers)
      ? (body.answers as Record<string, unknown>)
      : null;

  if (
    !attemptId ||
    !Number.isFinite(startedAt) ||
    !Number.isFinite(durationSec) ||
    durationSec < 60 ||
    durationSec > MAX_DURATION_SEC ||
    !rawAnswers
  ) {
    return NextResponse.json({ ok: false, error: 'Malformed attempt payload.' }, { status: 400 });
  }

  const nowMs = Date.now();
  if (startedAt > nowMs + GRACE_WINDOW_SEC * 1000) {
    return NextResponse.json(
      { ok: false, error: 'Invalid startedAt timestamp.' },
      { status: 400 }
    );
  }

  const deadlineMs = startedAt + (durationSec + GRACE_WINDOW_SEC) * 1000;
  if (nowMs > deadlineMs) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Attempt window expired (past durationSec + 30s grace window).',
        expiredBySec: Math.round((nowMs - deadlineMs) / 1000)
      },
      { status: 409 }
    );
  }

  // Normalize answers strictly (1..80, A|B|C|D|null)
  const sanitizedAnswers: Record<string, BubbleChoice> = {};
  for (let i = 1; i <= CLASS6_TOTAL_QUESTIONS; i += 1) {
    const val = rawAnswers[String(i)];
    sanitizedAnswers[String(i)] =
      typeof val === 'string' && VALID_CHOICES.has(val)
        ? (val as Exclude<BubbleChoice, null>)
        : null;
  }

  const solutions = getServerClass6Solutions();
  const sectionBreakdown: Record<
    OmrSectionId,
    { attempted: number; graded: number; correct: number; wrong: number; skipped: number }
  > = {
    mat: { attempted: 0, graded: 0, correct: 0, wrong: 0, skipped: 0 },
    arithmetic: { attempted: 0, graded: 0, correct: 0, wrong: 0, skipped: 0 },
    language: { attempted: 0, graded: 0, correct: 0, wrong: 0, skipped: 0 }
  };

  let attemptedCount = 0;
  let gradedCount = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let skippedGradedCount = 0;

  const review: Array<{
    questionNumber: number;
    status: 'correct' | 'wrong' | 'skipped';
    selected: BubbleChoice;
    correctChoice: Exclude<BubbleChoice, null>;
    explanationEn: string;
    explanationHi: string;
  }> = [];

  for (let qNum = 1; qNum <= CLASS6_TOTAL_QUESTIONS; qNum += 1) {
    const picked = sanitizedAnswers[String(qNum)] ?? null;
    const sec = CLASS6_OMR_SECTIONS.find((s) => qNum >= s.start && qNum <= s.end)!;
    if (picked !== null) {
      attemptedCount += 1;
      sectionBreakdown[sec.id].attempted += 1;
    }

    const sol = solutions.get(qNum);
    if (!sol) continue;

    gradedCount += 1;
    sectionBreakdown[sec.id].graded += 1;
    let status: 'correct' | 'wrong' | 'skipped';
    if (picked === sol.correctChoice) {
      status = 'correct';
      correctCount += 1;
      sectionBreakdown[sec.id].correct += 1;
    } else if (picked === null) {
      status = 'skipped';
      skippedGradedCount += 1;
      sectionBreakdown[sec.id].skipped += 1;
    } else {
      status = 'wrong';
      wrongCount += 1;
      sectionBreakdown[sec.id].wrong += 1;
    }

    review.push({
      questionNumber: qNum,
      status,
      selected: picked,
      correctChoice: sol.correctChoice,
      explanationEn: sol.explanationEn,
      explanationHi: sol.explanationHi
    });
  }

  const accuracy =
    gradedCount > 0 ? Number(((correctCount / gradedCount) * 100).toFixed(2)) : 0;
  const timeTaken = Math.min(durationSec, Math.max(0, Math.round((nowMs - startedAt) / 1000)));
  const submittedAtIso = new Date(nowMs).toISOString();

  const persisted = await persistAttemptRest(idToken, attemptId, {
    userId: user.localId,
    examId,
    score: correctCount,
    accuracy,
    timeTaken,
    submittedAtIso,
    answers: sanitizedAnswers,
    sectionBreakdown
  });

  return NextResponse.json({
    ok: true,
    persisted,
    attemptId,
    examId,
    score: correctCount,
    gradedCount,
    attemptedCount,
    correctCount,
    wrongCount,
    skippedGradedCount,
    accuracy,
    timeTaken,
    submittedAt: submittedAtIso,
    sectionBreakdown,
    review
  });
}
