import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { AboutClient } from '../../components/TrustPageClient';

export const metadata: Metadata = {
  title: 'About JNV Times | jnvtimes.in',
  description:
    'Learn about JNV Times, an independent digital hub built for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants across India.',
  alternates: { canonical: 'https://jnvtimes.in/about' }
};

export default function AboutPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 860 }}>
        <AboutClient />
        <div style={{ marginTop: 24 }}>
          <AdUnit slot="about-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
