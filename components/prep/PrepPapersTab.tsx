'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bookmark, ExternalLink, FileText, PlayCircle, UploadCloud } from 'lucide-react';
import { useLanguage } from '../../app/components/LanguageProvider';
import { JNVST_PAPERS, type JnvstPaperItem } from '../../data/jnvst-papers';

const PAPER_BM_KEY = 'jnvtimes-papers-bookmarks-v1';

interface PrepPapersTabProps {
  onPracticeClick?: (classLevel: '6' | '9') => void;
}

export function PrepPapersTab({ onPracticeClick }: PrepPapersTabProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [cls, setCls] = useState<'All' | '6' | '9'>('All');
  const [type, setType] = useState<'All' | JnvstPaperItem['type']>('All');
  const [language, setLanguage] = useState<'All' | 'EN' | 'HI'>('All');
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PAPER_BM_KEY) || '[]');
      if (Array.isArray(saved)) setSavedIds(saved);
    } catch {
      // ignore
    }
  }, []);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(PAPER_BM_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filtered = useMemo(() => {
    return JNVST_PAPERS.filter((p) => {
      if (cls !== 'All' && p.classLevel !== cls) return false;
      if (type !== 'All' && p.type !== type) return false;
      if (language !== 'All' && p.language !== 'Bilingual' && p.language !== language) return false;
      return true;
    });
  }, [cls, type, language]);

  const typeLabel = (t: JnvstPaperItem['type']) => {
    if (t === 'pyq') return isHi ? 'पिछला प्रश्न पत्र' : 'Previous Year';
    if (t === 'sample') return isHi ? 'सैंपल पेपर' : 'Sample Paper';
    return isHi ? 'उत्तर कुंजी / OMR' : 'Answer Key / OMR';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <section className="glass flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="panel-title">
            <FileText size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
            {isHi ? 'पिछले प्रश्न पत्र एवं सैंपल पेपर संग्रह' : 'Sample Papers & PYQ Archive'}
          </h2>
          <span className="badge badge-new">
            {isHi ? `${filtered.length} पेपर` : `${filtered.length} papers`}
          </span>
        </div>

        {/* Class Filter */}
        <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(['All', '6', '9'] as const).map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={cls === c}
              onClick={() => setCls(c)}
              className={`btn btn-sm ${cls === c ? 'btn-primary' : 'btn-ghost'}`}
            >
              {c === 'All'
                ? isHi
                  ? 'सभी कक्षाएँ'
                  : 'All Classes'
                : isHi
                  ? `कक्षा ${c}`
                  : `Class ${c}`}
            </button>
          ))}
        </div>

        {/* Type Filter */}
        <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(
            [
              ['All', isHi ? 'सभी प्रकार' : 'All Types'],
              ['pyq', isHi ? 'पिछले वर्ष' : 'Previous Year'],
              ['sample', isHi ? 'सैंपल पेपर' : 'Sample Paper'],
              ['answer-key', isHi ? 'उत्तर कुंजी / OMR' : 'Answer Key']
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              role="tab"
              aria-selected={type === val}
              onClick={() => setType(val)}
              className={`btn btn-sm ${type === val ? 'btn-amber' : 'btn-ghost'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Language Filter */}
        <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(
            [
              ['All', isHi ? 'सभी भाषाएँ' : 'All Languages'],
              ['EN', isHi ? 'अंग्रेज़ी' : 'English'],
              ['HI', isHi ? 'हिंदी' : 'Hindi']
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              role="tab"
              aria-selected={language === val}
              onClick={() => setLanguage(val)}
              className={`btn btn-sm ${language === val ? 'btn-primary' : 'btn-ghost'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <div className="updates-grid">
        {filtered.length ? (
          filtered.map((paper) => {
            const isSaved = savedIds.includes(paper.id);
            return (
              <article key={paper.id} className="update-card glass glass-interactive">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="badge badge-new">
                      {isHi ? `कक्षा ${paper.classLevel}` : `Class ${paper.classLevel}`}
                    </span>
                    <span className="badge badge-amber">{typeLabel(paper.type)}</span>
                    <span className="badge badge-neutral">{paper.year}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={isHi ? 'पेपर बुकमार्क करें' : 'Bookmark paper'}
                    onClick={() => toggleSave(paper.id)}
                    className="rounded-full p-2"
                    style={{ color: isSaved ? 'var(--amber-text)' : 'var(--text-muted)' }}
                  >
                    <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <h3 className="update-title">
                  {isHi ? paper.titleHi : paper.titleEn}
                </h3>
                <p className="update-summary">
                  {isHi ? paper.highlightsHi : paper.highlightsEn}
                </p>

                <div className="flex flex-wrap gap-2 text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                  <span className="badge badge-neutral">
                    {paper.questions} {isHi ? 'प्रश्न' : 'Qs'} · {paper.marks} {isHi ? 'अंक' : 'M'} ·{' '}
                    {paper.durationMinutes} {isHi ? 'मिनट' : 'min'}
                  </span>
                  <span className="badge badge-neutral">{paper.language}</span>
                </div>
                <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                  {isHi ? paper.sourceLabelHi : paper.sourceLabelEn}
                </span>

                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  {onPracticeClick ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm flex-1"
                      onClick={() => onPracticeClick(paper.classLevel)}
                    >
                      <PlayCircle size={14} />
                      {isHi ? 'अभी अभ्यास करें' : 'Practice Now'}
                    </button>
                  ) : (
                    <Link href="/jnvst-prep" className="btn btn-primary btn-sm flex-1">
                      <PlayCircle size={14} />
                      {isHi ? 'अभी अभ्यास करें' : 'Practice Now'}
                    </Link>
                  )}

                  {paper.url ? (
                    <a
                      href={paper.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm flex-1"
                    >
                      {isHi ? 'देखें / डाउनलोड' : 'View / Download'}
                      <ExternalLink size={13} />
                    </a>
                  ) : (
                    <span
                      className="badge badge-neutral flex-1 justify-center py-2 text-[11px]"
                      style={{ textTransform: 'none' }}
                    >
                      <UploadCloud size={13} />
                      {isHi ? '/admin में PDF अपलोड करें' : 'Upload PDF in /admin'}
                    </span>
                  )}
                </div>
              </article>
            );
          })
        ) : (
          <div className="empty-state">
            {isHi
              ? 'इस फ़िल्टर से कोई प्रश्न पत्र नहीं मिला।'
              : 'No papers match your selected filters.'}
          </div>
        )}
      </div>
    </div>
  );
}
