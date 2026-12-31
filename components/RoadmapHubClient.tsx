'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, Search } from 'lucide-react';
import {
  EXAM_ROADMAPS,
  EXAM_ROADMAP_CATEGORIES,
  type ExamRoadmapCategory
} from '../data/examRoadmaps';

export function RoadmapHubClient() {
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
            aria-label="Search competitive exam roadmaps"
            placeholder="Search by exam name, subject, or category (e.g., JNVST, SSC CGL, UPSC, NEET)…"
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
              className={`btn btn-sm min-h-[44px] ${
                selectedCategory === cat ? 'btn-primary' : 'btn-ghost'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Roadmaps Grid */}
      {filtered.length === 0 ? (
        <section className="panel-card glass items-center text-center py-8">
          <Compass size={26} style={{ color: 'var(--cyan-text)' }} />
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            No exam roadmaps matched your search.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setQuery('');
            }}
            className="btn btn-primary btn-sm min-h-[44px]"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((exam) => (
            <article key={exam.slug} className="panel-card glass justify-between">
              <div className="flex flex-col gap-2">
                <span className="badge badge-new w-fit text-[10px]">{exam.category}</span>
                <h2 className="text-base font-bold">{exam.name}</h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {exam.shortDesc}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                  <strong>Eligibility:</strong> {exam.eligibility}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {exam.phases.length} Phases
                </span>
                <Link
                  href={`/roadmap/${exam.slug}`}
                  className="btn btn-primary btn-sm min-h-[44px]"
                >
                  View Roadmap <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
