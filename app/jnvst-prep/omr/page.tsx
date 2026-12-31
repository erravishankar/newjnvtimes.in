import type { Metadata } from 'next';
import { OmrWorkspace } from '../../../components/OmrWorkspace';

export const metadata: Metadata = {
  title: 'Digital OMR Sheet Practice & A4 Print | JNVST Class 6',
  description:
    'Bilingual EN/HI 80-question Class 6 JNVST digital OMR bubble sheet practice (Mental Ability 1–40, Arithmetic 41–60, Language 61–80) with local autosave, auto-submit timer, review overlays, Mistake Notebook, and A4 print sheet.',
  alternates: { canonical: 'https://jnvtimes.in/jnvst-prep/omr' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/jnvst-prep/omr',
    title: 'Digital OMR Practice Sheet | JNV Times',
    description:
      'Practice Class 6 JNVST 80-question OMR bubbles with autosave, review overlays, Mistake Notebook, and crisp A4 print sheets.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function OmrPracticePage() {
  return (
    <main className="page-shell">
      <div className="container">
        <OmrWorkspace />
      </div>
    </main>
  );
}
