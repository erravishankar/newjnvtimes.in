import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import {
  AdminClawbackQueue,
  type AdminClawbackRow
} from '../../../components/AdminClawbackQueue';
import { AdminNav } from '../../../components/AdminNav';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Clawback & Payout Alerts | JNVTimes' },
  robots: { index: false, follow: false }
};

export default async function AdminClawbacksPage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) notFound();

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) notFound();

  let decoded: { uid: string; admin?: boolean };
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    notFound();
  }
  if (decoded.admin !== true) notFound();

  const snap = await db
    .collection('payoutAlerts')
    .where('resolved', '==', false)
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get();

  const rows: AdminClawbackRow[] = snap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      alertId: doc.id,
      reversedAmount: Number(d.reversedAmount || 0),
      commissionId: String(d.commissionId || '—'),
      payoutId: String(d.payoutId || '—'),
      previousStatus: String(d.previousStatus || 'locked'),
      refundId: String(d.refundId || '—'),
      createdAt: String(d.createdAt || '—')
    };
  });

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <AdminNav />
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-amber w-fit">Admin Only · Network-Only</span>
          <h1 className="page-title">Clawback & Payout Alerts Queue</h1>
          <p className="page-subtitle">
            Resolve refunded or disputed commission alerts with transactional `affiliateClawbacks` debit ledgers.
          </p>
        </header>
        <AdminClawbackQueue rows={rows} />
      </div>
    </main>
  );
}
