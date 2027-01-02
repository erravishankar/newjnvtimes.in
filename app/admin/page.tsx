import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Download,
  GraduationCap,
  IndianRupee,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Users
} from 'lucide-react';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Enterprise Admin Overview | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin' },
  robots: { index: false, follow: false }
};

export default async function AdminOverviewPage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/admin/login?next=/admin');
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

  let adminUid = '';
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
    adminUid = decoded.uid;
  } catch {
    redirect('/admin/login?next=/admin');
  }

  // Bounded parallel queries (Firebase Spark $0/month quota safe)
  const [
    ordersSnap,
    commSnap,
    alertsSnap,
    pendingAffSnap,
    pendingAffAppsSnap,
    usersSnap,
    storeSnap,
    pendingAlumniSnap,
    pendingTeacherSnap,
    pendingMentorshipSnap
  ] = await Promise.all([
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
      .collection('affiliateApplications')
      .where('status', '==', 'pending_review')
      .limit(50)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('users')
      .orderBy('updatedAt', 'desc')
      .limit(200)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('partnerProducts')
      .orderBy('clickCount', 'desc')
      .limit(100)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('alumniProfiles')
      .where('status', '==', 'pending')
      .limit(50)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('teacherResources')
      .where('status', '==', 'pending')
      .limit(50)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('mentorshipRequests')
      .where('status', '==', 'pending_review')
      .limit(50)
      .get()
      .catch(() => ({ docs: [] }))
  ]);

  const totalPendingAffiliateApps = Math.max(pendingAffAppsSnap.docs.length, pendingAffSnap.docs.length);
  const totalSampledUsers = usersSnap.docs.length;
  let remindersOptedInCount = 0;
  let whatsappSentCount = 0;
  for (const uDoc of usersSnap.docs) {
    const u = uDoc.data() || {};
    if (u.emailRemindersOptIn !== false) remindersOptedInCount += 1;
    if (u.whatsappWelcomeSentAt) whatsappSentCount += 1;
  }

  const payuBase = (process.env.PAYU_BASE_URL || '').toLowerCase();
  const integrationBadges = [
    {
      label: 'Firebase Admin SDK',
      ok: true,
      detail: 'Connected'
    },
    {
      label: 'PayU Gateway',
      ok: Boolean(process.env.PAYU_MERCHANT_KEY && process.env.PAYU_MERCHANT_SALT),
      detail: !process.env.PAYU_MERCHANT_KEY
        ? 'Missing Keys'
        : payuBase.includes('test.payu.in')
          ? 'Sandbox Mode'
          : 'Live Mode'
    },
    {
      label: 'Amazon Associates',
      ok: Boolean(process.env.AMAZON_ASSOCIATE_TAG),
      detail: process.env.AMAZON_ASSOCIATE_TAG ? 'Active Tag' : 'Not Set'
    },
    {
      label: 'Flipkart Affiliate',
      ok: Boolean(process.env.FLIPKART_AFFILIATE_ID),
      detail: process.env.FLIPKART_AFFILIATE_ID ? 'Active ID' : 'Not Set'
    },
    {
      label: 'Weekly Email (Resend)',
      ok: Boolean(process.env.RESEND_API_KEY),
      detail: process.env.RESEND_API_KEY ? 'Active Cron' : 'Env Pending'
    },
    {
      label: 'WhatsApp Welcome',
      ok: Boolean(
        (process.env.WHATSAPP_CLOUD_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) ||
          process.env.WHATSAPP_WEBHOOK_URL
      ),
      detail:
        process.env.WHATSAPP_CLOUD_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
          ? 'Meta Cloud'
          : process.env.WHATSAPP_WEBHOOK_URL
            ? 'Webhook Active'
            : 'Queued Mode'
    }
  ];

  // 1. Orders & Revenue Metrics
  const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
  let grossRevenue = 0;
  let refundedTotal = 0;
  let paidCount = 0;
  let pendingOrdersCount = 0;
  let failedOrdersCount = 0;
  let last7DaysRevenue = 0;

  const recentOrders = ordersSnap.docs.slice(0, 8).map((doc) => {
    const d = doc.data() || {};
    return {
      txnid: doc.id,
      itemTitle: String(d.itemTitle || d.itemId || 'JNV Times Order'),
      amount: Number(d.amount || 0),
      status: String(d.status || 'pending'),
      paymentMode: String(d.paymentMode || '—'),
      createdAt: String(d.createdAt || '')
    };
  });

  for (const doc of ordersSnap.docs) {
    const d = doc.data() || {};
    const status = String(d.status || 'pending').toLowerCase();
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
    } else if (status === 'pending') {
      pendingOrdersCount += 1;
    } else if (status === 'failed') {
      failedOrdersCount += 1;
    }
    if (Number.isFinite(refunded) && refunded > 0) {
      refundedTotal += refunded;
    }
  }
  const netRevenue = Math.max(0, grossRevenue - refundedTotal);
  const avgOrderValue = paidCount > 0 ? grossRevenue / paidCount : 0;
  const totalSampledOrders = ordersSnap.docs.length;
  const paidConversionPct =
    totalSampledOrders > 0 ? Math.round((paidCount / totalSampledOrders) * 100) : 0;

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

  // 3. Clawbacks & Moderation Queues
  const openClawbackAlerts = alertsSnap.docs.length;
  let alertRiskInr = 0;
  for (const doc of alertsSnap.docs) {
    const d = doc.data() || {};
    const amt = Number(d.amount ?? d.reversedAmount ?? 0);
    if (Number.isFinite(amt) && amt > 0) alertRiskInr += amt;
  }

  const pendingAffiliatesCount = totalPendingAffiliateApps;
  const pendingAlumniCount = pendingAlumniSnap.docs.length;
  const pendingTeacherCount = pendingTeacherSnap.docs.length;
  const pendingMentorshipCount = pendingMentorshipSnap.docs.length;
  const totalActionItems =
    openClawbackAlerts +
    pendingAffiliatesCount +
    pendingAlumniCount +
    pendingTeacherCount +
    pendingMentorshipCount;

  // 4. Partner Store Metrics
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

  const actionQueues = [
    {
      label: 'Affiliate Applications',
      count: pendingAffiliatesCount,
      href: '/admin/affiliates?status=pending',
      tone: pendingAffiliatesCount > 0 ? '#fbbf24' : 'var(--verified)',
      Icon: Users
    },
    {
      label: 'Clawback & Fraud Alerts',
      count: openClawbackAlerts,
      href: '/admin/payout-alerts?status=unresolved',
      tone: openClawbackAlerts > 0 ? '#f87171' : 'var(--verified)',
      Icon: AlertTriangle
    },
    {
      label: 'Alumni Profiles',
      count: pendingAlumniCount,
      href: '/admin/alumni',
      tone: pendingAlumniCount > 0 ? '#fbbf24' : 'var(--verified)',
      Icon: GraduationCap
    },
    {
      label: 'Teacher Resources',
      count: pendingTeacherCount,
      href: '/admin/teacher-resources',
      tone: pendingTeacherCount > 0 ? '#fbbf24' : 'var(--verified)',
      Icon: BookOpen
    },
    {
      label: 'Mentorship Requests',
      count: pendingMentorshipCount,
      href: '/admin/mentorship',
      tone: pendingMentorshipCount > 0 ? '#fbbf24' : 'var(--verified)',
      Icon: Users
    }
  ];

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* Executive Header */}
        <header className="panel-card glass flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-new inline-flex items-center gap-1 w-fit">
                <ShieldCheck size={12} /> Zero-Trust Admin Console
              </span>
              <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                UID: {adminUid.slice(0, 10)}… · Spark Quota Guarded
              </span>
            </div>
            <h1 className="page-title mt-2">Enterprise Operations Overview</h1>
            <p className="page-subtitle">
              Real-time snapshot of PayU revenue, affiliate settlements, partner store telemetry, and moderation queues.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a href="/api/admin/orders/export" className="btn btn-primary btn-sm min-h-[40px]">
              <Download size={14} /> Export Orders CSV
            </a>
            <Link href="/admin/courses" className="btn btn-ghost btn-sm min-h-[40px]">
              Manage Courses
            </Link>
            <Link href="/admin/coupons" className="btn btn-ghost btn-sm min-h-[40px]">
              Manage Coupons
            </Link>
          </div>
        </header>

        {/* Executive KPI Row */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="panel-card glass">
            <div className="flex items-center justify-between text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              <span>Gross PayU Revenue</span>
              <IndianRupee size={14} style={{ color: 'var(--cyan-text)' }} />
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
              ₹{grossRevenue.toFixed(2)}
            </div>
            <div className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Last 7d: ₹{last7DaysRevenue.toFixed(2)} · AOV: ₹{avgOrderValue.toFixed(0)}
            </div>
          </div>

          <div className="panel-card glass">
            <div className="flex items-center justify-between text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              <span>Net Revenue</span>
              <TrendingUp size={14} style={{ color: 'var(--verified)' }} />
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>
              ₹{netRevenue.toFixed(2)}
            </div>
            <div className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Refunded: ₹{refundedTotal.toFixed(2)}
            </div>
          </div>

          <div className="panel-card glass">
            <div className="flex items-center justify-between text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              <span>Order Conversion</span>
              <ShoppingBag size={14} style={{ color: 'var(--cyan-text)' }} />
            </div>
            <div className="mt-1 text-2xl font-extrabold">
              {paidCount}{' '}
              <span className="text-sm font-semibold" style={{ color: 'var(--verified)' }}>
                ({paidConversionPct}% paid)
              </span>
            </div>
            <div className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Pending: {pendingOrdersCount} · Failed: {failedOrdersCount}
            </div>
          </div>

          <div className="panel-card glass">
            <div className="flex items-center justify-between text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              <span>Pending Action Queue</span>
              <AlertTriangle
                size={14}
                style={{ color: totalActionItems > 0 ? '#fbbf24' : 'var(--verified)' }}
              />
            </div>
            <div
              className="mt-1 text-2xl font-extrabold"
              style={{ color: totalActionItems > 0 ? '#fbbf24' : 'var(--verified)' }}
            >
              {totalActionItems}
            </div>
            <div className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Alerts at risk: ₹{alertRiskInr.toFixed(2)}
            </div>
          </div>
        </section>

        {/* Moderation & Operations Command Center */}
        <section className="panel-card glass flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold">Moderation &amp; Compliance Queues</h2>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Click any queue to review &amp; approve
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {actionQueues.map(({ label, count, href, tone, Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex flex-col justify-between gap-2 rounded-xl border p-3.5 transition hover:brightness-110"
                style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              >
                <div className="flex items-center justify-between">
                  <Icon size={16} style={{ color: tone }} />
                  <ArrowUpRight size={14} style={{ color: 'var(--text-muted)' }} />
                </div>
                <div>
                  <div className="text-2xl font-extrabold" style={{ color: tone }}>
                    {count}
                  </div>
                  <div className="text-xs font-semibold">{label}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Affiliates & Partner Store Split */}
        <section className="grid gap-4 lg:grid-cols-2">
          {/* Affiliates & Finance */}
          <div className="panel-card glass flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">Affiliates &amp; Payout Ledger</h2>
              <Link
                href="/admin/payouts?status=locked"
                className="text-xs underline"
                style={{ color: 'var(--cyan-text)' }}
              >
                Open Payouts →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Locked Ready-to-Pay
                </span>
                <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
                  ₹{lockedReadyInr.toFixed(2)}
                </strong>
              </div>
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Pending 7-Day Hold
                </span>
                <strong className="text-lg" style={{ color: '#FFB020' }}>
                  ₹{pendingHoldInr.toFixed(2)}
                </strong>
              </div>
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Total Paid Out
                </span>
                <strong className="text-lg" style={{ color: 'var(--verified)' }}>
                  ₹{paidOutInr.toFixed(2)}
                </strong>
              </div>
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Fraud Held Review
                </span>
                <strong className="text-lg" style={{ color: heldReviewCount > 0 ? '#f87171' : 'var(--verified)' }}>
                  {heldReviewCount}
                </strong>
              </div>
            </div>
          </div>

          {/* Partner Store */}
          <div className="panel-card glass flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">Navodayan Partner Store (/store)</h2>
              <Link href="/admin/store" className="text-xs underline" style={{ color: 'var(--cyan-text)' }}>
                Manage Store →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Total Outbound Clicks
                </span>
                <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
                  {totalStoreClicks}
                </strong>
              </div>
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Active Merch Items
                </span>
                <strong className="text-lg">{activeProductCount}</strong>
              </div>
            </div>
            {top5Merch.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                No partner products seeded in Firestore yet (static fallback active on /store).
              </p>
            ) : (
              <div className="grid gap-1.5">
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
        </section>

        {/* Enterprise Integrations & Onboarding Telemetry */}
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="panel-card glass flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold inline-flex items-center gap-2">
                <ShieldCheck size={16} style={{ color: 'var(--verified)' }} />
                Live Integration Readiness
              </h2>
              <Link href="/admin/status" className="text-xs underline" style={{ color: 'var(--cyan-text)' }}>
                System Health →
              </Link>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 text-xs">
              {integrationBadges.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-xl border px-3 py-2"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                >
                  <span className="font-semibold">{item.label}</span>
                  <span
                    className={`badge text-[10px] ${item.ok ? 'badge-verified' : 'badge-amber'}`}
                  >
                    {item.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-card glass flex flex-col gap-3">
            <h2 className="text-base font-extrabold inline-flex items-center gap-2">
              <Users size={16} style={{ color: 'var(--cyan-text)' }} />
              Users &amp; Onboarding Telemetry
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-3 text-center text-xs">
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <div className="text-2xl font-extrabold">{totalSampledUsers}</div>
                <div style={{ color: 'var(--text-muted)' }}>Registered Users</div>
              </div>
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <div className="text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>{remindersOptedInCount}</div>
                <div style={{ color: 'var(--text-muted)' }}>Email Reminders On</div>
              </div>
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                <div className="text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>{whatsappSentCount}</div>
                <div style={{ color: 'var(--text-muted)' }}>WA Welcome Sent</div>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Orders Table */}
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
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                    <th className="py-2 pr-3 font-semibold">Transaction ID</th>
                    <th className="py-2 pr-3 font-semibold">Item</th>
                    <th className="py-2 pr-3 font-semibold">Mode</th>
                    <th className="py-2 pr-3 font-semibold">Amount</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o) => (
                    <tr key={o.txnid} className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <td className="py-2.5 pr-3">
                        <Link
                          href={`/payment/status?txnid=${encodeURIComponent(o.txnid)}`}
                          className="font-mono font-bold underline"
                          style={{ color: 'var(--cyan-text)' }}
                        >
                          {o.txnid}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3">{o.itemTitle}</td>
                      <td className="py-2.5 pr-3" style={{ color: 'var(--text-muted)' }}>
                        {o.paymentMode}
                      </td>
                      <td className="py-2.5 pr-3 font-bold">₹{o.amount.toFixed(2)}</td>
                      <td className="py-2.5 pr-3">
                        <span className="badge badge-new uppercase text-[10px]">{o.status}</span>
                      </td>
                      <td className="py-2.5" style={{ color: 'var(--text-muted)' }}>
                        {o.createdAt.slice(0, 10) || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
