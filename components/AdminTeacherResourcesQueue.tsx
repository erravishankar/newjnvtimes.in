'use client';

import { useState, useTransition } from 'react';
import { CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { reviewTeacherResourceAction } from '../app/admin/teacher-resources/actions';

export interface PendingTeacherResourceRow {
  resourceId: string;
  title: string;
  subject: string;
  examCategory: string;
  resourceType: string;
  resourceUrl: string;
  teacherName: string;
  schoolOrAffiliation: string;
  description: string;
  createdAt: string;
}

interface AdminTeacherResourcesQueueProps {
  rows: PendingTeacherResourceRow[];
}

export function AdminTeacherResourcesQueue({ rows }: AdminTeacherResourcesQueueProps) {
  const [feedback, setFeedback] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleReview = (row: PendingTeacherResourceRow, status: 'approved' | 'rejected') => {
    setFeedback('');
    startTransition(async () => {
      const res = await reviewTeacherResourceAction(row.resourceId, status);
      if (!res.ok) {
        setFeedback(`Action failed for "${row.title}": ${res.reason}`);
        return;
      }
      setFeedback(`"${row.title}" marked as ${res.status}.`);
    });
  };

  if (rows.length === 0) {
    return (
      <section className="panel-card glass">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          No pending teacher resource submissions in queue.
        </p>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {feedback && (
        <p role="status" className="text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          {feedback}
        </p>
      )}
      {rows.map((row) => (
        <article key={row.resourceId} className="panel-card glass">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <strong className="text-base">{row.title}</strong>
                <span className="badge badge-new text-[10px]">{row.examCategory}</span>
                <span className="badge badge-amber text-[10px]">{row.resourceType}</span>
                <span className="badge badge-neutral text-[10px]">{row.subject}</span>
              </div>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                By {row.teacherName}
                {row.schoolOrAffiliation ? ` · ${row.schoolOrAffiliation}` : ''} · {row.createdAt}
              </span>
              <p className="text-xs leading-relaxed mt-1">{row.description}</p>
              {row.resourceUrl.startsWith('https://') && (
                <a
                  href={row.resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs underline w-fit pt-1"
                  style={{ color: 'var(--cyan-text)' }}
                >
                  Inspect Resource Link <ExternalLink size={12} />
                </a>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleReview(row, 'approved')}
                className="btn btn-primary btn-sm min-h-[44px]"
              >
                <CheckCircle2 size={14} /> Approve
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleReview(row, 'rejected')}
                className="btn btn-ghost btn-sm min-h-[44px]"
              >
                <XCircle size={14} /> Reject
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
