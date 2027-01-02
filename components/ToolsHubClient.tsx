'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, Sparkles, Wrench } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  TOOLS_CATALOG,
  TOOL_CATEGORIES,
  type ToolCategoryId
} from '../data/toolsCatalog';

export function ToolsHubClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [activeCat, setActiveCat] = useState<'all' | ToolCategoryId>('all');
  const [query, setQuery] = useState('');

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOL_CATEGORIES.filter((cat) => activeCat === 'all' || cat.id === activeCat)
      .map((cat) => ({
        ...cat,
        items: TOOLS_CATALOG.filter((tool) => {
          if (tool.category !== cat.id) return false;
          if (!q) return true;
          return (
            tool.titleEn.toLowerCase().includes(q) ||
            tool.titleHi.toLowerCase().includes(q) ||
            tool.descEn.toLowerCase().includes(q) ||
            tool.descHi.toLowerCase().includes(q)
          );
        })
      }))
      .filter((g) => g.items.length > 0);
  }, [activeCat, query]);

  return (
    <div className="flex flex-col gap-6">
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit inline-flex items-center gap-1">
          <Wrench size={12} /> {isHi ? '10 निःशुल्क परीक्षा टूल्स · 100% ब्राउज़र आधारित' : '10 Free Exam Tools · 100% Browser-Based'}
        </span>
        <h1 className="page-title">
          {isHi ? 'JNVTimes एंटरप्राइज़ टूल्स हब' : 'JNVTimes Enterprise Exam Tools Hub'}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'JNVST, SSC, BPSC, NEET/JEE छात्रों और शिक्षकों के लिए तेज़, सुरक्षित व दैनिक उपयोग के सभी टूल्स।'
            : 'Fast, privacy-first browser utilities built for JNVST, SSC, BPSC, NEET/JEE students and teachers.'}
        </p>
      </header>

      <section className="panel-card glass flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCat('all')}
              className={`btn btn-sm ${activeCat === 'all' ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? 'सभी टूल्स (10)' : 'All Tools (10)'}
            </button>
            {TOOL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`btn btn-sm ${activeCat === cat.id ? 'btn-primary' : 'btn-ghost'}`}
              >
                {isHi ? cat.titleHi : cat.titleEn}
              </button>
            ))}
          </div>

          <label className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? 'टूल खोजें...' : 'Search tools...'}
              className="control-input pl-8 text-sm w-full"
            />
          </label>
        </div>
      </section>

      {filteredGroups.map((group) => (
        <section key={group.id} className="flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-extrabold">{isHi ? group.titleHi : group.titleEn}</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {isHi ? group.subtitleHi : group.subtitleEn}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((tool) => (
              <Link
                key={tool.id}
                href={tool.href}
                className="panel-card glass flex flex-col justify-between gap-3 transition hover:brightness-110"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold" style={{ color: 'var(--text-main)' }}>
                      {isHi ? tool.titleHi : tool.titleEn}
                    </span>
                    {tool.badge ? (
                      <span className="badge badge-new text-[10px] shrink-0 inline-flex items-center gap-1">
                        <Sparkles size={10} /> {tool.badge}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {isHi ? tool.descHi : tool.descEn}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold" style={{ color: 'var(--cyan-text)' }}>
                  <span>{isHi ? 'टूल खोलें' : 'Open Tool'}</span>
                  <ArrowRight size={13} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
