'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Global error digest:', error.digest || 'none');
  }, [error.digest]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          backgroundColor: '#090D16',
          color: '#F1F5F9',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        }}
      >
        <main
          style={{
            maxWidth: 480,
            width: '100%',
            padding: 32,
            borderRadius: 16,
            border: '1px solid rgba(148, 163, 184, 0.25)',
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            textAlign: 'center'
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              backgroundColor: 'rgba(248, 113, 113, 0.16)',
              color: '#f87171',
              marginBottom: 12
            }}
          >
            Unexpected Error
          </span>
          <h1 style={{ margin: '0 0 10px', fontSize: 24, fontWeight: 800 }}>
            Something went wrong
          </h1>
          <p style={{ margin: '0 0 18px', fontSize: 14, color: '#94A3B8', lineHeight: 1.5 }}>
            We hit a temporary issue loading this page. Please reload or return to the homepage.
          </p>
          {error.digest ? (
            <p style={{ margin: '0 0 18px', fontSize: 12, color: '#64748B', fontFamily: 'monospace' }}>
              Reference ID: {error.digest}
            </p>
          ) : null}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                padding: '10px 18px',
                borderRadius: 999,
                border: 'none',
                backgroundColor: '#22D3EE',
                color: '#061018',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer'
              }}
            >
              Reload Page
            </button>
            <a
              href="https://jnvtimes.in"
              style={{
                padding: '10px 18px',
                borderRadius: 999,
                border: '1px solid rgba(148, 163, 184, 0.35)',
                color: '#E2E8F0',
                fontWeight: 600,
                fontSize: 13,
                textDecoration: 'none'
              }}
            >
              Back to jnvtimes.in
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
