import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../../lib/firebase-admin';
import {
  CANONICAL_SITE_URL,
  parseBodyToRecord,
  verifyPayUResponseHash
} from '../../../../lib/payu';
import { processPayUEventTransaction } from '../../../../lib/payu-tx';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const payload = await parseBodyToRecord(req);
  const txnid = (payload.txnid || '').trim();

  if (!verifyPayUResponseHash(payload)) {
    const dest = new URL(`${CANONICAL_SITE_URL}/payment/status`);
    if (txnid) dest.searchParams.set('txnid', txnid);
    dest.searchParams.set('status', 'invalid_hash');
    return NextResponse.redirect(dest, 303);
  }

  const db = await getAdminDb();
  if (!db || !txnid) {
    const dest = new URL(`${CANONICAL_SITE_URL}/payment/status`);
    if (txnid) dest.searchParams.set('txnid', txnid);
    dest.searchParams.set('status', 'pending');
    return NextResponse.redirect(dest, 303);
  }

  const outcome = await processPayUEventTransaction(db, payload, 'callback');

  const dest = new URL(`${CANONICAL_SITE_URL}/payment/status`);
  dest.searchParams.set('txnid', txnid);
  dest.searchParams.set('status', outcome.effectiveStatus);
  return NextResponse.redirect(dest, 303);
}
