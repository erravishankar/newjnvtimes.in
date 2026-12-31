'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpDown, Search } from 'lucide-react';
import type {
  MerchCategory,
  MerchPlatform,
  NavodayanMerchItem
} from '../data/navodayanMerch';
import { PartnerProductCard } from './PartnerProductCard';
import { RelatedMerchStrip } from './RelatedMerchStrip';

type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'discount_desc' | 'popular';

const CATEGORY_PILLS: { key: 'all' | MerchCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 't-shirts', label: 'T-Shirts' },
  { key: 'hoodies', label: 'Hoodies' },
  { key: 'gifts', label: 'Gifts' },
  { key: 'accessories', label: 'Accessories' },
  { key: 'books', label: 'Books' }
];

const PLATFORM_PILLS: { key: 'all' | MerchPlatform; label: string }[] = [
  { key: 'all', label: 'All Platforms' },
  { key: 'Amazon', label: 'Amazon' },
  { key: 'Flipkart', label: 'Flipkart' },
  { key: 'Meesho', label: 'Meesho' }
];

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Featured & Trending' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
  { key: 'discount_desc', label: 'Biggest Discount (%)' },
  { key: 'popular', label: 'Most Clicked' }
];

function discountPct(item: NavodayanMerchItem): number {
  return item.mrpInr > item.priceInr
    ? Math.round(((item.mrpInr - item.priceInr) / item.mrpInr) * 100)
    : 0;
}

export function StoreCatalogClient({
  items,
  initialCategory = 'all'
}: {
  items: NavodayanMerchItem[];
  initialCategory?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlCat = searchParams.get('category') || initialCategory;
  const urlPlat = searchParams.get('platform') || 'all';
  const urlSort = (searchParams.get('sort') || 'featured') as SortKey;
  const urlQ = searchParams.get('q') || '';

  const [category, setCategory] = useState<'all' | MerchCategory>(
    CATEGORY_PILLS.some((c) => c.key === urlCat) ? (urlCat as 'all' | MerchCategory) : 'all'
  );
  const [platform, setPlatform] = useState<'all' | MerchPlatform>(
    PLATFORM_PILLS.some((p) => p.key === urlPlat) ? (urlPlat as 'all' | MerchPlatform) : 'all'
  );
  const [sort, setSort] = useState<SortKey>(
    SORT_OPTIONS.some((s) => s.key === urlSort) ? urlSort : 'featured'
  );
  const [query, setQuery] = useState(urlQ);

  const syncUrl = (next: {
    category: string;
    platform: string;
    sort: string;
    q: string;
  }) => {
    const params = new URLSearchParams();
    if (next.category !== 'all') params.set('category', next.category);
    if (next.platform !== 'all') params.set('platform', next.platform);
    if (next.sort !== 'featured') params.set('sort', next.sort);
    if (next.q.trim()) params.set('q', next.q.trim());
    const qs = params.toString();
    router.replace(qs ? `/store?${qs}` : '/store', { scroll: false });
  };

  const activeItems = useMemo(() => items.filter((i) => i.active), [items]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = activeItems.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (platform !== 'all' && item.platform !== platform) return false;
      if (
        q &&
        !`${item.title} ${item.designTag} ${item.category} ${item.platform}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'price_asc') return a.priceInr - b.priceInr;
      if (sort === 'price_desc') return b.priceInr - a.priceInr;
      if (sort === 'discount_desc') return discountPct(b) - discountPct(a);
      if (sort === 'popular') return b.clickCount - a.clickCount;
      // featured default
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.clickCount - a.clickCount;
    });
  }, [activeItems, category, platform, query, sort]);

  const resetFilters = () => {
    setCategory('all');
    setPlatform('all');
    setSort('featured');
    setQuery('');
    router.replace('/store', { scroll: false });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Search + Sort + Filters */}
      <section className="panel-card glass flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                const v = e.target.value;
                setQuery(v);
                syncUrl({ category, platform, sort, q: v });
              }}
              placeholder="Search Navodayan T-shirts, hoodies, mugs, diaries, or JNVST books..."
              className="control-input min-h-[44px] w-full pl-10"
              aria-label="Search Navodayan merch"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold">
            <ArrowUpDown size={14} style={{ color: 'var(--cyan-text)' }} />
            <span>Sort:</span>
            <select
              value={sort}
              onChange={(e) => {
                const v = e.target.value as SortKey;
                setSort(v);
                syncUrl({ category, platform, sort: v, q: query });
              }}
              className="control-input min-h-[42px] text-xs"
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_PILLS.map((pill) => {
            const active = category === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => {
                  setCategory(pill.key);
                  syncUrl({ category: pill.key, platform, sort, q: query });
                }}
                className="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
                style={{
                  borderColor: active ? 'var(--border-glow)' : 'var(--border-subtle)',
                  background: active ? 'var(--cyan-soft)' : 'var(--bg-chip)',
                  color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
                }}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {PLATFORM_PILLS.map((pill) => {
              const active = platform === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => {
                    setPlatform(pill.key);
                    syncUrl({ category, platform: pill.key, sort, q: query });
                  }}
                  className="rounded-full border px-3 py-1 text-[11px] font-semibold transition"
                  style={{
                    borderColor: active ? 'var(--verified-border)' : 'var(--border-subtle)',
                    background: active ? 'rgba(16,185,129,0.14)' : 'var(--bg-chip)',
                    color: active ? 'var(--verified)' : 'var(--text-muted)'
                  }}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Showing {filteredAndSorted.length} of {activeItems.length} Navodayan products
          </span>
        </div>
      </section>

      {/* Main Product Grid */}
      {filteredAndSorted.length === 0 ? (
        <section className="panel-card glass items-center py-10 text-center">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            No Navodayan merch matched your filters.
          </p>
          <button type="button" onClick={resetFilters} className="btn btn-primary btn-sm">
            Reset Filters
          </button>
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAndSorted.map((item) => (
            <PartnerProductCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <RelatedMerchStrip
        allItems={activeItems}
        activeCategory={category}
        excludeIds={filteredAndSorted.slice(0, 3).map((i) => i.id)}
      />

      <div className="text-center text-xs" style={{ color: 'var(--text-muted)' }}>
        Looking for digital JNVST courses or handwritten notes?{' '}
        <Link href="/courses" className="underline" style={{ color: 'var(--cyan-text)' }}>
          Browse JNVTimes Courses →
        </Link>
      </div>
    </div>
  );
}
