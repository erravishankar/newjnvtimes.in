'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { CheckCircle2, ExternalLink, Plus, Power, Save } from 'lucide-react';
import {
  createCourseAction,
  toggleCourseActiveAction,
  updateCoursePriceAction
} from '../app/admin/courses/actions';

export interface AdminCourseRow {
  courseId: string;
  title: string;
  description: string;
  price: number;
  active: boolean;
  updatedAt: string;
}

interface AdminCoursesClientProps {
  courses: AdminCourseRow[];
}

export function AdminCoursesClient({ courses }: AdminCoursesClientProps) {
  const [courseId, setCourseId] = useState('');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const slug = courseId
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');
    formData.set('courseId', slug);

    startTransition(async () => {
      const res = await createCourseAction(formData);
      if (!res.ok) {
        setFeedback({ ok: false, text: `Error: ${res.reason} (HTTP ${res.httpStatus})` });
        return;
      }
      setFeedback({ ok: true, text: `Course "${res.courseId}" created at ₹${res.price?.toFixed(2)}.` });
      setCourseId('');
      form.reset();
    });
  };

  const handleSavePrice = (row: AdminCourseRow) => {
    setFeedback(null);
    const raw = priceDrafts[row.courseId] ?? String(row.price);
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setFeedback({ ok: false, text: `Enter a valid positive INR price for ${row.courseId}.` });
      return;
    }

    startTransition(async () => {
      const res = await updateCoursePriceAction(row.courseId, parsed);
      if (!res.ok) {
        setFeedback({ ok: false, text: `Price update failed: ${res.reason}` });
        return;
      }
      setFeedback({
        ok: true,
        text: `Updated "${res.courseId}" price to ₹${res.price?.toFixed(2)}.`
      });
    });
  };

  const handleToggle = (row: AdminCourseRow) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleCourseActiveAction(row.courseId, !row.active);
      if (!res.ok) {
        setFeedback({ ok: false, text: `Toggle failed for ${row.courseId}: ${res.reason}` });
        return;
      }
      setFeedback({
        ok: true,
        text: `Course "${res.courseId}" is now ${res.active ? 'ACTIVE' : 'INACTIVE'}.`
      });
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Create Course Form */}
      <form onSubmit={handleCreate} className="panel-card glass" style={{ gap: 14 }}>
        <h2 className="text-base font-bold inline-flex items-center gap-2">
          <Plus size={16} style={{ color: 'var(--cyan-text)' }} />
          Create New Course
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="field">
            <label className="field-label" htmlFor="crs-id">Course ID (slug)</label>
            <input
              id="crs-id"
              name="courseId"
              type="text"
              required
              placeholder="jnv-class-6-test-series"
              className="control-input min-h-[44px]"
              value={courseId}
              onChange={(e) =>
                setCourseId(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]+/g, '-')
                    .replace(/-{2,}/g, '-')
                    .slice(0, 80)
                )
              }
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="crs-title">Course Title</label>
            <input
              id="crs-title"
              name="title"
              type="text"
              required
              placeholder="JNVST Class 6 Mock Test Series"
              className="control-input min-h-[44px]"
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="crs-price">Authoritative Price (₹ INR)</label>
            <input
              id="crs-price"
              name="price"
              type="number"
              step="0.01"
              min="1"
              required
              placeholder="499"
              className="control-input min-h-[44px]"
            />
          </div>

          <div className="field sm:col-span-2 lg:col-span-3">
            <label className="field-label" htmlFor="crs-desc">Description (optional)</label>
            <input
              id="crs-desc"
              name="description"
              type="text"
              placeholder="20 full-length bilingual mock tests with OMR & detailed explanations."
              className="control-input min-h-[44px]"
            />
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-xs"
            style={{ color: feedback.ok ? '#10b981' : '#f87171' }}
          >
            {feedback.ok && <CheckCircle2 size={14} />}
            {feedback.text}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="btn btn-primary btn-sm min-h-[44px] w-fit disabled:opacity-50"
        >
          {isPending ? 'Saving…' : 'Create Course'}
        </button>
      </form>

      {/* Courses Table */}
      <section className="panel-card glass overflow-x-auto">
        <h2 className="text-base font-bold mb-2">All Courses</h2>
        {courses.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            No courses added to Firestore yet.
          </p>
        ) : (
          <table className="w-full text-left text-xs" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th className="py-2 pr-3">Course ID</th>
                <th className="py-2 pr-3">Title</th>
                <th className="py-2 pr-3">Price (₹)</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Checkout</th>
                <th className="py-2">Updated</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((row) => (
                <tr key={row.courseId} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="py-3 pr-3 font-mono whitespace-nowrap">{row.courseId}</td>
                  <td className="py-3 pr-3">
                    <strong className="block">{row.title}</strong>
                    {row.description && (
                      <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {row.description}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step="0.01"
                        min="1"
                        aria-label={`Price for ${row.courseId}`}
                        className="control-input min-h-[44px]"
                        style={{ width: 96 }}
                        value={priceDrafts[row.courseId] ?? String(row.price)}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({ ...prev, [row.courseId]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleSavePrice(row)}
                        className="btn btn-ghost btn-sm min-h-[44px]"
                      >
                        <Save size={12} />
                        Save
                      </button>
                    </div>
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggle(row)}
                      className={`btn btn-sm min-h-[44px] ${row.active ? 'btn-primary' : 'btn-ghost'}`}
                    >
                      <Power size={12} />
                      {row.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/courses/${encodeURIComponent(row.courseId)}/lessons`}
                        className="inline-flex items-center gap-1 underline"
                        style={{ color: 'var(--verified)' }}
                      >
                        Lessons
                      </Link>
                      <Link
                        href={`/checkout/${encodeURIComponent(row.courseId)}`}
                        className="inline-flex items-center gap-1 underline"
                        style={{ color: 'var(--cyan-text)' }}
                      >
                        Checkout <ExternalLink size={12} />
                      </Link>
                    </div>
                  </td>
                  <td className="py-3 whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                    {row.updatedAt ? row.updatedAt.slice(0, 10) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
