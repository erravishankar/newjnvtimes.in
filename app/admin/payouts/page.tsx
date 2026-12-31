import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { AdminPayoutQueue, type AdminPayoutRow } from '../../../components/AdminPayoutQueue';
import {
  AdminCommissionsQueue,
  type AdminCommissionRow
} from '../../../components/AdminCommissionsQueue';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Payout Queue | JNVTimes' },
  robots: { index: false, follow: false }
};

type CommFilter = 'locked' | 'pending' | 'held_review' | 'paid' | 'all';

function normalizeCommFilter(raw?: string): CommFilter {
  const v = (raw || '').trim().toLowerCase();
  if (v === 'pending' || v === 'held_review' || v === 'paid' || v === 'all') return v;
  return 'locked';
}

export default async function AdminPayoutsPage({
  searchParams
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const statusFilter = normalizeCommFilter(params?.status);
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

  const [payoutSnap, alertSnap, commSnap, allCommSnap, clawbackSnap] = await Promise.all([
    db
      .collection('payoutRequests')
      .where('status', '==', 'pending_review')
      .orderBy('requestedAt', 'asc')
      .limit(100)
      .get(),
    db
      .collection('payoutAlerts')
      .where('resolved', '==', false)
      .orderBy('createdAt', 'desc')
      .limit(200)
      .get()
      .catch(() => ({ docs: [] })),
    (statusFilter === 'all'
      ? db.collection('affiliateCommissions').orderBy('createdAt', 'desc').limit(100)
      : db
          .collection('affiliateCommissions')
          .where('status', '==', statusFilter)
          .orderBy('createdAt', 'desc')
          .limit(100)
    )
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('affiliateCommissions')
      .orderBy('createdAt', 'desc')
      .limit(250)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('affiliateClawbacks')
      .where('status', '==', 'pending')
      .orderBy('createdAt', 'desc')
      .limit(200)
      .get()
      .catch(() => ({ docs: [] }))
  ]);

  const clawbacksByUser = new Map<string, number>();
  let clawbacksPendingTotal = 0;
  for (const cb of clawbackSnap.docs) {
    const d = cb.data() || {};
    const amt = Number(d.clawbackAmount || 0);
    const uid = String(d.affiliateUserId || '');
    if (Number.isFinite(amt) && amt > 0) {
      clawbacksPendingTotal += amt;
      if (uid) clawbacksByUser.set(uid, (clawbacksByUser.get(uid) || 0) + amt);
    }
  }

  let lockedTotal = 0;
  let pendingTotal = 0;
  let paidTotal = 0;
  for (const c of allCommSnap.docs) {
    const d = c.data() || {};
    const amt = Number(d.commissionAmount || 0);
    const st = String(d.status || '');
    if (!Number.isFinite(amt)) continue;
    if (st === 'locked') lockedTotal += amt;
    else if (st === 'pending') pendingTotal += amt;
    else if (st === 'paid') paidTotal += amt;
  }

  const commissions: AdminCommissionRow[] = commSnap.docs.map((doc) => {
    const d = doc.data() || {};
    const uid = String(d.affiliateUserId || '');
    return {
      txnid: doc.id,
      affiliateUserId: uid,
      refCode: String(d.refCode || '—'),
      commissionAmount: Number(d.commissionAmount || 0),
      pendingClawbackForAffiliate: clawbacksByUser.get(uid) || 0,
      unlockAt: String(d.unlockAt || ''),
      status: String(d.status || 'pending'),
      riskFlags: Array.isArray(d.riskFlags) ? d.riskFlags.map(String) : [],
      payoutRef: String(d.payoutRef || ''),
      paidAt: String(d.paidAt || ''),
      createdAt: String(d.createdAt || '')
    };
  });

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
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
              <h1 className="page-title">Affiliate Payout Settlement Queue</h1>
              <p className="page-subtitle">
                Review pending UPI/bank payout requests, check unresolved clawback alerts, and record immutable UTR settlements.
              </p>
            </div>
            <a
              href="/admin/payouts/export"
              download
              className="btn btn-primary btn-sm"
            >
              Download Batch CSV
            </a>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 8 }}>
            Exports contain only masked payout references (<code>referenceMasked</code>) and IFSC — never raw UPI IDs, bank account numbers, or buyer PII. Store bank-portal credentials outside shared drives.
          </p>
        </header>
        <AdminPayoutQueue rows={rows} />
        <AdminCommissionsQueue
          commissions={commissions}
          statusFilter={statusFilter}
          kpis={{
            lockedTotal,
            pendingTotal,
            clawbacksPendingTotal,
            paidTotal
          }}
        />
      </div>
    </main>
  );
}
