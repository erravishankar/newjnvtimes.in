'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bookmark, ChevronLeft, ChevronRight, ExternalLink, MapPin, Navigation, RotateCcw, Search } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import type { JnvDirectoryEntry, RegionSummary } from '../lib/jnvDirectory';
import { filterDirectorySchools, getDirectoryDistricts, getDirectoryStates } from '../lib/jnvDirectory';
import { NVS_REGIONS_META, getNvsRegionMeta } from '../data/nvs-regions';
import {
  FAME_CATEGORY_META,
  getAllJnvGeoEntries,
  haversineDistanceKm,
  type FameCategory
} from '../data/jnv-geo-directory';
import type { NvsRegion } from '../lib/jnvDirectory';

const SAVED_SCHOOLS_KEY = 'jnvtimes-saved-schools-v1';
const MAX_SAVED_SCHOOLS = 20;

const PAGE_SIZE = 24;

interface DirectoryExplorerProps {
  totalCount: number;
  regionSummaries: RegionSummary[];
}

export function DirectoryExplorer({ totalCount, regionSummaries }: DirectoryExplorerProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('All');
  const [state, setState] = useState('All');
  const [district, setDistrict] = useState('All');
  const [fameFilter, setFameFilter] = useState<'all' | FameCategory>('all');
  const [pincodeFilter, setPincodeFilter] = useState('');
  const [classTrack, setClassTrack] = useState<'all' | '6-12'>('all');
  const [geoStatus, setGeoStatus] = useState('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const geoBySlug = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getAllJnvGeoEntries>[number]>();
    for (const g of getAllJnvGeoEntries()) map.set(g.slug, g);
    return map;
  }, []);

  useEffect(() => {
    try {
      const param = new URLSearchParams(window.location.search).get('region');
      if (param && NVS_REGIONS_META.some((r) => r.id.toLowerCase() === param.toLowerCase())) {
        const matched = NVS_REGIONS_META.find((r) => r.id.toLowerCase() === param.toLowerCase());
        if (matched) setRegion(matched.id);
      }
      const saved = JSON.parse(localStorage.getItem(SAVED_SCHOOLS_KEY) || '[]');
      if (Array.isArray(saved)) setSavedSlugs(saved.slice(0, MAX_SAVED_SCHOOLS));
    } catch {
      // ignore
    }
  }, []);

  const toggleSaveSchool = (slug: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSavedSlugs((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((x) => x !== slug)
        : [slug, ...prev].slice(0, MAX_SAVED_SCHOOLS);
      try {
        localStorage.setItem(SAVED_SCHOOLS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleNearby = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus(isHi ? 'इस ब्राउज़र में लोकेशन सुविधा उपलब्ध नहीं है।' : 'Geolocation is not supported in this browser.');
      return;
    }
    setGeoStatus(isHi ? 'लोकेशन प्राप्त की जा रही है…' : 'Checking location…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus(
          isHi
            ? 'लोकेशन प्राप्त हुई। सत्यापित कोऑर्डिनेट वाले स्कूल नज़दीक से क्रमबद्ध हैं; अन्य कोऑर्डिनेट CSV से जुड़ रहे हैं।'
            : 'Location enabled. Schools with verified coordinates sort closest-first; remaining coordinates are pending official CSV enrichment.'
        );
      },
      () => {
        setGeoStatus(
          isHi
            ? 'लोकेशन अनुमति अस्वीकृत — आप रीजन, राज्य या जिले से खोज सकते हैं।'
            : 'Location permission denied — filter freely by Region, State, or District.'
        );
      },
      { timeout: 6000 }
    );
  };

  const states = useMemo(() => getDirectoryStates(region), [region]);
  const districts = useMemo(() => getDirectoryDistricts(region, state), [region, state]);

  const filtered = useMemo(() => {
    const base = filterDirectorySchools({ query, region, state, district });
    const pin = pincodeFilter.trim();
    const enriched = base.filter((s) => {
      const g = geoBySlug.get(s.slug);
      if (fameFilter !== 'all' && g?.fameCategory !== fameFilter) return false;
      if (classTrack !== 'all' && g?.classesOffered !== classTrack) return false;
      if (pin && (!g?.pincode || !g.pincode.includes(pin))) return false;
      return true;
    });
    if (userCoords) {
      return [...enriched].sort((a, b) => {
        const ga = geoBySlug.get(a.slug)?.coordinates;
        const gb = geoBySlug.get(b.slug)?.coordinates;
        if (!ga && !gb) return 0;
        if (!ga) return 1;
        if (!gb) return -1;
        return (
          haversineDistanceKm(userCoords.lat, userCoords.lng, ga.lat, ga.lng) -
          haversineDistanceKm(userCoords.lat, userCoords.lng, gb.lat, gb.lng)
        );
      });
    }
    return enriched;
  }, [query, region, state, district, fameFilter, pincodeFilter, classTrack, userCoords, geoBySlug]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems: JnvDirectoryEntry[] = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const hasFilters =
    query.trim() !== '' ||
    region !== 'All' ||
    state !== 'All' ||
    district !== 'All' ||
    fameFilter !== 'all' ||
    pincodeFilter.trim() !== '' ||
    classTrack !== 'all';

  const handleRegionChange = (next: string) => {
    setRegion(next);
    setState('All');
    setDistrict('All');
    setPage(1);
  };

  const handleStateChange = (next: string) => {
    setState(next);
    setDistrict('All');
    setPage(1);
  };

  const handleReset = () => {
    setQuery('');
    setRegion('All');
    setState('All');
    setDistrict('All');
    setFameFilter('all');
    setPincodeFilter('');
    setClassTrack('all');
    setPage(1);
  };

  const goToPage = (next: number) => {
    setPage(next);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Hero Header */}
      <div className="page-hero" style={{ marginBottom: 4 }}>
        <span className="badge badge-new" style={{ width: 'fit-content' }}>
          {isHi ? `${totalCount} विद्यालय · 8 NVS रीजन` : `${totalCount} Vidyalayas · 8 NVS Regions`}
        </span>
        <h1 className="page-title">
          {isHi ? 'नवोदय विद्यालय डायरेक्टरी' : 'Navodaya Explorer'}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'भारत भर के सभी 650 जवाहर नवोदय विद्यालयों को रीजन, राज्य, जिला या नाम से तुरंत खोजें। तेज़ मोबाइल अनुभव के लिए प्रति पेज 24 स्कूल।'
            : 'Browse all 650 Jawahar Navodaya Vidyalayas across India by NVS Region, State, District, or name. Paginated at 24 cards per page for fast mobile browsing.'}
        </p>
      </div>

      {/* Region Pills */}
      <div
        role="group"
        aria-label={isHi ? 'NVS रीजन चुनें' : 'Filter by NVS Region'}
        style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
      >
        <button
          type="button"
          onClick={() => handleRegionChange('All')}
          className={`btn btn-sm ${region === 'All' ? 'btn-primary' : 'btn-ghost'}`}
        >
          {isHi ? 'सभी' : 'All'} ({totalCount})
        </button>
        {regionSummaries.map((r) => {
          const meta = NVS_REGIONS_META.find((m) => m.id === r.region);
          return (
            <button
              key={r.region}
              type="button"
              onClick={() => handleRegionChange(r.region)}
              className={`btn btn-sm ${region === r.region ? 'btn-primary' : 'btn-ghost'}`}
            >
              {meta ? (isHi ? meta.labelHi : meta.labelEn.replace(' Region', '')) : r.region} ({r.count})
            </button>
          );
        })}
      </div>

      {/* Selected Regional Office Info Strip */}
      {region !== 'All' ? (() => {
        const activeMeta = getNvsRegionMeta(region as NvsRegion);
        if (!activeMeta) return null;
        return (
          <div className="glass flex flex-wrap items-center justify-between gap-3 p-4" style={{ borderColor: 'var(--border-glass)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <strong style={{ fontSize: '0.94rem' }}>
                {isHi ? activeMeta.labelHi : activeMeta.labelEn} — {isHi ? activeMeta.hqCityHi : activeMeta.hqCityEn}
              </strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {isHi ? activeMeta.addressHi : activeMeta.addressEn}
              </span>
            </div>
            <a
              href={activeMeta.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
            >
              {isHi ? 'आधिकारिक RO पोर्टल' : 'Official RO Portal'} <ExternalLink size={13} />
            </a>
          </div>
        );
      })() : null}

      {/* Search & Cascading Filters */}
      <section className="panel-card glass" style={{ padding: 18 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 12,
            alignItems: 'end'
          }}
        >
          <div className="field" style={{ gridColumn: 'span 1' }}>
            <label htmlFor="dir-search" className="field-label">
              {isHi ? 'खोजें (नाम / जिला / राज्य)' : 'Search (Name / District / State)'}
            </label>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-subtle)',
                  pointerEvents: 'none'
                }}
              />
              <input
                id="dir-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={isHi ? 'जैसे: Patna, Jaipur, रायपुर…' : 'e.g. Patna, Jaipur, Cuttack…'}
                className="control-input"
                style={{ paddingLeft: 36 }}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="dir-state" className="field-label">
              {isHi ? 'राज्य / केंद्र शासित प्रदेश' : 'State / UT'}
            </label>
            <select
              id="dir-state"
              className="control-select"
              value={state}
              onChange={(e) => handleStateChange(e.target.value)}
            >
              <option value="All">{isHi ? 'सभी राज्य' : 'All States / UTs'}</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="dir-district" className="field-label">
              {isHi ? 'जिला' : 'District'}
            </label>
            <select
              id="dir-district"
              className="control-select"
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">{isHi ? 'सभी जिले' : 'All Districts'}</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {hasFilters ? (
            <button type="button" className="btn btn-ghost" onClick={handleReset}>
              <RotateCcw size={15} />
              {isHi ? 'रीसेट करें' : 'Reset'}
            </button>
          ) : null}
        </div>

        {/* Famous For / PIN / Class Track / Nearby Bar */}
        <div className="flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            className="control-input"
            style={{ width: 140 }}
            value={pincodeFilter}
            onChange={(e) => { setPincodeFilter(e.target.value.replace(/\D/g, '')); setPage(1); }}
            placeholder={isHi ? 'पिन कोड' : 'PIN code'}
            aria-label={isHi ? 'पिन कोड फ़िल्टर' : 'Filter by PIN code'}
          />
          <select
            className="control-select"
            style={{ width: 150 }}
            value={classTrack}
            onChange={(e) => { setClassTrack(e.target.value as 'all' | '6-12'); setPage(1); }}
            aria-label={isHi ? 'कक्षा ट्रैक' : 'Class track'}
          >
            <option value="all">{isHi ? 'सभी कक्षाएँ' : 'All Classes'}</option>
            <option value="6-12">{isHi ? 'कक्षा 6–12' : 'Classes 6–12'}</option>
          </select>
          <button type="button" onClick={handleNearby} className="btn btn-ghost btn-sm">
            <Navigation size={13} />
            {isHi ? 'नज़दीकी JNV' : 'Nearby JNV'}
          </button>
          <span className="badge badge-neutral">
            <Bookmark size={11} /> {savedSlugs.length} {isHi ? 'सेव' : 'Saved'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => { setFameFilter('all'); setPage(1); }}
            className={`btn btn-sm ${fameFilter === 'all' ? 'btn-primary' : 'btn-ghost'}`}
          >
            {isHi ? 'सभी विशेषताएँ' : 'All Highlights'}
          </button>
          {(Object.entries(FAME_CATEGORY_META) as [FameCategory, { labelEn: string; labelHi: string }][]).map(
            ([key, meta]) => (
              <button
                key={key}
                type="button"
                onClick={() => { setFameFilter(key); setPage(1); }}
                className={`btn btn-sm ${fameFilter === key ? 'btn-amber' : 'btn-ghost'}`}
              >
                {isHi ? meta.labelHi : meta.labelEn}
              </button>
            )
          )}
        </div>

        {geoStatus ? (
          <p className="text-xs" style={{ color: 'var(--cyan-text)' }}>{geoStatus}</p>
        ) : null}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.84rem',
            color: 'var(--text-muted)'
          }}
        >
          <span>
            {isHi ? (
              <>
                <strong>{filtered.length}</strong> परिणामों में से{' '}
                <strong>{filtered.length ? startIdx + 1 : 0}</strong>–
                <strong>{Math.min(startIdx + PAGE_SIZE, filtered.length)}</strong> दिखाए जा रहे हैं
              </>
            ) : (
              <>
                Showing <strong>{filtered.length ? startIdx + 1 : 0}</strong>–
                <strong>{Math.min(startIdx + PAGE_SIZE, filtered.length)}</strong> of{' '}
                <strong>{filtered.length}</strong> JNVs
              </>
            )}
          </span>
          <span>
            {isHi ? `पेज ${safePage} / ${totalPages}` : `Page ${safePage} of ${totalPages}`}
          </span>
        </div>
      </section>

      {/* Cards Grid (max 24 per page) */}
      <div className="schools-grid">
        {pageItems.length ? (
          pageItems.map((s) => {
            const geo = geoBySlug.get(s.slug);
            const isSaved = savedSlugs.includes(s.slug);
            return (
            <Link
              key={s.slug}
              href={`/directory/${s.slug}`}
              className="school-card glass glass-interactive"
              style={{ minHeight: 178, justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span className="badge badge-new">{s.region} RO</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className={`badge ${geo?.sourceType === 'official-verified' ? 'badge-verified' : 'badge-amber'}`}>
                      {geo ? (isHi ? FAME_CATEGORY_META[geo.fameCategory].labelHi : FAME_CATEGORY_META[geo.fameCategory].labelEn) : s.status}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => toggleSaveSchool(s.slug, e)}
                      aria-label={isHi ? 'स्कूल सेव करें' : 'Save school'}
                      style={{ color: isSaved ? 'var(--cyan-text)' : 'var(--text-subtle)' }}
                    >
                      <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
                <h2 className="school-name" style={{ lineHeight: 1.3 }}>
                  {isHi ? s.nameHi : s.nameEn}
                </h2>
                <p className="school-loc" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={14} style={{ flexShrink: 0, color: 'var(--cyan-text)' }} />
                  <span>
                    {s.district}, {s.state}
                  </span>
                </p>
                {geo ? (
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                    {isHi ? geo.famousForHi : geo.famousForEn}
                  </p>
                ) : null}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  paddingTop: 10,
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '0.78rem',
                  color: 'var(--text-subtle)'
                }}
              >
                <span>
                  {s.establishedYear
                    ? `${isHi ? 'स्थापना' : 'Est.'} ${s.establishedYear}`
                    : isHi
                      ? 'स्थापना वर्ष उपलब्ध नहीं'
                      : 'Est. not listed'}
                </span>
                {s.officialWebsite ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--cyan-text)' }}>
                    NVS <ExternalLink size={12} />
                  </span>
                ) : (
                  <span>{isHi ? 'प्रोफ़ाइल देखें →' : 'View Profile →'}</span>
                )}
              </div>
            </Link>
            );
          })
        ) : (
          <div className="empty-state">
            <p style={{ marginBottom: 12 }}>
              {isHi
                ? 'इस फ़िल्टर से कोई विद्यालय नहीं मिला। खोज शब्द बदलकर देखें।'
                : 'No Jawahar Navodaya Vidyalaya matched your filters.'}
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleReset}>
              {isHi ? 'सभी फ़िल्टर हटाएँ' : 'Clear All Filters'}
            </button>
          </div>
        )}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 ? (
        <nav
          aria-label={isHi ? 'डायरेक्टरी पेज नेविगेशन' : 'Directory pagination'}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            marginTop: 8
          }}
        >
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={safePage <= 1}
            onClick={() => goToPage(safePage - 1)}
          >
            <ChevronLeft size={16} />
            {isHi ? 'पिछला' : 'Prev'}
          </button>
          <span
            style={{
              padding: '0 14px',
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--text-secondary)'
            }}
          >
            {isHi ? `पेज ${safePage} / ${totalPages}` : `Page ${safePage} of ${totalPages}`}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={safePage >= totalPages}
            onClick={() => goToPage(safePage + 1)}
          >
            {isHi ? 'अगला' : 'Next'}
            <ChevronRight size={16} />
          </button>
        </nav>
      ) : null}
    </div>
  );
}
