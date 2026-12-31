import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { AdminPayoutQueue, type AdminPayoutRow } from '../../../components/AdminPayoutQueue';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Payout Queue | JNVTimes' },
  robots: { index: false, follow: false }
};

export default async function AdminPayoutsPage() {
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

  const [payoutSnap, alertSnap] = await Promise.all([
    db
      .collection('payoutRequests')
      .where('status', '==', 'pending_review')
      .orderBy('requestedAt', 'asc')
      .limit(100)
      .get(),
    db
      .collection('payoutAlerts')
      .where('resolved', '==', false)
      .limit(200)
      .get()
      .catch(() => ({ docs: [] }))
  ]);

  const alertCounts = new Map<string, number>();
  for (const a of alertSnap.docs) {
    const pid = String(a.data()?.payoutId || '');
    if (pid) alertCounts.set(pid, (alertCounts.get(pid) || 0) + 1);
  }

  const rows: AdminPayoutRow[] = payoutSnap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      id: doc.id,
      amount: Number(d.amount || 0),
      affiliateId: String(d.affiliateId || '—'),
      commissionCount: Number(d.commissionCount || 0),
      method: String(d.method || 'UPI'),
      referenceMasked: String(d.referenceMasked || '****'),
      requestedAt: String(d.requestedAt || '—'),
      unresolvedAlertsCount: alertCounts.get(doc.id) || 0
    };
  });

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
          <h1 className="page-title">Affiliate Payout Settlement Queue</h1>
          <p className="page-subtitle">
            Review pending UPI/bank payout requests, check unresolved clawback alerts, and record immutable UTR settlements.
          </p>
        </header>
        <AdminPayoutQueue rows={rows} />
      </div>
    </main>
  );
}
