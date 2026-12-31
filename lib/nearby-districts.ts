/* ==========================================================================
   Symmetric Nearby Bihar Districts Helper (/lib/nearby-districts.ts)
   - Pure in-memory overload (`resolveNearbyDistricts`) for $0/month Spark SSG/ISR.
   - Optional Firestore overload (`getNearbyBiharDistricts`) for server/admin reads.
   - Priority order:
       1. Explicit symmetric `borderSlugs`
       2. Same `division` (alphabetical)
       3. Remaining Bihar districts fallback (alphabetical)
   ========================================================================== */

import { collection, getDocs, limit as fsLimit, query, where, type Firestore } from 'firebase/firestore';
import type { JnvDistrictLinkDoc } from '../types/jnv';
import { BIHAR_JNV_DISTRICTS } from '../data/bihar-jnv-districts';

const SLUG_ALIAS: Record<string, string> = {
  purnia: 'purnea'
};

function normalizeSlug(slug: string): string {
  const s = slug.trim().toLowerCase();
  return SLUG_ALIAS[s] ?? s;
}

export interface ResolveNearbyOptions {
  limit?: number;
}

export function resolveNearbyDistricts(
  allDistricts: readonly JnvDistrictLinkDoc[],
  currentSlug: string,
  options: ResolveNearbyOptions = {}
): JnvDistrictLinkDoc[] {
  const max = Math.max(1, options.limit ?? 6);
  const currentNorm = normalizeSlug(currentSlug);
  const bySlug = new Map<string, JnvDistrictLinkDoc>();
  for (const d of allDistricts) {
    bySlug.set(normalizeSlug(d.districtSlug), d);
  }

  const current = bySlug.get(currentNorm);
  const picked = new Map<string, JnvDistrictLinkDoc>();

  const add = (doc?: JnvDistrictLinkDoc) => {
    if (!doc) return;
    const key = normalizeSlug(doc.districtSlug);
    if (key === currentNorm || picked.has(key) || picked.size >= max) return;
    picked.set(key, doc);
  };

  // 1. Explicit border slugs (plus symmetric reverse links)
  for (const b of current?.borderSlugs ?? []) {
    add(bySlug.get(normalizeSlug(b)));
  }
  for (const d of allDistricts) {
    if ((d.borderSlugs ?? []).some((b) => normalizeSlug(b) === currentNorm)) {
      add(d);
    }
  }

  // 2. Same division (alphabetical)
  if (picked.size < max && current?.division) {
    const sameDiv = allDistricts
      .filter((d) => d.division === current.division)
      .sort((a, b) => a.districtName.localeCompare(b.districtName));
    for (const d of sameDiv) add(d);
  }

  // 3. Remaining Bihar districts fallback (alphabetical)
  if (picked.size < max) {
    const rest = [...allDistricts].sort((a, b) =>
      a.districtName.localeCompare(b.districtName)
    );
    for (const d of rest) add(d);
  }

  return Array.from(picked.values()).slice(0, max);
}

export function getStaticBiharDistrictLinks(): JnvDistrictLinkDoc[] {
  return BIHAR_JNV_DISTRICTS.map((d) => ({
    id: `bihar-${d.districtSlug}`,
    stateSlug: 'bihar',
    districtSlug: d.districtSlug,
    districtName: d.districtName,
    division: d.division,
    borderSlugs: d.nearbySlugs,
    verificationStatus: d.verificationStatus,
    lastVerifiedAt: d.lastVerifiedAt
  }));
}

export async function getNearbyBiharDistricts(
  db: Firestore | null,
  currentSlug: string,
  options: ResolveNearbyOptions = {}
): Promise<JnvDistrictLinkDoc[]> {
  if (!db) {
    return resolveNearbyDistricts(getStaticBiharDistrictLinks(), currentSlug, options);
  }
  try {
    const q = query(
      collection(db, 'jnvSchools'),
      where('stateSlug', '==', 'bihar'),
      fsLimit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return resolveNearbyDistricts(getStaticBiharDistrictLinks(), currentSlug, options);
    }
    const docs: JnvDistrictLinkDoc[] = snap.docs.map((doc) => {
      const d = doc.data() as Partial<JnvDistrictLinkDoc>;
      const slug = String(d.districtSlug || doc.id.replace(/^bihar-/, ''));
      return {
        id: doc.id,
        stateSlug: 'bihar',
        districtSlug: slug,
        districtName: String(d.districtName || slug),
        division: String(d.division || 'Bihar'),
        borderSlugs: Array.isArray(d.borderSlugs) ? d.borderSlugs : undefined,
        verificationStatus: d.verificationStatus ?? 'pending-verification',
        lastVerifiedAt: d.lastVerifiedAt
      };
    });
    return resolveNearbyDistricts(docs, currentSlug, options);
  } catch {
    return resolveNearbyDistricts(getStaticBiharDistrictLinks(), currentSlug, options);
  }
}
