import { NextResponse } from 'next/server';
import { fetchNotices } from '../../lib/firestore';

const SITE_URL = 'https://jnvtimes.in';

export const revalidate = 300;

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const notices = (await fetchNotices())
    .slice()
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 20);

  const itemsXml = notices
    .map((n) => {
      const link = `${SITE_URL}/updates/${encodeURIComponent(n.slug)}`;
      const pubDate = n.publishedAt ? new Date(n.publishedAt).toUTCString() : new Date().toUTCString();
      return `    <item>
      <title>${escapeXml(n.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <category>${escapeXml(n.category)}</category>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(n.summary)}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>JNV Times — Latest Notices &amp; JNVST Updates</title>
    <link>${SITE_URL}/updates</link>
    <description>Latest JNVST admissions, lateral entry, CBSE results, and campus news from jnvtimes.in.</description>
    <language>en-in</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
    }
  });
}
