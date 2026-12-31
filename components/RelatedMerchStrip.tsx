'use client';

import type { NavodayanMerchItem } from '../data/navodayanMerch';
import { PartnerProductCard } from './PartnerProductCard';

export function RelatedMerchStrip({
  allItems,
  activeCategory,
  excludeIds
}: {
  allItems: NavodayanMerchItem[];
  activeCategory: string;
  excludeIds: string[];
}) {
  const excluded = new Set(excludeIds);
  const activePool = allItems.filter((i) => i.active);

  const prioritized = [...activePool]
    .filter((i) => !excluded.has(i.id))
    .sort((a, b) => {
      const aCatMatch = activeCategory !== 'all' && a.category === activeCategory ? 1 : 0;
      const bCatMatch = activeCategory !== 'all' && b.category === activeCategory ? 1 : 0;
      if (aCatMatch !== bCatMatch) return bCatMatch - aCatMatch;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.clickCount - a.clickCount;
    })
    .slice(0, 4);

  const fallback =
    prioritized.length > 0
      ? prioritized
      : [...activePool]
          .sort((a, b) => {
            if (a.featured !== b.featured) return a.featured ? -1 : 1;
            return b.clickCount - a.clickCount;
          })
          .slice(0, 4);

  if (fallback.length === 0) return null;

  return (
    <section className="mt-4 flex flex-col gap-4 border-t pt-6" style={{ borderColor: 'var(--border-subtle)' }}>
      <div>
        <h2 className="text-lg font-extrabold">You May Also Like — Popular Navodayan Merch</h2>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Curated Navodayan designs &amp; JNVST essentials loved by students and alumni.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {fallback.map((item) => (
          <PartnerProductCard key={`rel-${item.id}`} item={item} />
        ))}
      </div>

      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
        Some store links are affiliate links — we may earn a small commission at no extra cost to you.
      </p>
    </section>
  );
}
