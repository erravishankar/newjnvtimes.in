'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('JNV Times route error:', error);
  }, [error]);

  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 520, textAlign: 'center' }}>
        <div className="panel-card glass" style={{ padding: 36, alignItems: 'center' }}>
          <span className="badge badge-urgent">Something Went Wrong</span>
          <h1 className="page-title" style={{ fontSize: '1.85rem' }}>
            Unable to load this page
          </h1>
          <p className="panel-desc">
            A temporary error occurred while fetching data. Please retry or return to the homepage.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => reset()}>
              Try Again
            </button>
            <Link href="/" className="btn btn-ghost btn-sm">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
