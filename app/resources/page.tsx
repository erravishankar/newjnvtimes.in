'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookOpen, ChevronDown, ExternalLink, RotateCcw } from 'lucide-react';
import { CURATED_RESOURCES } from '../../data/jnv-resources';
import { JNVST_EXAM_PATTERNS, JNVST_SYLLABUS } from '../../data/jnv-syllabus';
import { fetchResources, trackResourceDownload, type ResourceDoc } from '../../lib/firestore';
import { toDirectDownloadUrl } from '../../lib/fileUtils';
import { useBookmarks } from '../../components/SiteShell';
import { useLanguage } from '../components/LanguageProvider';
import { AdUnit } from '../../components/AdUnit';
import { PrepPapersTab } from '../../components/prep/PrepPapersTab';
import { PrepPyqQaTab } from '../../components/prep/PrepPyqQaTab';

interface UnifiedResource {
  id: string;
  titleEn: string;
  titleHi: string;
  classLevel: string;
  subject: string;
  examType: string;
  year: number;
  sourceLabel: string;
  url: string;
  description: string;
  isOfficial: boolean;
  downloadsCount?: number;
  firestoreId?: string;
}

export default function ResourcesPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const { isSaved, toggle } = useBookmarks();

  const [dbRows, setDbRows] = useState<ResourceDoc[]>([]);
  const [q, setQ] = useState('');
  const [cls, setCls] = useState('All');
  const [subject, setSubject] = useState('All');
  const [exam, setExam] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [activeGuide, setActiveGuide] = useState<'class6' | 'class9'>('class6');
  const [expandedSubject, setExpandedSubject] = useState<string>('');

  useEffect(() => {
    fetchResources()
      .then((rows) => {
        // Only merge real non-sample Firestore links so zero fake Drive URLs surface
        setDbRows(rows.filter((r) => r.fileUrl.startsWith('http') && !/Sample/i.test(r.fileUrl)));
      })
      .catch(() => {
        // Static curated official index still renders with zero errors
      });
  }, []);

  const allItems = useMemo<UnifiedResource[]>(() => {
    const curated: UnifiedResource[] = CURATED_RESOURCES.map((c) => ({
      id: c.id,
      titleEn: c.titleEn,
      titleHi: c.titleHi,
      classLevel: c.classLevel,
      subject: c.subject,
      examType: c.examType,
      year: c.year,
      sourceLabel: c.sourceLabel,
      url: c.url,
      description: isHi ? c.descriptionHi : c.descriptionEn,
      isOfficial: true
    }));

    const extras: UnifiedResource[] = dbRows.map((r) => ({
      id: r.id,
      titleEn: r.title,
      titleHi: r.title,
      classLevel: r.classLevel,
      subject: r.subject,
      examType: r.examType,
      year: r.year,
      sourceLabel: 'Community / Admin PDF',
      url: toDirectDownloadUrl(r.fileUrl),
      description: `${r.examType} · ${r.classLevel} · ${r.subject}`,
      isOfficial: false,
      downloadsCount: r.downloadsCount,
      firestoreId: r.id
    }));

    return [...curated, ...extras];
  }, [dbRows, isHi]);

  const subjects = useMemo(
    () => Array.from(new Set(allItems.map((i) => i.subject))).sort((a, b) => a.localeCompare(b)),
    [allItems]
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return allItems.filter((r) => {
      if (cls !== 'All' && r.classLevel !== cls) return false;
      if (subject !== 'All' && r.subject !== subject) return false;
      if (exam !== 'All' && r.examType !== exam) return false;
      if (savedOnly && !isSaved(r.id)) return false;
      if (
        query &&
        !`${r.titleEn} ${r.titleHi} ${r.subject} ${r.classLevel} ${r.examType} ${r.sourceLabel}`
          .toLowerCase()
          .includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [allItems, q, cls, subject, exam, savedOnly, isSaved]);

  const hasFilters = q.trim() !== '' || cls !== 'All' || subject !== 'All' || exam !== 'All' || savedOnly;
  const currentPattern =
    JNVST_EXAM_PATTERNS.find((g) => g.id === activeGuide) ?? JNVST_EXAM_PATTERNS[0];
  const currentSections = JNVST_SYLLABUS[currentPattern.id];

  const handleOpen = async (r: UnifiedResource) => {
    if (r.url.startsWith('http')) {
      window.open(r.url, '_blank', 'noopener,noreferrer');
    }
    if (r.firestoreId) {
      await trackResourceDownload(r.firestoreId);
    }
  };

  const resetFilters = () => {
    setQ('');
    setCls('All');
    setSubject('All');
    setExam('All');
    setSavedOnly(false);
  };

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">
            {isHi ? 'आधिकारिक PYQ और अध्ययन केंद्र' : 'Official PYQ & Study Vault'}
          </span>
          <h1 className="page-title">
            {isHi ? (
              <>
                संसाधन और <span className="text-gradient">JNVST पाठ्यक्रम</span>
              </>
            ) : (
              <>
                Resources &amp; <span className="text-gradient">Syllabus Vault</span>
              </>
            )}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'आधिकारिक NVS, NCERT, CBSE और DIKSHA पोर्टल से सत्यापित अध्ययन लिंक — कक्षा और विषय के अनुसार फ़िल्टर करें और बुकमार्क करें।'
              : 'Verified links strictly to official NVS, NCERT, CBSE, and DIKSHA portals — filter by class and subject, and save bookmarks locally.'}
          </p>
        </header>

        {/* Filters */}
        <section className="glass p-4" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              className="control-input lg:col-span-2"
              placeholder={isHi ? 'खोजें: गणित, विज्ञान, NCERT, CBSE…' : 'Search Maths, Science, NCERT, CBSE…'}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <select className="control-select" value={cls} onChange={(e) => setCls(e.target.value)}>
              {['All', '6th', '9th', '10th', '11th', '12th'].map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? (isHi ? 'सभी कक्षाएँ' : 'All Classes') : c}
                </option>
              ))}
            </select>
            <select className="control-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
              <option value="All">{isHi ? 'सभी विषय' : 'All Subjects'}</option>
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select className="control-select" value={exam} onChange={(e) => setExam(e.target.value)}>
              {['All', 'JNVST', 'NCERT', 'CBSE'].map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? (isHi ? 'सभी परीक्षाएँ' : 'All Portals') : t}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${savedOnly ? 'btn-amber' : 'btn-ghost'}`}
                onClick={() => setSavedOnly((v) => !v)}
              >
                <Bookmark size={14} fill={savedOnly ? 'currentColor' : 'none'} />
                {isHi ? 'सिर्फ बुकमार्क' : 'Bookmarked Only'}
              </button>
              {hasFilters ? (
                <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                  <RotateCcw size={14} />
                  {isHi ? 'रीसेट' : 'Reset'}
                </button>
              ) : null}
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {isHi ? `${filtered.length} संसाधन उपलब्ध` : `${filtered.length} resources shown`}
            </span>
          </div>
        </section>

        {/* Resource Cards */}
        <div className="updates-grid">
          {filtered.length ? (
            filtered.map((r) => (
              <article key={r.id} className="update-card glass glass-interactive">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`badge ${r.isOfficial ? 'badge-verified' : 'badge-amber'}`}>
                      {r.sourceLabel}
                    </span>
                    <span className="badge badge-new">{r.classLevel}</span>
                    <span className="badge badge-neutral">{r.year}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={isHi ? 'रिसोर्स बुकमार्क करें' : 'Bookmark resource'}
                    className="rounded-full p-2"
                    style={{ color: isSaved(r.id) ? 'var(--amber-text)' : 'var(--text-muted)' }}
                    onClick={() =>
                      toggle({
                        id: r.id,
                        title: isHi ? r.titleHi : r.titleEn,
                        meta: `${r.sourceLabel} · ${r.classLevel}`,
                        href: '/resources'
                      })
                    }
                  >
                    <Bookmark size={16} fill={isSaved(r.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <h2 className="update-title">{isHi ? r.titleHi : r.titleEn}</h2>
                <p className="update-summary">{r.description}</p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-subtle)' }}>{r.subject}</span>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleOpen(r)}>
                    {isHi ? 'आधिकारिक पोर्टल खोलें' : 'Open Official Link'}
                    <ExternalLink size={13} />
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">
              <p style={{ marginBottom: 10 }}>
                {savedOnly
                  ? isHi
                    ? 'अभी कोई संसाधन बुकमार्क नहीं किया गया है।'
                    : 'No bookmarked resources yet. Tap the bookmark icon on any card.'
                  : isHi
                    ? 'इन फ़िल्टर से कोई संसाधन नहीं मिला।'
                    : 'No resources match your filters.'}
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                {isHi ? 'सभी दिखाएँ' : 'Show All Resources'}
              </button>
            </div>
          )}
        </div>

        {/* Tabbed JNVST Class 6 & Class 9 Exam Pattern + Expandable Syllabus */}
        <section className="panel-card glass">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <span className="badge badge-new" style={{ width: 'fit-content', marginBottom: 8 }}>
                <BookOpen size={12} />
                {isHi ? 'परीक्षा पैटर्न व पाठ्यक्रम' : 'Exam Pattern & Syllabus'}
              </span>
              <h2 className="panel-title">
                {isHi ? currentPattern.titleHi : currentPattern.titleEn}
              </h2>
            </div>
            <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {JNVST_EXAM_PATTERNS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={activeGuide === p.id}
                  className={`btn btn-sm ${activeGuide === p.id ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => {
                    setActiveGuide(p.id);
                    setExpandedSubject('');
                  }}
                >
                  {p.id === 'class6'
                    ? isHi
                      ? 'कक्षा 6'
                      : 'Class 6'
                    : isHi
                      ? 'कक्षा 9'
                      : 'Class 9'}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-info-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
            <div className="modal-info-box">
              <span>{isHi ? 'कुल प्रश्न' : 'Total Questions'}</span>
              <strong>{currentPattern.totalQuestions}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'कुल अंक' : 'Total Marks'}</span>
              <strong>{currentPattern.totalMarks}</strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'अवधि' : 'Duration'}</span>
              <strong>
                {currentPattern.durationMinutes} {isHi ? 'मिनट' : 'mins'}
              </strong>
            </div>
            <div className="modal-info-box">
              <span>{isHi ? 'नेगेटिव मार्किंग' : 'Negative Marking'}</span>
              <strong>
                {isHi ? currentPattern.negativeMarkingHi : currentPattern.negativeMarkingEn}
              </strong>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {currentSections.map((sec, idx) => {
              const key = `${currentPattern.id}-${sec.subjectEn}`;
              const isOpen = expandedSubject ? expandedSubject === key : idx === 0;
              const topics = isHi ? sec.topicsHi : sec.topicsEn;
              return (
                <div
                  key={key}
                  className="modal-info-box"
                  style={{
                    padding: 0,
                    overflow: 'hidden',
                    borderColor: isOpen ? 'var(--border-glow)' : 'var(--border-subtle)'
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedSubject(isOpen ? '__none__' : key)}
                    className="flex w-full items-center justify-between gap-3 p-4 text-left"
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                      <strong>{isHi ? sec.subjectHi : sec.subjectEn}</strong>
                      <span className="badge badge-new">
                        {sec.questions} {isHi ? 'प्रश्न' : 'Q'} · {sec.marks} {isHi ? 'अंक' : 'M'}
                      </span>
                    </div>
                    <ChevronDown
                      size={17}
                      style={{
                        flexShrink: 0,
                        color: 'var(--cyan-text)',
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 180ms ease'
                      }}
                    />
                  </button>
                  {isOpen ? (
                    <ul
                      style={{
                        padding: '0 18px 16px 34px',
                        fontSize: '0.86rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.7,
                        listStyleType: 'disc'
                      }}
                    >
                      {topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <PrepPapersTab />

        <PrepPyqQaTab />

        <AdUnit slot="resources-vault-bottom" variant="banner" />
      </div>
    </main>
  );
}
