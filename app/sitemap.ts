import type { MetadataRoute } from 'next';
import { fetchNotices } from '../lib/firestore';
import { getAllJnvSchools, getAllJnvStates, isIndexableSchool } from '../data/jnv-schools';
import { COURSES_CATALOG } from '../data/courses-catalog';
import { EXAM_ROADMAPS } from '../data/examRoadmaps';

const SITE_URL = 'https://jnvtimes.in';
const STATIC_LAST_MOD = new Date('2026-12-30');

function safeDate(value?: string | null): Date {
  if (!value) return STATIC_LAST_MOD;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? STATIC_LAST_MOD : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: STATIC_LAST_MOD, changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/tracker`, lastModified: STATIC_LAST_MOD, changeFrequency: 'daily', priority: 0.95 },
    { url: `${SITE_URL}/jnvst-prep`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/jnvst-prep/omr`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/jnvst-prep/alerts`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/jnvst-prep/mocks`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/jnvst-prep/cutoff-checker`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/jnvst-prep/eligibility`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/resources/admission-documents`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/notices`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/community`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/alumni/stories`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.78 },
    { url: `${SITE_URL}/careers/nvs-jobs`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/alerts`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${SITE_URL}/e-jnv`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/partners/dakshana`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/partners/dakshana/ncst-vs-jdst`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.78 },
    { url: `${SITE_URL}/partners/dakshana/campuses`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.78 },
    { url: `${SITE_URL}/partners/dakshana/checklist`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${SITE_URL}/products`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/services`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/careers`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/courses`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/roadmap`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.9 },
    ...EXAM_ROADMAPS.map((exam) => ({
      url: `${SITE_URL}/roadmap/${exam.slug}`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'monthly' as const,
      priority: 0.8
    })),
    { url: `${SITE_URL}/affiliate`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${SITE_URL}/affiliate/terms`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/notes`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/quiz`, lastModified: STATIC_LAST_MOD, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/student`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/teacher`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/alumni`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/resources`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/directory`, lastModified: STATIC_LAST_MOD, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/updates`, lastModified: STATIC_LAST_MOD, changeFrequency: 'daily', priority: 0.95 },
    { url: `${SITE_URL}/contribute`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/faq`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/campus-life`, lastModified: STATIC_LAST_MOD, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: STATIC_LAST_MOD, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified: STATIC_LAST_MOD, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: STATIC_LAST_MOD, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/disclaimer`, lastModified: STATIC_LAST_MOD, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/terms`, lastModified: STATIC_LAST_MOD, changeFrequency: 'yearly', priority: 0.4 }
  ];

  // Zero-read static verified directory + latest notices (real timestamps only)
  const indexableSchools = getAllJnvSchools().filter(isIndexableSchool);
  const states = getAllJnvStates();
  const notices = await fetchNotices();

  const stateHubRoutes: MetadataRoute.Sitemap = states.map((st) => ({
    url: `${SITE_URL}/jnv/${st.stateSlug}`,
    lastModified: STATIC_LAST_MOD,
    changeFrequency: 'monthly',
    priority: 0.85
  }));

  const schoolRoutes: MetadataRoute.Sitemap = indexableSchools.map((s) => ({
    url: `${SITE_URL}/directory/${s.slug}`,
    lastModified: safeDate(s.lastVerified),
    changeFrequency: 'monthly',
    priority: 0.75
  }));

  const districtCounts = new Map<string, number>();
  const seenDistrict = new Set<string>();
  const districtRoutes: MetadataRoute.Sitemap = [];
  for (const s of indexableSchools) {
    const key = `${s.stateSlug}/${s.districtSlug}`;
    districtCounts.set(key, (districtCounts.get(key) || 0) + 1);
    if (!seenDistrict.has(key)) {
      seenDistrict.add(key);
      districtRoutes.push({
        url: `${SITE_URL}/jnv/${key}`,
        lastModified: safeDate(s.lastVerified),
        changeFrequency: 'monthly',
        priority: 0.78
      });
    }
  }

  const campusDetailRoutes: MetadataRoute.Sitemap = indexableSchools
    .filter((s) => (districtCounts.get(`${s.stateSlug}/${s.districtSlug}`) || 0) > 1)
    .map((s) => ({
      url: `${SITE_URL}/jnv/${s.stateSlug}/${s.districtSlug}/${s.slug}`,
      lastModified: safeDate(s.lastVerified),
      changeFrequency: 'monthly',
      priority: 0.72
    }));

  const noticeRoutes: MetadataRoute.Sitemap = notices.map((n) => ({
    url: `${SITE_URL}/updates/${n.slug}`,
    lastModified: safeDate(n.publishedAt),
    changeFrequency: 'weekly',
    priority: 0.85
  }));

  const courseRoutes: MetadataRoute.Sitemap = COURSES_CATALOG.map((c) => ({
    url: `${SITE_URL}/courses/${c.slug}`,
    lastModified: STATIC_LAST_MOD,
    changeFrequency: 'monthly',
    priority: 0.8
  }));

  return [
    ...staticRoutes,
    ...courseRoutes,
    ...stateHubRoutes,
    ...districtRoutes,
    ...campusDetailRoutes,
    ...schoolRoutes,
    ...noticeRoutes
  ];
}
