'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Clock, RotateCcw, Search } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { estimateReadingTimeMinutes, formatLocalizedDate, pickField } from '../lib/i18n';
import type { NoticeDoc } from '../lib/firestore';

const FILTER_PILLS = [
  { id: 'All', en: 'All', hi: 'सभी' },
  { id: 'JNVST', en: 'JNVST', hi: 'JNVST' },
  { id: 'Admissions', en: 'Admissions', hi: 'प्रवेश' },
  { id: 'Results', en: 'Results', hi: 'परिणाम' },
  { id: 'Admit Card', en: 'Admit Card', hi: 'प्रवेश पत्र' },
  { id: 'Scholarships', en: 'Scholarships', hi: 'छात्रवृत्ति' },
  { id: 'Circulars', en: 'Circulars', hi: 'परिपत्र' },
  { id: 'Campus News', en: 'Campus News', hi: 'कैंपस समाचार' }
];

export function UpdatesClient({ notices }: { notices: NoticeDoc[] }) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [pill, setPill] = useState('All');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return notices.filter((n) => {
      const hay = `${n.title} ${n.titleHi || ''} ${n.summary} ${n.summaryHi || ''} ${n.content} ${n.category} ${n.priority}`.toLowerCase();
      if (pill !== 'All') {
        const matchCat = n.category.toLowerCase() === pill.toLowerCase();
        const matchKeyword = hay.includes(pill.toLowerCase());
        if (!matchCat && !matchKeyword) return false;
      }
      if (query && !hay.includes(query)) return false;
      return true;
    });
  }, [notices, pill, q]);

  const hasFilters = pill !== 'All' || q.trim() !== '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          {isHi ? 'ताज़ा सूचना केंद्र' : 'Notice Alert Hub'}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              लाइव <span className="text-gradient">अपडेट्स व नोटिस</span>
            </>
          ) : (
            <>
              Live <span className="text-gradient">Updates &amp; Notices</span>
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'JNVST प्रवेश, परिणाम, प्रवेश पत्र, छात्रवृत्ति, परिपत्र और कैंपस समाचार — तेज़ खोज और प्रिंट-फ्रेंडली लेख।'
            : 'Filter JNVST admissions, results, admit cards, scholarships, circulars, and campus news with instant keyword search.'}
        </p>
      </header>

      <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {FILTER_PILLS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={pill === p.id}
            onClick={() => setPill(p.id)}
            className={`btn btn-sm ${pill === p.id ? 'btn-primary' : 'btn-ghost'}`}
          >
            {isHi ? p.hi : p.en}
          </button>
        ))}
      </div>

      <div className="glass flex flex-wrap items-center gap-3 p-3.5">
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-subtle)',
              pointerEvents: 'none'
            }}
          />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={isHi ? 'नोटिस या कीवर्ड खोजें…' : 'Search notices, admit card, CBSE…'}
            className="control-input"
            style={{ paddingLeft: 36 }}
          />
        </div>
        {hasFilters ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setPill('All');
              setQ('');
            }}
          >
            <RotateCcw size={14} />
            {isHi ? 'रीसेट' : 'Reset'}
          </button>
        ) : null}
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {isHi ? `${filtered.length} नोटिस` : `${filtered.length} notices`}
        </span>
      </div>

      <div className="updates-grid">
        {filtered.length ? (
          filtered.map((n) => {
            const readMins = estimateReadingTimeMinutes(`${n.summary} ${n.content}`);
            return (
              <Link
                key={n.slug}
                href={`/updates/${n.slug}`}
                className="update-card glass glass-interactive"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {n.isPinned ? (
                      <span className="badge badge-amber">{isHi ? 'पिन' : 'Pinned'}</span>
                    ) : null}
                    <span
                      className={`badge ${
                        n.priority === 'Urgent'
                          ? 'badge-urgent'
                          : n.priority === 'Verified'
                            ? 'badge-verified'
                            : 'badge-new'
                      }`}
                    >
                      {n.priority}
                    </span>
                    <span className="badge badge-neutral">{pickField(n.category, n.categoryHi, lang)}</span>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 text-[11px]"
                    style={{ color: 'var(--text-subtle)' }}
                  >
                    <Clock size={12} /> {readMins} {isHi ? 'मिनट' : 'min'}
                  </span>
                </div>
                <h2 className="update-title">{pickField(n.title, n.titleHi, lang)}</h2>
                <p className="update-summary">{pickField(n.summary, n.summaryHi, lang)}</p>
                {n.publishedAt ? (
                  <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                    {formatLocalizedDate(n.publishedAt, lang)}
                  </span>
                ) : null}
              </Link>
            );
          })
        ) : (
          <div className="empty-state">
            <p style={{ marginBottom: 10 }}>
              {isHi
                ? 'इस श्रेणी या खोज शब्द से कोई नोटिस नहीं मिला।'
                : 'No notices match this filter or search keyword.'}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setPill('All');
                setQ('');
              }}
            >
              {isHi ? 'सभी नोटिस दिखाएँ' : 'Show All Notices'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
