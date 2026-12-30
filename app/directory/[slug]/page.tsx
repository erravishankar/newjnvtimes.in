import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchSchoolBySlug } from '../../../lib/firestore';

const SITE_URL = 'https://jnvtimes.in';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const school = await fetchSchoolBySlug(slug);

  if (!school) {
    return {
      title: 'School Not Found | JNV Times',
      robots: { index: false, follow: false }
    };
  }

  const title = `${school.name} (${school.district}, ${school.state}) — JNV Profile | JNV Times`;
  const description = school.summary.slice(0, 160);
  const url = `${SITE_URL}/directory/${school.slug}`;
  const ogImage = school.imageUrl?.startsWith('http') ? school.imageUrl : `${SITE_URL}/assets/og-image.svg`;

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
      images: [{ url: ogImage, width: 1200, height: 630, alt: school.name }]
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
  const school = await fetchSchoolBySlug(slug);
  if (!school) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: school.name,
    description: school.summary,
    url: `${SITE_URL}/directory/${school.slug}`,
    foundingDate: String(school.establishedYear),
    sameAs: school.website,
    address: {
      '@type': 'PostalAddress',
      addressLocality: school.district,
      addressRegion: school.state,
      addressCountry: 'IN'
    }
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="container article-body glass">
        <h1>{school.name}</h1>
        <p>{school.summary}</p>
        <p>
          <strong>District:</strong> {school.district} · <strong>State:</strong> {school.state} ·{' '}
          <strong>Region:</strong> {school.region} RO · <strong>Established:</strong>{' '}
          {school.establishedYear}
        </p>
      </article>
    </main>
  );
}
