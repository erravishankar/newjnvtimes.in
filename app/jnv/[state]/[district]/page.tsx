import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JnvDistrictView } from '../../../../components/JnvDistrictView';
import {
  CURRENT_SESSION_YEAR,
  getAllJnvSchools,
  getDistrictFaqs,
  getJnvSchoolByPath,
  getJnvSchoolsByDistrict,
  getNearbyDistrictSchools,
  isIndexableSchool
} from '../../../../data/jnv-schools';
import { getSchoolProfileOverride } from '../../../../data/jnv-supaul';
import { getBiharDistrictMeta } from '../../../../data/bihar-jnv-districts';
import { buildJnvJsonLd, serializeSafeJsonLd } from '../../../../lib/jnv-schema';

export const revalidate = 86400;

export function generateStaticParams() {
  const seen = new Set<string>();
  const params: { state: string; district: string }[] = [];
  for (const s of getAllJnvSchools()) {
    const key = `${s.stateSlug}/${s.districtSlug}`;
    if (!s.stateSlug || !s.districtSlug || seen.has(key)) continue;
    seen.add(key);
    params.push({ state: s.stateSlug, district: s.districtSlug });
  }
  return params;
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ state: string; district: string }>;
}): Promise<Metadata> {
  const { state, district } = await params;
  const school = getJnvSchoolByPath(state, district);
  if (!school) return { title: 'JNV District Not Found' };

  const profile = getSchoolProfileOverride(school.stateSlug, school.districtSlug);
  const canonical = `https://jnvtimes.in/jnv/${school.stateSlug}/${school.districtSlug}`;
  const title = `JNV ${school.district}, ${school.state} (${CURRENT_SESSION_YEAR}) – Eligibility & Cutoff, Address | JNVTimes`;
  const description = `${school.nameEn} (${school.nameHi}) under ${school.nvsRegion} NVS Region — ${CURRENT_SESSION_YEAR} Eligibility & Cutoff context, address/map card, document checklist & official NVS links.`;
  const indexable = Boolean(profile) || isIndexableSchool(school);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: 'website',
      url: canonical,
      title,
      description,
      siteName: 'JNV Times',
      images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
    },
    twitter: { card: 'summary_large_image' }
  };
}

export default async function DistrictJnvPage({
  params
}: {
  params: Promise<{ state: string; district: string }>;
}) {
  const { state, district } = await params;
  const school = getJnvSchoolByPath(state, district);
  if (!school) notFound();

  const siblings = getJnvSchoolsByDistrict(school.stateSlug, school.districtSlug);
  const biharMeta =
    school.stateSlug === 'bihar' ? getBiharDistrictMeta(school.districtSlug) : null;
  const fallbackNearby = getNearbyDistrictSchools(school, 6);
  const nearbyDistricts = biharMeta
    ? biharMeta.nearbySlugs
        .map((slug) => getJnvSchoolByPath('bihar', slug))
        .filter((s): s is NonNullable<typeof s> => Boolean(s))
    : fallbackNearby;
  const canonicalPath = `/jnv/${school.stateSlug}/${school.districtSlug}`;
  const canonical = `https://jnvtimes.in${canonicalPath}`;
  const profile = getSchoolProfileOverride(school.stateSlug, school.districtSlug);
  const faqs = profile ? profile.faqs : getDistrictFaqs(school);

  const [schoolSchema, faqSchema] = buildJnvJsonLd(
    {
      id: profile?.id ?? school.id,
      nameEn: school.nameEn,
      nameHi: school.nameHi,
      state: school.state,
      stateSlug: school.stateSlug,
      district: school.district,
      districtSlug: school.districtSlug,
      region: profile?.region ?? school.nvsRegion,
      affiliationNo: profile?.affiliationNo,
      establishedYear: profile?.establishedYear ?? school.establishmentYear,
      pinCode: profile?.pinCode ?? school.pincode,
      addressDisplay: profile?.addressDisplay,
      mapsQuery: profile?.mapsQuery ?? `Jawahar Navodaya Vidyalaya ${school.district} ${school.state}`,
      officialWebsiteUrl: profile ? profile.officialWebsiteUrl : school.officialPortalUrl,
      coordinates: school.coordinates,
      verificationStatus: profile?.verificationStatus ?? (school.verificationStatus === 'official-verified' ? 'verified' : 'needs-review'),
      lastVerifiedAt: profile?.lastVerifiedAt ?? school.lastVerified,
      faqs
    },
    canonical
  );

  const jsonLdString = serializeSafeJsonLd([schoolSchema, faqSchema]);

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString }}
      />
      <div className="container">
        <JnvDistrictView
          school={school}
          siblings={siblings}
          nearbyDistricts={nearbyDistricts}
          canonicalPath={canonicalPath}
          profile={profile}
        />
      </div>
    </main>
  );
}
