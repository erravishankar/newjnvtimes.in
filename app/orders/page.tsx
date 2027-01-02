import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  OrdersClient,
  type BuyerOrderRow,
  type FilterKey,
  type OrderLineItemSnapshot,
  type OrderStatus
} from '../../components/OrdersClient';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'My Orders & Receipts | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/orders' },
  robots: { index: false, follow: false }
};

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

function toSafeIso(value: unknown): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    try {
      const fn = (value as { toDate: () => Date }).toDate;
      if (typeof fn === 'function') return fn().toISOString();
    } catch {
      return '';
    }
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value).toISOString();
  }
  return String(value);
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

  let docs: Array<{ id: string; data: () => Record<string, unknown> | undefined }> = [];
  let loadError = false;

  try {
    // Primary indexed query
    const snap = await db
      .collection('orders')
      .where('buyerUserId', '==', uid)
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();
    docs = snap.docs;
  } catch {
    try {
      // Safe fallback when composite index (buyerUserId ASC, createdAt DESC) is missing/building
      const fallbackSnap = await db
        .collection('orders')
        .where('buyerUserId', '==', uid)
        .limit(100)
        .get();
      docs = fallbackSnap.docs;
    } catch (err) {
      console.error('[orders/page] Firestore query error:', err);
      loadError = true;
    }
  }

  const allOrders: BuyerOrderRow[] = docs
    .map((doc) => {
      const d = doc.data() || {};
      const amount = Number(d.amount || 0);
      const originalAmount = Number(d.originalAmount ?? amount);
      const rawItems = Array.isArray(d.items) ? d.items : [];
      const items: OrderLineItemSnapshot[] = rawItems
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

      const addr = d.shippingAddress as Record<string, unknown> | undefined;
      const shippingCityPin =
        addr && typeof addr === 'object' && addr.city
          ? `${String(addr.city)}${addr.pincode ? ` - ${String(addr.pincode)}` : ''}`
          : null;

      return {
        txnid: doc.id,
        payuMihpayid: String(d.payuMihpayid || ''),
        itemId: String(d.itemId || ''),
        itemTitle: String(d.itemTitle || d.itemId || 'JNV Times Order'),
        items,
        hasPhysicalItems: Boolean(d.hasPhysicalItems),
        shippingCityPin,
        originalAmount: Number.isFinite(originalAmount) ? originalAmount : amount,
        amount: Number.isFinite(amount) ? amount : 0,
        discountAmount: Number.isFinite(Number(d.discountAmount)) ? Number(d.discountAmount) : 0,
        refundedAmount: Number.isFinite(Number(d.refundedAmount)) ? Number(d.refundedAmount) : 0,
        couponCode: typeof d.couponCode === 'string' && d.couponCode ? d.couponCode : null,
        paymentMode: String(d.paymentMode || '—'),
        status: normalizeStatus(d.status),
        createdAt: toSafeIso(d.createdAt)
      };
    })
    .sort((a, b) => Date.parse(b.createdAt || '0') - Date.parse(a.createdAt || '0'));

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero print:hidden no-print" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Owner-Scoped · ACID Verified</span>
          <h1 className="page-title">My Orders &amp; Receipts</h1>
          <p className="page-subtitle">
            Search transactions, inspect itemized order snapshots, track refunds, and download print-ready receipts.
          </p>
        </header>

        {loadError ? (
          <section className="panel-card glass flex flex-col gap-2">
            <h2 className="text-base font-bold" style={{ color: '#FFB020' }}>
              Orders temporarily unavailable
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              We could not load your order list right now. Please refresh in a few seconds.
            </p>
          </section>
        ) : (
          <OrdersClient orders={allOrders} initialFilter={activeFilter} />
        )}
      </div>
    </main>
  );
}
