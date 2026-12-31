/* ==========================================================================
   Zero-Cost Moderation Pack Export / Import & Schema Validator
   (/lib/moderationPack.ts)
   - Supports moderated alumni notes, JNV famousFor updates & career drafts.
   - Zero Firestore writes (Spark $0/month safe); bounded localStorage (max 20).
   ========================================================================== */

export type ModerationKind = 'alumni-note' | 'jnv-famous-for' | 'career-draft';

export interface ModerationDraft {
  id: string;
  kind: ModerationKind;
  targetSlug: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  sourceType: 'official-verified' | 'alumni-reported' | 'pending-verification';
  createdAt: string;
}

export const MOD_DRAFTS_KEY = 'jnvtimes-moderation-drafts-v1';
export const MAX_MOD_DRAFTS = 20;

const VALID_KINDS = new Set<ModerationKind>(['alumni-note', 'jnv-famous-for', 'career-draft']);
const VALID_SOURCES = new Set(['official-verified', 'alumni-reported', 'pending-verification']);

export function readModerationDrafts(): ModerationDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(MOD_DRAFTS_KEY) || '[]');
    return Array.isArray(raw) ? raw.slice(0, MAX_MOD_DRAFTS) : [];
  } catch {
    return [];
  }
}

export function saveModerationDrafts(items: ModerationDraft[]): ModerationDraft[] {
  const bounded = items.slice(0, MAX_MOD_DRAFTS);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(MOD_DRAFTS_KEY, JSON.stringify(bounded));
    } catch {
      // ignore
    }
  }
  return bounded;
}

export function validateModerationJson(rawText: string): {
  valid: ModerationDraft[];
  errors: string[];
} {
  const errors: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: [], errors: ['Invalid JSON syntax.'] };
  }
  if (!Array.isArray(parsed)) {
    return { valid: [], errors: ['Expected a JSON array of moderation draft objects.'] };
  }

  const valid: ModerationDraft[] = [];
  for (let i = 0; i < Math.min(parsed.length, MAX_MOD_DRAFTS); i += 1) {
    const row = parsed[i] as Record<string, unknown>;
    if (!row || typeof row !== 'object') {
      errors.push(`Row ${i + 1}: expected an object.`);
      continue;
    }
    const kind = String(row.kind || '') as ModerationKind;
    const titleEn = String(row.titleEn || '').trim();
    const titleHi = String(row.titleHi || '').trim();
    const bodyEn = String(row.bodyEn || '').trim();
    const bodyHi = String(row.bodyHi || '').trim();
    const sourceType = String(row.sourceType || 'pending-verification');

    if (!VALID_KINDS.has(kind)) {
      errors.push(`Row ${i + 1}: invalid kind "${kind}".`);
      continue;
    }
    if (!VALID_SOURCES.has(sourceType)) {
      errors.push(`Row ${i + 1}: invalid sourceType "${sourceType}".`);
      continue;
    }
    if (titleEn.length < 3 || bodyEn.length < 10) {
      errors.push(`Row ${i + 1}: titleEn (>=3 chars) and bodyEn (>=10 chars) are required.`);
      continue;
    }
    const combined = `${titleEn} ${titleHi} ${bodyEn} ${bodyHi}`;
    if (/\.vercel\.app/i.test(combined)) {
      errors.push(`Row ${i + 1}: staging .vercel.app URL is not allowed.`);
      continue;
    }

    valid.push({
      id: String(row.id || `mod-${Date.now().toString(36)}-${i}`),
      kind,
      targetSlug: String(row.targetSlug || 'general').slice(0, 120),
      titleEn: titleEn.slice(0, 180),
      titleHi: (titleHi || titleEn).slice(0, 180),
      bodyEn: bodyEn.slice(0, 1200),
      bodyHi: (bodyHi || bodyEn).slice(0, 1200),
      sourceType: sourceType as ModerationDraft['sourceType'],
      createdAt: String(row.createdAt || new Date().toISOString().slice(0, 10))
    });
  }

  return { valid, errors };
}

export function exportDraftsAsMarkdown(items: ModerationDraft[]): string {
  const header = `# jnvtimes.in Moderation Pack (${new Date().toISOString().slice(0, 10)})\n\n`;
  if (!items.length) return `${header}_No drafts saved locally._\n`;
  return (
    header +
    items
      .map(
        (d, idx) =>
          `## ${idx + 1}. [${d.kind}] ${d.titleEn}\n- **HI:** ${d.titleHi}\n- **Target:** \`${d.targetSlug}\` | **Status:** \`${d.sourceType}\`\n- **EN:** ${d.bodyEn}\n- **HI:** ${d.bodyHi}\n`
      )
      .join('\n')
  );
}
