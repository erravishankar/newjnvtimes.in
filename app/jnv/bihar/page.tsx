import type { Metadata } from 'next';
import { JnvBiharHubClient } from '../../../components/JnvBiharHubClient';
import { BIHAR_HUB_FAQS, BIHAR_JNV_DISTRICTS } from '../../../data/bihar-jnv-districts';
import { serializeSafeJsonLd } from '../../../lib/jnv-schema';

// 24h ISR (tag-revalidation compatible via revalidateTag('jnv-bihar'))
export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: 'Bihar JNV Schools (39 Campuses) – Patna Region, Eligibility & Cutoff | JNVTimes' },
  description:
    'Search all 39 Jawahar Navodaya Vidyalaya (JNV) campuses in Bihar by division (Kosi, Mithilanchal, Magadh, Tirhut, Bhojpur, Seemanchal, Patna). Featured JNV Supaul Hub, eligibility & official NVS links.',
  alternates: { canonical: 'https://jnvtimes.in/jnv/bihar' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/jnv/bihar',
    title: 'Bihar JNV State Hub — All 39 Campuses | JNVTimes',
    description:
      'Patna Region JNV directory for Bihar with division filters, Supaul Hub spoke, eligibility calculator, and bilingual FAQs.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function BiharJnvHubPage() {
  const canonical = 'https://jnvtimes.in/jnv/bihar';

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Bihar Jawahar Navodaya Vidyalaya (JNV) State Hub',
      url: canonical,
      numberOfItems: BIHAR_JNV_DISTRICTS.length
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jnvtimes.in/' },
        { '@type': 'ListItem', position: 2, name: 'JNV', item: 'https://jnvtimes.in/directory' },
        { '@type': 'ListItem', position: 3, name: 'Bihar', item: canonical }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: BIHAR_HUB_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.qEn,
        acceptedAnswer: { '@type': 'Answer', text: f.aEn }
      }))
    }
  ];

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(jsonLd) }}
      />
      <div className="container">
        <JnvBiharHubClient districts={BIHAR_JNV_DISTRICTS} />
      </div>
    </main>
  );
}
