import type { Metadata } from 'next';
import { CommunityPortalView } from '../../components/CommunityPortalView';
import { COMMUNITY_MODULES } from '../../data/communityModules';
import { serializeSafeJsonLd } from '../../lib/jnv-schema';

export const metadata: Metadata = {
  title: { absolute: 'Teacher Portal — Lesson Plans, Question Bank & Teaching Exams | JNV Times' },
  description:
    'Teacher Hub on jnvtimes.in: lesson plans, JNVST question bank, syllabus tracker, CTET/Bihar STET/BPSC TRE guides, and resource submissions.',
  alternates: { canonical: 'https://jnvtimes.in/teacher' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/teacher',
    title: 'Teacher Portal | JNV Times',
    description: COMMUNITY_MODULES.teacher.description,
    siteName: 'JNV Times'
  }
};

export default function TeacherPortalPage() {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jnvtimes.in/' },
      { '@type': 'ListItem', position: 2, name: 'Teacher Portal', item: 'https://jnvtimes.in/teacher' }
    ]
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(breadcrumbJsonLd) }}
      />
      <div className="container">
        <CommunityPortalView module={COMMUNITY_MODULES.teacher} />
      </div>
    </main>
  );
}
