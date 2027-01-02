'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  GraduationCap,
  Heart,
  Printer,
  Search,
  ShoppingBag,
  Sparkles,
  X,
  Zap
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { enrollFreeCourseAction } from '../app/courses/actions';
import {
  ALL_COURSES_CATALOG,
  COURSE_CATEGORIES,
  COURSE_TRACKS,
  type CourseCategory,
  type CourseItem,
  type CourseTrack
} from '../data/courses-catalog';
import { useAuth } from './AuthProvider';
import { useCart } from './CartProvider';
import { IndianExamsIndex } from './IndianExamsIndex';

const WISHLIST_KEY = 'jnvtimes-courses-wishlist-v1';
const INQUIRIES_KEY = 'jnvtimes-courses-inquiries-v1';
const RECENT_KEY = 'jnvtimes-courses-recent-v1';
const MAX_LOCAL = 20;

export function CoursesClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const { user, openModal } = useAuth();
  const { addItem } = useCart();
  const [, startTransition] = useTransition();
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);

  useEffect(() => {
    if (!user) {
      setEnrolledIds([]);
      return;
    }
    fetch('/api/enrollments')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.ok && Array.isArray(json.courseIds)) {
          setEnrolledIds(json.courseIds);
        }
      })
      .catch(() => undefined);
  }, [user]);

  const handleEnrollFree = (slug: string) => {
    if (!user) {
      openModal('signin');
      return;
    }
    startTransition(async () => {
      const res = await enrollFreeCourseAction(slug);
      if (res.ok) {
        setEnrolledIds((prev) => Array.from(new Set([...prev, slug])));
      }
    });
  };

  const [track, setTrack] = useState<'all' | 'exams' | CourseTrack>('all');
  const [category, setCategory] = useState<'all' | CourseCategory>('all');
  const [query, setQuery] = useState('');
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [selected, setSelected] = useState<CourseItem | null>(null);
  const [studentName, setStudentName] = useState('');
  const [studentNote, setStudentNote] = useState('');
  const [savedInquiry, setSavedInquiry] = useState(false);

  useEffect(() => {
    try {
      const param = new URLSearchParams(window.location.search).get('track');
      if (param === 'exams') {
        setTrack('exams');
      } else if (param && COURSE_TRACKS.some((t) => t.id === param)) {
        setTrack(param as CourseTrack);
      }
      const w = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      if (Array.isArray(w)) setWishlist(w.slice(0, MAX_LOCAL));
      const r = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      if (Array.isArray(r)) setRecentSlugs(r.slice(0, MAX_LOCAL));
    } catch {
      // ignore
    }
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_COURSES_CATALOG.filter((c) => {
      if (track !== 'all' && track !== 'exams' && c.track !== track) return false;
      if (category !== 'all' && c.category !== category) return false;
      if (!q) return true;
      return `${c.titleEn} ${c.titleHi} ${c.subtitleEn} ${c.subtitleHi} ${c.category} ${c.syllabusEn.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [track, category, query]);

  const toggleWishlist = (slug: string) => {
    setWishlist((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((x) => x !== slug)
        : [slug, ...prev].slice(0, MAX_LOCAL);
      try {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !studentName.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem(INQUIRIES_KEY) || '[]');
      const next = [
        {
          slug: selected.slug,
          title: selected.titleEn,
          name: studentName.trim().slice(0, 80),
          note: studentNote.trim().slice(0, 200),
          savedAt: new Date().toISOString()
        },
        ...(Array.isArray(existing) ? existing : [])
      ].slice(0, MAX_LOCAL);
      localStorage.setItem(INQUIRIES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSavedInquiry(true);
    setTimeout(() => setSavedInquiry(false), 2500);
    setStudentName('');
    setStudentNote('');
  };

  const formatPrice = (c: CourseItem) =>
    c.priceInr === 0 ? (isHi ? 'निःशुल्क' : 'Free') : `₹${c.priceInr.toLocaleString('en-IN')}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <GraduationCap size={12} />
          {isHi
            ? `KG से करियर तक · ${ALL_COURSES_CATALOG.length} कोर्स ट्रैक`
            : `KG to Career · ${ALL_COURSES_CATALOG.length} Course Tracks`}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              JNV Times <span className="text-gradient">कोर्स स्टोरफ्रंट</span>
            </>
          ) : (
            <>
              Explore All <span className="text-gradient">Courses &amp; Tracks</span>
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'स्कूल फाउंडेशन (KG–12), JNVST/ओलंपियाड, JEE/NEET/CUET/GATE/CAT, कोडिंग व AI, MBA, अंग्रेज़ी स्पीकिंग, सरकारी परीक्षा और वीकेंड बूटकैंप।'
            : 'School Foundation (KG–12), JNVST & Olympiads, UG/PG & MBA, Coding/AI/Cloud, English/Hindi Communication, Govt Exams, and Weekend Bootcamps.'}
        </p>
      </header>

      {/* Track Filter Pills */}
      <div className="no-print flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => { setTrack('all'); setCategory('all'); }}
          className={`btn btn-sm ${track === 'all' ? 'btn-primary' : 'btn-ghost'}`}
        >
          {isHi ? 'सभी ट्रैक' : 'All Tracks'} ({ALL_COURSES_CATALOG.length})
        </button>
        {COURSE_TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTrack(t.id)}
            className={`btn btn-sm ${track === t.id ? 'btn-primary' : 'btn-ghost'}`}
          >
            {isHi ? t.labelHi : t.labelEn}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setTrack('exams')}
          className={`btn btn-sm ${track === 'exams' ? 'btn-amber' : 'btn-ghost'}`}
        >
          {isHi ? 'सभी प्रतियोगी परीक्षाएँ (11)' : 'All Indian Exams (11)'}
        </button>
      </div>

      {track === 'exams' ? <IndianExamsIndex compact /> : null}

      {/* Category + Search Toolbar */}
      <div className="no-print glass flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="control-select"
            value={category}
            onChange={(e) => setCategory(e.target.value as 'all' | CourseCategory)}
            aria-label={isHi ? 'श्रेणी चुनें' : 'Filter by category'}
          >
            <option value="all">{isHi ? 'सभी श्रेणियाँ' : 'All Categories'}</option>
            {COURSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <span className="badge badge-neutral">
            <Heart size={12} /> {wishlist.length} {isHi ? 'विशलिस्ट' : 'Saved'}
          </span>
          {recentSlugs.length > 0 ? (
            <span className="badge badge-amber">
              <Bookmark size={12} /> {recentSlugs.length} {isHi ? 'हालिया' : 'Recent'}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex items-center">
            <Search size={14} className="pointer-events-none absolute left-3" style={{ color: 'var(--text-subtle)' }} />
            <input
              type="search"
              className="control-input"
              style={{ paddingLeft: 32, minWidth: 220 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? 'कोर्स, विषय या परीक्षा खोजें…' : 'Search course, skill or exam…'}
            />
          </label>
          <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
            <Printer size={13} />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
        </div>
      </div>

      {/* Course Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="empty-state">
            {isHi ? 'कोई कोर्स नहीं मिला। फ़िल्टर बदलकर देखें।' : 'No courses matched your filters.'}
          </div>
        ) : (
          filtered.map((c) => {
            const wished = wishlist.includes(c.slug);
            const discount = c.mrpInr > c.priceInr ? Math.round(((c.mrpInr - c.priceInr) / c.mrpInr) * 100) : 0;
            const navoHref = `/e-jnv?q=${encodeURIComponent(
              isHi ? `${c.titleHi} कोर्स की तैयारी कैसे शुरू करें?` : `How should I start preparing for ${c.titleEn}?`
            )}`;

            return (
              <article key={c.slug} className="panel-card glass flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="badge badge-new">{c.category}</span>
                      <span className="badge badge-neutral">{c.mode}</span>
                      {c.isFreePreview ? (
                        <span className="badge badge-verified">{isHi ? 'फ्री प्रीव्यू' : 'Free Preview'}</span>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(c.slug)}
                      aria-label={isHi ? 'विशलिस्ट में जोड़ें' : 'Toggle wishlist'}
                      style={{ color: wished ? 'var(--urgent)' : 'var(--text-subtle)' }}
                    >
                      <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="text-lg font-bold leading-snug">
                    <Link href={`/courses/${c.slug}`} className="hover:underline">
                      {isHi ? c.titleHi : c.titleEn}
                    </Link>
                  </h2>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {isHi ? c.subtitleHi : c.subtitleEn}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                    {isHi ? c.durationHi : c.durationEn}
                  </p>
                  <ul className="mt-1 flex flex-col gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {(isHi ? c.syllabusHi : c.syllabusEn).slice(0, 3).map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-2.5 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-baseline gap-2">
                    <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
                      {formatPrice(c)}
                    </strong>
                    {c.mrpInr > c.priceInr ? (
                      <span className="text-xs line-through" style={{ color: 'var(--text-subtle)' }}>
                        ₹{c.mrpInr.toLocaleString('en-IN')}
                      </span>
                    ) : null}
                    {discount > 0 ? (
                      <span className="badge badge-amber">{discount}% off</span>
                    ) : null}
                  </div>

                  <div className="no-print flex flex-wrap gap-2">
                    {enrolledIds.includes(c.slug) ? (
                      <Link href="/my-courses" className="btn btn-primary btn-sm">
                        <CheckCircle2 size={13} />
                        {isHi ? 'कोर्स खोलें' : 'Go to Course'}
                      </Link>
                    ) : c.priceInr === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleEnrollFree(c.slug)}
                        className="btn btn-primary btn-sm"
                      >
                        <Zap size={13} />
                        {isHi ? 'मुफ़्त जुड़ें' : 'Enroll Free'}
                      </button>
                    ) : (
                      <>
                        <Link
                          href={`/checkout/${encodeURIComponent(c.slug)}`}
                          className="btn btn-primary btn-sm"
                        >
                          <Zap size={13} />
                          {isHi ? 'खरीदें' : 'Buy Now'}
                        </Link>
                        <button
                          type="button"
                          onClick={() => addItem(c.slug, 'course', 1)}
                          className="btn btn-ghost btn-sm"
                        >
                          <ShoppingBag size={13} />
                          {isHi ? 'कार्ट' : 'Add to Cart'}
                        </button>
                      </>
                    )}
                    <Link href={`/courses/${c.slug}`} className="btn btn-ghost btn-sm">
                      {isHi ? 'विवरण' : 'Details'} <ArrowRight size={13} />
                    </Link>
                    <Link href={navoHref} className="btn btn-ghost btn-sm">
                      <Sparkles size={13} />
                      {isHi ? 'नवो से पूछें' : 'Ask Navo'}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {track !== 'exams' ? <IndianExamsIndex compact /> : null}

      {/* Transparent Checkout / Inquiry Drawer */}
      {selected ? (
        <div
          className="no-print fixed inset-0 z-[140] flex items-end justify-end p-3 sm:p-5"
          style={{ background: 'rgba(3,6,12,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isHi ? 'नामांकन / पूछताछ फ़ॉर्म' : 'Enrollment Inquiry Drawer'}
            className="glass flex w-full max-w-md flex-col gap-3 rounded-2xl border p-5 shadow-2xl"
            style={{ background: 'var(--bg-modal)', borderColor: 'var(--border-glow)' }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="badge badge-amber mb-1">
                  {isHi ? 'डेमो नामांकन / पूछताछ' : 'Demo Checkout Handoff'}
                </span>
                <h2 className="text-lg font-bold">{isHi ? selected.titleHi : selected.titleEn}</h2>
                <p className="text-xs" style={{ color: 'var(--cyan-text)', fontWeight: 700 }}>
                  {formatPrice(selected)} · {selected.mode}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelected(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <X size={15} />
              </button>
            </div>

            <div className="eligibility-result verify text-xs leading-relaxed">
              {isHi
                ? 'कोई लाइव भुगतान गेटवे अभी सक्रिय नहीं है (क्लाइंट पर कोई भुगतान कुंजी नहीं)। यह पूछताछ आपके ब्राउज़र में सुरक्षित होती है।'
                : 'Indicative demo pricing only — no live payment gateway is charged and zero payment secrets exist on the client. Your inquiry saves locally in your browser.'}
            </div>

            <form onSubmit={handleInquirySubmit} className="flex flex-col gap-2.5">
              <input
                type="text"
                required
                className="control-input"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder={isHi ? 'छात्र / अभिभावक का नाम' : 'Student / Parent Name'}
              />
              <textarea
                rows={3}
                className="control-input"
                value={studentNote}
                onChange={(e) => setStudentNote(e.target.value)}
                placeholder={isHi ? 'कक्षा, माध्यम या प्रश्न (वैकल्पिक)' : 'Class, preferred language, or question (optional)'}
              />
              <button type="submit" className="btn btn-primary w-full">
                {savedInquiry ? <Check size={15} /> : null}
                {savedInquiry
                  ? isHi ? 'पूछताछ सहेजी गई!' : 'Inquiry Saved Locally!'
                  : isHi ? 'पूछताछ सहेजें' : 'Save Enrollment Inquiry'}
              </button>
            </form>

            <Link
              href={`/e-jnv?q=${encodeURIComponent(
                isHi ? `${selected.titleHi} के लिए अध्ययन प्लान बनाएँ` : `Build a study plan for ${selected.titleEn}`
              )}`}
              className="btn btn-ghost btn-sm w-full"
            >
              <Sparkles size={13} />
              {isHi ? 'संदेह है? नवो से पूछें' : 'Doubt? Ask Navo'}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
