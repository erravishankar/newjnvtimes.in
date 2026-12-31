import { NextResponse } from 'next/server';
import {
  buildPendingCommissionDoc,
  verifyRazorpaySignature,
  type AffiliateRecord,
  type CommissionLedgerDoc,
  type RazorpayWebhookPayload
} from '../../../../lib/server/affiliateCommission';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Bounded process-level idempotency cache (backs up Firestore `{ merge: true }` keyed by orderId)
const processedOrders = new Map<string, CommissionLedgerDoc>();

function pruneCache() {
  if (processedOrders.size > 500) {
    const oldestKey = processedOrders.keys().next().value;
    if (oldestKey) processedOrders.delete(oldestKey);
  }
}

async function getAdminFirestore() {
  const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawCred) return null;
  try {
    const adminModName = 'firebase-admin';
    const admin = (await import(/* webpackIgnore: true */ adminModName)).default as {
      apps: unknown[];
      initializeApp: (opts?: unknown) => void;
      credential: { cert: (json: unknown) => unknown };
      firestore: () => {
        collection: (name: string) => {
          where: (field: string, op: string, val: unknown) => {
            where: (f2: string, op2: string, v2: unknown) => {
              limit: (n: number) => {
                get: () => Promise<{ empty: boolean; docs: Array<{ id: string; data: () => Record<string, unknown> }> }>;
              };
            };
          };
          doc: (id: string) => {
            get: () => Promise<{ exists: boolean; data: () => Record<string, unknown> | undefined }>;
            set: (data: unknown, opts?: unknown) => Promise<void>;
          };
        };
      };
    };
    if (admin.apps.length === 0) {
      admin.initializeApp({ credential: admin.credential.cert(JSON.parse(rawCred)) });
    }
    return admin.firestore();
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature');

  // Strict fail-closed HMAC-SHA256 verification (returns 401 on missing/invalid signature)
  if (!secret || !verifyRazorpaySignature(rawBody, signature, secret)) {
    return NextResponse.json(
      { ok: false, error: 'Missing or invalid x-razorpay-signature.' },
      { status: 401 }
    );
  }

  let body: RazorpayWebhookPayload;
  try {
    body = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const event = body.event;
  const db = await getAdminFirestore();

  if (event === 'payment.captured') {
    const entity = body.payload?.payment?.entity;
    const orderId = entity?.order_id?.trim() || '';
    const paymentId = entity?.id?.trim() || '';
    const amountPaise = Number(entity?.amount || 0);
    const notes = entity?.notes || {};
    const refCode = typeof notes.refCode === 'string' ? notes.refCode.trim().toUpperCase() : '';
    const courseId = typeof notes.courseId === 'string' ? notes.courseId.trim() : 'jnvst-prep';
    const buyerUserId = typeof notes.buyerUserId === 'string' ? notes.buyerUserId.trim() : '';

    if (!orderId || !paymentId || amountPaise <= 0) {
      return NextResponse.json({ ok: false, error: 'Missing payment entity fields.' }, { status: 400 });
    }
    if (!refCode) {
      return NextResponse.json({ ok: true, attributed: false, reason: 'no_ref_code' });
    }

    // Check idempotency first (never double-credit duplicate webhook deliveries)
    const cached = processedOrders.get(orderId);
    if (cached) {
      return NextResponse.json({ ok: true, idempotentReplay: true, commission: cached });
    }

    if (db) {
      const existingSnap = await db.collection('affiliateCommissions').doc(orderId).get();
      if (existingSnap.exists) {
        return NextResponse.json({
          ok: true,
          idempotentReplay: true,
          commission: existingSnap.data()
        });
      }
    }

    // Lookup active affiliate (`code == refCode && status == "active"`, limit 1)
    let affiliate: AffiliateRecord | null = null;
    if (db) {
      const snap = await db
        .collection('affiliates')
        .where('code', '==', refCode)
        .where('status', '==', 'active')
        .limit(1)
        .get();
      if (!snap.empty) {
        const d = snap.docs[0].data();
        affiliate = {
          id: snap.docs[0].id,
          userId: String(d.userId || ''),
          code: String(d.code || refCode),
          status: 'active',
          commissionRate: Number(d.commissionRate || 0.15)
        };
      }
    }

    if (!affiliate) {
      return NextResponse.json({
        ok: true,
        attributed: false,
        reason: db ? 'affiliate_not_found_or_inactive' : 'admin_sdk_not_configured'
      });
    }

    // Block self-referral
    if (affiliate.userId && buyerUserId && affiliate.userId === buyerUserId) {
      return NextResponse.json(
        { ok: false, error: 'Self-referral blocked.', blocked: true },
        { status: 422 }
      );
    }

    const grossAmountInr = Number((amountPaise / 100).toFixed(2));
    const commissionDoc = buildPendingCommissionDoc({
      orderId,
      paymentId,
      courseId,
      refCode,
      grossAmount: grossAmountInr,
      affiliate
    });

    await db?.collection('affiliateCommissions').doc(orderId).set(commissionDoc, { merge: true });
    pruneCache();
    processedOrders.set(orderId, commissionDoc);

    return NextResponse.json({
      ok: true,
      attributed: true,
      idempotentReplay: false,
      commission: commissionDoc
    });
  }

  if (event === 'refund.processed') {
    const refund = body.payload?.refund?.entity;
    const orderId = refund?.order_id?.trim() || refund?.notes?.orderId?.trim() || '';
    if (!orderId) {
      return NextResponse.json({ ok: false, error: 'Missing orderId on refund event.' }, { status: 400 });
    }

    const reversedAt = new Date().toISOString();
    let clawbackRequired = false;
    let flaggedPayoutId: string | null = null;
    const cached = processedOrders.get(orderId);
    if (cached) {
      const curStatus = String(cached.status);
      clawbackRequired = curStatus === 'paid' || curStatus === 'locked';
      processedOrders.set(orderId, { ...cached, status: 'reversed', reversedAt });
    }

    if (db) {
      const existingSnap = await db.collection('affiliateCommissions').doc(orderId).get();
      const existingData = existingSnap.exists ? existingSnap.data() : undefined;
      if (existingData && (existingData.status === 'paid' || existingData.status === 'locked')) {
        clawbackRequired = true;
        if (typeof existingData.payoutId === 'string') {
          flaggedPayoutId = existingData.payoutId;
        }
      }
      await db.collection('affiliateCommissions').doc(orderId).set(
        {
          status: 'reversed',
          reversedAt,
          ...(clawbackRequired ? { clawbackRequired: true } : {}),
          ...(flaggedPayoutId ? { adminReverifyRequired: true, flaggedPayoutId } : {})
        },
        { merge: true }
      );
    }

    return NextResponse.json({
      ok: true,
      orderId,
      status: 'reversed',
      clawbackRequired,
      flaggedPayoutId,
      reversedAt
    });
  }

  return NextResponse.json({ ok: true, ignored: true, event: event || null });
}
