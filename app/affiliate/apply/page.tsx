import type { Metadata } from 'next';
import { AffiliateOnboardingForm } from '../../../components/AffiliateOnboardingForm';

export const metadata: Metadata = {
  title: { absolute: 'Apply for Course Affiliate Program | JNVTimes' },
  description:
    'Submit your JNVTimes Course Affiliate application with masked & hashed UPI or bank payout references.',
  alternates: { canonical: 'https://jnvtimes.in/affiliate/apply' }
};

export default function AffiliateApplyPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Masked & Hashed · 15%–25% Share</span>
          <h1 className="page-title">Affiliate Onboarding & Payout Application</h1>
          <p className="page-subtitle">
            Request your referral code and submit masked UPI or bank transfer details securely. Raw payout numbers are never stored in plain text.
          </p>
        </header>
        <AffiliateOnboardingForm />
      </div>
    </main>
  );
}
