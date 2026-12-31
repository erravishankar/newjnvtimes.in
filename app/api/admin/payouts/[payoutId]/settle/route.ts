import { NextResponse } from 'next/server';
import { settleAffiliatePayout } from '../../../../../../lib/affiliate-payout-settle';
import { getAdminAuth, getAdminDb } from '../../../../../../lib/firebase-admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  req: Request,
  context: { params: Promise<{ payoutId: string }> }
) {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ ok: false, error: 'Admin bearer token required.' }, { status: 401 });
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json(
      { ok: false, error: 'Admin SDK not configured (FIREBASE_SERVICE_ACCOUNT_JSON missing).' },
      { status: 503 }
    );
  }

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifyIdToken(authHeader.slice(7).trim());
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid or expired admin token.' }, { status: 401 });
  }
  if (decoded.admin !== true) {
    return NextResponse.json({ ok: false, error: 'Admin custom claim required.' }, { status: 403 });
  }

  const { payoutId } = await context.params;
  let body: { utrOrRef?: unknown; note?: unknown } = {};
  try {
    body = (await req.json()) as { utrOrRef?: unknown; note?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const utrOrRef = typeof body.utrOrRef === 'string' ? body.utrOrRef.trim() : '';
  const note = typeof body.note === 'string' ? body.note.trim() : undefined;

  const result = await settleAffiliatePayout(db, {
    payoutId,
    utrOrRef,
    settledByAdminUid: decoded.uid,
    note
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, reason: result.reason }, { status: result.httpStatus });
  }

  const url = new URL(req.url);
  if (url.searchParams.get('format') === 'csv') {
    const csv = [
      'payoutId,utrOrRef,settledAmount,paidCommissionsCount,skippedReversedCommissions,alreadyPaid,paidAt',
      `${result.payoutId},${result.utrOrRef},${result.settledAmount},${result.paidCommissionsCount},${result.skippedReversedCommissions},${result.alreadyPaid},${result.paidAt}`
    ].join('\n');
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="payout-${result.payoutId}.csv"`
      }
    });
  }

  return NextResponse.json(result, { status: 200 });
}
