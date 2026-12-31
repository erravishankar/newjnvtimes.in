/* ==========================================================================
   Student Study Roadmap Progress, Countdown & Bookmarks (/lib/student-progress.ts)
   - Validates exam slugs & phase IDs against EXAM_ROADMAPS.
   - Provides deterministic union merge for offline -> signed-in sync.
   ========================================================================== */

import { EXAM_ROADMAPS } from '../data/examRoadmaps';

export const STUDENT_PROGRESS_STORAGE_KEY = 'jnv_study_progress_v1';
export const STUDENT_EXTRAS_STORAGE_KEY = 'jnv_student_extras_v1';

export type StudentProgressMap = Record<string, string[]>;

export interface StudentTargetExam {
  slug: string;
  targetDate: string; // YYYY-MM-DD
  streakDays: number;
  lastCheckInDate: string | null; // YYYY-MM-DD
}

export interface StudentBookmarks {
  roadmaps: string[];
  resources: string[];
}

const VALID_PHASES_BY_SLUG = new Map<string, Set<string>>(
  EXAM_ROADMAPS.map((exam) => [exam.slug, new Set(exam.phases.map((p) => p.stage))])
);

export function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function sanitizeProgressMap(raw: unknown): StudentProgressMap {
  if (!isPlainObject(raw)) return {};
  const out: StudentProgressMap = {};
  for (const [slug, phasesRaw] of Object.entries(raw)) {
    const allowed = VALID_PHASES_BY_SLUG.get(slug);
    if (!allowed || !Array.isArray(phasesRaw)) continue;
    const cleaned = Array.from(
      new Set(
        phasesRaw
          .map((p) => String(p).trim())
          .filter((p) => allowed.has(p))
      )
    );
    if (cleaned.length > 0) {
      out[slug] = cleaned;
    }
  }
  return out;
}

export function sanitizeTargetExam(raw: unknown): StudentTargetExam | null {
  if (!isPlainObject(raw)) return null;
  const slug = typeof raw.slug === 'string' && VALID_PHASES_BY_SLUG.has(raw.slug)
    ? raw.slug
    : EXAM_ROADMAPS[0].slug;
  const targetDate =
    typeof raw.targetDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.targetDate)
      ? raw.targetDate
      : '';
  const streakNum = Number(raw.streakDays || 0);
  const streakDays = Number.isFinite(streakNum) && streakNum >= 0 ? Math.floor(streakNum) : 0;
  const lastCheckInDate =
    typeof raw.lastCheckInDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastCheckInDate)
      ? raw.lastCheckInDate
      : null;
  return { slug, targetDate, streakDays, lastCheckInDate };
}

export function sanitizeBookmarks(raw: unknown): StudentBookmarks {
  if (!isPlainObject(raw)) return { roadmaps: [], resources: [] };
  const roadmaps = Array.isArray(raw.roadmaps)
    ? Array.from(
        new Set(
          raw.roadmaps.map((s) => String(s).trim()).filter((s) => VALID_PHASES_BY_SLUG.has(s))
        )
      ).slice(0, 50)
    : [];
  const resources = Array.isArray(raw.resources)
    ? Array.from(
        new Set(
          raw.resources.map((s) => String(s).trim()).filter((s) => s.length >= 2 && s.length <= 128)
        )
      ).slice(0, 100)
    : [];
  return { roadmaps, resources };
}

export function mergeProgressMaps(
  localMap: StudentProgressMap,
  remoteMap: StudentProgressMap
): StudentProgressMap {
  const merged: StudentProgressMap = {};
  const allSlugs = new Set([...Object.keys(localMap), ...Object.keys(remoteMap)]);
  for (const slug of allSlugs) {
    const allowed = VALID_PHASES_BY_SLUG.get(slug);
    if (!allowed) continue;
    const combined = Array.from(
      new Set([...(localMap[slug] || []), ...(remoteMap[slug] || [])])
    ).filter((p) => allowed.has(p));
    if (combined.length > 0) {
      merged[slug] = combined;
    }
  }
  return merged;
}

export function mergeBookmarks(a: StudentBookmarks, b: StudentBookmarks): StudentBookmarks {
  return {
    roadmaps: Array.from(new Set([...a.roadmaps, ...b.roadmaps])).slice(0, 50),
    resources: Array.from(new Set([...a.resources, ...b.resources])).slice(0, 100)
  };
}
