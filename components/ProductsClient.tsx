'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Layers, Printer, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { PRODUCTS_CATALOG } from '../data/footer-modules';

const CATEGORIES = ['All', 'AI', 'Prep', 'Directory', 'Tools'] as const;

export function ProductsClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS_CATALOG.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return `${item.titleEn} ${item.titleHi} ${item.summaryEn} ${item.summaryHi} ${item.targetEn}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, category]);

  const askNavo = (prompt: string) => {
    window.dispatchEvent(new CustomEvent('jnvtimes:ask-navo', { detail: { question: prompt } }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <Layers size={12} />
          {isHi ? 'JNV Times उत्पाद सुइट' : 'JNV Times Product Suite'}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              छात्रों के लिए निःशुल्क <span className="text-gradient">डिजिटल उत्पाद</span>
            </>
          ) : (
            <>
              Free Digital <span className="text-gradient">Products</span> for Navodayans
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'नवो (AI साथी), JNVST तैयारी हब, OMR + गलती नोटबुक, 652-विद्यालय डायरेक्टरी, ट्रैकर और दैनिक क्विज़ — सब ऑफ़लाइन-फ्रेंडली व 100% निःशुल्क।'
            : 'Explore Navo AI, JNVST Prep Hub, OMR & Mistake Notebook, the 652-school Directory, Exam Tracker, and Daily Quiz—all fast, bilingual, and free.'}
        </p>
      </header>

      <div className="no-print glass flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-ghost'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex items-center">
            <Search size={14} className="pointer-events-none absolute left-3" style={{ color: 'var(--text-subtle)' }} />
            <input
              type="search"
              className="control-input"
              style={{ paddingLeft: 32, minWidth: 210 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? 'उत्पाद खोजें…' : 'Search products…'}
            />
          </label>
          <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
            <Printer size={13} />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="empty-state">
            {isHi ? 'कोई उत्पाद नहीं मिला।' : 'No products matched your filter.'}
          </div>
        ) : (
          filtered.map((item) => (
            <article key={item.id} className="panel-card glass flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="badge badge-new">{item.category}</span>
                  <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                    {isHi ? item.targetHi : item.targetEn}
                  </span>
                </div>
                <h2 className="text-lg font-bold">{isHi ? item.titleHi : item.titleEn}</h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? item.summaryHi : item.summaryEn}
                </p>
                <ul className="mt-1 flex flex-col gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {(isHi ? item.featuresHi : item.featuresEn).map((f) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
                <span className="mt-1 text-[11px] font-semibold" style={{ color: 'var(--verified)' }}>
                  {isHi ? item.offlineStatusHi : item.offlineStatusEn}
                </span>
              </div>

              <div className="no-print flex flex-wrap gap-2 pt-2">
                <Link href={item.href} className="btn btn-primary btn-sm">
                  {isHi ? 'खोलें' : 'Open'} <ArrowRight size={13} />
                </Link>
                <button
                  type="button"
                  onClick={() => askNavo(isHi ? item.askPromptHi : item.askPromptEn)}
                  className="btn btn-ghost btn-sm"
                >
                  <Sparkles size={13} />
                  {isHi ? 'नवो से पूछें' : 'Ask Navo'}
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
