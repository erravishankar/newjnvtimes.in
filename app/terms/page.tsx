import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { TermsClient } from '../../components/TrustPageClient';

export const metadata: Metadata = {
  title: 'Terms of Use | JNV Times (jnvtimes.in)',
  description:
    'Terms of use governing educational guides, community submissions, external official links, and fair usage on jnvtimes.in.',
  alternates: { canonical: 'https://jnvtimes.in/terms' }
};

export default function TermsPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 860 }}>
        <TermsClient />
        <div style={{ marginTop: 24 }}>
          <AdUnit slot="terms-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
