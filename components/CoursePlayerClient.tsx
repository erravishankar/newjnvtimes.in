'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  FileText,
  ListChecks,
  Menu,
  PlayCircle,
  X
} from 'lucide-react';
import { toggleLessonCompleteAction } from '../app/courses/[slug]/learn/actions';

export interface PlayerLessonItem {
  id: string;
  order: number;
  title: string;
  type: 'video' | 'pdf' | 'article';
  duration: string;
  videoUrl?: string;
  pdfUrl?: string;
  content?: string;
}

interface CoursePlayerClientProps {
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  lessons: PlayerLessonItem[];
  initialCompletedIds: string[];
  initialLastLessonId: string;
}

function getSafeEmbedUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();
    if (host === 'www.youtube.com' || host === 'youtube.com') {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${encodeURIComponent(v)}`;
      if (u.pathname.startsWith('/embed/')) return u.toString();
    }
    if (host === 'youtu.be') {
      const vid = u.pathname.replace(/^\//, '');
      if (vid) return `https://www.youtube.com/embed/${encodeURIComponent(vid)}`;
    }
    if (host === 'player.vimeo.com' && u.pathname.startsWith('/video/')) {
      return u.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function CoursePlayerClient({
  courseId,
  courseSlug,
  courseTitle,
  lessons,
  initialCompletedIds,
  initialLastLessonId
}: CoursePlayerClientProps) {
  const [completedIds, setCompletedIds] = useState<string[]>(initialCompletedIds);
  const [activeId, setActiveId] = useState<string>(
    lessons.some((l) => l.id === initialLastLessonId)
      ? initialLastLessonId
      : lessons[0]?.id || ''
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const activeIdx = Math.max(
    0,
    lessons.findIndex((l) => l.id === activeId)
  );
  const activeLesson = lessons[activeIdx];
  const progressPercent =
    lessons.length > 0 ? Math.round((completedIds.length / lessons.length) * 100) : 0;
  const isActiveCompleted = activeLesson ? completedIds.includes(activeLesson.id) : false;

  const handleToggleComplete = () => {
    if (!activeLesson) return;
    setError(null);
    const prevIds = completedIds;
    const nextCompleted = !isActiveCompleted;
    const optimisticIds = nextCompleted
      ? Array.from(new Set([...prevIds, activeLesson.id]))
      : prevIds.filter((id) => id !== activeLesson.id);

    setCompletedIds(optimisticIds);

    startTransition(async () => {
      const res = await toggleLessonCompleteAction(
        courseId,
        courseSlug,
        activeLesson.id,
        nextCompleted
      );
      if (!res.ok) {
        setCompletedIds(prevIds);
        setError(res.error || 'Could not update lesson progress.');
        return;
      }
      if (Array.isArray(res.completedLessonIds)) {
        setCompletedIds(res.completedLessonIds);
      }
    });
  };

  const embedUrl = activeLesson ? getSafeEmbedUrl(activeLesson.videoUrl) : null;

  const renderSidebar = () => (
    <div className="flex flex-col gap-3">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--cyan-text)' }}>
          Curriculum
        </span>
        <h2 className="mt-0.5 text-base font-extrabold leading-snug">{courseTitle}</h2>
        <div className="mt-2 flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
          <span>{progressPercent}% Complete</span>
          <span>
            {completedIds.length}/{lessons.length} lessons
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full" style={{ background: 'var(--bg-chip)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%`, background: 'var(--verified)' }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {lessons.map((lesson, idx) => {
          const isDone = completedIds.includes(lesson.id);
          const isCurrent = lesson.id === activeLesson?.id;
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => {
                setActiveId(lesson.id);
                setMobileNavOpen(false);
              }}
              className="flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition"
              style={{
                borderColor: isCurrent ? 'var(--border-glow)' : 'var(--border-subtle)',
                background: isCurrent ? 'var(--cyan-soft)' : 'var(--bg-chip)'
              }}
            >
              <span className="mt-0.5 shrink-0" style={{ color: isDone ? 'var(--verified)' : 'var(--text-muted)' }}>
                {isDone ? <CheckCircle2 size={15} /> : <PlayCircle size={15} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold">
                  {idx + 1}. {lesson.title}
                </span>
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {lesson.type.toUpperCase()} · {lesson.duration}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/my-courses"
          className="btn btn-ghost btn-sm inline-flex items-center gap-1.5"
        >
          <ChevronLeft size={14} />
          <span>Back to My Courses</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          className="btn btn-ghost btn-sm inline-flex items-center gap-1.5 lg:hidden"
        >
          {mobileNavOpen ? <X size={14} /> : <Menu size={14} />}
          <span>Curriculum ({progressPercent}%)</span>
        </button>
      </div>

      {progressPercent === 100 ? (
        <div
          className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold"
          style={{
            borderColor: 'var(--verified-border)',
            background: 'rgba(16,185,129,0.12)',
            color: 'var(--verified)'
          }}
        >
          <Award size={18} />
          <span>Congratulations! You have completed 100% of {courseTitle}.</span>
        </div>
      ) : null}

      {error ? (
        <div
          className="rounded-xl border px-4 py-2.5 text-xs font-semibold"
          style={{
            borderColor: '#f87171',
            background: 'rgba(248,113,113,0.1)',
            color: '#f87171'
          }}
        >
          {error}
        </div>
      ) : null}

      {mobileNavOpen ? (
        <aside className="panel-card glass lg:hidden">{renderSidebar()}</aside>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        <aside className="panel-card glass hidden h-fit lg:block">{renderSidebar()}</aside>

        <section className="panel-card glass flex flex-col justify-between gap-5 lg:col-span-2">
          {activeLesson ? (
            <>
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="badge badge-new">
                    Lesson {activeIdx + 1} of {lessons.length}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {activeLesson.duration}
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold">{activeLesson.title}</h1>

                {embedUrl ? (
                  <div className="aspect-video w-full overflow-hidden rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
                    <iframe
                      src={embedUrl}
                      title={activeLesson.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : null}

                {activeLesson.pdfUrl && activeLesson.pdfUrl.startsWith('https://') ? (
                  <a
                    href={activeLesson.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost btn-sm w-fit inline-flex items-center gap-2"
                  >
                    <FileText size={15} />
                    <span>Open / Download Lesson PDF</span>
                  </a>
                ) : null}

                <div
                  className="rounded-xl border p-4 text-sm leading-relaxed"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    background: 'var(--bg-chip)',
                    color: 'var(--text-secondary)'
                  }}
                >
                  {activeLesson.content ||
                    `Study notes and practice exercises for "${activeLesson.title}". Mark this lesson as complete once you finish reviewing the key concepts.`}
                </div>
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t pt-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <button
                  type="button"
                  disabled={activeIdx <= 0}
                  onClick={() => setActiveId(lessons[activeIdx - 1].id)}
                  className="btn btn-ghost btn-sm inline-flex items-center gap-1"
                >
                  <ArrowLeft size={14} />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleToggleComplete}
                  className="btn btn-sm inline-flex items-center gap-1.5"
                  style={{
                    background: isActiveCompleted ? 'var(--verified)' : 'var(--cyan)',
                    color: '#061018'
                  }}
                >
                  <ListChecks size={15} />
                  <span>{isActiveCompleted ? 'Completed ✓' : 'Mark as Complete'}</span>
                </button>

                <button
                  type="button"
                  disabled={activeIdx >= lessons.length - 1}
                  onClick={() => setActiveId(lessons[activeIdx + 1].id)}
                  className="btn btn-ghost btn-sm inline-flex items-center gap-1"
                >
                  <span>Next Lesson</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No lessons available for this course yet.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
