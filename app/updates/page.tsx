import Link from 'next/link';
import { fetchNotices } from '../../lib/firestore';
import { AdUnit } from '../../components/AdUnit';

export const revalidate = 300;

export default async function UpdatesListingPage() {
  const notices = await fetchNotices();

  return (
    <main className="page-shell">
      <div className="container">
        <h1 className="page-title">Notice Alert Hub</h1>
        <AdUnit slot="updates-top-infeed" variant="in-feed" />
        <div className="updates-grid" style={{ marginTop: 20 }}>
          {notices.length ? (
            notices.map((n) => (
              <Link key={n.slug} href={`/updates/${n.slug}`} className="update-card glass">
                <span className="badge badge-neutral">{n.category}</span>
                <h2 className="update-title">{n.title}</h2>
                <p className="update-summary">{n.summary}</p>
              </Link>
            ))
          ) : (
            <div className="empty-state">No notices available right now. Check back shortly.</div>
          )}
        </div>
      </div>
    </main>
  );
}
