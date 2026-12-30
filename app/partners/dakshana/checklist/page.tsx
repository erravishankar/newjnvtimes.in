import type { Metadata } from 'next';
import { DakshanaChecklistClient } from '../../../../components/DakshanaChecklistClient';

export const metadata: Metadata = {
  title: 'Dakshana Document & Readiness Checklist (Printable A4) | JNV Times',
  description:
    'Checkable, localStorage-persisted, printable A4 document readiness checklist for Dakshana JDST/NCST scholarship applicants.',
  alternates: { canonical: 'https://jnvtimes.in/partners/dakshana/checklist' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/partners/dakshana/checklist',
    title: 'Dakshana Document Checklist | JNV Times',
    description: 'Print-ready bilingual document readiness tracker for aspiring scholars.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function DakshanaChecklistPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <DakshanaChecklistClient />
      </div>
    </main>
  );
}
