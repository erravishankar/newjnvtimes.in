import { NextResponse } from 'next/server';
import {
  DEFAULT_MIN_THRESHOLD_INR,
  MAX_LOCK_DOCS,
  evaluatePayoutEligibility,
  sanitizeIdempotencyKey,
  type CommissionCandidate
} from '../../../../lib/affiliate-payout';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function loadAdmin() {
  const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawCred) return null;
  const adminModName = 'firebase-admin';
  const admin = (await import(/* webpackIgnore: true */ adminModName)).default as {
    apps: unknown[];
    initializeApp: (opts?: unknown) => void;
    credential: { cert: (json: unknown) => unknown };
    auth: () => { verifyIdToken: (token: string) => Promise<{ uid: string }> };
    firestore: () => {
      collection: (name: string) => {
        where: (f: string, op: string, v: unknown) => {
          where: (f2: string, op2: string, v2: unknown) => {
            limit: (n: number) => unknown;
          };
          limit: (n: number) => unknown;
        };
        doc: (id: string) => unknown;
      };
      runTransaction: <T>(
        fn: (tx: {
          get: (refOrQuery: unknown) => Promise<{
            exists?: boolean;
            data?: () => Record<string, unknown> | undefined;
            docs?: Array<{ id: string; ref: unknown; data: () => Record<string, unknown> }>;
          }>;
          set: (ref: unknown, data: unknown, opts?: unknown) => void;
          update: (ref: unknown, data: unknown) => void;
        }) => Promise<T>
      ) => Promise<T>;
    };
  };
  if (admin.apps.length === 0) {
    admin.initializeApp({ credential: admin.credential.cert(JSON.parse(rawCred)) });
  }
  return admin;
}

export async function POST(req: Request) {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
  }

  const admin = await loadAdmin();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: 'Server payout processor not configured (FIREBASE_SERVICE_ACCOUNT_JSON missing).' },
      { status: 503 }
    );
  }

  // Strictly bind affiliateUserId to verified Firebase ID token `uid` (ignore any body userId)
  let decodedUid: string;
  try {
    const decoded = await admin.auth().verifyIdToken(authHeader.slice(7).trim());
    decodedUid = decoded.uid;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid or expired Firebase ID token.' }, { status: 401 });
  }

  let body: { idempotencyKey?: unknown } = {};
  try {
    body = (await req.json()) as { idempotencyKey?: unknown };
  } catch {
    body = {};
  }

  const db = admin.firestore();
  const nowIso = new Date().toISOString();
  const datePart = nowIso.slice(0, 10);

  try {
    const txResult = await db.runTransaction(async (tx) => {
      const affQuery = db.collection('affiliates').where('userId', '==', decodedUid).limit(1);
      const affSnap = await tx.get(affQuery);
      const affDoc = affSnap.docs?.[0];
      const affData = affDoc?.data() || {};

      const affiliateId = affDoc?.id || '';
      const fallbackKey = `${affiliateId || decodedUid}-${datePart}`;
      const payoutId = sanitizeIdempotencyKey(body.idempotencyKey, fallbackKey);
      const payoutRef = db.collection('payoutRequests').doc(payoutId);

      // Idempotent replay lookup
      const existingPayout = await tx.get(payoutRef);
      if (existingPayout.exists) {
        const existingData = existingPayout.data?.() || {};
        return {
          ok: true as const,
          idempotentReplay: true,
          payoutId,
          amount: Number(existingData.amount || 0),
          commissionCount: Number(existingData.commissionCount || 0)
        };
      }

      const commQuery = db
        .collection('affiliateCommissions')
        .where('affiliateUserId', '==', decodedUid)
        .limit(MAX_LOCK_DOCS);
      const commSnap = await tx.get(commQuery);

      const candidates: CommissionCandidate[] = (commSnap.docs || []).map((doc) => {
        const d = doc.data();
        return {
          id: doc.id,
          affiliateUserId: String(d.affiliateUserId || ''),
          status: String(d.status || ''),
          unlockAt: typeof d.unlockAt === 'string' ? d.unlockAt : undefined,
          payoutId: typeof d.payoutId === 'string' ? d.payoutId : null,
          commissionAmount: Number(d.commissionAmount || 0),
          reversedAt: typeof d.reversedAt === 'string' ? d.reversedAt : undefined,
          clawbackRequired: Boolean(d.clawbackRequired)
        };
      });

      const evaluation = evaluatePayoutEligibility({
        affiliate: affDoc
          ? {
              id: affDoc.id,
              userId: String(affData.userId || ''),
              status: affData.status === 'active' ? 'active' : 'suspended',
              minPayoutThreshold: Number(affData.minPayoutThreshold || DEFAULT_MIN_THRESHOLD_INR),
              upiOrPayoutRefMasked: String(affData.upiOrPayoutRefMasked || '****')
            }
          : null,
        authenticatedUserId: decodedUid,
        commissions: candidates,
        nowIso
      });

      if (!evaluation.ok) {
        return {
          ok: false as const,
          code: evaluation.code,
          amount: evaluation.amount,
          minThreshold: evaluation.minThreshold,
          httpStatus: evaluation.httpStatus
        };
      }

      const docById = new Map((commSnap.docs || []).map((doc) => [doc.id, doc]));
      for (const item of evaluation.lockedDocs) {
        const target = docById.get(item.id);
        if (target) {
          tx.update(target.ref, {
            status: 'locked',
            payoutId,
            lockedAt: nowIso
          });
        }
      }

      tx.set(payoutRef, {
        id: payoutId,
        affiliateId,
        affiliateUserId: decodedUid,
        userId: decodedUid,
        amount: evaluation.amount,
        commissionCount: evaluation.commissionCount,
        referenceMasked: String(affData.upiOrPayoutRefMasked || '****'),
        status: 'pending_review',
        requestedAt: nowIso
      });

      if (affDoc) {
        tx.update(affDoc.ref, {
          pendingPayoutId: payoutId,
          updatedAt: nowIso
        });
      }

      return {
        ok: true as const,
        idempotentReplay: false,
        payoutId,
        amount: evaluation.amount,
        commissionCount: evaluation.commissionCount
      };
    });

    if (!txResult.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: txResult.code,
          amount: txResult.amount,
          minThreshold: txResult.minThreshold
        },
        { status: txResult.httpStatus }
      );
    }

    return NextResponse.json(txResult);
  } catch {
    return NextResponse.json({ ok: false, error: 'Payout transaction failed.' }, { status: 500 });
  }
}
