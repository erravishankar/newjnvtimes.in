import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { hashVisitorSignal } from '../../../../lib/attributionGuard';
import { getAdminAuth, getAdminDb } from '../../../../lib/firebase-admin';
import { resolveCatalogItem } from '../../../../lib/resolveCatalogItem';
import {
  CANONICAL_SITE_URL,
  createPayURequestHash,
  formatPayUAmount,
  getPayUConfig,
  sanitizePayUField
} from '../../../../lib/payu';
import {
  evaluateCoupon,
  normalizeCouponCode,
  type CouponDoc,
  type PriceBreakdown
} from '../../../../lib/payu-coupons';

export const dynamic = 'force-dynamic';

const VALID_REF_RE = /^[A-Z0-9_-]{3,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\d{10}$/;

interface CartCheckoutInputItem {
  itemId?: string;
  itemType?: 'course' | 'product';
  quantity?: number;
}

interface ShippingAddressInput {
  addressLine?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

interface InitiateBody {
  itemId?: string;
  items?: CartCheckoutInputItem[];
  shippingAddress?: ShippingAddressInput;
  firstname?: string;
  email?: string;
  phone?: string;
  couponCode?: string;
  // Intentionally ignored if sent by client: amount, discountAmount, itemTitle, buyerUserId
}

export async function POST(req: Request) {
  // 1. Require authenticated __session cookie and bind buyerUserId strictly to decoded.uid
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    return NextResponse.json(
      { ok: false, error: 'unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json(
      { ok: false, error: 'admin_sdk_unconfigured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let buyerUserId = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    buyerUserId = decoded.uid;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const config = getPayUConfig();
  if (!config) {
    return NextResponse.json(
      { ok: false, error: 'payu_unconfigured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  // 2. Parse strictly allowed buyer/item fields (ignore client amount, itemTitle, buyerUserId)
  let body: InitiateBody;
  try {
    body = (await req.json()) as InitiateBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON payload.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const rawItemsInput = Array.isArray(body.items) ? body.items : [];
  const requestedItems: { itemId: string; itemType: 'course' | 'product'; quantity: number }[] =
    rawItemsInput.length > 0
      ? rawItemsInput
          .slice(0, 20)
          .map((x) => ({
            itemId: typeof x?.itemId === 'string' ? x.itemId.trim().slice(0, 100) : '',
            itemType: (x?.itemType === 'product' ? 'product' : 'course') as 'course' | 'product',
            quantity: Math.min(10, Math.max(1, Math.floor(Number(x?.quantity) || 1)))
          }))
          .filter((x) => Boolean(x.itemId))
      : typeof body.itemId === 'string' && body.itemId.trim()
        ? [
            {
              itemId: body.itemId.trim().slice(0, 100),
              itemType: 'course' as const,
              quantity: 1
            }
          ]
        : [];

  const itemId = requestedItems[0]?.itemId || '';
  const firstname = typeof body.firstname === 'string' ? body.firstname.trim().slice(0, 60) : '';
  const email = typeof body.email === 'string' ? body.email.trim().slice(0, 120) : '';
  const phone = typeof body.phone === 'string' ? body.phone.replace(/\D/g, '').slice(-10) : '';

  if (requestedItems.length === 0 || !itemId) {
    return NextResponse.json(
      { ok: false, error: 'itemId or items[] is required.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  if (firstname.length < 2) {
    return NextResponse.json(
      { ok: false, error: 'Valid full name is required.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: 'Valid email address is required.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  if (!PHONE_RE.test(phone)) {
    return NextResponse.json(
      { ok: false, error: 'Valid 10-digit phone number is required.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  // 3. Authoritative server-side Firestore price, stock & title lookup
  const resolvedOrderItems: {
    itemId: string;
    itemType: 'course' | 'product';
    title: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[] = [];

  for (const reqItem of requestedItems) {
    let resolvedItem = null;
    try {
      resolvedItem = await resolveCatalogItem(db, {
        itemId: reqItem.itemId,
        itemType: reqItem.itemType
      });
    } catch {
      return NextResponse.json(
        { ok: false, error: `Invalid price configured for ${reqItem.itemId}` },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (!resolvedItem) {
      return NextResponse.json(
        { ok: false, error: 'item_not_found' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (!resolvedItem.active || resolvedItem.unitPrice <= 0) {
      return NextResponse.json(
        { ok: false, error: 'item_unavailable' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (resolvedItem.itemType === 'product' && resolvedItem.stock !== null) {
      if (resolvedItem.stock < reqItem.quantity) {
        return NextResponse.json(
          { ok: false, error: `Insufficient stock for ${resolvedItem.title}` },
          { status: 400, headers: { 'Cache-Control': 'no-store' } }
        );
      }
    }

    const title = resolvedItem.title.slice(0, 100);
    resolvedOrderItems.push({
      itemId: resolvedItem.itemId,
      itemType: resolvedItem.itemType,
      title,
      unitPrice: resolvedItem.unitPrice,
      quantity: reqItem.quantity,
      lineTotal: Number((resolvedItem.unitPrice * reqItem.quantity).toFixed(2))
    });
  }

  const hasPhysicalItems = resolvedOrderItems.some((x) => x.itemType === 'product');
  let shippingAddress: {
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
  } | null = null;
  if (hasPhysicalItems) {
    const addr = body.shippingAddress || {};
    const addressLine = typeof addr.addressLine === 'string' ? addr.addressLine.trim().slice(0, 200) : '';
    const city = typeof addr.city === 'string' ? addr.city.trim().slice(0, 80) : '';
    const state = typeof addr.state === 'string' ? addr.state.trim().slice(0, 80) : '';
    const pincode = typeof addr.pincode === 'string' ? addr.pincode.trim().slice(0, 10) : '';
    if (addressLine.length < 5 || city.length < 2 || !/^\d{6}$/.test(pincode)) {
      return NextResponse.json(
        { ok: false, error: 'Complete shipping address with 6-digit PIN is required for physical items.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    shippingAddress = { addressLine, city, state, pincode };
  }

  const itemTitle =
    resolvedOrderItems.length === 1
      ? resolvedOrderItems[0].title
      : `${resolvedOrderItems[0].title} + ${resolvedOrderItems.length - 1} more`.slice(0, 100);
  const rawTotal = resolvedOrderItems.reduce((s, x) => s + x.lineTotal, 0);
  const originalAmount = Number(formatPayUAmount(rawTotal));

  // 4. Optional server-side coupon validation (never trust client discountAmount/amount)
  let priceBreakdown: PriceBreakdown = {
    originalAmount,
    couponCode: null,
    discountAmount: 0,
    finalAmount: originalAmount
  };
  const requestedCoupon = normalizeCouponCode(body.couponCode);
  if (requestedCoupon) {
    const couponSnap = await db.collection('coupons').doc(requestedCoupon).get();
    const couponEval = evaluateCoupon(
      originalAmount,
      itemId,
      requestedCoupon,
      couponSnap.exists ? ((couponSnap.data() || {}) as CouponDoc) : null
    );
    if (!couponEval.ok) {
      return NextResponse.json(
        { ok: false, error: couponEval.reason },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    priceBreakdown = couponEval.breakdown;
  }

  const appliedCoupon = priceBreakdown.couponCode ?? '';
  if (!Number.isFinite(priceBreakdown.finalAmount) || priceBreakdown.finalAmount < 1) {
    return NextResponse.json(
      { ok: false, error: 'Payable order total must be at least ₹1.00 for PayU checkout.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  const amountStr = formatPayUAmount(priceBreakdown.finalAmount);

  // 5. Read HttpOnly `jnv_ref` affiliate attribution cookie server-side
  const rawCookie = jar.get('jnv_ref')?.value || '';
  const cleanedRef = rawCookie.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const refCode = VALID_REF_RE.test(cleanedRef) ? cleanedRef : '';

  const random3 = crypto.randomInt(100, 1000);
  const txnid = `JNV${Date.now()}${random3}`;
  const nowIso = new Date().toISOString();
  const callbackUrl = `${CANONICAL_SITE_URL}/api/payu/callback`;
  const { ipHash, deviceHash } = hashVisitorSignal(
    req.headers,
    jar.get('jnv_did')?.value || null
  );

  await db.collection('orders').doc(txnid).set({
    id: txnid,
    txnid,
    gateway: 'payu',
    status: 'pending',
    itemId,
    itemTitle,
    items: resolvedOrderItems,
    hasPhysicalItems,
    ...(shippingAddress ? { shippingAddress } : {}),
    originalAmount: priceBreakdown.originalAmount,
    couponCode: priceBreakdown.couponCode,
    discountAmount: priceBreakdown.discountAmount,
    amount: Number(amountStr),
    currency: 'INR',
    buyerUserId,
    refCode: refCode || null,
    ipHash,
    deviceHash,
    createdAt: nowIso,
    updatedAt: nowIso
  });

  // 6. Sign PayU SHA-512 request hash using PayU-safe sanitized values ONLY
  const payuProductInfo = sanitizePayUField(itemTitle, 90);
  const payuFirstName = sanitizePayUField(firstname, 50);

  const hash = createPayURequestHash(
    {
      key: config.key,
      txnid,
      amount: amountStr,
      productinfo: payuProductInfo,
      firstname: payuFirstName,
      email,
      udf1: refCode,
      udf2: itemId,
      udf3: buyerUserId,
      udf4: appliedCoupon,
      udf5: ''
    },
    config.salt
  );

  const fields: Record<string, string> = {
    key: config.key,
    txnid,
    amount: amountStr,
    productinfo: payuProductInfo,
    firstname: payuFirstName,
    email,
    phone,
    surl: callbackUrl,
    furl: callbackUrl,
    udf1: refCode,
    udf2: itemId,
    udf3: buyerUserId,
    udf4: appliedCoupon,
    udf5: '',
    hash
  };

  return NextResponse.json(
    {
      ok: true,
      txnid,
      actionUrl: config.baseUrl,
      priceBreakdown,
      fields
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
