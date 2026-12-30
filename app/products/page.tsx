import type { Metadata } from 'next';
import { ProductsClient } from '../../components/ProductsClient';

export const metadata: Metadata = {
  title: 'Products — Navo AI, JNVST Prep, OMR & Directory | JNV Times',
  description:
    'Explore all free bilingual digital products on jnvtimes.in: Navo AI study companion, JNVST Prep Hub, OMR Practice & Mistake Notebook, 652-school Directory, Tracker, and Daily Quiz.',
  alternates: { canonical: 'https://jnvtimes.in/products' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/products',
    title: 'Products — JNV Times Digital Suite',
    description: 'Free bilingual EdTech tools built for Jawahar Navodaya Vidyalaya students and aspirants.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function ProductsPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <ProductsClient />
      </div>
    </main>
  );
}
