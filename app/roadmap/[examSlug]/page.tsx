import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RoadmapDetailClient } from '../../../components/RoadmapDetailClient';
import { EXAM_ROADMAPS, getRoadmapBySlug } from '../../../data/examRoadmaps';
import { serializeSafeJsonLd } from '../../../lib/jnv-schema';
import { getRoadmapRecommendations } from '../../../lib/roadmapRecommendations';

type Params = Promise<{ examSlug: string }>;

export function generateStaticParams() {
  return EXAM_ROADMAPS.map((exam) => ({ examSlug: exam.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { examSlug } = await params;
  const exam = getRoadmapBySlug(examSlug);
  if (!exam) {
    return {
      title: { absolute: 'Roadmap Not Found | JNV Times' },
      robots: { index: false, follow: false }
    };
  }

  const canonicalUrl = `https://jnvtimes.in/roadmap/${exam.slug}`;
  return {
    title: { absolute: `${exam.name} Preparation Roadmap | JNV Times` },
    description: `${exam.name} (${exam.category}) stage-by-stage preparation roadmap, eligibility, exam pattern, key subjects, and recommended resources.`,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title: `${exam.name} Preparation Roadmap | JNV Times`,
      description: exam.shortDesc,
      siteName: 'JNV Times'
    }
  };
}

export default async function ExamRoadmapDetailPage({ params }: { params: Params }) {
  const { examSlug } = await params;
  const exam = getRoadmapBySlug(examSlug);
  if (!exam) {
    notFound();
  }

  const canonicalUrl = `https://jnvtimes.in/roadmap/${exam.slug}`;
  const { courses: recommendedCourses, affiliateBooks, teachersAndSites } =
    getRoadmapRecommendations(exam);
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jnvtimes.in/' },
      { '@type': 'ListItem', position: 2, name: 'Exam Roadmaps', item: 'https://jnvtimes.in/roadmap' },
      { '@type': 'ListItem', position: 3, name: exam.name, item: canonicalUrl }
    ]
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(breadcrumbJsonLd) }}
      />
      <RoadmapDetailClient
        exam={exam}
        recommendedCourses={recommendedCourses}
        affiliateBooks={affiliateBooks}
        teachersAndSites={teachersAndSites}
      />
    </main>
  );
}
