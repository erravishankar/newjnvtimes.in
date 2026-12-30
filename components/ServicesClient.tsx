'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, ExternalLink, Printer, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { SERVICES_CATALOG } from '../data/footer-modules';

const CATEGORIES = ['All', 'Learning', 'Ecosystem', 'Support', 'Ops'] as const;

export function ServicesClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICES_CATALOG.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return `${item.titleEn} ${item.titleHi} ${item.summaryEn} ${item.summaryHi} ${item.deliveryEn}`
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
        <span className="badge badge-amber w-fit">
          <Compass size={12} />
          {isHi ? 'निःशुल्क सामुदायिक सेवाएँ' : 'Free Community Services'}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              JNV <span className="text-gradient">सेवाएँ व इकोसिस्टम</span> संसाधन
            </>
          ) : (
            <>
              Platform <span className="text-gradient">Services</span> &amp; Ecosystem Guides
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'प्रिंटेबल गाइड, दक्षिणा फाउंडेशन संदर्भ (स्वतंत्र सूचना), द्विभाषी FAQ, मॉडरेटेड पूर्व छात्र अनुभव, कैश डायग्नोस्टिक्स और लाइव RSS फ़ीड।'
            : 'Printable guides, independent Dakshana ecosystem reference, bilingual FAQs, moderated alumni notes, cache diagnostics, and live RSS syndication.'}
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
              placeholder={isHi ? 'सेवा खोजें…' : 'Search services…'}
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
            {isHi ? 'कोई सेवा नहीं मिली।' : 'No services matched your filter.'}
          </div>
        ) : (
          filtered.map((item) => (
            <article key={item.id} className="panel-card glass flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="badge badge-amber">{item.category}</span>
                </div>
                <h2 className="text-lg font-bold">{isHi ? item.titleHi : item.titleEn}</h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? item.summaryHi : item.summaryEn}
                </p>
                <div className="modal-info-box text-xs">
                  <span>{isHi ? 'उपलब्धता' : 'Delivery Mode'}</span>
                  <strong>{isHi ? item.deliveryHi : item.deliveryEn}</strong>
                </div>
                <p className="text-[11px]" style={{ color: 'var(--verified)' }}>
                  {isHi ? item.sparkNoteHi : item.sparkNoteEn}
                </p>
              </div>

              <div className="no-print flex flex-wrap gap-2 pt-2">
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                    {isHi ? 'फ़ीड खोलें' : 'Open'} <ExternalLink size={13} />
                  </a>
                ) : (
                  <Link href={item.href} className="btn btn-primary btn-sm">
                    {isHi ? 'देखें' : 'Explore'} <ArrowRight size={13} />
                  </Link>
                )}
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
