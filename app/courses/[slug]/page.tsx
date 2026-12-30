import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CourseDetailClient } from '../../../components/CourseDetailClient';
import { COURSES_CATALOG, getCourseBySlug } from '../../../data/courses-catalog';

export function generateStaticParams() {
  return COURSES_CATALOG.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) return { title: 'Course Not Found | JNV Times' };

  return {
    title: `${course.titleEn} | JNV Times Courses`,
    description: course.subtitleEn,
    alternates: { canonical: `https://jnvtimes.in/courses/${course.slug}` },
    openGraph: {
      type: 'website',
      url: `https://jnvtimes.in/courses/${course.slug}`,
      title: course.titleEn,
      description: course.subtitleEn,
      siteName: 'JNV Times',
      images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
    },
    twitter: { card: 'summary_large_image' }
  };
}

export default async function CourseDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.titleEn,
    description: course.subtitleEn,
    provider: {
      '@type': 'Organization',
      name: 'JNV Times',
      sameAs: 'https://jnvtimes.in'
    }
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container">
        <CourseDetailClient course={course} />
      </div>
    </main>
  );
}
