import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Analytics Overview | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin' },
  robots: { index: false, follow: false }
};

export default async function AdminOverviewPage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/admin');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <h1 className="page-title">Admin Analytics Unavailable</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Firebase Admin SDK is not configured on this environment.
            </p>
          </section>
        </div>
      </main>
    );
  }

  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    if (decoded.admin !== true) {
      return (
        <main className="page-shell">
          <div className="container" style={{ maxWidth: 560 }}>
            <section className="panel-card glass">
              <span className="badge badge-amber w-fit">403 Forbidden</span>
              <h1 className="page-title">Admin Access Required</h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Your account does not have the <code>admin: true</code> custom claim.
              </p>
              <Link href="/" className="btn btn-primary btn-sm w-fit">
                Back to Home
              </Link>
            </section>
          </div>
        </main>
      );
    }
  } catch {
    redirect('/login?next=/admin');
  }

  // Bounded parallel queries (Firebase Spark $0/month quota safe)
  const [ordersSnap, commSnap, alertsSnap, pendingAffSnap, storeSnap] = await Promise.all([
    db.collection('orders').orderBy('createdAt', 'desc').limit(200).get().catch(() => ({ docs: [] })),
    db
      .collection('affiliateCommissions')
      .orderBy('createdAt', 'desc')
      .limit(200)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('payoutAlerts')
      .where('resolved', '==', false)
      .limit(50)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('affiliates')
      .where('status', '==', 'pending')
      .limit(50)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('partnerProducts')
      .orderBy('clickCount', 'desc')
      .limit(100)
      .get()
      .catch(() => ({ docs: [] }))
  ]);

  // 1. Orders & Revenue Metrics
  const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
  let grossRevenue = 0;
  let refundedTotal = 0;
  let paidCount = 0;
  let last7DaysRevenue = 0;

  const recentOrders = ordersSnap.docs.slice(0, 5).map((doc) => {
    const d = doc.data() || {};
    return {
      txnid: doc.id,
      itemTitle: String(d.itemTitle || d.itemId || 'JNV Times Order'),
      amount: Number(d.amount || 0),
      status: String(d.status || 'pending'),
      createdAt: String(d.createdAt || '')
    };
  });

  for (const doc of ordersSnap.docs) {
    const d = doc.data() || {};
    const status = String(d.status || 'pending');
    const amount = Number(d.amount || 0);
    const refunded = Number(d.refundedAmount || 0);
    if (status === 'paid' || status === 'partially_refunded') {
      paidCount += 1;
      if (Number.isFinite(amount)) {
        grossRevenue += amount;
        const ms = Date.parse(String(d.createdAt || ''));
        if (Number.isFinite(ms) && ms >= sevenDaysAgoMs) {
          last7DaysRevenue += amount;
        }
      }
    }
    if (Number.isFinite(refunded) && refunded > 0) {
      refundedTotal += refunded;
    }
  }
  const netRevenue = Math.max(0, grossRevenue - refundedTotal);

  // 2. Affiliate Commissions Metrics
  let pendingHoldInr = 0;
  let lockedReadyInr = 0;
  let paidOutInr = 0;
  let heldReviewCount = 0;

  for (const doc of commSnap.docs) {
    const d = doc.data() || {};
    const status = String(d.status || 'pending');
    const amt = Number(d.commissionAmount || 0);
    if (!Number.isFinite(amt)) continue;
    if (status === 'pending') pendingHoldInr += amt;
    else if (status === 'locked' || status === 'approved') lockedReadyInr += amt;
    else if (status === 'paid') paidOutInr += amt;
    else if (status === 'held_review') heldReviewCount += 1;
  }

  // 3. Clawbacks & Fraud Alerts
  const openClawbackAlerts = alertsSnap.docs.length;
  let alertRiskInr = 0;
  for (const doc of alertsSnap.docs) {
    const d = doc.data() || {};
    const amt = Number(d.amount ?? d.reversedAmount ?? 0);
    if (Number.isFinite(amt) && amt > 0) alertRiskInr += amt;
  }

  // 4. Pending Affiliate Applications
  const pendingAffiliatesCount = pendingAffSnap.docs.length;

  // 5. Partner Store Metrics
  let totalStoreClicks = 0;
  let activeProductCount = 0;
  const storeItems = storeSnap.docs.map((doc) => {
    const d = doc.data() || {};
    const clicks = Number(d.clickCount || 0);
    const active = d.active !== false;
    if (Number.isFinite(clicks)) totalStoreClicks += clicks;
    if (active) activeProductCount += 1;
    return {
      id: doc.id,
      title: String(d.title || doc.id),
      platform: String(d.platform || 'Amazon'),
      priceInr: Number(d.priceInr || 0),
      clickCount: Number.isFinite(clicks) ? clicks : 0
    };
  });
  const top5Merch = storeItems.slice(0, 5);

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Analytics · Bounded Spark Reads</span>
          <h1 className="page-title">Unified Admin Overview</h1>
          <p className="page-subtitle">
            PayU revenue, affiliate payouts &amp; clawbacks, partner store clicks, and moderation queues in one view.
          </p>
        </header>

        {/* Row 1: Revenue & Orders */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Revenue &amp; PayU Orders (Last 200)
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="panel-card glass">
              <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                Gross Revenue
              </div>
              <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
                ₹{grossRevenue.toFixed(2)}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Last 7d: ₹{last7DaysRevenue.toFixed(2)}
              </div>
            </div>
            <div className="panel-card glass">
              <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                Net Revenue
              </div>
              <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>
                ₹{netRevenue.toFixed(2)}
              </div>
            </div>
            <div className="panel-card glass">
              <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                Paid Orders
              </div>
              <div className="mt-1 text-2xl font-extrabold">{paidCount}</div>
            </div>
            <div className="panel-card glass">
              <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                Refunded Total
              </div>
              <div className="mt-1 text-2xl font-extrabold" style={{ color: '#FFB020' }}>
                ₹{refundedTotal.toFixed(2)}
              </div>
            </div>
          </div>
        </section>

        {/* Row 2: Affiliates & Finance */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Affiliates &amp; Finance
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="panel-card glass">
              <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                Locked Ready-to-Pay
              </div>
              <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
                ₹{lockedReadyInr.toFixed(2)}
              </div>
            </div>
            <div className="panel-card glass">
              <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                Pending 7-Day Hold
              </div>
              <div className="mt-1 text-2xl font-extrabold" style={{ color: '#FFB020' }}>
                ₹{pendingHoldInr.toFixed(2)}
              </div>
            </div>
            <div className="panel-card glass">
              <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                Total Paid Out
              </div>
              <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>
                ₹{paidOutInr.toFixed(2)}
              </div>
            </div>
            <div className="panel-card glass">
              <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                Open Clawback / Fraud Alerts
              </div>
              <div
                className="mt-1 text-2xl font-extrabold"
                style={{ color: openClawbackAlerts > 0 ? '#f87171' : 'var(--verified)' }}
              >
                {openClawbackAlerts}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                At risk: ₹{alertRiskInr.toFixed(2)} · Held review: {heldReviewCount}
              </div>
            </div>
          </div>
        </section>

        {/* Row 3: Partner Store */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Navodayan Partner Store (/store)
          </h2>
          <div className="grid gap-3 lg:grid-cols-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="panel-card glass">
                <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                  Total Outbound Clicks
                </div>
                <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
                  {totalStoreClicks}
                </div>
              </div>
              <div className="panel-card glass">
                <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                  Active Partner Products
                </div>
                <div className="mt-1 text-2xl font-extrabold">{activeProductCount}</div>
              </div>
            </div>

            <div className="panel-card glass lg:col-span-2">
              <div className="mb-2 flex items-center justify-between">
                <strong className="text-sm">Top 5 Clicked Navodayan Merch</strong>
                <Link href="/admin/store" className="text-xs underline" style={{ color: 'var(--cyan-text)' }}>
                  Manage Store →
                </Link>
              </div>
              {top5Merch.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  No partner products seeded in Firestore yet (static fallback active on /store).
                </p>
              ) : (
                <div className="grid gap-2">
                  {top5Merch.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                      style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                    >
                      <span className="font-semibold">{m.title}</span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {m.platform} · ₹{m.priceInr} ·{' '}
                        <strong style={{ color: 'var(--cyan-text)' }}>{m.clickCount} clicks</strong>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Action-Required Quick Links */}
        <section className="panel-card glass flex flex-col gap-3">
          <h2 className="text-base font-extrabold">Action-Required Quick Links</h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/affiliates?status=pending" className="btn btn-primary btn-sm">
              Review Pending Affiliates ({pendingAffiliatesCount})
            </Link>
            <Link href="/admin/payouts?status=locked" className="btn btn-ghost btn-sm">
              Pay Locked Commissions
            </Link>
            <Link href="/admin/payout-alerts?status=unresolved" className="btn btn-ghost btn-sm">
              Resolve Clawback Alerts ({openClawbackAlerts})
            </Link>
            <a href="/api/admin/orders/export" className="btn btn-ghost btn-sm">
              Export Orders CSV
            </a>
            <Link href="/admin/store" className="btn btn-ghost btn-sm">
              Manage Partner Store
            </Link>
          </div>
        </section>

        {/* Recent Orders Mini-Table */}
        <section className="panel-card glass flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold">Recent PayU Orders</h2>
            <Link href="/admin/orders" className="text-xs underline" style={{ color: 'var(--cyan-text)' }}>
              View All Orders →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              No orders recorded yet.
            </p>
          ) : (
            <div className="grid gap-2">
              {recentOrders.map((o) => (
                <div
                  key={o.txnid}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                >
                  <div>
                    <Link
                      href={`/payment/status?txnid=${encodeURIComponent(o.txnid)}`}
                      className="font-mono font-bold underline"
                      style={{ color: 'var(--cyan-text)' }}
                    >
                      {o.txnid}
                    </Link>{' '}
                    · {o.itemTitle}
                  </div>
                  <div className="flex items-center gap-2">
                    <strong>₹{o.amount.toFixed(2)}</strong>
                    <span className="badge badge-new uppercase text-[10px]">{o.status}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{o.createdAt.slice(0, 10)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
