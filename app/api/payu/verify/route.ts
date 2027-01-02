import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../../lib/firebase-admin';
import { verifyPayUTransaction } from '../../../../lib/payu';
import { processPayUEventTransaction } from '../../../../lib/payu-tx';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { txnid?: unknown };
  const txnid = typeof body.txnid === 'string' ? body.txnid.trim().slice(0, 64) : '';
  if (!txnid || !/^JNV[A-Za-z0-9_-]{6,60}$/.test(txnid)) {
    return NextResponse.json({ ok: false, error: 'invalid_txnid' }, { status: 400 });
  }

  const db = await getAdminDb();
  if (!db) {
    return NextResponse.json({ ok: false, error: 'db_unavailable' }, { status: 503 });
  }

  const orderSnap = await db.collection('orders').doc(txnid).get();
  if (!orderSnap.exists) {
    return NextResponse.json({ ok: false, error: 'order_not_found' }, { status: 404 });
  }

  const currentStatus = String(orderSnap.data()?.status || 'pending').toLowerCase();
  if (currentStatus === 'paid' || currentStatus === 'refunded' || currentStatus === 'partially_refunded') {
    return NextResponse.json({ ok: true, status: currentStatus, reconciled: false });
  }

  const verified = await verifyPayUTransaction(txnid);
  if (!verified.ok || !verified.found || !verified.payload) {
    return NextResponse.json({
      ok: true,
      status: currentStatus,
      reconciled: false,
      gatewayStatus: verified.rawStatus || 'unknown'
    });
  }

  if (verified.status === 'success' || verified.status === 'failure') {
    const outcome = await processPayUEventTransaction(db, verified.payload, 'webhook');
    return NextResponse.json({
      ok: true,
      status: outcome.effectiveStatus,
      reconciled: true
    });
  }

  return NextResponse.json({
    ok: true,
    status: currentStatus,
    reconciled: false,
    gatewayStatus: verified.rawStatus || 'pending'
  });
}
