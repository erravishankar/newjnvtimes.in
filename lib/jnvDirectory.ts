/* ==========================================================================
   Spark-Plan-Safe Static JNV Directory Loader (/lib/jnvDirectory.ts)
   - Reads the 650-school dataset built by /scripts/build-jnv-directory.ts
   - Zero Firestore reads on /directory and /directory/[slug]
   - Supports instant client-side filtering by region, state, district & query
   ========================================================================== */

import rawDirectory from '../data/jnv-schools.json';

export type NvsRegion =
  | 'Bhopal'
  | 'Chandigarh'
  | 'Hyderabad'
  | 'Jaipur'
  | 'Lucknow'
  | 'Patna'
  | 'Pune'
  | 'Shillong';

export interface JnvDirectoryEntry {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  state: string;
  district: string;
  region: NvsRegion;
  establishedYear: number | null;
  stream: string | null;
  status: 'active' | 'pending';
  sourceUrl: string;
  officialWebsite: string | null;
  officialPortal?: string;
  sourceNote?: string;
  lastVerified: string;
}

export interface RegionSummary {
  region: NvsRegion;
  count: number;
  states: string[];
}

export const NVS_REGIONS: NvsRegion[] = [
  'Bhopal',
  'Chandigarh',
  'Hyderabad',
  'Jaipur',
  'Lucknow',
  'Patna',
  'Pune',
  'Shillong'
];

// Friendly alias mapping for legacy/short slugs
const SLUG_ALIASES: Record<string, string> = {
  'jnv-east-khasi-hills': 'jnv-east-khasi-hills-i'
};

const ALL_SCHOOLS: JnvDirectoryEntry[] = rawDirectory as JnvDirectoryEntry[];
const BY_SLUG = new Map<string, JnvDirectoryEntry>(ALL_SCHOOLS.map((s) => [s.slug, s]));

export function getAllDirectorySchools(): JnvDirectoryEntry[] {
  return ALL_SCHOOLS;
}

export function getDirectorySchoolBySlug(slug: string): JnvDirectoryEntry | null {
  const direct = BY_SLUG.get(slug);
  if (direct) return direct;
  const alias = SLUG_ALIASES[slug];
  return alias ? BY_SLUG.get(alias) ?? null : null;
}

export function getDirectorySchoolsByRegion(region: NvsRegion): JnvDirectoryEntry[] {
  return ALL_SCHOOLS.filter((s) => s.region === region);
}

export function getDirectoryRegionSummaries(): RegionSummary[] {
  return NVS_REGIONS.map((region) => {
    const schools = ALL_SCHOOLS.filter((s) => s.region === region);
    const states = Array.from(new Set(schools.map((s) => s.state))).sort((a, b) =>
      a.localeCompare(b)
    );
    return { region, count: schools.length, states };
  });
}

export function getDirectoryStates(region?: string): string[] {
  const pool =
    region && region !== 'All' ? ALL_SCHOOLS.filter((s) => s.region === region) : ALL_SCHOOLS;
  return Array.from(new Set(pool.map((s) => s.state))).sort((a, b) => a.localeCompare(b));
}

export function getDirectoryDistricts(region?: string, state?: string): string[] {
  let pool = ALL_SCHOOLS;
  if (region && region !== 'All') pool = pool.filter((s) => s.region === region);
  if (state && state !== 'All') pool = pool.filter((s) => s.state === state);
  return Array.from(new Set(pool.map((s) => s.district))).sort((a, b) => a.localeCompare(b));
}

export function filterDirectorySchools(filters: {
  query?: string;
  region?: string;
  state?: string;
  district?: string;
}): JnvDirectoryEntry[] {
  const q = (filters.query || '').trim().toLowerCase();
  const region = filters.region || 'All';
  const state = filters.state || 'All';
  const district = filters.district || 'All';

  return ALL_SCHOOLS.filter((s) => {
    if (region !== 'All' && s.region !== region) return false;
    if (state !== 'All' && s.state !== state) return false;
    if (district !== 'All' && s.district !== district) return false;
    if (q) {
      const hay = `${s.nameEn} ${s.nameHi} ${s.district} ${s.state} ${s.region} ${s.slug}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
