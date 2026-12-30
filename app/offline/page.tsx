'use client';

export default function OfflinePage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 480, textAlign: 'center' }}>
        <div className="panel-card glass" style={{ padding: 36, alignItems: 'center' }}>
          <span className="badge badge-amber">Offline Mode</span>
          <h1 className="page-title" style={{ fontSize: '1.8rem' }}>
            You&apos;re currently offline
          </h1>
          <p className="panel-desc">
            Reconnect to sync the latest JNVST notices, CBSE updates, and PYQ downloads. Saved checklists remain available locally.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Retry Connection
          </button>
        </div>
      </div>
    </main>
  );
}
