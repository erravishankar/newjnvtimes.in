import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { EjnvWorkspaceClient } from '../../components/EjnvWorkspaceClient';

export const metadata: Metadata = {
  title: 'Navo — e-JNV AI Tutor Workspace & 7-Day Study Plan Builder',
  description:
    'Interactive bilingual e-JNV AI Tutor workspace grounded in verified JNVST Class 6 & 9 syllabi, PYQs, FAQs, and 652 JNVs—plus a custom 7-day study plan builder.',
  alternates: { canonical: 'https://jnvtimes.in/e-jnv' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/e-jnv',
    title: 'Navo — e-JNV AI Tutor Workspace | JNV Times',
    description:
      'Ask Navo about JNVST patterns, rural quota, documents, PYQs, and build a custom 7-day study plan.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function EjnvWorkspacePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Navo — e-JNV AI Tutor',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    url: 'https://jnvtimes.in/e-jnv',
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
        <EjnvWorkspaceClient />
        <div style={{ marginTop: 28 }}>
          <AdUnit slot="ejnv-workspace-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
