'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useLanguage } from './components/LanguageProvider';

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error('JNV Times route error:', error);
  }, [error]);

  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 520, textAlign: 'center' }}>
        <div className="panel-card glass" style={{ padding: 36, alignItems: 'center' }}>
          <span className="badge badge-urgent">{t('error.badge')}</span>
          <h1 className="page-title" style={{ fontSize: '1.85rem' }}>
            {t('error.title')}
          </h1>
          <p className="panel-desc">{t('error.desc')}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => reset()}>
              {t('error.retry')}
            </button>
            <Link href="/" className="btn btn-ghost btn-sm">
              {t('error.home')}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
