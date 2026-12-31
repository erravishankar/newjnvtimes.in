import type { Metadata } from 'next';
import { AffiliatePartnerDashboard } from '../../../components/AffiliatePartnerDashboard';

// Dynamic/auth-gated so user-specific balances are never statically cached
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Affiliate Partner Dashboard | JNVTimes' },
  description: 'Owner-scoped JNVTimes Course Affiliate dashboard with masked payout references, KPI overview, conversions, and payout history.',
  alternates: { canonical: 'https://jnvtimes.in/affiliate/dashboard' },
  robots: { index: false, follow: true }
};

export default function AffiliateDashboardPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Owner-Scoped · Network-Only</span>
          <h1 className="page-title">Affiliate Partner Dashboard</h1>
          <p className="page-subtitle">
            Track verified clicks, conversions, lock periods, and payout requests (zero buyer PII exposed).
          </p>
        </header>
        <AffiliatePartnerDashboard />
      </div>
    </main>
  );
}
