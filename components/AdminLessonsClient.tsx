'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import {
  deleteLessonAction,
  toggleLessonPreviewAction,
  upsertLessonAction
} from '../app/admin/courses/actions';

export interface AdminLessonRow {
  id: string;
  order: number;
  title: string;
  moduleTitle: string;
  type: string;
  durationMinutes: number;
  isPreview: boolean;
}

export function AdminLessonsClient({
  courseId,
  lessons
}: {
  courseId: string;
  lessons: AdminLessonRow[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set('courseId', courseId);

    startTransition(async () => {
      const res = await upsertLessonAction(fd);
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error || 'Failed to save lesson.' });
        return;
      }
      setFeedback({ ok: true, text: `Saved lesson "${res.lessonId}".` });
      form.reset();
      router.refresh();
    });
  };

  const handleTogglePreview = (row: AdminLessonRow) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleLessonPreviewAction(courseId, row.id, !row.isPreview);
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error || 'Toggle failed.' });
        return;
      }
      setFeedback({
        ok: true,
        text: `${row.id} is now ${!row.isPreview ? 'FREE PREVIEW' : 'ENROLLED ONLY'}.`
      });
      router.refresh();
    });
  };

  const handleDelete = (row: AdminLessonRow) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteLessonAction(courseId, row.id);
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error || 'Delete failed.' });
        return;
      }
      setFeedback({ ok: true, text: `Archived lesson "${row.id}".` });
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={handleSave} className="panel-card glass flex flex-col gap-3">
        <h2 className="inline-flex items-center gap-2 text-base font-bold">
          <Plus size={16} style={{ color: 'var(--cyan-text)' }} />
          Add / Update Lesson
        </h2>

        {feedback ? (
          <div
            className="rounded-xl border px-3 py-2 text-xs font-semibold"
            style={{
              borderColor: feedback.ok ? 'var(--verified-border)' : '#f87171',
              background: feedback.ok ? 'rgba(16,185,129,0.1)' : 'rgba(248,113,113,0.1)',
              color: feedback.ok ? 'var(--verified)' : '#f87171'
            }}
          >
            {feedback.text}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input name="lessonId" placeholder="Lesson ID (auto-slug if blank)" className="control-input min-h-[42px]" />
          <input name="title" required placeholder="Lesson Title *" className="control-input min-h-[42px]" />
          <input name="moduleTitle" defaultValue="Module 1: Fundamentals" placeholder="Module Title" className="control-input min-h-[42px]" />

          <select name="type" className="control-input min-h-[42px]">
            <option value="article">Article / Notes</option>
            <option value="video">Video (YouTube / Vimeo)</option>
            <option value="pdf">PDF Sheet</option>
          </select>

          <input
            name="order"
            type="number"
            min="1"
            defaultValue={lessons.length + 1}
            placeholder="Order (1..N)"
            className="control-input min-h-[42px]"
          />

          <input
            name="durationMinutes"
            type="number"
            min="1"
            defaultValue="20"
            placeholder="Duration (min)"
            className="control-input min-h-[42px]"
          />

          <input name="videoUrl" type="url" placeholder="https://www.youtube.com/embed/... (optional)" className="control-input min-h-[42px]" />
          <input name="pdfUrl" type="url" placeholder="https://... PDF URL (optional)" className="control-input min-h-[42px]" />
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" name="isPreview" className="h-4 w-4" />
            <span>Free Preview Lesson</span>
          </label>
        </div>

        <textarea
          name="contentMarkdown"
          rows={4}
          placeholder="Lesson study notes / formulas / key points (Markdown)..."
          className="control-input"
        />

        <div>
          <button type="submit" disabled={isPending} className="btn btn-primary btn-sm">
            {isPending ? 'Saving...' : 'Save Lesson'}
          </button>
        </div>
      </form>

      {/* Lessons List */}
      <div className="grid gap-3">
        {lessons.map((l) => (
          <article key={l.id} className="panel-card glass flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-sm">
                  {l.order}. {l.title}
                </strong>
                <span className="badge badge-new text-[10px]">{l.type}</span>
                {l.isPreview ? (
                  <span className="badge badge-verified text-[10px]">FREE PREVIEW</span>
                ) : null}
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                <code>{l.id}</code> · {l.moduleTitle} · {l.durationMinutes} min
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleTogglePreview(l)}
                className="btn btn-ghost btn-sm inline-flex items-center gap-1"
              >
                {l.isPreview ? <EyeOff size={13} /> : <Eye size={13} />}
                <span>{l.isPreview ? 'Lock' : 'Make Preview'}</span>
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDelete(l)}
                className="btn btn-ghost btn-sm inline-flex items-center gap-1"
                style={{ color: '#f87171' }}
              >
                <Trash2 size={13} />
                <span>Delete</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
