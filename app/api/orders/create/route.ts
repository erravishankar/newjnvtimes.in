import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VALID_REF_RE = /^[A-Z0-9_-]{3,24}$/;

interface CreateOrderBody {
  courseId?: string;
  buyerUserId?: string;
  affiliateUserId?: string;
}

export async function POST(req: Request) {
  let body: CreateOrderBody;
  try {
    body = (await req.json()) as CreateOrderBody;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const courseId = typeof body.courseId === 'string' ? body.courseId.trim().slice(0, 80) : '';
  const buyerUserId = typeof body.buyerUserId === 'string' ? body.buyerUserId.trim().slice(0, 128) : '';

  if (!courseId) {
    return NextResponse.json({ ok: false, error: 'courseId is required.' }, { status: 400 });
  }

  // Read HttpOnly `jnv_ref` cookie server-side (never trust client query params)
  const jar = await cookies();
  const rawCookie = jar.get('jnv_ref')?.value || '';
  const normalizedRef = rawCookie.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const refCode = VALID_REF_RE.test(normalizedRef) ? normalizedRef : null;

  // Reject self-referral immediately if caller context provides matching referrer ID
  if (
    refCode &&
    buyerUserId &&
    typeof body.affiliateUserId === 'string' &&
    buyerUserId === body.affiliateUserId
  ) {
    return NextResponse.json(
      { ok: false, error: 'Self-referral is not allowed.' },
      { status: 422 }
    );
  }

  const orderId = `order_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  // Payment order notes payload handed to Razorpay/gateway order creation
  const notes = {
    courseId,
    buyerUserId: buyerUserId || null,
    refCode
  };

  return NextResponse.json({
    ok: true,
    orderId,
    notes,
    gatewayReady: Boolean(process.env.RAZORPAY_KEY_SECRET)
  });
}
