import type { Metadata } from 'next';
import { DakshanaCampusesClient } from '../../../../components/DakshanaCampusesClient';

export const metadata: Metadata = {
  title: 'Dakshana Campuses, COEs & 6/12-Month NCERT Roadmap | JNV Times',
  description:
    'Overview of Dakshana Valley Pune, JNV Bengaluru Urban COE, JNV Pune COE, and a structured 6/12-month NCERT + PYQ study roadmap.',
  alternates: { canonical: 'https://jnvtimes.in/partners/dakshana/campuses' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/partners/dakshana/campuses',
    title: 'Dakshana Campuses & Prep Roadmap | JNV Times',
    description: 'Explore residential campuses/COEs and toggle 6- or 12-month JEE/NEET preparation plans.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function DakshanaCampusesPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <DakshanaCampusesClient />
      </div>
    </main>
  );
}
