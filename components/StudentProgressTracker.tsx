'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bookmark,
  CalendarClock,
  CheckSquare,
  Cloud,
  CloudOff,
  Flame,
  RotateCcw,
  Square
} from 'lucide-react';
import { EXAM_ROADMAPS, getRoadmapBySlug } from '../data/examRoadmaps';
import {
  STUDENT_EXTRAS_STORAGE_KEY,
  STUDENT_PROGRESS_STORAGE_KEY,
  mergeBookmarks,
  mergeProgressMaps,
  sanitizeBookmarks,
  sanitizeProgressMap,
  sanitizeTargetExam,
  type StudentBookmarks,
  type StudentProgressMap,
  type StudentTargetExam
} from '../lib/student-progress';
import { useAuth } from './AuthProvider';

type SyncStatus = 'guest' | 'syncing' | 'synced';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function readLocalProgress(): StudentProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STUDENT_PROGRESS_STORAGE_KEY);
    return raw ? sanitizeProgressMap(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

function writeLocalProgress(map: StudentProgressMap) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STUDENT_PROGRESS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalExtras(): { targetExam: StudentTargetExam; bookmarks: StudentBookmarks } {
  const defaultTarget: StudentTargetExam = {
    slug: EXAM_ROADMAPS[0].slug,
    targetDate: '',
    streakDays: 0,
    lastCheckInDate: null
  };
  if (typeof window === 'undefined') {
    return { targetExam: defaultTarget, bookmarks: { roadmaps: [], resources: [] } };
  }
  try {
    const raw = window.localStorage.getItem(STUDENT_EXTRAS_STORAGE_KEY);
    if (!raw) return { targetExam: defaultTarget, bookmarks: { roadmaps: [], resources: [] } };
    const parsed = JSON.parse(raw) as { targetExam?: unknown; bookmarks?: unknown };
    return {
      targetExam: sanitizeTargetExam(parsed.targetExam) || defaultTarget,
      bookmarks: sanitizeBookmarks(parsed.bookmarks)
    };
  } catch {
    return { targetExam: defaultTarget, bookmarks: { roadmaps: [], resources: [] } };
  }
}

function writeLocalExtras(targetExam: StudentTargetExam, bookmarks: StudentBookmarks) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STUDENT_EXTRAS_STORAGE_KEY,
      JSON.stringify({ targetExam, bookmarks })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function StudentProgressTracker() {
  const { user, openModal } = useAuth();
  const [activeSlug, setActiveSlug] = useState(EXAM_ROADMAPS[0].slug);
  const [progressMap, setProgressMap] = useState<StudentProgressMap>({});
  const [targetExam, setTargetExam] = useState<StudentTargetExam>({
    slug: EXAM_ROADMAPS[0].slug,
    targetDate: '',
    streakDays: 0,
    lastCheckInDate: null
  });
  const [bookmarks, setBookmarks] = useState<StudentBookmarks>({ roadmaps: [], resources: [] });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('guest');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeExam =
    EXAM_ROADMAPS.find((e) => e.slug === activeSlug) || EXAM_ROADMAPS[0];
  const completedStages = progressMap[activeExam.slug] || [];
  const totalPhases = activeExam.phases.length;
  const completedCount = completedStages.length;
  const pct = totalPhases > 0 ? Math.round((completedCount / totalPhases) * 100) : 0;

  const isActiveBookmarked = bookmarks.roadmaps.includes(activeExam.slug);
  const today = todayIsoDate();
  const checkedInToday = targetExam.lastCheckInDate === today;

  const daysRemaining = (() => {
    if (!targetExam.targetDate) return null;
    const diff = Math.ceil(
      (Date.parse(`${targetExam.targetDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) /
        86400000
    );
    return Number.isFinite(diff) ? diff : null;
  })();

  useEffect(() => {
    const localMap = readLocalProgress();
    const localExtras = readLocalExtras();
    setProgressMap(localMap);
    setTargetExam(localExtras.targetExam);
    setBookmarks(localExtras.bookmarks);

    if (!user) {
      setSyncStatus('guest');
      return;
    }

    let cancelled = false;
    setSyncStatus('syncing');

    void (async () => {
      try {
        const res = await fetch('/api/student/progress', { cache: 'no-store' });
        if (!res.ok) {
          if (!cancelled) setSyncStatus('guest');
          return;
        }
        const json = (await res.json()) as {
          progress?: unknown;
          targetExam?: unknown;
          bookmarks?: unknown;
        };
        const remoteMap = sanitizeProgressMap(json.progress);
        const remoteTarget = sanitizeTargetExam(json.targetExam);
        const remoteBookmarks = sanitizeBookmarks(json.bookmarks);

        const mergedProgress = mergeProgressMaps(localMap, remoteMap);
        const mergedBookmarks = mergeBookmarks(localExtras.bookmarks, remoteBookmarks);
        const mergedTarget: StudentTargetExam =
          remoteTarget && remoteTarget.streakDays >= localExtras.targetExam.streakDays
            ? {
                ...remoteTarget,
                targetDate: remoteTarget.targetDate || localExtras.targetExam.targetDate
              }
            : localExtras.targetExam;

        if (cancelled) return;
        setProgressMap(mergedProgress);
        setTargetExam(mergedTarget);
        setBookmarks(mergedBookmarks);
        writeLocalProgress(mergedProgress);
        writeLocalExtras(mergedTarget, mergedBookmarks);

        if (
          JSON.stringify(mergedProgress) !== JSON.stringify(remoteMap) ||
          JSON.stringify(mergedBookmarks) !== JSON.stringify(remoteBookmarks)
        ) {
          await fetch('/api/student/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              progress: mergedProgress,
              targetExam: mergedTarget,
              bookmarks: mergedBookmarks
            })
          });
        }
        if (!cancelled) setSyncStatus('synced');
      } catch {
        if (!cancelled) setSyncStatus('guest');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const scheduleSync = (
    nextMap: StudentProgressMap,
    nextTarget: StudentTargetExam,
    nextBookmarks: StudentBookmarks
  ) => {
    writeLocalProgress(nextMap);
    writeLocalExtras(nextTarget, nextBookmarks);
    if (!user) {
      setSyncStatus('guest');
      return;
    }

    setSyncStatus('syncing');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch('/api/student/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            progress: nextMap,
            targetExam: nextTarget,
            bookmarks: nextBookmarks
          })
        });
        setSyncStatus(res.ok ? 'synced' : 'guest');
      } catch {
        setSyncStatus('guest');
      }
    }, 600);
  };

  const togglePhase = (stage: string) => {
    const current = progressMap[activeExam.slug] || [];
    const nextForExam = current.includes(stage)
      ? current.filter((s) => s !== stage)
      : [...current, stage];
    const nextMap: StudentProgressMap = { ...progressMap };
    if (nextForExam.length > 0) nextMap[activeExam.slug] = nextForExam;
    else delete nextMap[activeExam.slug];
    setProgressMap(nextMap);
    scheduleSync(nextMap, targetExam, bookmarks);
  };

  const handleReset = () => {
    const nextMap: StudentProgressMap = { ...progressMap };
    delete nextMap[activeExam.slug];
    setProgressMap(nextMap);
    scheduleSync(nextMap, targetExam, bookmarks);
  };

  const handleDailyCheckIn = () => {
    if (checkedInToday) return;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const nextStreak =
      targetExam.lastCheckInDate === yesterday ? targetExam.streakDays + 1 : 1;
    const nextTarget: StudentTargetExam = {
      ...targetExam,
      streakDays: nextStreak,
      lastCheckInDate: today
    };
    setTargetExam(nextTarget);
    scheduleSync(progressMap, nextTarget, bookmarks);
  };

  const toggleRoadmapBookmark = (slug: string) => {
    const exists = bookmarks.roadmaps.includes(slug);
    const nextBookmarks: StudentBookmarks = {
      ...bookmarks,
      roadmaps: exists
        ? bookmarks.roadmaps.filter((s) => s !== slug)
        : [...bookmarks.roadmaps, slug]
    };
    setBookmarks(nextBookmarks);
    scheduleSync(progressMap, targetExam, nextBookmarks);
  };

  const pinnedExamInfo = getRoadmapBySlug(targetExam.slug) || EXAM_ROADMAPS[0];

  return (
    <div className="flex flex-col gap-5">
      {/* Main Progress Tracker */}
      <section className="panel-card glass" style={{ gap: 16 }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="panel-title">Study Roadmap Progress Tracker</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Check off roadmap phases as you complete them. Progress saves locally and syncs across devices when signed in.
            </p>
          </div>

          <span
            className={`badge text-[10px] inline-flex items-center gap-1 ${
              syncStatus === 'synced'
                ? 'badge-verified'
                : syncStatus === 'syncing'
                  ? 'badge-amber'
                  : 'badge-neutral'
            }`}
          >
            {syncStatus === 'synced' ? (
              <>
                <Cloud size={12} /> Synced to account
              </>
            ) : syncStatus === 'syncing' ? (
              <>
                <Cloud size={12} /> Syncing...
              </>
            ) : (
              <>
                <CloudOff size={12} /> Saved locally (Sign in to sync)
              </>
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select exam roadmap to track"
            className="control-select min-h-[44px] flex-1"
            value={activeExam.slug}
            onChange={(e) => setActiveSlug(e.target.value)}
          >
            {EXAM_ROADMAPS.map((exam) => (
              <option key={exam.slug} value={exam.slug}>
                {exam.name} ({exam.category})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => toggleRoadmapBookmark(activeExam.slug)}
            className={`btn btn-sm min-h-[44px] ${isActiveBookmarked ? 'btn-primary' : 'btn-ghost'}`}
          >
            <Bookmark size={13} />
            {isActiveBookmarked ? 'Bookmarked' : 'Bookmark Roadmap'}
          </button>

          <Link href={`/roadmap/${activeExam.slug}`} className="btn btn-primary btn-sm min-h-[44px]">
            Open {activeExam.name} <ArrowRight size={13} />
          </Link>

          {!user && (
            <button
              type="button"
              onClick={() => openModal('signin')}
              className="btn btn-ghost btn-sm min-h-[44px]"
            >
              Sign In to Sync
            </button>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span>
              Completed <strong>{completedCount}</strong> / {totalPhases} phases
            </span>
            <strong style={{ color: 'var(--cyan-text)' }}>{pct}%</strong>
          </div>
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 w-full overflow-hidden rounded-full"
            style={{ background: 'rgba(255,255,255,0.08)' }}
          >
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${pct}%`, background: 'var(--cyan)' }}
            />
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {activeExam.phases.map((phase, idx) => {
            const checked = completedStages.includes(phase.stage);
            return (
              <button
                key={phase.stage}
                type="button"
                onClick={() => togglePhase(phase.stage)}
                aria-pressed={checked}
                className="flex items-start gap-2.5 rounded-xl border p-3 text-left min-h-[44px] transition"
                style={{
                  borderColor: checked ? 'rgba(0, 240, 255, 0.45)' : 'var(--border)',
                  background: checked ? 'rgba(0, 240, 255, 0.08)' : 'rgba(255,255,255,0.02)'
                }}
              >
                {checked ? (
                  <CheckSquare size={17} style={{ color: 'var(--cyan-text)', flexShrink: 0, marginTop: 1 }} />
                ) : (
                  <Square size={17} style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: 1 }} />
                )}
                <div className="flex flex-col gap-0.5 text-xs">
                  <strong>
                    Phase {idx + 1}: {phase.stage}
                  </strong>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {phase.title} ({phase.duration})
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span style={{ color: 'var(--text-subtle)' }}>
            Storage: <code>jnv_study_progress_v1</code>
          </span>
          <button
            type="button"
            onClick={handleReset}
            disabled={completedCount === 0}
            className="btn btn-ghost btn-sm min-h-[44px] disabled:opacity-40"
          >
            <RotateCcw size={13} /> Reset Progress
          </button>
        </div>
      </section>

      {/* Exam Countdown, Daily Target Streak & Bookmarks */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="panel-card glass" style={{ gap: 12 }}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold inline-flex items-center gap-2">
              <CalendarClock size={16} style={{ color: 'var(--cyan-text)' }} />
              Exam Countdown &amp; Daily Streak
            </h3>
            <span className="badge badge-amber text-[10px] inline-flex items-center gap-1">
              <Flame size={12} /> {targetExam.streakDays}d Streak
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <select
              aria-label="Pin target exam"
              className="control-select min-h-[44px]"
              value={targetExam.slug}
              onChange={(e) => {
                const nextTarget = { ...targetExam, slug: e.target.value };
                setTargetExam(nextTarget);
                scheduleSync(progressMap, nextTarget, bookmarks);
              }}
            >
              {EXAM_ROADMAPS.map((ex) => (
                <option key={ex.slug} value={ex.slug}>{ex.name}</option>
              ))}
            </select>
            <input
              type="date"
              aria-label="Target exam date"
              className="control-input min-h-[44px]"
              value={targetExam.targetDate}
              onChange={(e) => {
                const nextTarget = { ...targetExam, targetDate: e.target.value };
                setTargetExam(nextTarget);
                scheduleSync(progressMap, nextTarget, bookmarks);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>
              <strong>{pinnedExamInfo.name}:</strong>{' '}
              {daysRemaining === null
                ? 'Set a target exam date'
                : daysRemaining >= 0
                  ? `${daysRemaining} day(s) remaining`
                  : 'Exam date passed — update target'}
            </span>
            <button
              type="button"
              disabled={checkedInToday}
              onClick={handleDailyCheckIn}
              className="btn btn-primary btn-sm min-h-[44px] disabled:opacity-50"
            >
              {checkedInToday ? 'Checked In Today ✓' : 'Log Today’s Study'}
            </button>
          </div>
        </section>

        <section className="panel-card glass" style={{ gap: 12 }}>
          <h3 className="text-base font-bold inline-flex items-center gap-2">
            <Bookmark size={16} style={{ color: 'var(--cyan-text)' }} />
            Saved Roadmaps &amp; Resources ({bookmarks.roadmaps.length + bookmarks.resources.length})
          </h3>
          {bookmarks.roadmaps.length === 0 && bookmarks.resources.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Click <strong>Bookmark Roadmap</strong> above or bookmark teacher notes on{' '}
              <Link href="/teacher" className="underline" style={{ color: 'var(--cyan-text)' }}>
                /teacher
              </Link>{' '}
              to pin them here.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 text-xs">
              {bookmarks.roadmaps.map((slug) => {
                const rm = getRoadmapBySlug(slug);
                if (!rm) return null;
                return (
                  <Link
                    key={slug}
                    href={`/roadmap/${slug}`}
                    className="badge badge-new hover:underline"
                  >
                    {rm.name}
                  </Link>
                );
              })}
              {bookmarks.resources.map((rid) => (
                <Link key={rid} href="/teacher" className="badge badge-amber hover:underline">
                  Resource: {rid}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
