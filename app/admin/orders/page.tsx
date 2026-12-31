import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminNav } from '../../../components/AdminNav';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin PayU Orders | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin/orders' },
  robots: { index: false, follow: false }
};

const VALID_STATUSES = [
  'all',
  'paid',
  'pending',
  'failed',
  'refunded',
  'partially_refunded'
] as const;

type StatusFilter = (typeof VALID_STATUSES)[number];

interface AdminOrderRow {
  txnid: string;
  itemId: string;
  itemTitle: string;
  amount: number;
  discountAmount: number;
  couponCode: string | null;
  paymentMode: string;
  payuMihpayid: string;
  refCode: string;
  status: Exclude<StatusFilter, 'all'>;
  createdAt: string;
}

function normalizeStatus(raw: unknown): Exclude<StatusFilter, 'all'> {
  const s = String(raw || 'pending').toLowerCase();
  if (s === 'paid' || s === 'failed' || s === 'refunded' || s === 'partially_refunded') {
    return s;
  }
  return 'pending';
}

function mapDoc(id: string, d: Record<string, unknown>): AdminOrderRow {
  return {
    txnid: id,
    itemId: String(d.itemId || ''),
    itemTitle: String(d.itemTitle || d.itemId || 'JNV Times Order'),
    amount: Number(d.amount || 0),
    discountAmount: Number(d.discountAmount || 0),
    couponCode: typeof d.couponCode === 'string' && d.couponCode ? d.couponCode : null,
    paymentMode: String(d.paymentMode || '—'),
    payuMihpayid: String(d.payuMihpayid || '—'),
    refCode: typeof d.refCode === 'string' && d.refCode ? d.refCode : '—',
    status: normalizeStatus(d.status),
    createdAt: String(d.createdAt || '—')
  };
}

function statusBadgeClass(status: Exclude<StatusFilter, 'all'>): string {
  if (status === 'paid') return 'badge-verified';
  if (status === 'pending') return 'badge-amber';
  return 'badge-neutral';
}

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: 'All',
  paid: 'Paid',
  pending: 'Pending',
  failed: 'Failed',
  refunded: 'Refunded',
  partially_refunded: 'Partially Refunded'
};

export default async function AdminOrdersPage({
  searchParams
}: {
  searchParams?: Promise<{ status?: string; q?: string }>;
}) {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/admin/orders');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <h1 className="page-title">Admin Orders Unavailable</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Firebase Admin SDK is not configured on this environment.
            </p>
          </section>
        </div>
      </main>
    );
  }

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    redirect('/login?next=/admin/orders');
  }

  if (decoded.admin !== true) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <span className="badge badge-amber w-fit">403 Forbidden</span>
            <h1 className="page-title">Admin Access Required</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Your account does not have the <code>admin: true</code> custom claim required to view all orders.
            </p>
            <Link href="/orders" className="btn btn-primary btn-sm w-fit min-h-[44px]">
              View My Orders
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const sp = searchParams ? await searchParams : {};
  const rawStatus = typeof sp?.status === 'string' ? sp.status.trim().toLowerCase() : 'all';
  const activeStatus: StatusFilter = (VALID_STATUSES as readonly string[]).includes(rawStatus)
    ? (rawStatus as StatusFilter)
    : 'all';
  const queryText = typeof sp?.q === 'string' ? sp.q.trim().slice(0, 80) : '';
  const needle = queryText.toLowerCase();

  let orders: AdminOrderRow[] = [];

  if (queryText.toUpperCase().startsWith('JNV')) {
    const exactSnap = await db.collection('orders').doc(queryText.toUpperCase()).get();
    if (exactSnap.exists) {
      const row = mapDoc(exactSnap.id, exactSnap.data() || {});
      if (activeStatus === 'all' || row.status === activeStatus) {
        orders = [row];
      }
    }
  }

  if (orders.length === 0) {
    const snap =
      activeStatus === 'all'
        ? await db.collection('orders').orderBy('createdAt', 'desc').limit(100).get()
        : await db
            .collection('orders')
            .where('status', '==', activeStatus)
            .orderBy('createdAt', 'desc')
            .limit(100)
            .get();

    orders = snap.docs.map((doc) => mapDoc(doc.id, doc.data() || {}));

    if (needle) {
      orders = orders.filter((o) =>
        [o.txnid, o.payuMihpayid, o.itemId, o.itemTitle, o.refCode]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      );
    }
  }

  const totalOrders = orders.length;
  const paidOrders = orders.filter((o) => o.status === 'paid');
  const paidCount = paidOrders.length;
  const grossRevenue = paidOrders.reduce((s, o) => s + o.amount, 0);
  const refundedCount = orders.filter(
    (o) => o.status === 'refunded' || o.status === 'partially_refunded'
  ).length;

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <AdminNav />
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
              <h1 className="page-title">Admin PayU Orders Management</h1>
              <p className="page-subtitle">
                Filter orders by status, search by transaction/PayU ref/item/referral code, and inspect print-ready receipts.
              </p>
            </div>
            <a
              href={`/api/admin/orders/export?status=${encodeURIComponent(activeStatus)}&q=${encodeURIComponent(queryText)}`}
              download
              className="btn btn-primary btn-sm min-h-[44px]"
            >
              Export CSV
            </a>
          </div>
        </header>

        {/* Summary KPIs */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Orders</span>
            <strong className="text-2xl">{totalOrders}</strong>
          </div>
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Paid Count</span>
            <strong className="text-2xl" style={{ color: '#10b981' }}>{paidCount}</strong>
          </div>
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Gross Revenue</span>
            <strong className="text-2xl">₹{grossRevenue.toFixed(2)}</strong>
          </div>
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Refunded Count</span>
            <strong className="text-2xl" style={{ color: refundedCount > 0 ? '#f59e0b' : 'inherit' }}>
              {refundedCount}
            </strong>
          </div>
        </section>

        {/* Status Filter Tabs & GET Search Form */}
        <section className="panel-card glass" style={{ gap: 12 }}>
          <div className="flex flex-wrap gap-2">
            {VALID_STATUSES.map((st) => {
              const params = new URLSearchParams();
              if (st !== 'all') params.set('status', st);
              if (queryText) params.set('q', queryText);
              const href = params.toString() ? `/admin/orders?${params.toString()}` : '/admin/orders';
              return (
                <Link
                  key={st}
                  href={href}
                  className={`btn btn-sm min-h-[44px] ${activeStatus === st ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {STATUS_LABELS[st]}
                </Link>
              );
            })}
          </div>

          <form method="GET" action="/admin/orders" className="flex flex-wrap gap-2">
            {activeStatus !== 'all' && <input type="hidden" name="status" value={activeStatus} />}
            <input
              type="search"
              name="q"
              defaultValue={queryText}
              placeholder="Search txnid, payuMihpayid, itemId, or refCode…"
              className="control-input flex-1 min-h-[44px]"
            />
            <button type="submit" className="btn btn-primary btn-sm min-h-[44px]">
              Search
            </button>
            {queryText && (
              <Link
                href={activeStatus === 'all' ? '/admin/orders' : `/admin/orders?status=${activeStatus}`}
                className="btn btn-ghost btn-sm min-h-[44px]"
              >
                Clear
              </Link>
            )}
          </form>
        </section>

        {/* Responsive Orders Table / Cards */}
        {orders.length === 0 ? (
          <section className="panel-card glass">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No orders matched the selected filter or search query.
            </p>
          </section>
        ) : (
          <section className="panel-card glass overflow-x-auto">
            <table className="w-full text-left text-xs" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th className="py-2 pr-3">TXN ID</th>
                  <th className="py-2 pr-3">Item</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Mode</th>
                  <th className="py-2 pr-3">PayU Ref</th>
                  <th className="py-2 pr-3">Ref Code</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Created</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.txnid} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td className="py-3 pr-3 font-mono whitespace-nowrap">
                      <Link
                        href={`/payment/status?txnid=${encodeURIComponent(o.txnid)}`}
                        className="underline"
                        style={{ color: 'var(--cyan-text)' }}
                      >
                        {o.txnid}
                      </Link>
                    </td>
                    <td className="py-3 pr-3">
                      <strong className="block">{o.itemTitle}</strong>
                      {(o.couponCode || o.discountAmount > 0) && (
                        <span className="badge badge-new text-[10px] mt-1">
                          {o.couponCode || 'DISC'} (-₹{o.discountAmount.toFixed(2)})
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3 font-semibold whitespace-nowrap">
                      ₹{o.amount.toFixed(2)}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">{o.paymentMode}</td>
                    <td className="py-3 pr-3 font-mono whitespace-nowrap">{o.payuMihpayid}</td>
                    <td className="py-3 pr-3 font-mono whitespace-nowrap">{o.refCode}</td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span className={`badge uppercase text-[10px] ${statusBadgeClass(o.status)}`}>
                        {o.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                      {o.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </main>
  );
}
