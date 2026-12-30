import type { Metadata } from 'next';
import { DakshanaPartnerClient } from '../../../components/DakshanaPartnerClient';
import { DAKSHANA_FAQS } from '../../../data/partners-dakshana';

export const metadata: Metadata = {
  title: 'Dakshana Foundation Ecosystem Guide for JNV Scholars',
  description:
    'Independent bilingual guide explaining Dakshana Foundation scholarships (What, Why, Who, Where, When, How), benefits, and official verification links for JNV students.',
  alternates: { canonical: 'https://jnvtimes.in/partners/dakshana' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/partners/dakshana',
    title: 'Dakshana Foundation Ecosystem Guide | JNV Times',
    description:
      'Independent informational reference for Navodayans exploring Dakshana Foundation IIT-JEE / NEET coaching scholarships.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function DakshanaPartnerPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: DAKSHANA_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.questionEn,
      acceptedAnswer: { '@type': 'Answer', text: f.answerEn }
    }))
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="container">
        <DakshanaPartnerClient />
      </div>
    </main>
  );
}
