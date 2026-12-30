import { NextRequest, NextResponse } from 'next/server';
import { answerWithNavo } from '../../../lib/ejnvTutor';

// Lightweight in-memory rate limit (per-instance, Spark-plan safe)
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQ_PER_WINDOW = 20;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (hits.get(ip) ?? []).filter((ts) => now - ts < WINDOW_MS);
  if (prev.length >= MAX_REQ_PER_WINDOW) {
    hits.set(ip, prev);
    return true;
  }
  prev.push(now);
  hits.set(ip, prev);
  return false;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'anon';

  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        error: 'rate_limited',
        textEn: 'Too many requests in a minute. Please wait a few seconds and ask Navo again.',
        textHi: 'एक मिनट में बहुत अधिक प्रश्न भेजे गए। कृपया कुछ सेकंड रुककर पुनः पूछें।',
        links: []
      },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { question?: string };
    const question = String(body?.question || '').trim().slice(0, 400);
    if (!question) {
      return NextResponse.json({ error: 'empty_question' }, { status: 400 });
    }
    const reply = answerWithNavo(question);
    return NextResponse.json({
      source: 'local-grounded',
      ...reply
    });
  } catch {
    return NextResponse.json(
      {
        source: 'local-grounded',
        ...answerWithNavo('help')
      },
      { status: 200 }
    );
  }
}
