'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../app/components/LanguageProvider';
import { pickField } from '../lib/i18n';
import { CURATED_RESOURCES } from '../data/jnv-resources';
import { sampleNotices, sampleSchools } from '../lib/seedData';

interface PaletteItem {
  id: string;
  group: 'actions' | 'notices' | 'schools' | 'resources';
  title: string;
  meta: string;
  href: string;
}

const LABELS = {
  en: {
    placeholder: 'Search notices, JNV schools, PYQs, or jump to a page…',
    actions: 'Quick Jump',
    notices: 'Notices',
    schools: 'JNV Schools',
    resources: 'Study Resources',
    empty: 'No matching results. Try "Jaipur", "LEST", or "Maths".',
    goTracker: 'Go to JNVST Exam Tracker',
    goResources: 'Go to Smart PYQ & Study Vault',
    goDirectory: 'Go to Navodaya Explorer',
    goUpdates: 'Go to Notice Alert Hub',
    goContribute: 'Go to Submit Campus News',
    hint: '↑↓ Navigate · ↵ Open · Esc Close'
  },
  hi: {
    placeholder: 'नोटिस, JNV स्कूल, PYQ या पेज खोजें…',
    actions: 'त्वरित नेविगेशन',
    notices: 'नोटिस',
    schools: 'JNV स्कूल',
    resources: 'स्टडी संसाधन',
    empty: 'कोई परिणाम नहीं मिला। "Jaipur", "LEST" या "Maths" आज़माएं।',
    goTracker: 'JNVST एग्ज़ाम ट्रैकर खोलें',
    goResources: 'PYQ और स्टडी वॉल्ट खोलें',
    goDirectory: 'नवोदय एक्सप्लोरर खोलें',
    goUpdates: 'नोटिस अलर्ट हब खोलें',
    goContribute: 'कैंपस न्यूज़ भेजें',
    hint: '↑↓ चुनें · ↵ खोलें · Esc बंद करें'
  }
} as const;

export function CommandPalette() {
  const router = useRouter();
  const { lang } = useLanguage();
  const copy = LABELS[lang];

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('jnvtimes:open-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('jnvtimes:open-palette', onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      { id: 'act-tracker', group: 'actions', title: copy.goTracker, meta: '/tracker', href: '/tracker' },
      { id: 'act-resources', group: 'actions', title: copy.goResources, meta: '/resources', href: '/resources' },
      { id: 'act-directory', group: 'actions', title: copy.goDirectory, meta: '/directory', href: '/directory' },
      { id: 'act-updates', group: 'actions', title: copy.goUpdates, meta: '/updates', href: '/updates' },
      { id: 'act-contribute', group: 'actions', title: copy.goContribute, meta: '/contribute', href: '/contribute' }
    ];

    const notices: PaletteItem[] = sampleNotices.map((n) => ({
      id: `n-${n.slug}`,
      group: 'notices',
      title: pickField(n.title, n.titleHi, lang),
      meta: `${n.category} · ${n.priority}`,
      href: `/updates/${n.slug}`
    }));

    const schools: PaletteItem[] = sampleSchools.map((s) => ({
      id: `s-${s.slug}`,
      group: 'schools',
      title: s.name,
      meta: `${s.district}, ${s.state} · ${s.region}`,
      href: `/directory/${s.slug}`
    }));

    const resources: PaletteItem[] = CURATED_RESOURCES.map((r) => ({
      id: `r-${r.id}`,
      group: 'resources',
      title: pickField(r.titleEn, r.titleHi, lang),
      meta: `${r.examType} · ${r.classLevel} · ${r.subject}`,
      href: '/resources'
    }));

    const q = query.trim().toLowerCase();
    const all = [...actions, ...notices, ...schools, ...resources];
    if (!q) return [...actions, ...notices.slice(0, 3), ...schools.slice(0, 3)];
    return all
      .filter((item) => `${item.title} ${item.meta}`.toLowerCase().includes(q))
      .slice(0, 14);
  }, [copy, lang, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const go = (item: PaletteItem) => {
    setOpen(false);
    router.push(item.href);
  };

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="cmd-panel glass">
        <div className="cmd-input-row">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            className="cmd-input"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => Math.min(i + 1, Math.max(0, items.length - 1)));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => Math.max(i - 1, 0));
              } else if (e.key === 'Enter' && items[activeIndex]) {
                e.preventDefault();
                go(items[activeIndex]);
              }
            }}
          />
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setOpen(false)}
          >
            Esc
          </button>
        </div>

        <div className="cmd-results" role="listbox">
          {items.length ? (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                className={`cmd-item ${idx === activeIndex ? 'active' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => go(item)}
              >
                <div className="search-result-main">
                  <div className="search-result-title">{item.title}</div>
                  <div className="search-result-meta">{item.meta}</div>
                </div>
                <span className="badge badge-neutral">{copy[item.group]}</span>
              </button>
            ))
          ) : (
            <div className="search-empty">{copy.empty}</div>
          )}
        </div>

        <div className="cmd-footer">{copy.hint}</div>
      </div>
    </div>
  );
}
