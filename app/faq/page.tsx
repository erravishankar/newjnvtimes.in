import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { FaqClient } from '../../components/FaqClient';
import { JNV_FAQS } from '../../data/jnv-faq';

export const metadata: Metadata = {
  title: 'JNVST & Navodaya FAQ — Admissions, Quota, Hostel & Fees',
  description:
    'Frequently asked questions about JNVST Class 6/9/11 admissions, 75% rural reservation quota, negative marking, free hostel life, migration scheme, and transfer certificates.',
  alternates: { canonical: 'https://jnvtimes.in/faq' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/faq',
    title: 'JNVST & Navodaya FAQ | JNV Times',
    description:
      'Bilingual answers to the most common JNVST admission, reservation, hostel fee, and migration questions.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function FaqPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: JNV_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.questionEn,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answerEn
      }
    }))
  };

  const safeJsonLd = JSON.stringify(faqJsonLd)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />
      <div className="container" style={{ maxWidth: 920 }}>
        <FaqClient />
        <div style={{ marginTop: 24 }}>
          <AdUnit slot="faq-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
