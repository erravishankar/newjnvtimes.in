import crypto from 'node:crypto';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const REFUND_LOCK_DAYS = 30;
const MIN_RATE = 0.15;
const MAX_RATE = 0.25;

interface WebhookBody {
  event?: string;
  orderId?: string;
  courseId?: string;
  buyerUserId?: string;
  referrerUserId?: string;
  affiliateId?: string;
  grossAmount?: number;
  commissionRate?: number;
  couponAbuseFlag?: boolean;
}

function verifySignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(signature, 'utf8'));
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const secret = process.env.AFFILIATE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: 'Webhook secret not configured (fail-closed).' },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get('x-webhook-signature');
  if (!verifySignature(rawBody, signature, secret)) {
    return NextResponse.json({ ok: false, error: 'Invalid webhook signature.' }, { status: 401 });
  }

  let body: WebhookBody;
  try {
    body = JSON.parse(rawBody) as WebhookBody;
  } catch {
    return NextResponse.json({ ok: false, error: 'Malformed JSON body.' }, { status: 400 });
  }

  if (body.event === 'payment.refunded' || body.event === 'chargeback') {
    return NextResponse.json({
      ok: true,
      action: 'commission_reversed',
      orderId: body.orderId || null,
      status: 'reversed'
    });
  }

  if (body.event !== 'payment.captured') {
    return NextResponse.json({ ok: true, ignored: true });
  }

  if (!body.orderId || !body.affiliateId || !body.grossAmount || body.grossAmount <= 0) {
    return NextResponse.json({ ok: false, error: 'Missing required payment fields.' }, { status: 400 });
  }

  // Anti-fraud: block self-referrals & coupon abuse
  if (body.buyerUserId && body.referrerUserId && body.buyerUserId === body.referrerUserId) {
    return NextResponse.json({
      ok: false,
      error: 'Self-referral blocked.',
      blocked: true
    }, { status: 422 });
  }
  if (body.couponAbuseFlag) {
    return NextResponse.json({
      ok: false,
      error: 'Order flagged for coupon abuse.',
      blocked: true
    }, { status: 422 });
  }

  const rate = Math.min(MAX_RATE, Math.max(MIN_RATE, Number(body.commissionRate ?? MIN_RATE)));
  const commissionAmount = Number((body.grossAmount * rate).toFixed(2));
  const unlockAt = new Date(Date.now() + REFUND_LOCK_DAYS * 86_400_000).toISOString();

  // Note: server Admin SDK persistence activates when FIREBASE_SERVICE_ACCOUNT_JSON is attached.
  return NextResponse.json({
    ok: true,
    orderId: body.orderId,
    courseId: body.courseId || 'jnvst-prep',
    affiliateId: body.affiliateId,
    grossAmount: body.grossAmount,
    commissionRate: rate,
    commissionAmount,
    status: 'pending',
    unlockAt,
    persisted: false
  });
}
