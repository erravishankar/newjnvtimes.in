import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { ContactClient } from '../../components/TrustPageClient';

export const metadata: Metadata = {
  title: 'Contact JNV Times | jnvtimes.in',
  description:
    'Reach the JNV Times editorial team for notice corrections, alumni mentorship spotlights, partnerships, or feedback.',
  alternates: { canonical: 'https://jnvtimes.in/contact' }
};

export default function ContactPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 820 }}>
        <ContactClient />
        <div style={{ marginTop: 24 }}>
          <AdUnit slot="contact-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
