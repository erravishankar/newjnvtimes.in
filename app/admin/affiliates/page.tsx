import type { Metadata } from 'next';
import { getAdminDb } from '../../../lib/firebase-admin';
import {
  AdminAffiliatesQueue,
  type AdminAffiliateAppRow
} from '../../../components/AdminAffiliatesQueue';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Affiliate Applications | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin/affiliates' },
  robots: { index: false, follow: false }
};

type FilterKey = 'pending' | 'approved' | 'rejected' | 'all';

function normalizeFilter(raw?: string): FilterKey {
  const val = (raw || '').trim().toLowerCase();
  if (val === 'approved' || val === 'rejected' || val === 'all') return val;
  return 'pending';
}

export default async function AdminAffiliatesPage({
  searchParams
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const statusFilter = normalizeFilter(params?.status);
  const dbStatus = statusFilter === 'pending' ? 'pending_review' : statusFilter;

  const db = await getAdminDb();

  const [appsSnap, affiliatesSnap] = db
    ? await Promise.all([
        (statusFilter === 'all'
          ? db.collection('affiliateApplications').orderBy('createdAt', 'desc').limit(100)
          : db
              .collection('affiliateApplications')
              .where('status', '==', dbStatus)
              .orderBy('createdAt', 'desc')
              .limit(100)
        )
          .get()
          .catch(() => ({ docs: [] })),
        db
          .collection('affiliates')
          .orderBy('updatedAt', 'desc')
          .limit(200)
          .get()
          .catch(() => ({ docs: [] }))
      ])
    : [{ docs: [] }, { docs: [] }];

  // Fetch all-status counts safely (or compute from a lightweight recent snapshot)
  const allCountsSnap = db
    ? await db
        .collection('affiliateApplications')
        .orderBy('createdAt', 'desc')
        .limit(200)
        .get()
        .catch(() => ({ docs: [] }))
    : { docs: [] };

  const affMap = new Map<string, { commissionRate: number | null; active: boolean }>();
  for (const doc of affiliatesSnap.docs) {
    const d = doc.data() || {};
    affMap.set(doc.id, {
      commissionRate: typeof d.commissionRate === 'number' ? d.commissionRate : null,
      active: d.active !== false && String(d.status || 'active') !== 'suspended'
    });
  }

  let pendingCount = 0;
  let approvedCount = 0;
  let rejectedCount = 0;
  for (const doc of allCountsSnap.docs) {
    const s = String(doc.data()?.status || '');
    if (s === 'pending_review' || s === 'pending') pendingCount += 1;
    else if (s === 'approved') {
      const affId = String(doc.data()?.affiliateId || '');
      const aff = affId ? affMap.get(affId) : undefined;
      if (aff && aff.active === false) rejectedCount += 1;
      else approvedCount += 1;
    } else if (s === 'rejected') rejectedCount += 1;
  }

  const apps: AdminAffiliateAppRow[] = appsSnap.docs.map((doc) => {
    const d = doc.data() || {};
    const affiliateId = String(d.affiliateId || '');
    const affInfo = affiliateId ? affMap.get(affiliateId) : undefined;
    return {
      id: doc.id,
      userId: String(d.userId || ''),
      applicantName: String(d.applicantName || d.fullName || ''),
      requestedCode: String(d.requestedCode || '—'),
      assignedCode: String(d.assignedCode || d.requestedCode || ''),
      affiliateId,
      payoutMethod: String(d.payoutMethod || 'upi'),
      payoutRefMasked: String(d.payoutRefMasked || '****'),
      promotionUrl: String(d.promotionUrl || d.channelUrl || ''),
      status: String(d.status || 'pending_review'),
      commissionRate: affInfo?.commissionRate ?? null,
      affiliateActive: affInfo ? affInfo.active : null,
      rejectionReasonNote: String(d.rejectionReasonNote || ''),
      createdAt: String(d.createdAt || '')
    };
  });

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Network-Only</span>
          <h1 className="page-title">Affiliate Applications Queue</h1>
          <p className="page-subtitle">
            Review masked UPI/bank affiliate applications, set custom commission rates, and suspend or reactivate partners without touching historical ledger entries.
          </p>
        </header>

        <AdminAffiliatesQueue
          apps={apps}
          statusFilter={statusFilter}
          counts={{
            pending: pendingCount,
            approved: approvedCount,
            rejected: rejectedCount
          }}
        />
      </div>
    </main>
  );
}
