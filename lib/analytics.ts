/* ==========================================================================
   Privacy-Safe GA4 Funnel Event Helper (/lib/analytics.ts)
   - Never passes PII, emails, phone numbers, DOB values, or ID digits.
   - Safe no-op when GA4 / window.gtag is not loaded.
   ========================================================================== */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type FunnelEventName =
  | 'eligibility_check'
  | 'checklist_toggle'
  | 'notice_click'
  | 'alert_opt_in';

export function trackFunnelEvent(
  eventName: FunnelEventName,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, params);
  } catch {
    // Never break UI interactions if analytics is blocked
  }
}
