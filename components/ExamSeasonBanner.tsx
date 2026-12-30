'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BellRing, ExternalLink, X } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { EXAM_SEASON_BANNER } from '../data/exam-season-banner';

const DISMISS_KEY = 'jnvtimes-exam-banner-dismissed-v1';

interface ExamSeasonBannerProps {
  compact?: boolean;
  onNavigate?: () => void;
}

export function ExamSeasonBanner({ compact = false, onNavigate }: ExamSeasonBannerProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DISMISS_KEY);
      setDismissed(saved === EXAM_SEASON_BANNER.id);
    } catch {
      setDismissed(false);
    }
  }, []);

  if (!EXAM_SEASON_BANNER.enabled || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, EXAM_SEASON_BANNER.id);
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="status"
      className={`no-print flex flex-col gap-2 rounded-2xl border ${compact ? 'px-3 py-2 text-[11px]' : 'p-4 text-xs'}`}
      style={{
        borderColor: 'var(--border-amber)',
        background: 'var(--amber-soft)',
        color: 'var(--text-primary)'
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 leading-relaxed">
          <span className="badge badge-amber" style={{ gap: 4 }}>
            <BellRing size={11} />
            {isHi ? EXAM_SEASON_BANNER.badgeHi : EXAM_SEASON_BANNER.badgeEn}
          </span>
          <span>{isHi ? EXAM_SEASON_BANNER.messageHi : EXAM_SEASON_BANNER.messageEn}</span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={isHi ? 'सूचना बंद करें' : 'Dismiss exam-season notice'}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border"
          style={{ borderColor: 'var(--border-amber)', color: 'var(--text-muted)' }}
        >
          <X size={12} />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {EXAM_SEASON_BANNER.links.map((ln) =>
          ln.external ? (
            <a
              key={ln.href}
              href={ln.href}
              target="_blank"
              rel="noopener noreferrer"
              className="badge badge-new"
              style={{ textTransform: 'none', gap: 4 }}
            >
              {isHi ? ln.labelHi : ln.labelEn}
              <ExternalLink size={10} />
            </a>
          ) : (
            <Link
              key={ln.href}
              href={ln.href}
              onClick={onNavigate}
              className="badge badge-new"
              style={{ textTransform: 'none' }}
            >
              {isHi ? ln.labelHi : ln.labelEn}
            </Link>
          )
        )}
      </div>
    </div>
  );
}
