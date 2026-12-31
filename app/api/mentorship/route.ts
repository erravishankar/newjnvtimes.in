import { NextResponse } from 'next/server';
import type { MentorshipRequestPayload } from '../../../types/alumni';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Bounded in-memory rate limit (anti-spam)
const hits = new Map<string, { count: number; resetAt: number }>();
function allowRate(ip: string, maxReq = 6, windowMs = 60_000): boolean {
  const now = Date.now();
  if (hits.size > 400) {
    for (const [k, v] of hits) {
      if (v.resetAt < now) hits.delete(k);
    }
  }
  const cur = hits.get(ip);
  if (!cur || cur.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (cur.count >= maxReq) return false;
  cur.count += 1;
  return true;
}

function containsDisallowedPii(text: string): boolean {
  return (
    /\b\d{4}\s?\d{4}\s?\d{4}\b/.test(text) || // Aadhaar-like 12 digits
    /\+?\d[\d\s-]{8,}\d/.test(text) || // phone number pattern
    /[\w.+-]+@[\w-]+\.[\w.-]+/.test(text) // email address
  );
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
  if (!allowRate(ip)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests. Please wait a minute before trying again.' },
      { status: 429 }
    );
  }

  let body: Partial<MentorshipRequestPayload> & { website?: string };
  try {
    body = (await req.json()) as Partial<MentorshipRequestPayload> & { website?: string };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body.' }, { status: 400 });
  }

  // Honeypot spam trap
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, status: 'pending_review', persisted: false });
  }

  const alumniId = typeof body.alumniId === 'string' ? body.alumniId.trim().slice(0, 80) : '';
  const studentName = typeof body.studentName === 'string' ? body.studentName.trim().slice(0, 80) : '';
  const targetExamOrGoal =
    typeof body.targetExamOrGoal === 'string' ? body.targetExamOrGoal.trim().slice(0, 120) : '';
  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 600) : '';

  if (
    !alumniId ||
    studentName.length < 2 ||
    targetExamOrGoal.length < 3 ||
    question.length < 10
  ) {
    return NextResponse.json(
      { ok: false, error: 'Please fill all required mentorship fields clearly.' },
      { status: 400 }
    );
  }

  if (containsDisallowedPii(`${studentName} ${targetExamOrGoal} ${question}`)) {
    return NextResponse.json(
      { ok: false, error: 'Please do not include phone numbers, emails, or ID digits.' },
      { status: 400 }
    );
  }

  const createdAt = new Date().toISOString();
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  let persisted = false;

  if (projectId && !projectId.includes('your_')) {
    try {
      const res = await fetch(
        `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/mentorshipRequests`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fields: {
              schoolId: { stringValue: 'bihar-supaul' },
              alumniId: { stringValue: alumniId },
              studentName: { stringValue: studentName },
              targetExamOrGoal: { stringValue: targetExamOrGoal },
              question: { stringValue: question },
              status: { stringValue: 'pending_review' },
              createdAt: { timestampValue: createdAt }
            }
          }),
          cache: 'no-store'
        }
      );
      persisted = res.ok;
    } catch {
      persisted = false;
    }
  }

  return NextResponse.json({
    ok: true,
    status: 'pending_review',
    persisted,
    createdAt
  });
}
