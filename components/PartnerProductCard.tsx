'use client';

import { ExternalLink, ShoppingBag, Tag } from 'lucide-react';
import type { NavodayanMerchItem } from '../data/navodayanMerch';

const PLATFORM_STYLES: Record<string, { bg: string; color: string }> = {
  Amazon: { bg: 'rgba(255, 176, 32, 0.18)', color: '#FFB020' },
  Flipkart: { bg: 'rgba(56, 189, 248, 0.18)', color: '#38bdf8' },
  Meesho: { bg: 'rgba(244, 114, 182, 0.18)', color: '#f472b6' },
  Other: { bg: 'rgba(148, 163, 184, 0.18)', color: '#cbd5e1' }
};

export function PartnerProductCard({ item }: { item: NavodayanMerchItem }) {
  const discountPercent =
    item.mrpInr > item.priceInr
      ? Math.round(((item.mrpInr - item.priceInr) / item.mrpInr) * 100)
      : 0;
  const savings = item.mrpInr > item.priceInr ? Math.round(item.mrpInr - item.priceInr) : 0;
  const platStyle = PLATFORM_STYLES[item.platform] || PLATFORM_STYLES.Other;

  return (
    <article className="panel-card glass flex flex-col justify-between gap-3">
      <div className="flex flex-col gap-3">
        <div
          className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl border"
          style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover"
          />
          {discountPercent >= 5 ? (
            <span
              className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold"
              style={{ background: '#10b981', color: '#03150e' }}
            >
              {discountPercent}% OFF
            </span>
          ) : null}
          <span
            className="absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md"
            style={{ background: platStyle.bg, color: platStyle.color }}
          >
            {item.platform}
          </span>
        </div>

        <div className="space-y-1.5">
          <span
            className="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ background: 'var(--cyan-soft)', color: 'var(--cyan-text)' }}
          >
            {item.designTag}
          </span>
          <h2 className="text-base font-extrabold leading-snug">{item.title}</h2>
          <div className="flex flex-wrap items-baseline gap-2">
            <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
              ₹{item.priceInr}
            </strong>
            {item.mrpInr > item.priceInr ? (
              <>
                <span className="text-xs line-through" style={{ color: 'var(--text-muted)' }}>
                  ₹{item.mrpInr}
                </span>
                <span className="text-[11px] font-semibold" style={{ color: 'var(--verified)' }}>
                  Save ₹{savings}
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
}
