import type { Metadata } from 'next';
import { CommunityPortalView } from '../../components/CommunityPortalView';
import { PortalToolsStrip } from '../../components/PortalToolsStrip';
import { StudentProgressTracker } from '../../components/StudentProgressTracker';
import { COMMUNITY_MODULES } from '../../data/communityModules';
import { serializeSafeJsonLd } from '../../lib/jnv-schema';

export const metadata: Metadata = {
  title: { absolute: 'Student Portal — Roadmaps, Mocks, PYQs & Orders | JNV Times' },
  description:
    'Student Hub on jnvtimes.in: 27 competitive exam roadmaps, JNVST mock tests & OMR practice, previous year papers, orders & receipts, and study resources.',
  alternates: { canonical: 'https://jnvtimes.in/student' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/student',
    title: 'Student Portal | JNV Times',
    description: COMMUNITY_MODULES.student.description,
    siteName: 'JNV Times'
  }
};

export default function StudentPortalPage() {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jnvtimes.in/' },
      { '@type': 'ListItem', position: 2, name: 'Student Portal', item: 'https://jnvtimes.in/student' }
    ]
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(breadcrumbJsonLd) }}
      />
      <div className="container flex flex-col gap-8">
        <PortalToolsStrip variant="student" />
        <StudentProgressTracker />
        <CommunityPortalView module={COMMUNITY_MODULES.student} />
      </div>
    </main>
  );
}
