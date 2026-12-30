import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdUnit } from '../../../components/AdUnit';
import { NoticeDetailClient } from '../../../components/NoticeDetailClient';
import { fetchNoticeBySlug } from '../../../lib/firestore';

const SITE_URL = 'https://jnvtimes.in';
export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const notice = await fetchNoticeBySlug(slug);

  if (!notice) {
    return {
      title: 'Notice Not Found | JNV Times',
      robots: { index: false, follow: false }
    };
  }

  const title = `${notice.title}`;
  const description = notice.summary.slice(0, 160);
  const url = `${SITE_URL}/updates/${notice.slug}`;
  const ogImage = `${SITE_URL}/assets/og-image.svg`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      siteName: 'JNV Times',
      publishedTime: notice.publishedAt,
      section: notice.category,
      images: [{ url: ogImage, width: 1200, height: 630, alt: notice.title }]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage]
    }
  };
}

export default async function NoticeDetailPage({ params }: Props) {
  const { slug } = await params;
  const notice = await fetchNoticeBySlug(slug);
  if (!notice) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: notice.title,
    description: notice.summary,
    datePublished: notice.publishedAt,
    dateModified: notice.publishedAt,
    articleSection: notice.category,
    mainEntityOfPage: `${SITE_URL}/updates/${notice.slug}`,
    author: { '@type': 'Organization', name: 'JNV Times' },
    publisher: {
      '@type': 'Organization',
      name: 'JNV Times',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/favicon.svg` }
    }
  };

  const paragraphs = notice.content
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container" style={{ maxWidth: 920 }}>
        <NoticeDetailClient notice={notice} paragraphs={paragraphs} />
        <div style={{ marginTop: 24 }}>
          <AdUnit slot="notice-detail-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
