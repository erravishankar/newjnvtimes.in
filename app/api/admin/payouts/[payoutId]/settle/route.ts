import { NextResponse } from 'next/server';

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
    auth: () => { verifyIdToken: (token: string) => Promise<{ uid: string; admin?: boolean }> };
    firestore: () => {
      collection: (name: string) => {
        doc: (id: string) => {
          get: () => Promise<{ exists: boolean; data: () => Record<string, unknown> | undefined }>;
          set: (data: unknown, opts?: unknown) => Promise<void>;
        };
        where: (f: string, op: string, v: unknown) => {
          get: () => Promise<{ docs: Array<{ id: string; ref: unknown; data: () => Record<string, unknown> }> }>;
        };
      };
      batch: () => {
        set: (ref: unknown, data: unknown, opts?: unknown) => void;
        commit: () => Promise<void>;
      };
    };
  };
  if (admin.apps.length === 0) {
    admin.initializeApp({ credential: admin.credential.cert(JSON.parse(rawCred)) });
  }
  return admin;
}

export async function POST(
  req: Request,
  context: { params: Promise<{ payoutId: string }> }
) {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ ok: false, error: 'Admin bearer token required.' }, { status: 401 });
  }

  const admin = await loadAdmin();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: 'Admin SDK not configured (FIREBASE_SERVICE_ACCOUNT_JSON missing).' },
      { status: 503 }
    );
  }

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await admin.auth().verifyIdToken(authHeader.slice(7).trim());
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid admin token.' }, { status: 401 });
  }
  if (decoded.admin !== true) {
    return NextResponse.json({ ok: false, error: 'Admin custom claim required.' }, { status: 403 });
  }

  const { payoutId } = await context.params;
  let body: { utrOrRef?: string };
  try {
    body = (await req.json()) as { utrOrRef?: string };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const utrOrRef = typeof body.utrOrRef === 'string' ? body.utrOrRef.trim().slice(0, 80) : '';
  if (utrOrRef.length < 6) {
    return NextResponse.json({ ok: false, error: 'Valid utrOrRef is required.' }, { status: 400 });
  }

  const db = admin.firestore();
  const payoutRef = db.collection('payoutRequests').doc(payoutId);
  const payoutSnap = await payoutRef.get();
  if (!payoutSnap.exists) {
    return NextResponse.json({ ok: false, error: 'Payout request not found.' }, { status: 404 });
  }

  const paidAt = new Date().toISOString();
  const linkedSnap = await db
    .collection('affiliateCommissions')
    .where('payoutId', '==', payoutId)
    .get();

  const batch = db.batch();
  batch.set(payoutRef, { status: 'paid', utrOrRef, paidAt, settledBy: decoded.uid }, { merge: true });
  for (const doc of linkedSnap.docs) {
    batch.set(doc.ref, { status: 'paid', paidAt }, { merge: true });
  }
  await batch.commit();

  const url = new URL(req.url);
  if (url.searchParams.get('format') === 'csv') {
    const rows = [
      'commissionId,orderId,courseId,amount,status,utrOrRef,paidAt',
      ...linkedSnap.docs.map((d) => {
        const cd = d.data();
        return `${d.id},${String(cd.orderId || '')},${String(cd.courseId || '')},${Number(cd.commissionAmount || 0)},paid,${utrOrRef},${paidAt}`;
      })
    ];
    return new NextResponse(rows.join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="payout-${payoutId}.csv"`
      }
    });
  }

  return NextResponse.json({
    ok: true,
    payoutId,
    status: 'paid',
    utrOrRef,
    paidAt,
    settledCommissions: linkedSnap.docs.length
  });
}
