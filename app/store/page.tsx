import { Suspense } from 'react';
import type { Metadata } from 'next';
import { StoreCatalogClient } from '../../components/StoreCatalogClient';
import {
  NAVODAYAN_MERCH_SEED,
  type NavodayanMerchItem
} from '../../data/navodayanMerch';
import { getAdminDb } from '../../lib/firebase-admin';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: 'Navodayan Merchandise & Partner Store | JNV Times' },
  description:
    'Shop curated Navodayan T-shirts, hoodies, mugs, study desk accessories, and JNVST prep books via trusted Amazon, Flipkart, and Meesho partner links.',
  alternates: { canonical: 'https://jnvtimes.in/store' },
  openGraph: {
    title: 'Navodayan Merchandise & Partner Store | JNV Times',
    description:
      'Curated Navodayan T-shirts, hoodies, gifts, accessories, and JNVST books via Amazon, Flipkart & Meesho.',
    url: 'https://jnvtimes.in/store',
    type: 'website'
  }
};

export default async function StorePage({
  searchParams
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const initialCategory = typeof params?.category === 'string' ? params.category : 'all';

  let items: NavodayanMerchItem[] = NAVODAYAN_MERCH_SEED;
  const db = await getAdminDb();
  if (db) {
    try {
      const snap = await db
        .collection('partnerProducts')
        .where('active', '==', true)
        .limit(100)
        .get();
      if (!snap.empty) {
        items = snap.docs.map((doc) => {
          const d = doc.data() || {};
          return {
            id: doc.id,
            slug: String(d.slug || doc.id),
            title: String(d.title || doc.id),
            category: (d.category as NavodayanMerchItem['category']) || 't-shirts',
            designTag: String(d.designTag || 'JNV Proud'),
            imageUrl: String(d.imageUrl || 'https://jnvtimes.in/assets/og-image.svg'),
            priceInr: Number(d.priceInr || 0),
            mrpInr: Number(d.mrpInr || 0),
            platform: (d.platform as NavodayanMerchItem['platform']) || 'Amazon',
            affiliateUrl: String(d.affiliateUrl || ''),
            featured: Boolean(d.featured),
            active: d.active !== false,
            clickCount: Number(d.clickCount || 0)
          };
        });
      }
    } catch {
      items = NAVODAYAN_MERCH_SEED;
    }
  }

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Navodayan Merch &amp; Partner Store</span>
          <h1 className="page-title">Navodayan Merchandise &amp; Store</h1>
          <p className="page-subtitle">
            Curated JNV Proud &amp; Navodayan Forever T-shirts, hoodies, mugs, study desk accessories, and JNVST prep books.
          </p>
        </header>

        {/* FTC / Affiliate Disclosure Banner */}
        <aside
          className="rounded-xl border px-4 py-3 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            background: 'var(--bg-chip)',
            color: 'var(--text-muted)'
          }}
        >
          <strong>Affiliate Disclosure:</strong> Some store links on this page are affiliate links
          to Amazon, Flipkart, or Meesho — JNVTimes may earn a small commission at{' '}
          <strong>no extra cost to you</strong>.
        </aside>

        <Suspense fallback={<div className="panel-card glass text-sm">Loading store catalog...</div>}>
          <StoreCatalogClient items={items} initialCategory={initialCategory} />
        </Suspense>
      </div>
    </main>
  );
}
