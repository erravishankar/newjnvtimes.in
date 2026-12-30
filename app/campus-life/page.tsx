import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { CampusLifeClient } from '../../components/CampusLifeClient';

export const metadata: Metadata = {
  title: 'JNV Campus Life — House System, Migration, Sports & NCC',
  description:
    'Discover life inside Jawahar Navodaya Vidyalayas: Aravalli, Nilgiri, Shivalik & Udaigiri houses, the Class IX Migration Scheme, sports meets, NCC/Scouts, and daily hostel rhythm.',
  alternates: { canonical: 'https://jnvtimes.in/campus-life' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/campus-life',
    title: 'JNV Campus Life & Heritage | JNV Times',
    description:
      'Explore the Four-House System, Class IX Migration Scheme, residential hostel culture, sports, and NCC across 650 JNVs.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function CampusLifePage() {
  return (
    <main className="page-shell">
      <div className="container">
        <CampusLifeClient />
        <div style={{ marginTop: 28 }}>
          <AdUnit slot="campus-life-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
