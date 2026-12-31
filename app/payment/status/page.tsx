import type { Metadata } from 'next';
import Link from 'next/link';
import { ReceiptDownloadButton } from '../../../components/ReceiptDownloadButton';
import { ClearCartOnPaid } from '../../../components/ClearCartOnPaid';
import { getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Payment Status & Receipt | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/payment/status' },
  robots: { index: false, follow: false }
};

interface OrderReceiptView {
  txnid: string;
  payuMihpayid: string;
  itemTitle: string;
  amount: number;
  paymentMode: string;
  status: 'paid' | 'pending' | 'failed' | 'refunded' | 'partially_refunded';
  date: string;
}

export default async function PaymentStatusPage({
  searchParams
}: {
  searchParams?: Promise<{ txnid?: string; status?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const txnid = typeof sp?.txnid === 'string' ? sp.txnid.trim().slice(0, 64) : '';
  const urlStatus = typeof sp?.status === 'string' ? sp.status.trim().toLowerCase() : '';

  if (urlStatus === 'invalid_hash') {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 640 }}>
          <section className="panel-card glass">
            <span className="badge badge-amber w-fit">Security Verification Failed</span>
            <h1 className="page-title">Payment Signature Could Not Be Verified</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              The response hash from the payment gateway did not match our SHA-512 verification check. No order was marked paid from this redirect.
            </p>
            <div className="print:hidden no-print flex flex-wrap gap-2">
              <Link href="/" className="btn btn-primary btn-sm min-h-[44px]">
                Back to Home
              </Link>
              <Link href="/courses" className="btn btn-ghost btn-sm min-h-[44px]">
                Browse Courses
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  // Firestore is the SINGLE source of truth — never trust spoofed URL `?status=success`
  let order: OrderReceiptView | null = null;
  if (txnid) {
    try {
      const db = await getAdminDb();
      if (db) {
        const snap = await db.collection('orders').doc(txnid).get();
        if (snap.exists) {
          const d = snap.data() || {};
          const rawStatus = String(d.status || 'pending').toLowerCase();
          const normalizedStatus: OrderReceiptView['status'] =
            rawStatus === 'paid' ||
            rawStatus === 'failed' ||
            rawStatus === 'refunded' ||
            rawStatus === 'partially_refunded'
              ? rawStatus
              : 'pending';
          order = {
            txnid: snap.id,
            payuMihpayid: String(d.payuMihpayid || ''),
            itemTitle: String(d.itemTitle || d.itemId || 'JNV Times Order'),
            amount: Number(d.amount || 0),
            paymentMode: String(d.paymentMode || ''),
            status: normalizedStatus,
            date: String(d.updatedAt || d.createdAt || '')
          };
        }
      }
    } catch {
      order = null;
    }
  }

  const effectiveStatus = order?.status ?? 'pending';
  const isPaid = effectiveStatus === 'paid';
  const isFailed = effectiveStatus === 'failed';

  return (
    <main className="page-shell">
      <ClearCartOnPaid status={effectiveStatus} />
      <div className="container" style={{ maxWidth: 680 }}>
        <section className="panel-card glass" style={{ gap: 16 }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`badge w-fit uppercase ${
                isPaid ? 'badge-verified' : isFailed ? 'badge-neutral' : 'badge-amber'
              }`}
            >
              {order ? effectiveStatus.replace('_', ' ') : 'pending verification'}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              https://jnvtimes.in
            </span>
          </div>

          <h1 className="page-title">
            {isPaid
              ? 'Payment Confirmed — Receipt Summary'
              : isFailed
                ? 'Payment Failed'
                : 'Payment Status Pending'}
          </h1>

          {!order ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {txnid
                ? `We could not find a confirmed record for transaction ${txnid} yet. If your bank was debited, please wait a few minutes for gateway confirmation.`
                : 'No transaction ID was provided. Please return to courses or home.'}
            </p>
          ) : (
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl p-3" style={{ border: '1px solid var(--border)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Transaction ID
                </span>
                <strong className="break-all">{order.txnid}</strong>
              </div>
              <div className="rounded-xl p-3" style={{ border: '1px solid var(--border)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  PayU Ref ID
                </span>
                <strong className="break-all">{order.payuMihpayid || '—'}</strong>
              </div>
              <div className="rounded-xl p-3" style={{ border: '1px solid var(--border)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Item
                </span>
                <strong>{order.itemTitle}</strong>
              </div>
              <div className="rounded-xl p-3" style={{ border: '1px solid var(--border)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Amount (INR)
                </span>
                <strong>₹{order.amount.toFixed(2)}</strong>
              </div>
              <div className="rounded-xl p-3" style={{ border: '1px solid var(--border)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Payment Mode
                </span>
                <strong>{order.paymentMode || '—'}</strong>
              </div>
              <div className="rounded-xl p-3" style={{ border: '1px solid var(--border)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Date
                </span>
                <strong>{order.date || '—'}</strong>
              </div>
            </div>
          )}

          {isPaid && order && (
            <ReceiptDownloadButton
              txnid={order.txnid}
              payuMihpayid={order.payuMihpayid}
              itemTitle={order.itemTitle}
              amount={order.amount}
              paymentMode={order.paymentMode}
              status={order.status}
              date={order.date}
            />
          )}

          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Order status is verified strictly against server records. No personal buyer PII is shown on this receipt.
          </p>

          <div className="print:hidden no-print flex flex-wrap gap-2 pt-1">
            <Link href="/courses" className="btn btn-ghost btn-sm min-h-[44px]">
              Browse Courses
            </Link>
            <Link href="/" className="btn btn-ghost btn-sm min-h-[44px]">
              Back to Home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
