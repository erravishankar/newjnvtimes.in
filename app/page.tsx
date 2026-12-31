import { HomeClient } from '../components/HomeClient';
import { AlertTicker } from '../components/AlertTicker';
import { CURATED_RESOURCES } from '../data/jnv-resources';
import { fetchAlumni, fetchNotices } from '../lib/firestore';
import { getAllDirectorySchools, getDirectoryRegionSummaries } from '../lib/jnvDirectory';

export const revalidate = 300;

export default async function HomePage() {
  const [notices, alumni] = await Promise.all([fetchNotices(), fetchAlumni()]);
  const regionSummaries = getDirectoryRegionSummaries();
  const totalSchools = getAllDirectorySchools().length;

  return (
    <main className="page-shell">
      <AlertTicker />
      <HomeClient
        notices={notices}
        regionSummaries={regionSummaries}
        totalSchools={totalSchools}
        resourceCount={CURATED_RESOURCES.length}
        alumni={alumni}
      />
    </main>
  );
}
