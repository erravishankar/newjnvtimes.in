import type { Metadata } from 'next';
import { AdminStoreClient } from '../../../components/AdminStoreClient';
import {
  NAVODAYAN_MERCH_SEED,
  type NavodayanMerchItem
} from '../../../data/navodayanMerch';
import { getAdminDb } from '../../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin Partner Store | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/admin/store' },
  robots: { index: false, follow: false }
};

export default async function AdminStorePage() {
  const db = await getAdminDb();
  let items: NavodayanMerchItem[] = [];
  if (db) {
    const snap = await db
      .collection('partnerProducts')
      .orderBy('updatedAt', 'desc')
      .limit(150)
      .get()
      .catch(() => ({ docs: [] }));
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

  if (items.length === 0) {
    items = NAVODAYAN_MERCH_SEED;
  }

  const totalClicks = items.reduce((s, i) => s + i.clickCount, 0);
  const amazonTag = (
    process.env.AMAZON_ASSOCIATE_TAG ||
    process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG ||
    ''
  ).trim();
  const flipkartId = (
    process.env.FLIPKART_AFFILIATE_ID ||
    process.env.NEXT_PUBLIC_FLIPKART_AFFILIATE_ID ||
    ''
  ).trim();

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Admin Only · Partner Store</span>
          <h1 className="page-title">Navodayan Merch &amp; Partner Store</h1>
          <p className="page-subtitle">
            Manage Amazon, Flipkart, and Meesho affiliate products ({items.length} products · {totalClicks} tracked outbound clicks).
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-sm">Affiliate Commission Tracking Status</strong>
            <div className="flex flex-wrap gap-2">
              <span className={`badge ${amazonTag ? 'badge-verified' : 'badge-amber'}`}>
                Amazon Tag: {amazonTag ? amazonTag : 'Not Set (AMAZON_ASSOCIATE_TAG)'}
              </span>
              <span className={`badge ${flipkartId ? 'badge-verified' : 'badge-amber'}`}>
                Flipkart ID: {flipkartId ? flipkartId : 'Not Set (FLIPKART_AFFILIATE_ID)'}
              </span>
            </div>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>
            All outbound clicks route through <code>/api/store/out/[id]</code>. Plain <code>amazon.in</code> and <code>flipkart.com</code> links are automatically tagged with your env IDs above; pre-tagged shortlinks (<code>amzn.to</code>, <code>fkrt.it</code>, Meesho supplier links) are preserved as-is.
          </p>
        </section>

        <AdminStoreClient items={items} />
      </div>
    </main>
  );
}
