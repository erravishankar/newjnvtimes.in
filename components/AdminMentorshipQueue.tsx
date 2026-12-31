'use client';

import { useState, useTransition } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { reviewMentorshipRequestAction } from '../app/admin/mentorship/actions';

export interface MentorshipAdminRow {
  requestId: string;
  alumniName: string;
  alumniUserId: string;
  studentUserId: string;
  topic: string;
  message: string;
  status: string;
  createdAt: string;
}

interface AdminMentorshipQueueProps {
  rows: MentorshipAdminRow[];
}

export function AdminMentorshipQueue({ rows }: AdminMentorshipQueueProps) {
  const [feedback, setFeedback] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleAction = (row: MentorshipAdminRow, status: 'approved' | 'rejected' | 'resolved') => {
    setFeedback('');
    startTransition(async () => {
      const res = await reviewMentorshipRequestAction(row.requestId, status);
      if (!res.ok) {
        setFeedback(`Action failed for ${row.requestId}: ${res.reason}`);
        return;
      }
      setFeedback(`Request ${res.requestId} marked as ${res.status}.`);
    });
  };

  if (rows.length === 0) {
    return (
      <section className="panel-card glass">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          No mentorship requests found.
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
        <article key={row.requestId} className="panel-card glass">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-sm">To: {row.alumniName}</strong>
                <span className="badge badge-new text-[10px]">{row.topic}</span>
                <span className="badge badge-amber uppercase text-[10px]">{row.status}</span>
              </div>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Request: <code>{row.requestId}</code> · {row.createdAt}
              </span>
              <p className="text-xs leading-relaxed mt-1">{row.message}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleAction(row, 'approved')}
                className="btn btn-primary btn-sm min-h-[44px]"
              >
                <CheckCircle2 size={14} /> Approve
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleAction(row, 'resolved')}
                className="btn btn-ghost btn-sm min-h-[44px]"
              >
                Resolve
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleAction(row, 'rejected')}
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
