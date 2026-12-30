import type { Metadata } from 'next';
import { CareersClient } from '../../components/CareersClient';

export const metadata: Metadata = {
  title: 'Careers & Volunteer Roles — Contribute to JNV Times',
  description:
    'Explore unpaid volunteer roles at JNV Times: Editorial, PYQ Curation, Bilingual EN/HI Review, Content Moderation, Alumni Mentorship across 8 NVS regions, and Accessibility.',
  alternates: { canonical: 'https://jnvtimes.in/careers' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/careers',
    title: 'Careers & Volunteer Roles | JNV Times',
    description: 'Join the JNV Times volunteer community supporting rural Navodayans across India.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function CareersPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <CareersClient />
      </div>
    </main>
  );
}
