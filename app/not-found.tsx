import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 520, textAlign: 'center' }}>
        <div className="panel-card glass" style={{ padding: 36, alignItems: 'center' }}>
          <span className="badge badge-amber">404 · Not Found</span>
          <h1 className="page-title" style={{ fontSize: '2.2rem' }}>
            Page not found
          </h1>
          <p className="panel-desc">
            The JNV Times page you are looking for may have moved or the URL slug may be misspelled.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <Link href="/" className="btn btn-primary btn-sm">
              Home
            </Link>
            <Link href="/directory" className="btn btn-ghost btn-sm">
              JNV Directory
            </Link>
            <Link href="/updates" className="btn btn-ghost btn-sm">
              Notice Hub
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
