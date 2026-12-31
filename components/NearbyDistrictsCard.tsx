'use client';

import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import type { JnvDistrictLinkDoc } from '../types/jnv';

interface NearbyDistrictsCardProps {
  districts: JnvDistrictLinkDoc[];
  currentDistrictName: string;
}

const BADGE_MAP = {
  verified: { en: 'Verified', hi: 'सत्यापित', cls: 'badge-verified' },
  'needs-review': { en: 'Needs Review', hi: 'समीक्षा आवश्यक', cls: 'badge-amber' },
  'pending-verification': { en: 'Pending', hi: 'लंबित', cls: 'badge-neutral' }
} as const;

export function NearbyDistrictsCard({
  districts,
  currentDistrictName
}: NearbyDistrictsCardProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  if (districts.length === 0) return null;

  return (
    <section className="panel-card glass no-print" aria-labelledby="nearby-bihar-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="nearby-bihar-heading" className="text-base font-bold">
          {isHi
            ? `${currentDistrictName} के नज़दीकी बिहार JNV जिले`
            : `Nearby Bihar JNV Districts`}
        </h2>
        <Link
          href="/jnv/bihar"
          className="text-xs font-semibold underline"
          style={{ color: 'var(--cyan-text)' }}
        >
          {isHi ? 'सभी बिहार JNV देखें →' : 'All Bihar JNVs →'}
        </Link>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
        {districts.map((d) => {
          const badge = BADGE_MAP[d.verificationStatus ?? 'pending-verification'];
          return (
            <Link
              key={d.districtSlug}
              href={`/jnv/bihar/${d.districtSlug}`}
              className="flex flex-col gap-1.5 rounded-xl p-3 text-sm transition hover:border-cyan-400"
              style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
            >
              <strong style={{ color: 'var(--text-primary)' }}>
                JNV {d.districtName}
              </strong>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                  <MapPin size={11} /> {d.division} Division
                </span>
                <span className={`badge ${badge.cls} text-[10px]`}>
                  {isHi ? badge.hi : badge.en}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
