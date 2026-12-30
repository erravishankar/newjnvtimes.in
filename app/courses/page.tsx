import type { Metadata } from 'next';
import { CoursesClient } from '../../components/CoursesClient';

export const metadata: Metadata = {
  title: 'Courses — KG to Class 12, JNVST, Coding, AI, MBA & Govt Exams',
  description:
    'Browse bilingual courses across KG–Class 12, JNVST & Olympiads, JEE/NEET/CUET/GATE/CAT, Full-Stack/AI/Cloud, MBA & Ops, English/Hindi speaking, Govt Exams & Weekend Bootcamps.',
  alternates: { canonical: 'https://jnvtimes.in/courses' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/courses',
    title: 'Courses Storefront | JNV Times',
    description: 'Bilingual learning tracks from KG through higher education, tech careers, and govt exams.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function CoursesPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <CoursesClient />
      </div>
    </main>
  );
}
