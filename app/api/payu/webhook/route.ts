import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../../lib/firebase-admin';
import { parseBodyToRecord, verifyPayUResponseHash } from '../../../../lib/payu';
import { processPayUEventTransaction } from '../../../../lib/payu-tx';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const payload = await parseBodyToRecord(req);

  // Verify PayU reverse SHA-512 hash BEFORE touching Firestore
  if (!verifyPayUResponseHash(payload)) {
    return NextResponse.json(
      { ok: false, error: 'invalid_hash' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const txnid = (payload.txnid || '').trim();
  if (!txnid) {
    return NextResponse.json(
      { ok: false, error: 'missing_txnid' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const db = await getAdminDb();
  if (!db) {
    return NextResponse.json(
      { ok: false, error: 'admin_sdk_unconfigured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const outcome = await processPayUEventTransaction(db, payload, 'webhook');
  return NextResponse.json(outcome, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' }
  });
}
