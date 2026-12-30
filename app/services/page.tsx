import type { Metadata } from 'next';
import { ServicesClient } from '../../components/ServicesClient';

export const metadata: Metadata = {
  title: 'Services — Study Sheets, Dakshana Guide, FAQ & RSS | JNV Times',
  description:
    'Free community services on jnvtimes.in: printable syllabus & study sheets, independent Dakshana ecosystem guide, bilingual FAQ hub, cache diagnostics, moderated alumni notes, and RSS feed.',
  alternates: { canonical: 'https://jnvtimes.in/services' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/services',
    title: 'Services & Ecosystem Guides | JNV Times',
    description: 'Informational resources, printable sheets, FAQs, and Spark-safe diagnostics for JNV families.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function ServicesPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <ServicesClient />
      </div>
    </main>
  );
}
