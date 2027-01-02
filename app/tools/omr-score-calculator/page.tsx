import type { Metadata } from 'next';
import { OmrScoreTool } from '../../../components/tools/OmrScoreTool';
import { serializeSafeJsonLd } from '../../../lib/jnv-schema';

export const metadata: Metadata = {
  title: { absolute: 'OMR Score & Negative Marking Calculator (SSC, NEET, JEE, BPSC) | JNVTimes' },
  description:
    'Calculate exact final score, negative marking deduction, and accuracy percentage for JNVST, SSC CGL, NEET UG, JEE Main, UPSC & BPSC.',
  alternates: { canonical: 'https://jnvtimes.in/tools/omr-score-calculator' }
};

const FAQS = [
  {
    q: 'How is negative marking calculated in SSC, NEET, JEE, and BPSC?',
    a: 'Final Score = (Correct Answers × Positive Marks) − (Wrong Answers × Negative Penalty). Unattempted questions carry zero marks.'
  }
];

export default function OmrScoreCalculatorPage() {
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
      <OmrScoreTool />
    </>
  );
}
