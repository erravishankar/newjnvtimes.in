# GA4 Setup & Funnel Exploration Guide (`jnvtimes.in`)

This guide documents the privacy-safe, **PII-free** GA4 event taxonomy implemented in [ga4-jnv.ts](../lib/ga4-jnv.ts) (`NEXT_PUBLIC_GA_ID=G-8K902S8Z5B`).

## 1. Custom Dimensions (Event-Scoped)

Register these in **GA4 Admin → Data display → Custom definitions → Create custom dimension**:

| Dimension name | Event parameter | Scope |
| :--- | :--- | :--- |
| Exam Class | `exam_class` | Event |
| Eligibility Result | `result_status` | Event |
| School ID | `school_id` | Event |
| District Slug | `district_slug` | Event |
| Alert Channel | `channel` | Event |
| Alert Topic | `topic` | Event |

## 2. Key Events (Conversions)

Mark these 3 events as Key Events under **GA4 Admin → Data display → Events**:

1. `jnv_eligibility_checked`
2. `jnv_checklist_completed`
3. `jnv_alert_opt_in_completed`

*(Keep `jnv_checklist_item_toggled` and `jnv_alert_opt_in_clicked` as supporting diagnostic events to measure drop-off between tap and completion.)*

## 3. Funnel Exploration

Create a **Funnel exploration** under **Explore → Funnel exploration** with these ordered steps:

1. `page_view` — `page_location` contains `/jnv/bihar/supaul`
2. `jnv_eligibility_checked`
3. `jnv_checklist_completed`
4. `jnv_alert_opt_in_completed`

Add `channel` or `exam_class` as a breakdown to compare conversion across WhatsApp vs. Web Push (`fcm_push`) vs. Email digest.

## 4. Privacy & Deduplication Guardrails

- **Zero PII:** DOB, roll numbers, names, phone numbers, emails, and Aadhaar/ID digits are never passed to `window.gtag`.
- **Eligibility check:** Fires only on explicit **Check Eligibility** submit button click (never on `onChange` keystrokes).
- **Checklist completion:** Deduplicated once per school using `localStorage` flag `jnv-ga4-completed-<school_id>`.
- **Alert opt-in split:** Tracks `jnv_alert_opt_in_clicked` on tap and `jnv_alert_opt_in_completed` only after permission grant / handoff confirmation.
