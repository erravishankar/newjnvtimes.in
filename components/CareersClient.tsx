'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bookmark, Briefcase, Compass, ExternalLink, HeartHandshake, Printer, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { CAREERS_ROLES } from '../data/footer-modules';
import { POST_JNV_CAREER_GOALS, type CareerStage } from '../data/jnv-careers-scope';

const DEPTS = ['All', 'Editorial', 'Content', 'Moderation', 'Mentorship', 'Engineering'] as const;
const STAGES: ('All' | CareerStage)[] = ['All', 'After Class 10', 'After Class 12', 'After UG/PG'];
const SAVED_GOALS_KEY = 'jnvtimes-saved-careers-v1';
const MAX_SAVED_GOALS = 20;

export function CareersClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [query, setQuery] = useState('');
  const [dept, setDept] = useState<(typeof DEPTS)[number]>('All');
  const [stage, setStage] = useState<'All' | CareerStage>('All');
  const [goalQuery, setGoalQuery] = useState('');
  const [savedGoals, setSavedGoals] = useState<string[]>([]);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(SAVED_GOALS_KEY) || '[]');
      if (Array.isArray(s)) setSavedGoals(s.slice(0, MAX_SAVED_GOALS));
    } catch {
      // ignore
    }
  }, []);

  const toggleGoal = (slug: string) => {
    setSavedGoals((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((x) => x !== slug)
        : [slug, ...prev].slice(0, MAX_SAVED_GOALS);
      try {
        localStorage.setItem(SAVED_GOALS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filteredGoals = useMemo(() => {
    const q = goalQuery.trim().toLowerCase();
    return POST_JNV_CAREER_GOALS.filter((g) => {
      if (stage !== 'All' && g.stage !== stage) return false;
      if (!q) return true;
      return `${g.domainEn} ${g.domainHi} ${g.titleEn} ${g.titleHi} ${g.exams.join(' ')}`.toLowerCase().includes(q);
    });
  }, [stage, goalQuery]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAREERS_ROLES.filter((role) => {
      if (dept !== 'All' && role.department !== dept) return false;
      if (!q) return true;
      return `${role.titleEn} ${role.titleHi} ${role.summaryEn} ${role.summaryHi} ${role.department}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, dept]);

  const askNavo = (prompt: string) => {
    window.dispatchEvent(new CustomEvent('jnvtimes:ask-navo', { detail: { question: prompt } }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <Briefcase size={12} />
          {isHi ? 'स्वैच्छिक भूमिकाएँ व योगदान' : 'Community Careers & Open Roles'}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              JNV Times <span className="text-gradient">टीम व योगदान</span> से जुड़ें
            </>
          ) : (
            <>
              Build <span className="text-gradient">JNV Times</span> Together
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'संपादकीय, PYQ क्यूरेटर, द्विभाषी समीक्षक, मॉडरेशन, पूर्व छात्र मेंटरशिप और वेब एक्सेसिबिलिटी की स्वैच्छिक सामुदायिक भूमिकाएँ।'
            : 'Open volunteer roles across Editorial, PYQ Curation, Bilingual Review, Content Moderation, Alumni Mentorship, and Web Accessibility.'}
        </p>
      </header>

      <div className="eligibility-result verify text-xs leading-relaxed">
        <strong>
          {isHi ? 'पारदर्शिता सूचना (वेतन / संपर्क)' : 'Transparency Notice'}
        </strong>
        <span>
          {isHi
            ? 'सभी वर्तमान भूमिकाएँ स्वैच्छिक सामुदायिक योगदान (अवैतनिक) हैं। हम कोई काल्पनिक वेतन, फर्जी पद या व्यक्तिगत संपर्क नंबर प्रकाशित नहीं करते।'
            : 'All current listings are unpaid volunteer/community roles supporting rural Navodayan students. We do not publish fabricated salaries, stipends, or private contact details.'}
        </span>
      </div>

      <div className="no-print glass flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          {DEPTS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDept(d)}
              className={`btn btn-sm ${dept === d ? 'btn-primary' : 'btn-ghost'}`}
            >
              {d}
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
              placeholder={isHi ? 'भूमिका खोजें…' : 'Search roles…'}
            />
          </label>
          <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
            <Printer size={13} />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="empty-state">
            {isHi ? 'कोई भूमिका नहीं मिली।' : 'No roles matched your filter.'}
          </div>
        ) : (
          filtered.map((role) => (
            <article key={role.id} className="panel-card glass flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-new">{role.department}</span>
                  <span className="badge badge-amber">{isHi ? role.commitmentHi : role.commitmentEn}</span>
                </div>
                <h2 className="text-lg font-bold">{isHi ? role.titleHi : role.titleEn}</h2>
                <p className="text-xs font-semibold" style={{ color: 'var(--verified)' }}>
                  {isHi ? role.compensationHi : role.compensationEn}
                </p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? role.summaryHi : role.summaryEn}
                </p>
                <ul className="mt-1 flex flex-col gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {(isHi ? role.requirementsHi : role.requirementsEn).map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>
              </div>

              <div className="no-print flex flex-wrap gap-2 pt-2">
                <a href="#contribute" className="btn btn-primary btn-sm">
                  {isHi ? 'योगदान भेजें' : 'Submit Interest'} <ArrowRight size={13} />
                </a>
                <button
                  type="button"
                  onClick={() => askNavo(isHi ? role.askPromptHi : role.askPromptEn)}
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

      {/* Anchor target: /careers#tracks — Post-JNV Scope Hub */}
      <section id="tracks" className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="panel-title">
              <Compass size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
              {isHi ? 'JNV के बाद करियर व लक्ष्य मार्ग (9 प्रमुख क्षेत्र)' : 'Post-JNV Career & Scope Hub (9 Domains)'}
            </h2>
            <p className="panel-desc">
              {isHi
                ? 'कक्षा 10, कक्षा 12 या स्नातक के बाद इंजीनियरिंग, मेडिकल, UPSC, रक्षा, बैंकिंग, शिक्षण, डिज़ाइन, स्टार्टअप व छात्रवृत्ति सेतु।'
                : 'Realistic pathways after JNV spanning Tech, Medical, UPSC/Defence, Govt/PSU, MBA/Law, Teaching, Design, Startups & Scholarships.'}
            </p>
          </div>
          <span className="badge badge-neutral">
            <Bookmark size={11} /> {savedGoals.length} {isHi ? 'सेव किए गए' : 'Saved'}
          </span>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {STAGES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStage(st)}
                className={`btn btn-sm ${stage === st ? 'btn-primary' : 'btn-ghost'}`}
              >
                {st}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="control-input"
            style={{ minWidth: 210 }}
            value={goalQuery}
            onChange={(e) => setGoalQuery(e.target.value)}
            placeholder={isHi ? 'करियर या परीक्षा खोजें…' : 'Search career or exam…'}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredGoals.map((g) => {
            const bookmarked = savedGoals.includes(g.slug);
            return (
              <article key={g.slug} className="modal-info-box flex flex-col justify-between gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge badge-new">{g.stage}</span>
                    <button
                      type="button"
                      onClick={() => toggleGoal(g.slug)}
                      aria-label={isHi ? 'लक्ष्य सेव करें' : 'Bookmark goal'}
                      style={{ color: bookmarked ? 'var(--cyan-text)' : 'var(--text-subtle)' }}
                    >
                      <Bookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <span className="text-[11px] font-bold" style={{ color: 'var(--amber-text)' }}>
                    {isHi ? g.domainHi : g.domainEn}
                  </span>
                  <h3 className="text-sm font-bold leading-snug">{isHi ? g.titleHi : g.titleEn}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {isHi ? g.summaryHi : g.summaryEn}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {g.exams.map((ex) => (
                      <span key={ex} className="badge badge-neutral" style={{ textTransform: 'none' }}>
                        {ex}
                      </span>
                    ))}
                  </div>
                  <p className="text-[10px]" style={{ color: 'var(--text-subtle)' }}>
                    {isHi ? g.caveatHi : g.caveatEn}
                  </p>
                </div>

                <div className="no-print flex flex-wrap gap-2 pt-1">
                  <Link href={`/e-jnv?topic=${encodeURIComponent(`career-${g.slug}`)}`} className="btn btn-primary btn-sm">
                    <Sparkles size={12} /> {isHi ? 'नवो से पूछें' : 'Ask Navo'}
                  </Link>
                  {g.externalUrl ? (
                    <a href={g.externalUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                      dakshana.org <ExternalLink size={11} />
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Anchor target: /careers#contribute */}
      <section
        id="contribute"
        className="panel-card glass"
        style={{ borderColor: 'var(--border-glass)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex max-w-2xl flex-col gap-1.5">
            <span className="badge badge-amber w-fit">
              <HeartHandshake size={12} />
              {isHi ? 'सीधा योगदान' : 'Contribute Directly'}
            </span>
            <h2 className="panel-title">
              {isHi ? 'पूर्व छात्र नोट, PYQ या भूमिका आवेदन भेजें' : 'Submit Alumni Tips, PYQs, or Role Interest'}
            </h2>
            <p className="panel-desc">
              {isHi
                ? 'सभी प्रविष्टियाँ हमारे सुरक्षित /contribute फ़ॉर्म के माध्यम से मॉडरेशन कतार में जाती हैं (स्पैम सुरक्षा व गोपनीयता-सुरक्षित)।'
                : 'All submissions pass through our moderated /contribute queue (validated create-only in Firestore Rules—privacy-safe with zero private data published).'}
            </p>
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <Link href="/contribute" className="btn btn-primary">
              {isHi ? '/contribute फ़ॉर्म खोलें' : 'Open /contribute Form'} <ArrowRight size={15} />
            </Link>
            <Link href="/alumni" className="btn btn-ghost">
              {isHi ? 'पूर्व छात्र देखें' : 'View Alumni'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
