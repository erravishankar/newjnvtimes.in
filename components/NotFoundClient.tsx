'use client';

import Link from 'next/link';
import { useLanguage } from '../app/components/LanguageProvider';

export function NotFoundClient() {
  const { t } = useLanguage();

  return (
    <div className="container" style={{ maxWidth: 520, textAlign: 'center' }}>
      <div className="panel-card glass" style={{ padding: 36, alignItems: 'center' }}>
        <span className="badge badge-amber">{t('notfound.badge')}</span>
        <h1 className="page-title" style={{ fontSize: '2.2rem' }}>
          {t('notfound.title')}
        </h1>
        <p className="panel-desc">{t('notfound.desc')}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          <Link href="/" className="btn btn-primary btn-sm">
            {t('nav.home')}
          </Link>
          <Link href="/directory" className="btn btn-ghost btn-sm">
            {t('nav.directory')}
          </Link>
          <Link href="/updates" className="btn btn-ghost btn-sm">
            {t('nav.updates')}
          </Link>
        </div>
      </div>
    </div>
  );
}
