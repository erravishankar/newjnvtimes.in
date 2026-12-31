import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '../../../../lib/firebase-admin';
import { buildPayoutBatchCsv, type PayoutCsvRow } from '../../../../lib/payout-csv';

export const dynamic = 'force-dynamic';

const MAX_EXPORT_ROWS = 500;

export async function GET(req: NextRequest) {
  const sessionCookie = req.cookies.get('__session')?.value || '';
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

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return NextResponse.json(
      { ok: false, error: 'unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (decoded.admin !== true) {
    return NextResponse.json(
      { ok: false, error: 'forbidden' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const snap = await db
    .collection('payoutRequests')
    .where('status', '==', 'pending_review')
    .orderBy('requestedAt', 'asc')
    .limit(MAX_EXPORT_ROWS)
    .get();

  // Strictly export masked payout destination fields only — never raw UPI/account/PII.
  const rows: PayoutCsvRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      payoutId: doc.id,
      affiliateId: String(d.affiliateId || ''),
      method: String(d.method || 'UPI'),
      referenceMasked: String(d.referenceMasked || '****'),
      ifsc: String(d.ifsc || ''),
      amount: Number(d.amount || 0),
      commissionCount: Number(d.commissionCount || 0),
      requestedAt: String(d.requestedAt || ''),
      status: String(d.status || 'pending_review')
    };
  });

  const csv = buildPayoutBatchCsv(rows);
  const exportedAt = new Date().toISOString();
  const dateStamp = exportedAt.slice(0, 10);
  const filename = `jnvtimes-payout-batch-${dateStamp}.csv`;

  const logId = `exp_${Date.now()}_${decoded.uid.slice(0, 8).replace(/[^a-zA-Z0-9_-]/g, '')}`;
  await db
    .collection('payoutExportLogs')
    .doc(logId)
    .set({
      adminUid: decoded.uid,
      rowCount: rows.length,
      filename,
      exportedAt
    })
    .catch(() => {
      // Non-fatal audit write failure should not block a valid export
    });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
