import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JnvStateHubClient } from '../../../components/JnvStateHubClient';
import {
  CURRENT_SESSION_YEAR,
  getAllJnvStates,
  getJnvSchoolsByState
} from '../../../data/jnv-schools';

export const revalidate = 86400;

export function generateStaticParams() {
  // `/jnv/bihar` is served by its dedicated hub-and-spoke page
  return getAllJnvStates()
    .filter((st) => st.stateSlug !== 'bihar')
    .map((st) => ({ state: st.stateSlug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ state: string }>;
}): Promise<Metadata> {
  const { state } = await params;
  const stateSummary = getAllJnvStates().find((s) => s.stateSlug === state);
  if (!stateSummary) return { title: 'JNV State Hub Not Found' };

  const canonical = `https://jnvtimes.in/jnv/${stateSummary.stateSlug}`;
  const title = `JNV Schools in ${stateSummary.stateName} (${CURRENT_SESSION_YEAR}) – Eligibility & Cutoff | JNVTimes`;
  const description = `Browse all ${stateSummary.count} Jawahar Navodaya Vidyalayas (JNVs) in ${stateSummary.stateName} (${stateSummary.regions.join(', ')} RO). ${CURRENT_SESSION_YEAR} Eligibility & Cutoff guides, maps & documents.`;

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

export default async function StateJnvHubPage({
  params
}: {
  params: Promise<{ state: string }>;
}) {
  const { state } = await params;
  const allStates = getAllJnvStates();
  const stateSummary = allStates.find((s) => s.stateSlug === state);
  if (!stateSummary) notFound();

  const schools = getJnvSchoolsByState(stateSummary.stateSlug);
  const otherStates = allStates.filter((s) => s.stateSlug !== stateSummary.stateSlug);
  const canonical = `https://jnvtimes.in/jnv/${stateSummary.stateSlug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `Jawahar Navodaya Vidyalayas in ${stateSummary.stateName}`,
        url: canonical,
        numberOfItems: schools.length
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jnvtimes.in/' },
          { '@type': 'ListItem', position: 2, name: 'Directory', item: 'https://jnvtimes.in/directory' },
          { '@type': 'ListItem', position: 3, name: stateSummary.stateName, item: canonical }
        ]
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
        <JnvStateHubClient
          stateSummary={stateSummary}
          schools={schools}
          otherStates={otherStates}
        />
      </div>
    </main>
  );
}
