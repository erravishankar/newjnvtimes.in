import { NextResponse } from 'next/server';
import { getAdminDb } from '../../../../lib/firebase-admin';
import {
  CANONICAL_SITE_URL,
  parseBodyToRecord,
  verifyPayUResponseHash,
  verifyPayUTransaction
} from '../../../../lib/payu';
import { processPayUEventTransaction } from '../../../../lib/payu-tx';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const payload = await parseBodyToRecord(req);
  const txnid = (payload.txnid || '').trim();
  const db = await getAdminDb();

  let effectivePayload: Record<string, string> | null = null;
  let hashValid = verifyPayUResponseHash(payload);

  if (hashValid) {
    effectivePayload = payload;
  } else if (txnid) {
    // Enterprise fallback: verify directly with PayU server-to-server API
    // in case PayU mutated special chars or returned an alternate hash format.
    const verified = await verifyPayUTransaction(txnid);
    if (verified.ok && verified.found && verified.payload && (verified.status === 'success' || verified.status === 'failure')) {
      effectivePayload = verified.payload;
      hashValid = true;
    }
  }

  if (!hashValid || !effectivePayload) {
    const dest = new URL(`${CANONICAL_SITE_URL}/payment/status`);
    if (txnid) dest.searchParams.set('txnid', txnid);
    dest.searchParams.set('status', 'invalid_hash');
    return NextResponse.redirect(dest, 303);
  }

  if (!db || !txnid) {
    const dest = new URL(`${CANONICAL_SITE_URL}/payment/status`);
    if (txnid) dest.searchParams.set('txnid', txnid);
    dest.searchParams.set('status', 'pending');
    return NextResponse.redirect(dest, 303);
  }

  try {
    const outcome = await processPayUEventTransaction(db, effectivePayload, 'callback');
    const dest = new URL(`${CANONICAL_SITE_URL}/payment/status`);
    dest.searchParams.set('txnid', txnid);
    dest.searchParams.set('status', outcome.effectiveStatus);
    return NextResponse.redirect(dest, 303);
  } catch (err) {
    console.error('[payu/callback] transaction error for', txnid, err);
    const dest = new URL(`${CANONICAL_SITE_URL}/payment/status`);
    dest.searchParams.set('txnid', txnid);
    dest.searchParams.set('status', 'pending');
    return NextResponse.redirect(dest, 303);
  }
}
