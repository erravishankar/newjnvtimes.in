import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { AffiliatePartnerDashboard } from '../../../components/AffiliatePartnerDashboard';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';
import { sortClawbacksFifo } from '../../../lib/payout-preview';
import type { OpenClawbackItem } from '../../../types/affiliate';

// Dynamic/auth-gated so user-specific balances are never statically cached
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Affiliate Partner Dashboard | JNVTimes' },
  description: 'Owner-scoped JNVTimes Course Affiliate dashboard with masked payout references, KPI overview, conversions, open clawbacks, and payout history.',
  alternates: { canonical: 'https://jnvtimes.in/affiliate/dashboard' },
  robots: { index: false, follow: true }
};

async function loadInitialOpenClawbacks(): Promise<OpenClawbackItem[]> {
  try {
    const jar = await cookies();
    const sessionCookie = jar.get('__session')?.value || '';
    if (!sessionCookie) return [];

    const adminAuth = await getAdminAuth();
    const db = await getAdminDb();
    if (!adminAuth || !db) return [];

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const affSnap = await db
      .collection('affiliates')
      .where('userId', '==', decoded.uid)
      .limit(1)
      .get();
    if (affSnap.empty) return [];

    const affId = affSnap.docs[0].id;
    const clawSnap = await db
      .collection('affiliateClawbacks')
      .where('affiliateId', '==', affId)
      .where('status', '==', 'open')
      .limit(50)
      .get();

    const items: OpenClawbackItem[] = clawSnap.docs.map((doc) => {
      const d = doc.data() || {};
      return {
        id: doc.id,
        amount: Number(d.amount || 0),
        remainingAmount:
          d.remainingAmount !== undefined ? Number(d.remainingAmount || 0) : undefined,
        reason: typeof d.reason === 'string' ? d.reason : undefined,
        payoutId: typeof d.payoutId === 'string' ? d.payoutId : null,
        commissionId: typeof d.commissionId === 'string' ? d.commissionId : null,
        createdAt: String(d.createdAt || ''),
        status: 'open'
      };
    });

    return sortClawbacksFifo(items);
  } catch {
    return [];
  }
}

export default async function AffiliateDashboardPage() {
  const initialOpenClawbacks = await loadInitialOpenClawbacks();

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Owner-Scoped · Network-Only</span>
          <h1 className="page-title">Affiliate Partner Dashboard</h1>
          <p className="page-subtitle">
            Track verified clicks, conversions, lock periods, open refund clawbacks, net payout previews, and payout requests (zero buyer PII exposed).
          </p>
        </header>
        <AffiliatePartnerDashboard initialOpenClawbacks={initialOpenClawbacks} />
      </div>
    </main>
  );
}
