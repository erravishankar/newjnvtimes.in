import type { Metadata } from 'next';
import Link from 'next/link';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: 'Affiliate Program Terms, Anti-Fraud & GST/TDS | JNVTimes' },
  description:
    'Official terms for the JNVTimes Course Affiliate Program covering 30-day attribution, ₹500–₹1,000 payout threshold, refund lock, anti-fraud rules, and GST/TDS compliance.',
  alternates: { canonical: 'https://jnvtimes.in/affiliate/terms' }
};

export default function AffiliateTermsPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-neutral w-fit">Effective: 2026</span>
          <h1 className="page-title">Affiliate Program Terms & Compliance</h1>
          <p className="page-subtitle">
            Clear guidelines for referral attribution, payout thresholds, refund reversals, anti-fraud limits, and Indian GST/TDS obligations.
          </p>
        </header>

        <section className="panel-card glass text-sm" style={{ color: 'var(--text-secondary)' }}>
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>1. Attribution & Commission Lock</h2>
          <p>Referrals use a 30-day last-click `HttpOnly` cookie (`jnv_ref`). Commissions are created strictly server-side only after verified `payment.captured` webhooks, held as `pending` for 14–30 days to clear refund and chargeback windows.</p>

          <h2 className="text-base font-bold pt-2" style={{ color: 'var(--text-primary)' }}>2. Minimum Payout Threshold</h2>
          <p>Approved balances are eligible for verified UPI or bank transfer once the partner reaches the ₹500–₹1,000 minimum payout threshold. Raw bank or UPI details are never exposed in public bundles.</p>

          <h2 className="text-base font-bold pt-2" style={{ color: 'var(--text-primary)' }}>3. Anti-Fraud, Self-Referrals & Reversals</h2>
          <p>Self-referrals (`userId == referrerId`), coupon-stacking abuse, misleading ad claims, and spam blasts lead to immediate suspension. Refunded or chargeback orders automatically flip commission entries to `reversed`.</p>

          <h2 className="text-base font-bold pt-2" style={{ color: 'var(--text-primary)' }}>4. GST & TDS Compliance</h2>
          <p>Partners are responsible for applicable Indian income tax / GST reporting on affiliate payouts. Statutory TDS (where applicable under Indian tax rules) may be deducted prior to settlement once verified payout onboarding opens.</p>

          <div className="flex flex-wrap gap-2 pt-3">
            <Link href="/affiliate/dashboard" className="btn btn-primary btn-sm">Open Partner Portal</Link>
            <Link href="/affiliate" className="btn btn-ghost btn-sm">Program Overview</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
