import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DEFAULT_MIN_PAYOUT_INR = 500;

async function verifyIdToken(idToken: string): Promise<{ localId: string } | null> {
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
    const data = (await res.json()) as { users?: Array<{ localId?: string }> };
    const localId = data.users?.[0]?.localId;
    return localId ? { localId } : null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
  }

  const verified = await verifyIdToken(authHeader.slice(7).trim());
  if (!verified) {
    return NextResponse.json({ ok: false, error: 'Invalid or expired ID token.' }, { status: 401 });
  }

  const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawCred) {
    return NextResponse.json(
      { ok: false, error: 'Server payout processor not yet activated (FIREBASE_SERVICE_ACCOUNT_JSON missing).' },
      { status: 503 }
    );
  }

  try {
    const adminModName = 'firebase-admin';
    const admin = (await import(/* webpackIgnore: true */ adminModName)).default as {
      apps: unknown[];
      initializeApp: (opts?: unknown) => void;
      credential: { cert: (json: unknown) => unknown };
      firestore: () => {
        collection: (name: string) => {
          where: (f: string, op: string, v: unknown) => {
            get: () => Promise<{ empty: boolean; docs: Array<{ id: string; ref: unknown; data: () => Record<string, unknown> }> }>;
          };
          doc: (id?: string) => { id: string };
        };
        runTransaction: <T>(fn: (tx: {
          get: (q: unknown) => Promise<{ docs: Array<{ id: string; ref: unknown; data: () => Record<string, unknown> }> }>;
          set: (ref: unknown, data: unknown) => void;
          update: (ref: unknown, data: unknown) => void;
        }) => Promise<T>) => Promise<T>;
      };
    };
    if (admin.apps.length === 0) {
      admin.initializeApp({ credential: admin.credential.cert(JSON.parse(rawCred)) });
    }
    const db = admin.firestore();
    const uid = verified.localId;
    const nowIso = new Date().toISOString();
    const payoutRef = db.collection('payoutRequests').doc();

    const result = await db.runTransaction(async (tx) => {
      const affQuery = db.collection('affiliates').where('userId', '==', uid);
      const affSnap = await tx.get(affQuery);
      const affData = affSnap.docs[0]?.data() || {};
      const minThreshold = Number(affData.minPayoutThreshold || DEFAULT_MIN_PAYOUT_INR);
      const referenceMasked = String(affData.upiOrPayoutRefMasked || '****');

      const commQuery = db
        .collection('affiliateCommissions')
        .where('affiliateUserId', '==', uid);
      const commSnap = await tx.get(commQuery);

      const eligible = commSnap.docs.filter((doc) => {
        const d = doc.data();
        return (
          d.status === 'approved' &&
          !d.payoutId &&
          String(d.unlockAt || '') <= nowIso
        );
      });

      const total = Number(
        eligible.reduce((sum, doc) => sum + Number(doc.data().commissionAmount || 0), 0).toFixed(2)
      );

      if (total < minThreshold) {
        return { ok: false as const, total, minThreshold };
      }

      for (const doc of eligible) {
        tx.update(doc.ref, { payoutId: payoutRef.id });
      }

      tx.set(payoutRef, {
        id: payoutRef.id,
        affiliateUserId: uid,
        userId: uid,
        amount: total,
        commissionCount: eligible.length,
        referenceMasked,
        status: 'processing',
        requestedAt: nowIso
      });

      return { ok: true as const, payoutId: payoutRef.id, amount: total };
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: `Approved balance (₹${result.total}) is below minimum threshold (₹${result.minThreshold}).`
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      ok: true,
      payoutId: result.payoutId,
      amount: result.amount,
      status: 'processing'
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Payout transaction failed.' }, { status: 500 });
  }
}
