import type { Metadata } from 'next';
import Link from 'next/link';
import { ReceiptDownloadButton } from '../../../components/ReceiptDownloadButton';
import { ClearCartOnPaid } from '../../../components/ClearCartOnPaid';
import { VerifyPaymentButton } from '../../../components/VerifyPaymentButton';
import { getAdminDb } from '../../../lib/firebase-admin';
import { verifyPayUTransaction } from '../../../lib/payu';
import { processPayUEventTransaction } from '../../../lib/payu-tx';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Payment Status & Receipt | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/payment/status' },
  robots: { index: false, follow: false }
};

interface OrderItemSnapshot {
  itemId: string;
  itemType: 'course' | 'product';
  title: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface OrderReceiptView {
  txnid: string;
  payuMihpayid: string;
  itemId: string;
  itemTitle: string;
  items: OrderItemSnapshot[];
  originalAmount: number;
  discountAmount: number;
  refundedAmount: number;
  couponCode: string | null;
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
        let snap = await db.collection('orders').doc(txnid).get();

        // Auto server-to-server reconciliation if order is still pending
        if (snap.exists && String(snap.data()?.status || 'pending').toLowerCase() === 'pending') {
          const verified = await verifyPayUTransaction(txnid);
          if (
            verified.ok &&
            verified.found &&
            verified.payload &&
            (verified.status === 'success' || verified.status === 'failure')
          ) {
            await processPayUEventTransaction(db, verified.payload, 'webhook').catch(() => null);
            snap = await db.collection('orders').doc(txnid).get();
          }
        }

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
          const rawItems = Array.isArray(d.items) ? d.items : [];
          const parsedItems: OrderItemSnapshot[] = rawItems
            .filter((x) => x && typeof x === 'object')
            .map((x) => {
              const r = x as Record<string, unknown>;
              const unitPrice = Number(r.unitPrice ?? r.price ?? 0);
              const quantity = Math.max(1, Math.floor(Number(r.quantity || 1)));
              const lineTotal = Number(r.lineTotal ?? unitPrice * quantity);
              return {
                itemId: String(r.itemId || ''),
                itemType: r.itemType === 'product' ? 'product' : 'course',
                title: String(r.title || r.itemId || 'Item'),
                unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
                quantity,
                lineTotal: Number.isFinite(lineTotal) ? lineTotal : 0
              };
            });
          const amount = Number(d.amount || 0);
          const originalAmount = Number(d.originalAmount ?? amount);
          order = {
            txnid: snap.id,
            payuMihpayid: String(d.payuMihpayid || ''),
            itemId: String(d.itemId || ''),
            itemTitle: String(d.itemTitle || d.itemId || 'JNV Times Order'),
            items: parsedItems,
            originalAmount: Number.isFinite(originalAmount) ? originalAmount : amount,
            discountAmount: Number(d.discountAmount || 0),
            refundedAmount: Number(d.refundedAmount || 0),
            couponCode: typeof d.couponCode === 'string' && d.couponCode ? d.couponCode : null,
            amount: Number.isFinite(amount) ? amount : 0,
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
              {order.items.length > 0 ? (
                <div
                  className="rounded-xl p-3 sm:col-span-2"
                  style={{ border: '1px solid var(--border)' }}
                >
                  <span className="mb-1.5 block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Itemized Breakdown
                  </span>
                  <div className="flex flex-col gap-1 text-xs">
                    {order.items.map((it, idx) => (
                      <div key={`${it.itemId}-${idx}`} className="flex items-center justify-between gap-2">
                        <span>
                          {it.title} × {it.quantity} (₹{it.unitPrice.toFixed(2)})
                        </span>
                        <strong>₹{it.lineTotal.toFixed(2)}</strong>
                      </div>
                    ))}
                    {order.discountAmount > 0 ? (
                      <div className="flex items-center justify-between gap-2" style={{ color: 'var(--verified)' }}>
                        <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                        <strong>−₹{order.discountAmount.toFixed(2)}</strong>
                      </div>
                    ) : null}
                    {order.refundedAmount > 0 ? (
                      <div className="flex items-center justify-between gap-2" style={{ color: '#FFB020' }}>
                        <span>Refunded Amount</span>
                        <strong>₹{order.refundedAmount.toFixed(2)}</strong>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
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
            {isPaid ? (
              <>
                {order?.itemId ? (
                  <Link
                    href={`/courses/${encodeURIComponent(order.itemId)}/learn`}
                    className="btn btn-primary btn-sm min-h-[44px]"
                  >
                    Start Exclusive Lessons →
                  </Link>
                ) : null}
                <Link href="/my-courses" className="btn btn-ghost btn-sm min-h-[44px]">
                  Go to My Courses →
                </Link>
              </>
            ) : isFailed && order?.itemId ? (
              <Link
                href={`/checkout/${encodeURIComponent(order.itemId)}`}
                className="btn btn-primary btn-sm min-h-[44px]"
              >
                Retry Payment →
              </Link>
            ) : order ? (
              <VerifyPaymentButton txnid={order.txnid} />
            ) : null}
            <Link href="/orders" className="btn btn-ghost btn-sm min-h-[44px]">
              My Orders &amp; Receipts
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
