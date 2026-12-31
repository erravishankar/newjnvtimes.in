'use client';

import { useState, useTransition } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { reviewAlumniProfileAction } from '../app/admin/alumni/actions';

export interface PendingAlumniRow {
  profileId: string;
  fullName: string;
  jnvName: string;
  passoutYear: number;
  currentRole: string;
  organization: string;
  city: string;
  mentorshipAvailable: boolean;
  mentorshipTopics: string[];
  linkedinUrl: string;
  shortBio: string;
  createdAt: string;
}

interface AdminAlumniQueueProps {
  rows: PendingAlumniRow[];
}

export function AdminAlumniQueue({ rows }: AdminAlumniQueueProps) {
  const [feedback, setFeedback] = useState<string>('');
  const [isPending, startTransition] = useTransition();

  const handleReview = (row: PendingAlumniRow, status: 'approved' | 'rejected') => {
    setFeedback('');
    startTransition(async () => {
      const res = await reviewAlumniProfileAction(row.profileId, status);
      if (!res.ok) {
        setFeedback(`Action failed for ${row.fullName}: ${res.reason}`);
        return;
      }
      setFeedback(`${row.fullName} marked as ${res.status}.`);
    });
  };

  if (rows.length === 0) {
    return (
      <section className="panel-card glass">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          No pending alumni submissions in queue.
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
        <article key={row.profileId} className="panel-card glass">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-base">{row.fullName}</strong>
                <span className="badge badge-amber text-[10px]">Batch {row.passoutYear}</span>
                {row.mentorshipAvailable && (
                  <span className="badge badge-new text-[10px]">Mentor</span>
                )}
              </div>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {row.currentRole}
                {row.organization ? ` at ${row.organization}` : ''} · {row.jnvName} · {row.city}
              </span>
              <p className="text-xs leading-relaxed mt-1">{row.shortBio}</p>
              {row.mentorshipTopics.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {row.mentorshipTopics.map((t) => (
                    <span key={t} className="badge badge-neutral text-[10px]">{t}</span>
                  ))}
                </div>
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
