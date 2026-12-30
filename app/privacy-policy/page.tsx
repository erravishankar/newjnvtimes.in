import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { PrivacyPolicyClient } from '../../components/TrustPageClient';

export const metadata: Metadata = {
  title: 'Privacy Policy | JNV Times (jnvtimes.in)',
  description:
    'Privacy policy covering Google Analytics 4, Google AdSense cookies, DART/personalized ads opt-out, localStorage preferences, and user submissions on jnvtimes.in.',
  alternates: { canonical: 'https://jnvtimes.in/privacy-policy' }
};

export default function PrivacyPolicyPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 860 }}>
        <PrivacyPolicyClient />
        <div style={{ marginTop: 24 }}>
          <AdUnit slot="privacy-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
