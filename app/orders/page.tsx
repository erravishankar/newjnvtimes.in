import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'My Orders & Receipts | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/orders' },
  robots: { index: false, follow: false }
};

type OrderStatus = 'paid' | 'pending' | 'failed' | 'refunded' | 'partially_refunded';

interface BuyerOrderRow {
  txnid: string;
  itemTitle: string;
  amount: number;
  discountAmount: number;
  couponCode: string | null;
  paymentMode: string;
  status: OrderStatus;
  createdAt: string;
}

function normalizeStatus(raw: unknown): OrderStatus {
  const s = String(raw || 'pending').toLowerCase();
  if (s === 'paid' || s === 'failed' || s === 'refunded' || s === 'partially_refunded') {
    return s;
  }
  return 'pending';
}

function statusBadgeClass(status: OrderStatus): string {
  if (status === 'paid') return 'badge-verified';
  if (status === 'pending') return 'badge-amber';
  return 'badge-neutral';
}

export default async function OrdersPage() {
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

  const snap = await db
    .collection('orders')
    .where('buyerUserId', '==', uid)
    .orderBy('createdAt', 'desc')
    .limit(50)
    .get();

  const orders: BuyerOrderRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      txnid: doc.id,
      itemTitle: String(d.itemTitle || d.itemId || 'JNV Times Order'),
      amount: Number(d.amount || 0),
      discountAmount: Number(d.discountAmount || 0),
      couponCode: typeof d.couponCode === 'string' && d.couponCode ? d.couponCode : null,
      paymentMode: String(d.paymentMode || '—'),
      status: normalizeStatus(d.status),
      createdAt: String(d.createdAt || '—')
    };
  });

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Owner-Scoped · Network-Only</span>
          <h1 className="page-title">My Orders &amp; Receipts</h1>
          <p className="page-subtitle">
            View your past PayU orders and download print-ready receipts (zero personal PII exposed in receipt links).
          </p>
        </header>

        {orders.length === 0 ? (
          <section className="panel-card glass items-center text-center py-10">
            <h2 className="text-lg font-bold">No Orders Yet</h2>
            <p className="text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
              Once you complete a purchase on JNV Times, your orders and receipts will appear here.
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
            {orders.map((order) => (
              <article key={order.txnid} className="panel-card glass">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-base">{order.itemTitle}</strong>
                      <span className={`badge uppercase text-[10px] ${statusBadgeClass(order.status)}`}>
                        {order.status.replace('_', ' ')}
                      </span>
                    </div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      TXN: <code>{order.txnid}</code> · Mode: {order.paymentMode} · {order.createdAt}
                    </span>
                    {(order.couponCode || order.discountAmount > 0) && (
                      <span className="badge badge-new w-fit text-[10px]">
                        {order.couponCode ? `Coupon ${order.couponCode}` : 'Discount'}
                        {order.discountAmount > 0 ? ` · Saved ₹${order.discountAmount.toFixed(2)}` : ''}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <strong className="text-lg">₹{order.amount.toFixed(2)}</strong>
                    <Link
                      href={`/payment/status?txnid=${encodeURIComponent(order.txnid)}`}
                      className="btn btn-primary btn-sm min-h-[44px]"
                    >
                      View / Download Receipt
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
