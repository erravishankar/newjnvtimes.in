'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { INDIAN_EXAM_GROUPS, type ExamCategoryId } from '../data/indian-exams-index';

interface IndianExamsIndexProps {
  compact?: boolean;
  onSelectCategory?: (id: 'all' | ExamCategoryId) => void;
}

export function IndianExamsIndex({ compact = false, onSelectCategory }: IndianExamsIndexProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [cat, setCat] = useState<'all' | ExamCategoryId>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INDIAN_EXAM_GROUPS.filter((g) => {
      if (cat !== 'all' && g.id !== cat) return false;
      if (!q) return true;
      return `${g.titleEn} ${g.titleHi} ${g.exams.join(' ')}`.toLowerCase().includes(q);
    });
  }, [cat, search]);

  const handlePill = (next: 'all' | ExamCategoryId) => {
    setCat(next);
    onSelectCategory?.(next);
  };

  return (
    <section className="panel-card glass">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="panel-title">
            <BookOpen size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
            {isHi ? 'अखिल भारतीय प्रतियोगी परीक्षा सूचकांक (11 श्रेणियाँ)' : 'Indian Competitive Exams Index (11 Categories)'}
          </h2>
          <p className="panel-desc">
            {isHi
              ? 'JNVST, JEE, NEET, CAT, CLAT, UPSC, SSC, बैंकिंग, रेलवे, शिक्षण व रक्षा परीक्षाओं के लिए त्वरित फ़िल्टर।'
              : 'Quick filter across School, Engineering, Medical, MBA, Law/Design, UPSC/PCS, SSC, Banking, Railways, Teaching & Defence exams.'}
          </p>
        </div>

        <label className="no-print relative flex items-center">
          <Search size={14} className="pointer-events-none absolute left-3" style={{ color: 'var(--text-subtle)' }} />
          <input
            type="search"
            className="control-input"
            style={{ paddingLeft: 32, minWidth: 210 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isHi ? 'परीक्षा खोजें (जैसे UPSC, SSC)…' : 'Find exam (UPSC, NEET, SSC)…'}
          />
        </label>
      </div>

      <div className="no-print flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => handlePill('all')}
          className={`btn btn-sm ${cat === 'all' ? 'btn-primary' : 'btn-ghost'}`}
        >
          {isHi ? 'सभी (11)' : 'All (11)'}
        </button>
        {INDIAN_EXAM_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => handlePill(g.id)}
            className={`btn btn-sm ${cat === g.id ? 'btn-primary' : 'btn-ghost'}`}
          >
            {isHi ? g.titleHi : g.titleEn}
          </button>
        ))}
      </div>

      <div className={`grid gap-3 ${compact ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
        {filtered.map((g) => (
          <article key={g.id} className="modal-info-box flex flex-col gap-2">
            <div>
              <strong style={{ color: 'var(--cyan-text)', fontSize: '0.92rem' }}>
                {isHi ? g.titleHi : g.titleEn}
              </strong>
              <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {isHi ? g.descHi : g.descEn}
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {g.exams.map((exam) => (
                <Link
                  key={exam}
                  href={`/notes?exam=${encodeURIComponent(exam)}`}
                  className="badge badge-neutral hover:opacity-90"
                  style={{ textTransform: 'none' }}
                >
                  {exam}
                </Link>
              ))}
            </div>
            <div className="no-print mt-1 flex flex-wrap gap-2 text-[11px]">
              <Link
                href={`/notes?category=${g.id}`}
                style={{ color: 'var(--amber-text)', fontWeight: 700 }}
              >
                {isHi ? 'हस्तलिखित नोट्स →' : 'Handwritten Notes →'}
              </Link>
              <Link
                href={`/e-jnv?q=${encodeURIComponent(`How should I prepare for ${g.titleEn} exams (${g.exams.slice(0, 3).join(', ')})?`)}`}
                className="inline-flex items-center gap-1"
                style={{ color: 'var(--cyan-text)', fontWeight: 700 }}
              >
                <Sparkles size={11} />
                {isHi ? 'नवो से पूछें' : 'Ask Navo'}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
