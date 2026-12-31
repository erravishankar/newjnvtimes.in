/* ==========================================================================
   Typed PII-Free GA4 Event Taxonomy & Helper (/lib/ga4-jnv.ts)
   - Strict snake_case event names & safe context params ONLY.
   - NEVER send DOB, roll number, name, phone, email, Aadhaar, or any PII.
   - Safe no-op during SSR or when gtag is unavailable/blocked.
   ========================================================================== */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type JnvGa4Event =
  | {
      name: 'jnv_eligibility_checked';
      params: {
        exam_class: '6' | '9' | '11';
        result_status: 'eligible' | 'borderline' | 'ineligible';
        same_district: boolean;
        district_slug?: string;
      };
    }
  | {
      name: 'jnv_checklist_item_toggled';
      params: {
        school_id: string;
        doc_id: string;
        checked: boolean;
        completed_count: number;
      };
    }
  | {
      name: 'jnv_checklist_completed';
      params: {
        school_id: string;
        total_items: number;
        required_completed: boolean;
      };
    }
  | {
      name: 'jnv_alert_opt_in_clicked';
      params: {
        channel: 'fcm_push' | 'whatsapp' | 'email';
        topic: string;
        source_page: string;
      };
    }
  | {
      name: 'jnv_alert_opt_in_completed';
      params: {
        channel: 'fcm_push' | 'whatsapp' | 'email';
        topic: string;
        district_slug?: string;
      };
    };

export function trackJnvEvent(event: JnvGa4Event): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', event.name, event.params);
  } catch {
    // Never disrupt UI flows if GA4 is blocked
  }
}
