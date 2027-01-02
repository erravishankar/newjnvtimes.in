'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, Search } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  EXAM_ROADMAPS,
  EXAM_ROADMAP_CATEGORIES,
  type ExamRoadmapCategory
} from '../data/examRoadmaps';

const CATEGORY_HI: Record<string, string> = {
  All: 'सभी श्रेणियां',
  'School Entrance': 'स्कूली प्रवेश परीक्षाएं',
  'SSC & Railways': 'SSC और रेलवे',
  'Banking & Insurance': 'बैंकिंग और बीमा',
  'Teaching & State': 'शिक्षक भर्ती व राज्य PSC',
  'UPSC & Defence': 'UPSC और रक्षा सेवाएं',
  'Engineering / Medical': 'इंजीनियरिंग / मेडिकल'
};

export function RoadmapHubClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [selectedCategory, setSelectedCategory] = useState<'All' | ExamRoadmapCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXAM_ROADMAPS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keySubjects.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, query]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          {isHi ? '6 श्रेणियां · 27 परीक्षाएं · द्विभाषी' : '6 Categories · 27 Exams · Zero-Cost SSG'}
        </span>
        <h1 className="page-title">
          {isHi ? 'प्रतियोगी परीक्षा तैयारी रोडमैप' : 'Competitive Exams Preparation Roadmaps'}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'स्कूल प्रवेश, SSC/रेलवे, बैंकिंग, शिक्षक भर्ती/राज्य PSC, UPSC/रक्षा और JEE/NEET/CUET के लिए चरण-दर-चरण तैयारी रोडमैप, कोर्स और पुस्तकें देखें।'
            : 'Explore structured Foundation → Syllabus Mastery → PYQs & Mocks → Final Revision roadmaps for school entrance, SSC/Railways, Banking, Teaching/State PSC, UPSC/Defence, and JEE/NEET/CUET.'}
        </p>
      </header>

      {/* Search & Category Filter Tabs */}
      <section className="panel-card glass" style={{ gap: 14 }}>
        <div className="relative">
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }}
          />
          <input
            type="search"
            aria-label={isHi ? 'प्रतियोगी परीक्षा रोडमैप खोजें' : 'Search competitive exam roadmaps'}
            placeholder={
              isHi
                ? 'परीक्षा, विषय या श्रेणी से खोजें (जैसे JNVST, SSC CGL, UPSC, NEET)…'
                : 'Search by exam name, subject, or category (e.g., JNVST, SSC CGL, UPSC, NEET)…'
            }
            className="control-input min-h-[44px]"
            style={{ paddingLeft: 40 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['All', ...EXAM_ROADMAP_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`btn btn-sm min-h-[40px] ${
                selectedCategory === cat ? 'btn-primary' : 'btn-ghost'
              }`}
            >
              {isHi ? CATEGORY_HI[cat] || cat : cat}
            </button>
          ))}
        </div>
      </section>

      {/* Exam Cards Grid */}
      {filtered.length === 0 ? (
        <section className="panel-card glass items-center text-center py-10">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? 'आपकी खोज से मेल खाने वाला कोई परीक्षा रोडमैप नहीं मिला।'
              : 'No exam roadmaps matched your filter.'}
          </p>
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((exam) => (
            <article key={exam.slug} className="panel-card glass flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="badge badge-new w-fit text-[10px]">
                  {isHi ? CATEGORY_HI[exam.category] || exam.category : exam.category}
                </span>
                <h2 className="text-base font-extrabold">{exam.name}</h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {exam.shortDesc}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {exam.keySubjects.slice(0, 3).map((sub) => (
                    <span
                      key={sub}
                      className="rounded-md px-2 py-0.5 text-[10px] font-medium"
                      style={{ background: 'var(--bg-chip)', color: 'var(--text-muted)' }}
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className="flex items-center justify-between gap-2 pt-2 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span
                  className="text-[11px] inline-flex items-center gap-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Compass size={12} style={{ color: 'var(--cyan-text)' }} />
                  {isHi ? '4-चरण रोडमैप' : '4-Stage Blueprint'}
                </span>
                <Link
                  href={`/roadmap/${exam.slug}`}
                  className="btn btn-primary btn-sm min-h-[40px]"
                >
                  {isHi ? 'रोडमैप देखें' : 'View Roadmap'} <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
