import type { Metadata } from 'next';
import { AffiliateDashboardClient } from '../../../components/AffiliateDashboardClient';

export const metadata: Metadata = {
  title: { absolute: 'Affiliate Partner Portal | JNVTimes' },
  description: 'Owner-scoped JNVTimes Course Affiliate dashboard for referral code, pending commissions, and masked payout status.',
  alternates: { canonical: 'https://jnvtimes.in/affiliate/dashboard' },
  robots: { index: false, follow: true }
};

export default function AffiliateDashboardPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Owner-Scoped Portal</span>
          <h1 className="page-title">Affiliate Partner Portal</h1>
          <p className="page-subtitle">
            Track verified referral commissions, refund-lock unlock dates, and masked UPI payout details.
          </p>
        </header>
        <AffiliateDashboardClient />
      </div>
    </main>
  );
}
