import Link from 'next/link';
import { fetchSchools } from '../../lib/firestore';
import { AdUnit } from '../../components/AdUnit';

export const revalidate = 300;

export default async function DirectoryListingPage() {
  const schools = await fetchSchools();

  return (
    <main className="page-shell">
      <div className="container">
        <h1 className="page-title">Navodaya Explorer</h1>
        <AdUnit slot="directory-top-banner" variant="banner" />
        <div className="schools-grid" style={{ marginTop: 20 }}>
          {schools.length ? (
            schools.map((s) => (
              <Link key={s.slug} href={`/directory/${s.slug}`} className="school-card glass">
                <h2 className="school-name">{s.name}</h2>
                <p className="school-loc">
                  {s.district}, {s.state} · {s.region} RO
                </p>
              </Link>
            ))
          ) : (
            <div className="empty-state">No schools loaded yet. Configure Firestore env keys to populate directory.</div>
          )}
        </div>
      </div>
    </main>
  );
}
