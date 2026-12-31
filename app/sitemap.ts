import type { MetadataRoute } from 'next';
import { fetchNotices } from '../lib/firestore';
import { getAllDirectorySchools } from '../lib/jnvDirectory';
import { COURSES_CATALOG } from '../data/courses-catalog';

const SITE_URL = 'https://jnvtimes.in';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/tracker`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${SITE_URL}/jnvst-prep`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/jnvst-prep/omr`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/jnvst-prep/alerts`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/jnvst-prep/mocks`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/jnvst-prep/cutoff-checker`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/jnvst-prep/eligibility`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/resources/admission-documents`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/notices`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/community`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/alumni/stories`, lastModified: now, changeFrequency: 'monthly', priority: 0.78 },
    { url: `${SITE_URL}/careers/nvs-jobs`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/alerts`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${SITE_URL}/e-jnv`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/partners/dakshana`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/partners/dakshana/ncst-vs-jdst`, lastModified: now, changeFrequency: 'monthly', priority: 0.78 },
    { url: `${SITE_URL}/partners/dakshana/campuses`, lastModified: now, changeFrequency: 'monthly', priority: 0.78 },
    { url: `${SITE_URL}/partners/dakshana/checklist`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${SITE_URL}/products`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/services`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/careers`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/courses`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/notes`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/quiz`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/alumni`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/resources`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/directory`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/updates`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${SITE_URL}/contribute`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/campus-life`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/disclaimer`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 }
  ];

  // Zero-read static 650-school directory + latest notices
  const schools = getAllDirectorySchools();
  const notices = await fetchNotices();

  const schoolRoutes: MetadataRoute.Sitemap = schools.map((s) => ({
    url: `${SITE_URL}/directory/${s.slug}`,
    lastModified: s.lastVerified ? new Date(s.lastVerified) : now,
    changeFrequency: 'monthly',
    priority: 0.75
  }));

  const noticeRoutes: MetadataRoute.Sitemap = notices.map((n) => ({
    url: `${SITE_URL}/updates/${n.slug}`,
    lastModified: n.publishedAt ? new Date(n.publishedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.85
  }));

  const courseRoutes: MetadataRoute.Sitemap = COURSES_CATALOG.map((c) => ({
    url: `${SITE_URL}/courses/${c.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8
  }));

  const slugPart = (s: string) =>
    s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const seenState = new Set<string>();
  const stateHubRoutes: MetadataRoute.Sitemap = [];
  const districtCounts = new Map<string, number>();
  const seenDistrict = new Set<string>();
  const districtRoutes: MetadataRoute.Sitemap = [];

  for (const s of schools) {
    const st = slugPart(s.state);
    const dt = slugPart(s.district);
    if (!st || !dt) continue;
    if (!seenState.has(st)) {
      seenState.add(st);
      stateHubRoutes.push({
        url: `${SITE_URL}/jnv/${st}`,
        lastModified: s.lastVerified ? new Date(s.lastVerified) : now,
        changeFrequency: 'monthly',
        priority: 0.8
      });
    }
    const key = `${st}/${dt}`;
    districtCounts.set(key, (districtCounts.get(key) || 0) + 1);
    if (!seenDistrict.has(key)) {
      seenDistrict.add(key);
      districtRoutes.push({
        url: `${SITE_URL}/jnv/${key}`,
        lastModified: s.lastVerified ? new Date(s.lastVerified) : now,
        changeFrequency: 'monthly',
        priority: 0.72
      });
    }
  }

  const campusDetailRoutes: MetadataRoute.Sitemap = schools
    .filter((s) => (districtCounts.get(`${slugPart(s.state)}/${slugPart(s.district)}`) || 0) > 1)
    .map((s) => ({
      url: `${SITE_URL}/jnv/${slugPart(s.state)}/${slugPart(s.district)}/${s.slug}`,
      lastModified: s.lastVerified ? new Date(s.lastVerified) : now,
      changeFrequency: 'monthly',
      priority: 0.7
    }));

  return [
    ...staticRoutes,
    ...courseRoutes,
    ...schoolRoutes,
    ...stateHubRoutes,
    ...districtRoutes,
    ...campusDetailRoutes,
    ...noticeRoutes
  ];
}
