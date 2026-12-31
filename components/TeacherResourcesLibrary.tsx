'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, Copy, ExternalLink, Search } from 'lucide-react';
import {
  TEACHER_EXAM_CATEGORIES,
  TEACHER_RESOURCE_TYPES,
  TEACHER_SUBJECTS,
  type PublicTeacherResource
} from '../data/teacherResources';
import {
  STUDENT_EXTRAS_STORAGE_KEY,
  sanitizeBookmarks,
  type StudentBookmarks
} from '../lib/student-progress';

interface TeacherResourcesLibraryProps {
  resources: PublicTeacherResource[];
}

export function TeacherResourcesLibrary({ resources }: TeacherResourcesLibraryProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STUDENT_EXTRAS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { bookmarks?: unknown };
      setBookmarkedIds(sanitizeBookmarks(parsed.bookmarks).resources);
    } catch {
      // ignore
    }
  }, []);

  const toggleBookmark = (resourceId: string) => {
    const exists = bookmarkedIds.includes(resourceId);
    const nextIds = exists
      ? bookmarkedIds.filter((id) => id !== resourceId)
      : [...bookmarkedIds, resourceId];
    setBookmarkedIds(nextIds);
    try {
      const raw = window.localStorage.getItem(STUDENT_EXTRAS_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as { targetExam?: unknown; bookmarks?: unknown }) : {};
      const currentBookmarks: StudentBookmarks = sanitizeBookmarks(parsed.bookmarks);
      window.localStorage.setItem(
        STUDENT_EXTRAS_STORAGE_KEY,
        JSON.stringify({
          ...parsed,
          bookmarks: { ...currentBookmarks, resources: nextIds }
        })
      );
    } catch {
      // ignore
    }
  };

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      if (categoryFilter !== 'All' && r.examCategory !== categoryFilter) return false;
      if (subjectFilter !== 'All' && r.subject !== subjectFilter) return false;
      if (typeFilter !== 'All' && r.resourceType !== typeFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.teacherName.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q)
      );
    });
  }, [resources, search, categoryFilter, subjectFilter, typeFilter]);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="panel-title">Approved Teacher Resources &amp; Notes</h2>
        <span className="badge badge-verified text-[10px]">
          {filtered.length} Resource(s) · {bookmarkedIds.length} Bookmarked
        </span>
      </div>

      <div className="glass flex flex-col gap-3 p-4">
        <div className="relative">
          <Search
            size={15}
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
            aria-label="Search teacher resources"
            placeholder="Search by title, subject, or educator…"
            className="control-input min-h-[44px]"
            style={{ paddingLeft: 40 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(['All', ...TEACHER_EXAM_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`btn btn-sm min-h-[40px] ${
                categoryFilter === cat ? 'btn-primary' : 'btn-ghost'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <select
            aria-label="Filter by Subject"
            className="control-select min-h-[44px]"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            <option value="All">All Subjects</option>
            {TEACHER_SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            aria-label="Filter by Resource Type"
            className="control-select min-h-[44px]"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Resource Types</option>
            {TEACHER_RESOURCE_TYPES.map((rt) => (
              <option key={rt} value={rt}>{rt}</option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel-card glass">
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            No approved teacher resources match the current filters yet. Submit one below!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isBookmarked = bookmarkedIds.includes(item.resourceId);
            return (
              <article key={item.resourceId} className="panel-card glass justify-between">
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge badge-new text-[10px]">{item.examCategory}</span>
                    <span className="badge badge-amber text-[10px]">{item.resourceType}</span>
                    <span className="badge badge-neutral text-[10px]">{item.subject}</span>
                  </div>
                  <strong className="text-base">{item.title}</strong>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    By {item.teacherName}
                    {item.schoolOrAffiliation ? ` · ${item.schoolOrAffiliation}` : ''}
                  </span>
                  <p className="text-xs leading-relaxed">{item.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {item.resourceUrl.startsWith('https://') && (
                    <a
                      href={item.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm min-h-[44px]"
                    >
                      Open <ExternalLink size={13} />
                    </a>
                  )}
                  {item.resourceUrl.startsWith('https://') && (
                    <button
                      type="button"
                      onClick={() => handleCopy(item.resourceId, item.resourceUrl)}
                      className="btn btn-ghost btn-sm min-h-[44px]"
                    >
                      {copiedId === item.resourceId ? <Check size={13} /> : <Copy size={13} />}
                      {copiedId === item.resourceId ? 'Copied' : 'Copy'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleBookmark(item.resourceId)}
                    aria-pressed={isBookmarked}
                    className={`btn btn-sm min-h-[44px] ${isBookmarked ? 'btn-primary' : 'btn-ghost'}`}
                  >
                    <Bookmark size={13} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
