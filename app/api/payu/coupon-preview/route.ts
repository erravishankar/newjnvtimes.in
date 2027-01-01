import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../../lib/firebase-admin';
import {
  evaluateCoupon,
  normalizeCouponCode,
  type CouponDoc
} from '../../../../lib/payu-coupons';
import { resolveCatalogItem } from '../../../../lib/resolveCatalogItem';

export const dynamic = 'force-dynamic';

interface PreviewItemInput {
  itemId?: string;
  itemType?: 'course' | 'product';
  quantity?: number;
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    items?: PreviewItemInput[];
    couponCode?: string;
  };

  const couponCode = normalizeCouponCode(body.couponCode);
  if (!couponCode) {
    return NextResponse.json(
      { ok: false, error: 'Please enter a coupon code.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
  if (rawItems.length === 0) {
    return NextResponse.json(
      { ok: false, error: 'Your cart is empty.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const db = await getAdminDb();
  if (!db) {
    return NextResponse.json(
      { ok: false, error: 'Coupon validation is temporarily unavailable.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let originalAmount = 0;
  let primaryItemId = '';

  for (const raw of rawItems) {
    const itemId = typeof raw?.itemId === 'string' ? raw.itemId.trim().slice(0, 100) : '';
    const itemType = raw?.itemType === 'product' ? 'product' : 'course';
    const quantity = Math.min(10, Math.max(1, Math.floor(Number(raw?.quantity) || 1)));
    if (!itemId) continue;
    if (!primaryItemId) primaryItemId = itemId;

    const resolved = await resolveCatalogItem(db, { itemId, itemType }).catch(() => null);
    if (!resolved || !resolved.active || resolved.unitPrice <= 0) {
      return NextResponse.json(
        { ok: false, error: 'One or more cart items are unavailable.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    originalAmount += resolved.unitPrice * quantity;
  }

  originalAmount = Math.round(originalAmount * 100) / 100;
  if (!primaryItemId || originalAmount <= 0) {
    return NextResponse.json(
      { ok: false, error: 'No eligible paid items in cart.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const couponSnap = await db.collection('coupons').doc(couponCode).get();
  const evalResult = evaluateCoupon(
    originalAmount,
    primaryItemId,
    couponCode,
    couponSnap.exists ? ((couponSnap.data() || {}) as CouponDoc) : null
  );

  if (!evalResult.ok) {
    return NextResponse.json(
      { ok: false, error: evalResult.reason },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return NextResponse.json(
    { ok: true, breakdown: evalResult.breakdown },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
