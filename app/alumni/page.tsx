import type { Metadata } from 'next';
import Link from 'next/link';
import { AlumniDirectoryClient } from '../../components/AlumniDirectoryClient';
import { CommunityPortalView } from '../../components/CommunityPortalView';
import { COMMUNITY_MODULES } from '../../data/communityModules';
import { serializeSafeJsonLd } from '../../lib/jnv-schema';

export const metadata: Metadata = {
  title: { absolute: 'Alumni Portal — JNV Network, Mentorship & Success Stories | JNV Times' },
  description:
    'JNV Alumni Network on jnvtimes.in: mentorship signup, batch directory across all 8 NVS regions, success stories, and career & competitive exam guidance.',
  alternates: { canonical: 'https://jnvtimes.in/alumni' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/alumni',
    title: 'Alumni Portal | JNV Times',
    description: COMMUNITY_MODULES.alumni.description,
    siteName: 'JNV Times'
  }
};

export default function AlumniPage() {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jnvtimes.in/' },
      { '@type': 'ListItem', position: 2, name: 'Alumni Portal', item: 'https://jnvtimes.in/alumni' }
    ]
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(breadcrumbJsonLd) }}
      />
      <div className="container flex flex-col gap-8">
        <CommunityPortalView module={COMMUNITY_MODULES.alumni} />

        {/* Featured Success Stories & Mentorship Callout */}
        <section className="panel-card glass flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Featured Navodayan Success Stories</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Explore alumni journeys across IAS/IPS, IIT/AIIMS, Defence, Academia, and Entrepreneurship.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/alumni/stories" className="btn btn-primary btn-sm min-h-[44px]">
              View Success Stories
            </Link>
            <Link href="/login?next=/alumni" className="btn btn-ghost btn-sm min-h-[44px]">
              Mentor Sign In
            </Link>
          </div>
        </section>

        <AlumniDirectoryClient />
      </div>
    </main>
  );
}
