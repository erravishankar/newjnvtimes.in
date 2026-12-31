import { NextResponse } from 'next/server';
import {
  DEFAULT_MIN_THRESHOLD_INR,
  createAffiliatePayoutRequest,
  sanitizeIdempotencyKey
} from '../../../../lib/affiliate-payout';
import { getAdminAuth, getAdminDb } from '../../../../lib/firebase-admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ ok: false, error: 'Missing Authorization Bearer token.' }, { status: 401 });
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json(
      { ok: false, error: 'Firebase Admin not configured (FIREBASE_SERVICE_ACCOUNT_JSON missing).' },
      { status: 503 }
    );
  }

  // Strictly bind affiliateUserId to decoded Firebase ID token `uid`
  let decodedUid: string;
  try {
    const decoded = await adminAuth.verifyIdToken(authHeader.slice(7).trim());
    decodedUid = decoded.uid;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid or expired Firebase ID token.' }, { status: 401 });
  }

  let body: { affiliateId?: unknown; idempotencyKey?: unknown } = {};
  try {
    body = (await req.json()) as { affiliateId?: unknown; idempotencyKey?: unknown };
  } catch {
    body = {};
  }

  let affiliateId =
    typeof body.affiliateId === 'string'
      ? body.affiliateId.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80)
      : '';

  if (!affiliateId) {
    const snap = await db
      .collection('affiliates')
      .where('userId', '==', decodedUid)
      .limit(1)
      .get();
    if (snap.empty) {
      return NextResponse.json({ ok: false, reason: 'affiliate_not_found' }, { status: 404 });
    }
    affiliateId = snap.docs[0].id;
  }

  const today = new Date().toISOString().slice(0, 10);
  const idempotencyKey = sanitizeIdempotencyKey(
    body.idempotencyKey,
    `po_${affiliateId}_${today}`
  );

  try {
    const result = await createAffiliatePayoutRequest(db, {
      affiliateId,
      affiliateUserId: decodedUid,
      minThreshold: DEFAULT_MIN_THRESHOLD_INR,
      idempotencyKey
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          reason: result.reason,
          amount: result.amount,
          minThreshold: result.minThreshold
        },
        { status: result.httpStatus }
      );
    }

    return NextResponse.json(result, { status: result.alreadyExists ? 200 : 201 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Payout transaction failed.' }, { status: 500 });
  }
}
