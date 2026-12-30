import type { Metadata } from 'next';
import { AdUnit } from '../../components/AdUnit';
import { DirectoryExplorer } from '../../components/DirectoryExplorer';
import { getAllDirectorySchools, getDirectoryRegionSummaries } from '../../lib/jnvDirectory';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Navodaya Explorer — 650+ JNV Schools Directory | JNV Times',
  description:
    'Search and filter all 650 Jawahar Navodaya Vidyalayas across India by NVS Region, State, and District. Fast, mobile-first directory with verified NVS links.',
  alternates: { canonical: 'https://jnvtimes.in/directory' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/directory',
    title: 'Navodaya Explorer — 650+ JNV Schools Directory | JNV Times',
    description:
      'Browse all 650 Jawahar Navodaya Vidyalayas across 8 NVS Regions with instant filtering and official reference links.',
    siteName: 'JNV Times',
    images: [{ url: 'https://jnvtimes.in/assets/og-image.svg', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' }
};

export default function DirectoryListingPage() {
  const totalCount = getAllDirectorySchools().length;
  const regionSummaries = getDirectoryRegionSummaries();

  return (
    <main className="page-shell">
      <div className="container">
        <DirectoryExplorer totalCount={totalCount} regionSummaries={regionSummaries} />
        <div style={{ marginTop: 28 }}>
          <AdUnit slot="directory-bottom-banner" variant="banner" />
        </div>
      </div>
    </main>
  );
}
