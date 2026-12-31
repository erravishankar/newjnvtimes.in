import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { AffiliatePartnerDashboard } from '../../../components/AffiliatePartnerDashboard';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';
import { getCurrentStatementMonth, STATEMENT_MONTH_RE } from '../../../lib/affiliate-statement';
import { sortClawbacksFifo } from '../../../lib/payout-preview';
import type { ConversionRecord, OpenClawbackItem } from '../../../types/affiliate';

// Dynamic/auth-gated so user-specific balances are never statically cached
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Affiliate Partner Dashboard | JNVTimes' },
  description: 'Owner-scoped JNVTimes Course Affiliate dashboard with masked payout references, KPI overview, conversions, open clawbacks, monthly statements, and payout history.',
  alternates: { canonical: 'https://jnvtimes.in/affiliate/dashboard' },
  robots: { index: false, follow: true }
};

async function loadInitialPartnerData(statementMonth: string): Promise<{
  initialOpenClawbacks: OpenClawbackItem[];
  initialConversions: ConversionRecord[];
}> {
  try {
    const jar = await cookies();
    const sessionCookie = jar.get('__session')?.value || '';
    if (!sessionCookie) return { initialOpenClawbacks: [], initialConversions: [] };

    const adminAuth = await getAdminAuth();
    const db = await getAdminDb();
    if (!adminAuth || !db) return { initialOpenClawbacks: [], initialConversions: [] };

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const affSnap = await db
      .collection('affiliates')
      .where('userId', '==', decoded.uid)
      .limit(1)
      .get();
    if (affSnap.empty) return { initialOpenClawbacks: [], initialConversions: [] };

    const affId = affSnap.docs[0].id;
    const [clawSnap, commSnap] = await Promise.all([
      db
        .collection('affiliateClawbacks')
        .where('affiliateId', '==', affId)
        .where('status', '==', 'open')
        .limit(50)
        .get(),
      db
        .collection('affiliateCommissions')
        .where('affiliateUserId', '==', decoded.uid)
        .orderBy('createdAt', 'desc')
        .limit(500)
        .get()
        .catch(() => ({ docs: [] }))
    ]);

    const initialOpenClawbacks: OpenClawbackItem[] = sortClawbacksFifo(
      clawSnap.docs.map((doc) => {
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
      })
    );

    // Filter to requested YYYY-MM for high-volume partner statements (> 100 monthly rows)
    const initialConversions: ConversionRecord[] = commSnap.docs
      .map((doc) => {
        const cd = doc.data() || {};
        return {
          id: doc.id,
          orderId: String(cd.orderId || doc.id),
          courseId: String(cd.courseId || 'jnvst-prep'),
          grossAmount: Number(cd.grossAmount || 0),
          commissionAmount: Number(cd.commissionAmount || 0),
          status: (cd.status as ConversionRecord['status']) || 'pending',
          clawbackRequired: Boolean(cd.clawbackRequired),
          unlockAt: String(cd.unlockAt || '—'),
          createdAt: String(cd.createdAt || ''),
          payoutId: typeof cd.payoutId === 'string' ? cd.payoutId : undefined
        };
      })
      .filter((c) => c.createdAt.startsWith(statementMonth));

    return { initialOpenClawbacks, initialConversions };
  } catch {
    return { initialOpenClawbacks: [], initialConversions: [] };
  }
}

export default async function AffiliateDashboardPage({
  searchParams
}: {
  searchParams?: Promise<{ month?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const rawMonth = typeof sp?.month === 'string' ? sp.month.trim() : '';
  const initialStatementMonth = STATEMENT_MONTH_RE.test(rawMonth)
    ? rawMonth
    : getCurrentStatementMonth();

  const { initialOpenClawbacks, initialConversions } =
    await loadInitialPartnerData(initialStatementMonth);

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero print:hidden no-print" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Owner-Scoped · Network-Only</span>
          <h1 className="page-title">Affiliate Partner Dashboard</h1>
          <p className="page-subtitle">
            Track verified clicks, conversions, lock periods, open refund clawbacks, monthly statements, net payout previews, and payout requests (zero buyer PII exposed).
          </p>
        </header>
        <AffiliatePartnerDashboard
          initialOpenClawbacks={initialOpenClawbacks}
          initialConversions={initialConversions}
          initialStatementMonth={initialStatementMonth}
        />
      </div>
    </main>
  );
}
