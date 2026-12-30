import type { Metadata } from 'next';
import { OmrMistakeNotebookClient } from '../../../components/OmrMistakeNotebookClient';

export const metadata: Metadata = {
  title: 'OMR Practice, Mistake Notebook & A4 Print Sheet | JNVST Prep',
  description:
    'Timed Class 6 & 9 JNVST OMR bubble practice with instant auto-score breakdown, local Mistake Notebook queued into Navo AI Tutor, and printable A4 blank OMR sheets.',
  alternates: { canonical: 'https://jnvtimes.in/jnvst-prep/omr' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/jnvst-prep/omr',
    title: 'OMR Practice & Mistake Notebook | JNV Times',
    description:
      'Practice Class 6/9 OMR bubbles, review mistakes with Navo, and print crisp A4 sheets.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function OmrPracticePage() {
  return (
    <main className="page-shell">
      <div className="container">
        <OmrMistakeNotebookClient />
      </div>
    </main>
  );
}
