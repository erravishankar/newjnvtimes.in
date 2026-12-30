/* ==========================================================================
   Lightweight i18n Helpers (/lib/i18n.ts)
   - Re-exports types and helpers from /data/translations.ts
   - Pure functions (zero side effects, zero Firestore reads)
   ========================================================================== */

import { UI_STRINGS, type BilingualText, type Locale } from '../data/translations';

export type { BilingualText, Locale };

export function pickText(text: BilingualText, lang: Locale): string {
  return lang === 'hi' ? text.hi : text.en;
}

export function pickField(enValue: string, hiValue: string | null | undefined, lang: Locale): string {
  if (lang === 'hi' && hiValue && hiValue.trim()) {
    return hiValue;
  }
  return enValue;
}

export function translate(lang: Locale, key: string, fallback?: string): string {
  return UI_STRINGS[lang][key] ?? UI_STRINGS.en[key] ?? fallback ?? key;
}

export function formatLocalizedDate(isoDate: string | undefined | null, lang: Locale): string {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function estimateReadingTimeMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}
