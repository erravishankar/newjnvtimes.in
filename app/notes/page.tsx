import type { Metadata } from 'next';
import { NotesClient } from '../../components/NotesClient';

export const metadata: Metadata = {
  title: 'Handwritten Complete & Short Notes Storefront | JNV Times',
  description:
    'Printable handwritten complete notes and short-note revision packs across JNVST, JEE, NEET, CAT, CLAT, UPSC/State PCS, SSC, Banking, Railways, CTET/GATE & Defence exams.',
  alternates: { canonical: 'https://jnvtimes.in/notes' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/notes',
    title: 'Handwritten Complete & Short Notes | JNV Times',
    description: 'Bilingual handwritten PDF metadata, sample previews, and 11-category Indian competitive exams index.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function NotesPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <NotesClient />
      </div>
    </main>
  );
}
