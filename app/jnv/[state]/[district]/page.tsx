import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SchoolProfileView } from '../../../../components/SchoolProfileView';
import { getAllDirectorySchools } from '../../../../lib/jnvDirectory';

function slugPart(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateStaticParams() {
  const seen = new Set<string>();
  const params: { state: string; district: string }[] = [];
  for (const s of getAllDirectorySchools()) {
    const state = slugPart(s.state);
    const district = slugPart(s.district);
    const key = `${state}/${district}`;
    if (!state || !district || seen.has(key)) continue;
    seen.add(key);
    params.push({ state, district });
  }
  return params;
}

function findSchool(stateSlug: string, districtSlug: string) {
  return getAllDirectorySchools().find(
    (s) => slugPart(s.state) === stateSlug && slugPart(s.district) === districtSlug
  );
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ state: string; district: string }>;
}): Promise<Metadata> {
  const { state, district } = await params;
  const school = findSchool(state, district);
  if (!school) return { title: 'JNV District Not Found' };

  const canonical = `https://jnvtimes.in/jnv/${state}/${district}`;
  return {
    title: `${school.nameEn} (${school.district}, ${school.state})`,
    description: `${school.nameEn} under ${school.region} NVS Region — district summary, campus highlights, admission links, and verified reference portal.`,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      url: canonical,
      title: `${school.nameEn} — ${school.state}`,
      description: `Explore ${school.nameEn} (${school.region} RO): highlights, official NVS links, and JNVST quick tools.`,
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
  const school = findSchool(state, district);
  if (!school) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['School', 'EducationalOrganization'],
    name: school.nameEn,
    alternateName: school.nameHi,
    url: `https://jnvtimes.in/jnv/${state}/${district}`
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container">
        <SchoolProfileView school={school} tips={[]} />
      </div>
    </main>
  );
}
