import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JnvDistrictView } from '../../../../../components/JnvDistrictView';
import {
  buildGoogleMapsUrl,
  getAllJnvSchools,
  getDistrictFaqs,
  getJnvSchoolByPath,
  getJnvSchoolsByDistrict,
  getNearbyDistrictSchools
} from '../../../../../data/jnv-schools';

export const revalidate = 86400;

export function generateStaticParams() {
  const counts = new Map<string, number>();
  const schools = getAllJnvSchools();
  for (const s of schools) {
    const k = `${s.stateSlug}/${s.districtSlug}`;
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  return schools
    .filter((s) => (counts.get(`${s.stateSlug}/${s.districtSlug}`) || 0) > 1)
    .map((s) => ({
      state: s.stateSlug,
      district: s.districtSlug,
      slug: s.slug
    }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ state: string; district: string; slug: string }>;
}): Promise<Metadata> {
  const { state, district, slug } = await params;
  const school = getJnvSchoolByPath(state, district, slug);
  if (!school) return { title: 'JNV Campus Not Found' };

  const canonical = `https://jnvtimes.in/jnv/${school.stateSlug}/${school.districtSlug}/${school.slug}`;
  const title = `JNV ${school.district}, ${school.state} (${school.nameEn}) – Admission, Cutoff, Address & Contact | JNVTimes`;
  const description = `${school.nameEn} (${school.nameHi}) under ${school.nvsRegion} NVS Region — JNVST admission snapshot, cutoff context, address/map card, document checklist & official NVS links.`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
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

export default async function DistrictCampusDetailPage({
  params
}: {
  params: Promise<{ state: string; district: string; slug: string }>;
}) {
  const { state, district, slug } = await params;
  const school = getJnvSchoolByPath(state, district, slug);
  if (!school) notFound();

  const siblings = getJnvSchoolsByDistrict(school.stateSlug, school.districtSlug);
  const nearbyDistricts = getNearbyDistrictSchools(school, 6);
  const canonicalPath = `/jnv/${school.stateSlug}/${school.districtSlug}/${school.slug}`;
  const canonical = `https://jnvtimes.in${canonicalPath}`;
  const faqs = getDistrictFaqs(school);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['School', 'EducationalOrganization'],
        name: school.nameEn,
        alternateName: school.nameHi,
        url: canonical,
        sameAs: [school.officialPortalUrl, buildGoogleMapsUrl(school)],
        address: {
          '@type': 'PostalAddress',
          addressLocality: school.district,
          addressRegion: school.state,
          ...(school.pincode ? { postalCode: school.pincode } : {}),
          addressCountry: 'IN'
        },
        ...(school.establishmentYear ? { foundingDate: String(school.establishmentYear) } : {})
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.qEn,
          acceptedAnswer: { '@type': 'Answer', text: f.aEn }
        }))
      }
    ]
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container">
        <JnvDistrictView
          school={school}
          siblings={siblings}
          nearbyDistricts={nearbyDistricts}
          canonicalPath={canonicalPath}
        />
      </div>
    </main>
  );
}
