import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminCouponsClient, type AdminCouponRow } from '../../../components/AdminCouponsClient';
import { AdminNav } from '../../../components/AdminNav';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin PayU Coupons | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin/coupons' },
  robots: { index: false, follow: false }
};

export default async function AdminCouponsPage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/admin/coupons');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <h1 className="page-title">Admin Coupons Unavailable</h1>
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
    redirect('/login?next=/admin/coupons');
  }

  if (decoded.admin !== true) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: 560 }}>
          <section className="panel-card glass">
            <span className="badge badge-amber w-fit">403 Forbidden</span>
            <h1 className="page-title">Admin Access Required</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Your account does not have the <code>admin: true</code> custom claim required to manage coupons.
            </p>
            <Link href="/" className="btn btn-primary btn-sm w-fit min-h-[44px]">
              Back to Home
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const snap = await db.collection('coupons').orderBy('createdAt', 'desc').limit(200).get();
  const coupons: AdminCouponRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      code: doc.id,
      active: d.active === true,
      type: d.type === 'flat' ? 'flat' : 'percent',
      value: Number(d.value || 0),
      maxDiscount: d.maxDiscount !== undefined && d.maxDiscount !== null ? Number(d.maxDiscount) : null,
      minOrderAmount:
        d.minOrderAmount !== undefined && d.minOrderAmount !== null ? Number(d.minOrderAmount) : null,
      maxUses: d.maxUses !== undefined && d.maxUses !== null ? Number(d.maxUses) : null,
      usedCount: Number(d.usedCount || 0),
      expiresAt: typeof d.expiresAt === 'string' && d.expiresAt ? d.expiresAt : null,
      applicableItemIds: Array.isArray(d.applicableItemIds)
        ? d.applicableItemIds.map(String)
        : [],
      createdAt: String(d.createdAt || '')
    };
  });

  const nowMs = Date.now();
  const totalCoupons = coupons.length;
  const activeCount = coupons.filter((c) => c.active).length;
  const expiredCount = coupons.filter((c) => c.expiresAt && Date.parse(c.expiresAt) < nowMs).length;
  const totalRedemptions = coupons.reduce((s, c) => s + c.usedCount, 0);

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <AdminNav />
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
          <h1 className="page-title">Admin PayU Coupons Management</h1>
          <p className="page-subtitle">
            Create server-validated discount codes, enforce usage/expiry caps, and toggle active status instantaneously.
          </p>
        </header>

        {/* Summary KPI Row */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Coupons</span>
            <strong className="text-2xl">{totalCoupons}</strong>
          </div>
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Active Count</span>
            <strong className="text-2xl" style={{ color: '#10b981' }}>{activeCount}</strong>
          </div>
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Expired Count</span>
            <strong className="text-2xl" style={{ color: expiredCount > 0 ? '#f59e0b' : 'inherit' }}>
              {expiredCount}
            </strong>
          </div>
          <div className="panel-card glass">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Redemptions</span>
            <strong className="text-2xl">{totalRedemptions}</strong>
          </div>
        </section>

        <AdminCouponsClient coupons={coupons} nowMs={nowMs} />
      </div>
    </main>
  );
}
