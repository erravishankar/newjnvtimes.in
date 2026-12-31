'use client';

import Link from 'next/link';
import { BellRing } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { JNV_LIVE_ALERTS } from '../data/jnv-alerts';

export function AlertTicker() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const items = [...JNV_LIVE_ALERTS, ...JNV_LIVE_ALERTS];

  return (
    <div
      role="region"
      aria-label={isHi ? 'ताज़ा JNVST अलर्ट' : 'Live JNVST alerts'}
      className="no-print border-b"
      style={{
        borderColor: 'var(--border-subtle)',
        background: 'var(--bg-canvas-alt)',
        overflow: 'hidden'
      }}
    >
      <div className="container flex items-center gap-3 py-2 text-xs">
        <span className="badge badge-amber shrink-0" style={{ gap: 4 }}>
          <BellRing size={11} />
          {isHi ? 'अलर्ट' : 'LIVE'}
        </span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="ticker-track">
            {items.map((a, idx) => (
              <Link
                key={`${a.id}-${idx}`}
                href={a.href}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap hover:underline"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span className="badge badge-new" style={{ padding: '2px 6px', fontSize: '0.62rem' }}>
                  {isHi ? a.badgeHi : a.badgeEn}
                </span>
                <span>{isHi ? a.textHi : a.textEn}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
