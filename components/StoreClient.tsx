'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Search, ShoppingBag, Tag } from 'lucide-react';
import type {
  MerchCategory,
  MerchPlatform,
  NavodayanMerchItem
} from '../data/navodayanMerch';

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

export function StoreClient({
  items,
  initialCategory = 'all'
}: {
  items: NavodayanMerchItem[];
  initialCategory?: string;
}) {
  const validInitialCat = CATEGORY_PILLS.some((c) => c.key === initialCategory)
    ? (initialCategory as 'all' | MerchCategory)
    : 'all';

  const [category, setCategory] = useState<'all' | MerchCategory>(validInitialCat);
  const [platform, setPlatform] = useState<'all' | MerchPlatform>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (!item.active) return false;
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
  }, [items, category, platform, query]);

  return (
    <div className="flex flex-col gap-5">
      {/* Search + Filters */}
      <section className="panel-card glass flex flex-col gap-3">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Navodayan T-shirts, hoodies, mugs, diaries, or JNVST books..."
            className="control-input min-h-[44px] w-full pl-10"
            aria-label="Search Navodayan merch"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_PILLS.map((pill) => {
            const active = category === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setCategory(pill.key)}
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

        <div className="flex flex-wrap items-center gap-2">
          {PLATFORM_PILLS.map((pill) => {
            const active = platform === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setPlatform(pill.key)}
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
      </section>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <section className="panel-card glass items-center py-10 text-center">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            No Navodayan merch matched your filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setPlatform('all');
              setQuery('');
            }}
            className="btn btn-primary btn-sm"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const discountPct =
              item.mrpInr > item.priceInr
                ? Math.round(((item.mrpInr - item.priceInr) / item.mrpInr) * 100)
                : 0;
            return (
              <article key={item.id} className="panel-card glass flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-3">
                  <div
                    className="relative flex h-40 items-center justify-center overflow-hidden rounded-xl border"
                    style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                      style={{ background: 'rgba(9,13,22,0.85)', color: 'var(--cyan-text)' }}
                    >
                      {item.designTag}
                    </span>
                    <span
                      className="absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                      style={{ background: 'rgba(9,13,22,0.85)', color: '#FFB020' }}
                    >
                      {item.platform}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-extrabold leading-snug">{item.title}</h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
                        ₹{item.priceInr}
                      </strong>
                      {item.mrpInr > item.priceInr ? (
                        <>
                          <span className="text-xs line-through" style={{ color: 'var(--text-muted)' }}>
                            ₹{item.mrpInr}
                          </span>
                          <span className="badge badge-verified text-[10px]">
                            {discountPct}% OFF
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    <Tag size={12} />
                    <span>{item.category}</span>
                  </span>

                  <a
                    href={`/api/store/out/${encodeURIComponent(item.id)}`}
                    target="_blank"
                    rel="noopener noreferrer sponsored nofollow"
                    className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
                  >
                    <ShoppingBag size={14} />
                    <span>Buy on {item.platform} →</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="text-center text-xs" style={{ color: 'var(--text-muted)' }}>
        Looking for digital JNVST courses or handwritten notes?{' '}
        <Link href="/courses" className="underline" style={{ color: 'var(--cyan-text)' }}>
          Browse JNVTimes Courses →
        </Link>
      </div>
    </div>
  );
}
