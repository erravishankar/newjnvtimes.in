/* ==========================================================================
   Client-Side e-JNV Tutor Telemetry & Notes Exporter (/lib/ejnvAnalytics.ts)
   - 100% localStorage-backed (zero Firestore read/write quota impact).
   ========================================================================== */

export interface EjnvAnalyticsState {
  queries: number;
  topicCounts: Record<string, number>;
  studyPlanGenerations: number;
  pinnedCount: number;
  lastUpdated: string;
}

const STATS_KEY = 'jnvtimes-ejnv-analytics-v1';

const EMPTY_STATS: EjnvAnalyticsState = {
  queries: 0,
  topicCounts: {},
  studyPlanGenerations: 0,
  pinnedCount: 0,
  lastUpdated: ''
};

export function readEjnvStats(): EjnvAnalyticsState {
  if (typeof window === 'undefined') return { ...EMPTY_STATS };
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return { ...EMPTY_STATS };
    const parsed = JSON.parse(raw) as Partial<EjnvAnalyticsState>;
    return {
      queries: Number(parsed.queries) || 0,
      topicCounts: parsed.topicCounts && typeof parsed.topicCounts === 'object' ? parsed.topicCounts : {},
      studyPlanGenerations: Number(parsed.studyPlanGenerations) || 0,
      pinnedCount: Number(parsed.pinnedCount) || 0,
      lastUpdated: typeof parsed.lastUpdated === 'string' ? parsed.lastUpdated : ''
    };
  } catch {
    return { ...EMPTY_STATS };
  }
}

function writeEjnvStats(next: EjnvAnalyticsState): EjnvAnalyticsState {
  if (typeof window === 'undefined') return next;
  const stamped = { ...next, lastUpdated: new Date().toISOString() };
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stamped));
  } catch {
    // ignore storage errors
  }
  return stamped;
}

export function trackEjnvQuery(topicLabel: string): void {
  const cur = readEjnvStats();
  const key = (topicLabel || 'General').slice(0, 32);
  writeEjnvStats({
    ...cur,
    queries: cur.queries + 1,
    topicCounts: {
      ...cur.topicCounts,
      [key]: (cur.topicCounts[key] || 0) + 1
    }
  });
}

export function trackStudyPlanGenerated(): void {
  const cur = readEjnvStats();
  writeEjnvStats({
    ...cur,
    studyPlanGenerations: cur.studyPlanGenerations + 1
  });
}

export function setPinnedNotesCount(count: number): void {
  const cur = readEjnvStats();
  writeEjnvStats({ ...cur, pinnedCount: Math.max(0, count) });
}

export function resetLocalEjnvStats(): EjnvAnalyticsState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STATS_KEY);
    } catch {
      // ignore
    }
  }
  return { ...EMPTY_STATS };
}

export function formatNotesText(
  notes: { savedAt: string; textEn: string; textHi: string }[],
  lang: 'en' | 'hi'
): string {
  const header =
    lang === 'hi'
      ? 'JNV Times — नवो (e-JNV) सेव किए गए अध्ययन नोट्स\nhttps://jnvtimes.in/e-jnv\n========================================\n\n'
      : 'JNV Times — Navo (e-JNV) Pinned Study Notes\nhttps://jnvtimes.in/e-jnv\n========================================\n\n';
  return (
    header +
    notes
      .map((n, i) => `[${i + 1}] (${n.savedAt})\n${lang === 'hi' ? n.textHi : n.textEn}\n`)
      .join('\n----------------------------------------\n\n')
  );
}

export function downloadNotesAsTxt(
  notes: { savedAt: string; textEn: string; textHi: string }[],
  lang: 'en' | 'hi'
): void {
  if (typeof window === 'undefined' || !notes.length) return;
  const content = formatNotesText(notes, lang);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jnvtimes-navo-notes-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
