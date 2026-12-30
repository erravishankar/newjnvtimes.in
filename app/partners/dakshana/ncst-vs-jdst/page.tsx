import type { Metadata } from 'next';
import { DakshanaMatrixClient } from '../../../../components/DakshanaMatrixClient';

export const metadata: Metadata = {
  title: 'NCST vs JDST Matrix — Dakshana Ecosystem Guide | JNV Times',
  description:
    'Side-by-side comparison of Dakshana JDST and NCST selection pathways, target classes, streams, and official verification portals.',
  alternates: { canonical: 'https://jnvtimes.in/partners/dakshana/ncst-vs-jdst' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/partners/dakshana/ncst-vs-jdst',
    title: 'NCST vs JDST Matrix | JNV Times',
    description: 'Understand JDST vs NCST eligibility and verification links for JNV & Govt school scholars.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function DakshanaMatrixPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <DakshanaMatrixClient />
      </div>
    </main>
  );
}
