'use client';

import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  TEACHER_EXAM_CATEGORIES,
  TEACHER_SUBJECTS,
  type PublicTeacherResource
} from '../data/teacherResources';

interface TeacherResourcesLibraryProps {
  resources: PublicTeacherResource[];
}

export function TeacherResourcesLibrary({ resources }: TeacherResourcesLibraryProps) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [subjectFilter, setSubjectFilter] = useState('All');

  const filtered = useMemo(
    () =>
      resources.filter(
        (r) =>
          (categoryFilter === 'All' || r.examCategory === categoryFilter) &&
          (subjectFilter === 'All' || r.subject === subjectFilter)
      ),
    [resources, categoryFilter, subjectFilter]
  );

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="panel-title">Approved Teacher Resources &amp; Notes</h2>
        <span className="badge badge-verified text-[10px]">
          {filtered.length} Resource(s)
        </span>
      </div>

      <div className="glass grid gap-3 p-4 sm:grid-cols-2">
        <select
          aria-label="Filter by Exam Category"
          className="control-select min-h-[44px]"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Exam Categories</option>
          {TEACHER_EXAM_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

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
      </div>

      {filtered.length === 0 ? (
        <div className="panel-card glass">
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            No approved teacher resources match the current filters yet. Submit one below!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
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
              {item.resourceUrl.startsWith('https://') && (
                <a
                  href={item.resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm min-h-[44px] w-fit mt-2"
                >
                  Open Resource <ExternalLink size={13} />
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
