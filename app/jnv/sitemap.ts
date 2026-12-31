import type { MetadataRoute } from 'next';
import {
  getAllJnvStates,
  getJnvSchoolsByState,
  isIndexableSchool
} from '../../data/jnv-schools';

const BASE_URL = 'https://jnvtimes.in';
const STATIC_LAST_MOD = new Date('2026-12-30');

const CORE_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { path: '/', changeFrequency: 'daily', priority: 1.0 },
  { path: '/e-jnv', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/jnvst-prep', changeFrequency: 'weekly', priority: 0.95 },
  { path: '/jnvst-prep/eligibility', changeFrequency: 'monthly', priority: 0.85 },
  { path: '/jnvst-prep/omr', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/jnvst-prep/mocks', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/jnvst-prep/cutoff-checker', changeFrequency: 'monthly', priority: 0.85 },
  { path: '/resources', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/resources/admission-documents', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/notices', changeFrequency: 'daily', priority: 0.85 },
  { path: '/alumni', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/community', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/courses', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/notes', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/campus-life', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/careers', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/partners/dakshana', changeFrequency: 'monthly', priority: 0.8 }
];

export async function generateSitemaps() {
  const states = getAllJnvStates();
  return [
    { id: 'core' },
    ...states.map((st) => ({ id: `state-${st.stateSlug}` }))
  ];
}

export default async function sitemap({
  id
}: {
  id: string;
}): Promise<MetadataRoute.Sitemap> {
  if (id === 'core') {
    return CORE_ROUTES.map((r) => ({
      url: `${BASE_URL}${r.path}`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: r.changeFrequency,
      priority: r.priority
    }));
  }

  if (id.startsWith('state-')) {
    const stateSlug = id.slice('state-'.length);
    const schools = getJnvSchoolsByState(stateSlug).filter(isIndexableSchool);
    if (schools.length === 0) return [];

    // Real latest timestamp for this state hub from static verified dataset
    const latestStateDate = schools.reduce((max, s) => {
      const d = new Date(s.lastVerified);
      return Number.isNaN(d.getTime()) ? max : d > max ? d : max;
    }, STATIC_LAST_MOD);

    const seenDistrict = new Set<string>();
    const entries: MetadataRoute.Sitemap = [
      {
        url: `${BASE_URL}/jnv/${stateSlug}`,
        lastModified: latestStateDate,
        changeFrequency: 'monthly',
        priority: 0.85
      }
    ];

    for (const s of schools) {
      if (seenDistrict.has(s.districtSlug)) continue;
      seenDistrict.add(s.districtSlug);
      const parsed = new Date(s.lastVerified);
      entries.push({
        url: `${BASE_URL}/jnv/${s.stateSlug}/${s.districtSlug}`,
        lastModified: Number.isNaN(parsed.getTime()) ? STATIC_LAST_MOD : parsed,
        changeFrequency: 'monthly',
        priority: 0.78
      });
    }

    return entries;
  }

  return [];
}
