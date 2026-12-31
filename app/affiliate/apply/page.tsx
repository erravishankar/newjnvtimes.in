import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import {
  AffiliateOnboardingForm,
  type AffiliateApplicationStatusView
} from '../../../components/AffiliateOnboardingForm';
import { getAdminAuth, getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Apply for Course Affiliate Program | JNVTimes' },
  description:
    'Submit your JNVTimes Course Affiliate application with masked & hashed UPI or bank payout references.',
  alternates: { canonical: 'https://jnvtimes.in/affiliate/apply' }
};

async function loadInitialApplicationStatus(): Promise<AffiliateApplicationStatusView | null> {
  try {
    const jar = await cookies();
    const sessionCookie = jar.get('__session')?.value || '';
    if (!sessionCookie) return null;

    const adminAuth = await getAdminAuth();
    const db = await getAdminDb();
    if (!adminAuth || !db) return null;

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const snap = await db.collection('affiliateApplications').doc(`app_${decoded.uid}`).get();
    if (!snap.exists) return null;

    const d = snap.data() || {};
    return {
      status: String(d.status || 'pending_review'),
      requestedCode: typeof d.requestedCode === 'string' ? d.requestedCode : null,
      rejectionReasonCode:
        typeof d.rejectionReasonCode === 'string' ? d.rejectionReasonCode : null,
      rejectionReason: typeof d.rejectionReason === 'string' ? d.rejectionReason : null
    };
  } catch {
    return null;
  }
}

export default async function AffiliateApplyPage() {
  const initialStatus = await loadInitialApplicationStatus();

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
        <AffiliateOnboardingForm initialStatus={initialStatus} />
      </div>
    </main>
  );
}
