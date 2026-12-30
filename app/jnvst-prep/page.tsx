import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { JnvstPrepClient } from '../../components/JnvstPrepClient';

export const metadata: Metadata = {
  title: 'JNVST Prep Hub — Class 6 & 9 Practice Quiz, Pattern & Tips',
  description:
    'Free bilingual JNVST entrance exam preparation hub with Class 6 & Class 9 exam patterns, interactive MAT/Arithmetic/Language practice questions, explanations, and smart time-split tips.',
  alternates: { canonical: 'https://jnvtimes.in/jnvst-prep' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/jnvst-prep',
    title: 'JNVST Prep Hub | JNV Times',
    description:
      'Practice JNVST Class 6 & Class 9 entrance questions in English and Hindi with instant explanations and zero negative marking strategy.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function JnvstPrepPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'JNVST Entrance Exam Prep Hub',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    url: 'https://jnvtimes.in/jnvst-prep',
    inLanguage: ['en', 'hi'],
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    provider: {
      '@type': 'EducationalOrganization',
      name: 'JNV Times',
      url: 'https://jnvtimes.in'
    }
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container">
        <JnvstPrepClient />
        <div style={{ marginTop: 28 }}>
          <AdUnit slot="jnvst-prep-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
