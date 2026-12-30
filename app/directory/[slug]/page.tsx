import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdUnit } from '../../../components/AdUnit';
import { SchoolProfileView } from '../../../components/SchoolProfileView';
import { fetchSchoolBySlug, fetchSubmissions } from '../../../lib/firestore';
import { getDirectorySchoolBySlug, type JnvDirectoryEntry } from '../../../lib/jnvDirectory';

const SITE_URL = 'https://jnvtimes.in';
export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

async function resolveSchool(slug: string): Promise<{
  entry: JnvDirectoryEntry;
  extraSummary: string | null;
  highlights: string[];
  imageUrl?: string;
} | null> {
  const staticEntry = getDirectorySchoolBySlug(slug);
  const firestoreEntry = await fetchSchoolBySlug(slug);

  if (staticEntry) {
    return {
      entry: staticEntry,
      extraSummary: firestoreEntry?.summary ?? null,
      highlights: firestoreEntry?.highlights ?? [],
      imageUrl: firestoreEntry?.imageUrl
    };
  }

  if (firestoreEntry) {
    return {
      entry: {
        id: firestoreEntry.slug,
        slug: firestoreEntry.slug,
        nameEn: firestoreEntry.name,
        nameHi: `जवाहर नवोदय विद्यालय, ${firestoreEntry.district}`,
        state: firestoreEntry.state,
        district: firestoreEntry.district,
        region: firestoreEntry.region,
        establishedYear: firestoreEntry.establishedYear ?? null,
        stream: null,
        status: 'active',
        sourceUrl: firestoreEntry.website,
        officialWebsite: /navodaya\.gov\.in/i.test(firestoreEntry.website)
          ? firestoreEntry.website
          : null,
        lastVerified: '2026-12-30'
      },
      extraSummary: firestoreEntry.summary,
      highlights: firestoreEntry.highlights ?? [],
      imageUrl: firestoreEntry.imageUrl
    };
  }

  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await resolveSchool(slug);

  if (!resolved) {
    return {
      title: 'School Not Found | JNV Times',
      robots: { index: false, follow: false }
    };
  }

  const { entry, extraSummary, imageUrl } = resolved;
  const title = `${entry.nameEn} (${entry.district}, ${entry.state}) — JNV Profile`;
  const description = (
    extraSummary ||
    `${entry.nameEn} in ${entry.district}, ${entry.state} under ${entry.region} NVS Regional Office. Official links, JNVST tracker, PYQs, and senior tips.`
  ).slice(0, 160);
  const url = `${SITE_URL}/directory/${entry.slug}`;
  const ogImage = imageUrl?.startsWith('http') ? imageUrl : `${SITE_URL}/assets/og-image.svg`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: 'JNV Times',
      images: [{ url: ogImage, width: 1200, height: 630, alt: entry.nameEn }]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage]
    }
  };
}

export default async function SchoolProfilePage({ params }: Props) {
  const { slug } = await params;
  const resolved = await resolveSchool(slug);
  if (!resolved) notFound();

  const { entry, extraSummary, highlights } = resolved;

  // Match approved community tips by school name or district (case-insensitive)
  const allSubmissions = await fetchSubmissions();
  const matchKeys = [
    entry.nameEn.toLowerCase(),
    `jnv ${entry.district}`.toLowerCase(),
    entry.district.toLowerCase()
  ];
  const tips = allSubmissions.filter((sub) => {
    if (sub.status !== 'approved') return false;
    const schoolLower = (sub.schoolName || '').toLowerCase().trim();
    return matchKeys.some((k) => k.length >= 4 && (schoolLower === k || schoolLower.includes(k)));
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['School', 'EducationalOrganization'],
    name: entry.nameEn,
    alternateName: entry.nameHi,
    description:
      extraSummary ||
      `${entry.nameEn} is a residential Jawahar Navodaya Vidyalaya in ${entry.district}, ${entry.state} under ${entry.region} RO.`,
    url: `${SITE_URL}/directory/${entry.slug}`,
    ...(entry.establishedYear ? { foundingDate: String(entry.establishedYear) } : {}),
    sameAs: entry.officialWebsite ?? entry.sourceUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: entry.district,
      addressRegion: entry.state,
      addressCountry: 'IN'
    }
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container" style={{ maxWidth: 960 }}>
        <SchoolProfileView
          school={entry}
          extraSummary={extraSummary}
          highlights={highlights}
          tips={tips}
        />
        <div style={{ marginTop: 24 }}>
          <AdUnit slot="school-profile-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
