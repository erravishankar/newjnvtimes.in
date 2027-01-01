import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';
import { OrderReceiptActions } from '../../components/OrderReceiptActions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'My Orders & Receipts | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/orders' },
  robots: { index: false, follow: false }
};

type OrderStatus = 'paid' | 'pending' | 'failed' | 'refunded' | 'partially_refunded';
type FilterKey = 'all' | OrderStatus;

interface BuyerOrderRow {
  txnid: string;
  payuMihpayid: string;
  itemId: string;
  itemTitle: string;
  originalAmount: number;
  amount: number;
  discountAmount: number;
  refundedAmount: number;
  couponCode: string | null;
  paymentMode: string;
  status: OrderStatus;
  createdAt: string;
}

const FILTER_PILLS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'paid', label: 'Paid' },
  { key: 'pending', label: 'Pending' },
  { key: 'failed', label: 'Failed' },
  { key: 'refunded', label: 'Refunded' },
  { key: 'partially_refunded', label: 'Partially Refunded' }
];

function normalizeStatus(raw: unknown): OrderStatus {
  const s = String(raw || 'pending').toLowerCase();
  if (s === 'paid' || s === 'failed' || s === 'refunded' || s === 'partially_refunded') {
    return s;
  }
  return 'pending';
}

function normalizeFilter(raw?: string): FilterKey {
  const s = String(raw || 'all').toLowerCase();
  if (
    s === 'paid' ||
    s === 'pending' ||
    s === 'failed' ||
    s === 'refunded' ||
    s === 'partially_refunded'
  ) {
    return s;
  }
  return 'all';
}

function statusBadgeClass(status: OrderStatus): string {
  if (status === 'paid') return 'badge-verified';
  if (status === 'pending') return 'badge-amber';
  return 'badge-neutral';
}

export default async function OrdersPage({
  searchParams
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/orders');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 640 }}>
          <section className="panel-card glass">
            <h1 className="page-title">My Orders</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Order history is temporarily unavailable while server configuration is pending.
            </p>
            <Link href="/courses" className="btn btn-primary btn-sm w-fit min-h-[44px]">
              Browse Courses
            </Link>
          </section>
        </div>
      </main>
    );
  }

  let uid = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    redirect('/login?next=/orders');
  }

  const params = await searchParams;
  const activeFilter = normalizeFilter(params?.status);

  const snap = await db
    .collection('orders')
    .where('buyerUserId', '==', uid)
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get();

  const allOrders: BuyerOrderRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    const amount = Number(d.amount || 0);
    const originalAmount = Number(d.originalAmount ?? amount);
    return {
      txnid: doc.id,
      payuMihpayid: String(d.payuMihpayid || ''),
      itemId: String(d.itemId || ''),
      itemTitle: String(d.itemTitle || d.itemId || 'JNV Times Order'),
      originalAmount: Number.isFinite(originalAmount) ? originalAmount : amount,
      amount: Number.isFinite(amount) ? amount : 0,
      discountAmount: Number(d.discountAmount || 0),
      refundedAmount: Number(d.refundedAmount || 0),
      couponCode: typeof d.couponCode === 'string' && d.couponCode ? d.couponCode : null,
      paymentMode: String(d.paymentMode || '—'),
      status: normalizeStatus(d.status),
      createdAt: String(d.createdAt || '—')
    };
  });

  let paidCount = 0;
  let totalSpent = 0;
  let totalRefunded = 0;
  for (const o of allOrders) {
    if (o.status === 'paid' || o.status === 'partially_refunded') {
      paidCount += 1;
      totalSpent += o.amount;
    }
    if (o.refundedAmount > 0) {
      totalRefunded += o.refundedAmount;
    }
  }

  const filteredOrders =
    activeFilter === 'all'
      ? allOrders
      : allOrders.filter((o) => o.status === activeFilter);

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero print:hidden no-print" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Owner-Scoped · Network-Only</span>
          <h1 className="page-title">My Orders &amp; Receipts</h1>
          <p className="page-subtitle">
            View your past PayU orders and download print-ready receipts (zero personal PII exposed).
          </p>
        </header>

        {/* Summary KPI Row */}
        <section className="print:hidden no-print grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Total Orders
            </div>
            <div className="mt-1 text-2xl font-extrabold">{allOrders.length}</div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Paid Orders
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>
              {paidCount}
            </div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Total Spent
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
              ₹{totalSpent.toFixed(2)}
            </div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Refunded Amount
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: '#FFB020' }}>
              ₹{totalRefunded.toFixed(2)}
            </div>
          </div>
        </section>

        {/* Status Filter Pills */}
        <nav className="print:hidden no-print flex flex-wrap items-center gap-2" aria-label="Order status filter">
          {FILTER_PILLS.map((pill) => {
            const active = activeFilter === pill.key;
            return (
              <Link
                key={pill.key}
                href={pill.key === 'all' ? '/orders' : `/orders?status=${pill.key}`}
                className="rounded-full border px-4 py-1.5 text-xs font-semibold transition"
                style={{
                  borderColor: active ? 'var(--border-glow)' : 'var(--border-subtle)',
                  background: active ? 'var(--cyan-soft)' : 'var(--bg-chip)',
                  color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
                }}
              >
                {pill.label}
              </Link>
            );
          })}
        </nav>

        {filteredOrders.length === 0 ? (
          <section className="panel-card glass items-center text-center py-10">
            <h2 className="text-lg font-bold">
              {allOrders.length === 0 ? 'No Orders Yet' : 'No Orders Match This Filter'}
            </h2>
            <p className="text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
              {allOrders.length === 0
                ? 'Once you complete a purchase on JNV Times, your orders and receipts will appear here.'
                : 'Try selecting All or another status filter above.'}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/courses" className="btn btn-primary min-h-[44px]">
                Browse Courses
              </Link>
              <Link href="/" className="btn btn-ghost min-h-[44px]">
                Back to Home
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid gap-3">
            {filteredOrders.map((order) => (
              <article key={order.txnid} className="panel-card glass flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-base">{order.itemTitle}</strong>
                      <span className={`badge uppercase text-[10px] ${statusBadgeClass(order.status)}`}>
                        {order.status.replace('_', ' ')}
                      </span>
                    </div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      TXN: <code>{order.txnid}</code>
                      {order.payuMihpayid ? ` · PayU Ref: ${order.payuMihpayid}` : ''}
                      {` · Mode: ${order.paymentMode} · ${order.createdAt}`}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span>Original: ₹{order.originalAmount.toFixed(2)}</span>
                      {order.couponCode || order.discountAmount > 0 ? (
                        <span className="badge badge-new text-[10px]">
                          {order.couponCode ? `Coupon ${order.couponCode}` : 'Discount'}
                          {order.discountAmount > 0 ? ` · Saved ₹${order.discountAmount.toFixed(2)}` : ''}
                        </span>
                      ) : null}
                      {order.refundedAmount > 0 ? (
                        <span style={{ color: '#FFB020' }}>
                          Refunded: ₹{order.refundedAmount.toFixed(2)}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <strong className="text-lg">₹{order.amount.toFixed(2)}</strong>
                    <div className="print:hidden no-print flex flex-wrap justify-end gap-2">
                      {order.status === 'paid' ? (
                        <Link href="/my-courses" className="btn btn-primary btn-sm min-h-[40px]">
                          Access Course →
                        </Link>
                      ) : order.status === 'failed' && order.itemId ? (
                        <Link
                          href={`/checkout/${encodeURIComponent(order.itemId)}`}
                          className="btn btn-primary btn-sm min-h-[40px]"
                        >
                          Retry Payment
                        </Link>
                      ) : null}
                      <Link
                        href={`/payment/status?txnid=${encodeURIComponent(order.txnid)}`}
                        className="btn btn-ghost btn-sm min-h-[40px]"
                      >
                        Receipt &amp; Status
                      </Link>
                    </div>
                  </div>
                </div>

                <OrderReceiptActions
                  txnid={order.txnid}
                  payuMihpayid={order.payuMihpayid}
                  itemId={order.itemId}
                  itemTitle={order.itemTitle}
                  originalAmount={order.originalAmount}
                  couponCode={order.couponCode}
                  discountAmount={order.discountAmount}
                  amount={order.amount}
                  refundedAmount={order.refundedAmount}
                  paymentMode={order.paymentMode}
                  status={order.status}
                  createdAt={order.createdAt}
                />
              </article>
            ))}
          </div>
        )}

        {/* Refund Policy & Support Box */}
        <section className="print:hidden no-print panel-card glass flex flex-col gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <strong className="text-sm" style={{ color: 'var(--text-main)' }}>
            Refunds, Payment Support &amp; Receipt Verification
          </strong>
          <p>
            Need help with a pending PayU transaction, duplicate charge, or refund request? Share your Transaction ID (<code>JNV...</code>) via our{' '}
            <Link href="/contact" className="underline" style={{ color: 'var(--cyan-text)' }}>
              Contact Support
            </Link>{' '}
            page. Approved refunds are processed back to your original payment method and reflected automatically here.
          </p>
        </section>
      </div>
    </main>
  );
}
