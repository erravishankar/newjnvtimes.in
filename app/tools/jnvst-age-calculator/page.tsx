import type { Metadata } from 'next';
import { JnvstAgeTool } from '../../../components/tools/JnvstAgeTool';
import { serializeSafeJsonLd } from '../../../lib/jnv-schema';

export const metadata: Metadata = {
  title: { absolute: 'JNVST Age Eligibility Calculator (Class 6 & Class 9) | JNVTimes' },
  description:
    'Check JNVST Class 6 and Class 9 Date of Birth eligibility instantly with leap-year safe validation and exact cutoff age breakdown.',
  alternates: { canonical: 'https://jnvtimes.in/tools/jnvst-age-calculator' }
};

const FAQS = [
  {
    q: 'Is there any age relaxation in JNVST Class 6 or Class 9?',
    a: 'No. Navodaya Vidyalaya Samiti (NVS) enforces a strict Date of Birth window equally for all categories (General, OBC, SC, ST).'
  },
  {
    q: 'Are both start and end dates inclusive?',
    a: 'Yes, candidates born on either boundary date are eligible as per official NVS prospectus rules.'
  }
];

export default function JnvstAgeCalculatorPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(faqSchema) }}
      />
      <JnvstAgeTool />
    </>
  );
}
