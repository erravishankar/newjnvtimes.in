import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { UpdatesClient } from '../../components/UpdatesClient';
import { fetchNotices } from '../../lib/firestore';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Latest JNVST Updates, Results & Circulars | JNV Times',
  description:
    'Browse categorized JNVST admission updates, lateral entry notices, CBSE results, admit card alerts, scholarships, and campus news on jnvtimes.in.',
  alternates: { canonical: 'https://jnvtimes.in/updates' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/updates',
    title: 'Latest JNVST Updates & Notices | JNV Times',
    description:
      'Categorized JNVST notices, results, admit card alerts, and campus updates.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default async function UpdatesListingPage() {
  const notices = await fetchNotices();

  return (
    <main className="page-shell">
      <div className="container">
        <UpdatesClient notices={notices} />
        <div style={{ marginTop: 28 }}>
          <AdUnit slot="updates-top-infeed" variant="in-feed" />
        </div>
      </div>
    </main>
  );
}
