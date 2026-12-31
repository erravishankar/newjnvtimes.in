'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, MapPin, RotateCcw, Search } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  BIHAR_DIVISIONS,
  type BiharDivision
} from '../data/bihar-jnv-districts';

export interface BiharDistrictItem {
  districtSlug: string;
  districtName: string;
  districtNameHi?: string;
  division: BiharDivision;
  verificationStatus: 'verified' | 'needs-review' | 'pending-verification';
  lastVerifiedAt: string;
  featured?: boolean;
}

interface BiharDistrictDirectoryProps {
  districts: readonly BiharDistrictItem[];
}

const STATUS_BADGE = {
  verified: { en: 'Verified', hi: 'सत्यापित', cls: 'badge-verified' },
  'needs-review': { en: 'Needs Review', hi: 'समीक्षा आवश्यक', cls: 'badge-amber' },
  'pending-verification': { en: 'Pending Verification', hi: 'सत्यापन लंबित', cls: 'badge-neutral' }
} as const;

export function BiharDistrictDirectory({ districts }: BiharDistrictDirectoryProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [query, setQuery] = useState('');
  const [division, setDivision] = useState<'All' | BiharDivision>('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Hydrate optional ?division= filter on client without breaking SSR/canonical
  useEffect(() => {
    try {
      const param = new URLSearchParams(window.location.search).get('division');
      if (param && (BIHAR_DIVISIONS as readonly string[]).includes(param)) {
        setDivision(param as BiharDivision);
      }
    } catch {
      // Ignore URL parse errors
    }
  }, []);

  const updateDivision = (next: 'All' | BiharDivision) => {
    setDivision(next);
    try {
      const url = new URL(window.location.href);
      if (next === 'All') url.searchParams.delete('division');
      else url.searchParams.set('division', next);
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore history errors
    }
  };

  const resetFilters = () => {
    setQuery('');
    setVerifiedOnly(false);
    updateDivision('All');
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return districts.filter((d) => {
      if (division !== 'All' && d.division !== division) return false;
      if (verifiedOnly && d.verificationStatus !== 'verified') return false;
      if (q) {
        const hay = `${d.districtName} ${d.districtNameHi || ''} ${d.division} ${d.districtSlug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [districts, division, query, verifiedOnly]);

  return (
    <section className="panel-card glass" aria-labelledby="bihar-directory-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="bihar-directory-heading" className="text-lg font-bold">
          {isHi ? `सभी बिहार JNV जिले (${filtered.length})` : `All Bihar JNV Districts (${filtered.length})`}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative" style={{ minWidth: 210 }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={isHi ? 'बिहार जिला खोजें' : 'Search Bihar district'}
              placeholder={isHi ? 'जिला या प्रमंडल खोजें...' : 'Search district or division...'}
              className="control-input w-full"
              style={{ paddingLeft: 34 }}
            />
          </div>

          <select
            aria-label={isHi ? 'बिहार प्रमंडल चुनें' : 'Filter by Bihar division'}
            value={division}
            onChange={(e) => updateDivision(e.target.value as 'All' | BiharDivision)}
            className="control-select"
            style={{ width: 'auto', minWidth: 150 }}
          >
            <option value="All">{isHi ? 'सभी प्रमंडल' : 'All Divisions'}</option>
            {BIHAR_DIVISIONS.map((div) => (
              <option key={div} value={div}>
                {div}
              </option>
            ))}
          </select>

          <label
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-medium"
            style={{ borderColor: 'var(--border)' }}
          >
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              aria-label={isHi ? 'केवल सत्यापित जिले दिखाएँ' : 'Show verified districts only'}
              className="h-4 w-4 accent-cyan-400"
            />
            <span>{isHi ? 'केवल सत्यापित' : 'Verified only'}</span>
          </label>
        </div>
      </div>

      {/* Division Quick Cluster Chips */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={isHi ? 'बिहार प्रमंडल' : 'Bihar divisions'}>
        {(['All', ...BIHAR_DIVISIONS] as const).map((div) => {
          const active = division === div;
          return (
            <button
              key={div}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => updateDivision(div)}
              className={`btn btn-sm min-h-[44px] ${active ? 'btn-primary' : 'btn-ghost'}`}
            >
              {div === 'All' ? (isHi ? 'सभी प्रमंडल' : 'All Divisions') : div}
            </button>
          );
        })}
      </div>

      {/* Initial SSR HTML renders all /jnv/bihar/[district] links for crawlers */}
      {filtered.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => {
            const badge = STATUS_BADGE[d.verificationStatus];
            return (
              <Link
                key={d.districtSlug}
                href={`/jnv/bihar/${d.districtSlug}`}
                className="flex flex-col gap-1.5 rounded-xl p-3.5 transition hover:border-cyan-400"
                style={{
                  border: `1px solid ${d.featured ? 'rgba(0, 240, 255, 0.45)' : 'var(--border)'}`,
                  background: 'rgba(255,255,255,0.02)'
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-sm" style={{ color: 'var(--text-primary)' }}>
                    {isHi ? `JNV ${d.districtNameHi || d.districtName}` : `JNV ${d.districtName}`}
                  </strong>
                  <span className="badge badge-neutral text-[10px]">{d.division}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className={`badge ${badge.cls} text-[10px]`}>
                    {isHi ? badge.hi : badge.en}
                  </span>
                  <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                    <MapPin size={11} /> {d.lastVerifiedAt}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div
          className="rounded-xl p-6 text-center text-sm"
          style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
        >
          <p style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'इस फ़िल्टर से कोई बिहार जिला नहीं मिला।' : 'No Bihar district matched your current filters.'}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={resetFilters} className="btn btn-primary btn-sm min-h-[44px]">
              <RotateCcw size={13} /> {isHi ? 'फ़िल्टर रीसेट करें' : 'Reset Filters'}
            </button>
            <Link href="/jnv/bihar/supaul" className="btn btn-ghost btn-sm min-h-[44px]">
              {isHi ? 'JNV सुपौल हब →' : 'Open JNV Supaul →'}
            </Link>
            <Link href="/jnvst-prep/eligibility" className="btn btn-ghost btn-sm min-h-[44px]">
              <CalendarCheck size={13} /> {isHi ? 'पात्रता कैलकुलेटर' : 'Eligibility Calculator'}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
