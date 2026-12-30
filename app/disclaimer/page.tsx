import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { DisclaimerClient } from '../../components/TrustPageClient';

export const metadata: Metadata = {
  title: 'Disclaimer | JNV Times (jnvtimes.in)',
  description:
    'Official disclaimer clarifying that jnvtimes.in is an independent informational portal and not an official NVS website.',
  alternates: { canonical: 'https://jnvtimes.in/disclaimer' }
};

export default function DisclaimerPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 820 }}>
        <DisclaimerClient />
        <div style={{ marginTop: 24 }}>
          <AdUnit slot="disclaimer-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
