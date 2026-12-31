'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Archive, Bell, ChevronDown, ChevronUp, ExternalLink, Pin, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { trackFunnelEvent } from '../lib/analytics';
import type { NoticeItem, SupaulNoticeCategory } from '../data/jnv-supaul-notices';

interface JnvSupaulNoticesProps {
  items: NoticeItem[];
}

const ARCHIVE_THRESHOLD_DAYS = 60;

const CATEGORY_TABS: Array<{ id: 'all' | SupaulNoticeCategory; en: string; hi: string }> = [
  { id: 'all', en: 'All', hi: 'सभी' },
  { id: 'admission', en: 'Admission', hi: 'प्रवेश' },
  { id: 'admit-card', en: 'Admit Card', hi: 'एडमिट कार्ड' },
  { id: 'result', en: 'Result', hi: 'परिणाम' },
  { id: 'recruitment', en: 'Recruitment', hi: 'भर्ती' }
];

function isSafeHttpsUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !parsed.hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
}

export function JnvSupaulNotices({ items }: JnvSupaulNoticesProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [category, setCategory] = useState<'all' | SupaulNoticeCategory>('all');
  const [showArchive, setShowArchive] = useState(false);

  // Reference anchor date for deterministic freshness grouping across SSR/client hydration
  const referenceMs = useMemo(() => new Date('2026-12-31T00:00:00Z').getTime(), []);

  const { activeList, archivedList } = useMemo(() => {
    const filtered =
      category === 'all' ? items : items.filter((n) => n.category === category);
    const sorted = [...filtered].sort((a, b) => {
      const pinDiff = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
      if (pinDiff !== 0) return pinDiff;
      return b.publishedAt.localeCompare(a.publishedAt);
    });

    const active: NoticeItem[] = [];
    const archived: NoticeItem[] = [];
    for (const item of sorted) {
      const ts = new Date(item.publishedAt).getTime();
      const ageDays = Number.isNaN(ts) ? 0 : Math.floor((referenceMs - ts) / 86_400_000);
      if (!item.isPinned && ageDays > ARCHIVE_THRESHOLD_DAYS) {
        archived.push(item);
      } else {
        active.push(item);
      }
    }
    return { activeList: active, archivedList: archived };
  }, [category, items, referenceMs]);

  const renderNotice = (n: NoticeItem, isArchived = false) => {
    const safeUrl = isSafeHttpsUrl(n.officialUrl) ? n.officialUrl : null;
    const ts = new Date(n.publishedAt).getTime();
    const isFresh = !Number.isNaN(ts) && (referenceMs - ts) / 86_400_000 <= 14;

    return (
      <article
        key={n.id}
        className="flex flex-col gap-2 rounded-xl p-4 sm:flex-row sm:items-start sm:justify-between"
        style={{
          border: `1px solid ${n.isPinned ? 'rgba(0, 240, 255, 0.4)' : 'var(--border)'}`,
          background: isArchived ? 'rgba(255,255,255,0.01)' : 'rgba(255,255,255,0.025)',
          opacity: isArchived ? 0.85 : 1
        }}
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {n.isPinned && (
              <span className="badge badge-new inline-flex items-center gap-1 text-[10px]">
                <Pin size={10} /> {isHi ? 'पिन किया गया' : 'Pinned'}
              </span>
            )}
            {isFresh && !isArchived && (
              <span className="badge badge-verified text-[10px]">
                {isHi ? 'नवीनतम' : 'Recent'}
              </span>
            )}
            <span className="badge badge-neutral uppercase text-[10px]">{n.category}</span>
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {n.publishedAt}
            </span>
          </div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {isHi ? n.titleHi : n.titleEn}
          </h3>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {isHi ? n.summaryHi : n.summaryEn}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackFunnelEvent('notice_click', { category: n.category, pinned: Boolean(n.isPinned) })}
              className="btn btn-ghost btn-sm min-h-[44px]"
            >
              {isHi ? 'आधिकारिक लिंक' : 'Official Link'} <ExternalLink size={12} />
            </a>
          )}
        </div>
      </article>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={isHi ? 'सूचना श्रेणियाँ' : 'Notice categories'}>
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.id)}
                className={`btn btn-sm min-h-[44px] ${active ? 'btn-primary' : 'btn-ghost'}`}
              >
                {isHi ? tab.hi : tab.en}
              </button>
            );
          })}
        </div>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {activeList.length + archivedList.length} {isHi ? 'सूचनाएँ' : 'notices'}
        </span>
      </div>

      {/* Active Notices */}
      {activeList.length === 0 && archivedList.length === 0 ? (
        <div
          className="rounded-xl p-6 text-center text-sm"
          style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
        >
          <p style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? 'इस श्रेणी में अभी कोई सक्रिय सूचना नहीं है। आधिकारिक अपडेट हेतु NVS पोर्टल देखें।'
              : 'No active notices in this category yet. Check the official NVS portal for live circulars.'}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <a href="https://navodaya.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              Navodaya Vidyalaya Samiti <ExternalLink size={12} />
            </a>
            <Link href="/alerts" className="btn btn-ghost btn-sm">
              <Bell size={13} /> {isHi ? 'अलर्ट सब्सक्राइब करें' : 'Subscribe to Alerts'}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {activeList.map((n) => renderNotice(n, false))}
        </div>
      )}

      {/* Collapsible Archive */}
      {archivedList.length > 0 && (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            aria-expanded={showArchive}
            onClick={() => setShowArchive((v) => !v)}
            className="btn btn-ghost btn-sm w-fit min-h-[44px]"
          >
            <Archive size={14} />
            {isHi
              ? `पुराने परिपत्र / पुरालेख (${archivedList.length})`
              : `Older / Archived Circulars (${archivedList.length})`}
            {showArchive ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {showArchive && (
            <div className="grid gap-2.5">
              {archivedList.map((n) => renderNotice(n, true))}
            </div>
          )}
        </div>
      )}

      {/* Footer CTA */}
      <footer
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 no-print"
        style={{ border: '1px solid var(--border)', background: 'rgba(0, 240, 255, 0.04)' }}
      >
        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {isHi
            ? 'अंतिम तिथियाँ हमेशा आधिकारिक नवोदय विद्यालय समिति पोर्टल से सत्यापित करें।'
            : 'Always verify final deadlines on the official Navodaya Vidyalaya Samiti portal.'}
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="https://navodaya.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm min-h-[44px]">
            Navodaya Vidyalaya Samiti <ExternalLink size={12} />
          </a>
          <Link href="/alerts?state=bihar" className="btn btn-primary btn-sm min-h-[44px]">
            <Bell size={13} /> {isHi ? 'अलर्ट सब्सक्राइब करें' : 'Subscribe to Alerts'}
          </Link>
          <Link href="/e-jnv?school=bihar-supaul&tab=notices" className="btn btn-ghost btn-sm min-h-[44px]">
            <Sparkles size={13} /> {isHi ? 'नवो से पूछें' : 'Ask e-JNV Tutor'}
          </Link>
        </div>
      </footer>
    </div>
  );
}
