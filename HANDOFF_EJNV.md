# jnvtimes.in — e-JNV Tutor & Platform Handoff & Changelog

**Platform:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Firebase **Spark ($0/month)** · Vercel Hobby  
**Canonical Domain:** `https://jnvtimes.in` (`www.jnvtimes.in` redirects `308` → root)  
**Firebase Project:** `jnvtimes-in` (Auth: Email/Password + Google enabled; **no Blaze / no Storage required**)  
**AdSense Publisher:** `pub-8560573045448892` (`public/ads.txt` verified)  
**Analytics:** Google Analytics 4 (`G-8K902S8Z5B`)

---

## 1. Bilingual Architecture (`EN | हिं`)

- **Context & Persistence:** `app/components/LanguageProvider.tsx` (re-exported at `components/LanguageProvider.tsx`) stores the active language in `localStorage` (`jnvtimes_lang`, reading legacy `jnvtimes-lang` as fallback), sets `document.documentElement.lang` (`"en"` | `"hi"`), and switches instantly with zero reloads or Firestore reads.
- **Typography:** `Google Sans` with `Plus Jakarta Sans` and `Noto Sans Devanagari` fallbacks loaded via stylesheet links in `app/layout.tsx` (zero offline `next/font/google` build failures).
- **Shortcuts:** `Alt+L` globally toggles `EN | हिं` (`components/SiteShell.tsx`); `/` focuses the prompt on `/e-jnv`; `Esc` closes the floating tutor drawer.
- **Dictionary & Helpers:** `data/translations.ts` and `lib/i18n.ts` (`pickText`, `pickField`, `formatLocalizedDate`, `estimateReadingTimeMinutes`).

---

## 2. Core Modules & Changelog

### All-India JNV Directory (8 NVS Regions · 652 Schools)
- **Data:** `data/nvs-regions.ts` (Bhopal, Chandigarh, Hyderabad, Jaipur, Lucknow, Patna, Pune, Shillong with bilingual HQs, addresses, covered States/UTs, and official NVS links) + `data/jnv-schools.json` (**652 unique schools**, zero duplicate slugs).
- **CSV Pipeline:** `scripts/import-jnv-csv.ts` regenerates `data/jnv-schools.json` in one command with zero Firebase quota usage.
- **Routes & UI:** `/directory` (`components/DirectoryExplorer.tsx`, 24 cards/page, supports `?region=<Region>` query param), `/directory/[slug]` (`components/SchoolProfileView.tsx` with `["School", "EducationalOrganization"]` JSON-LD and approved senior tips), and reusable `components/NvsRegionsStrip.tsx` mounted on `/e-jnv` and `/jnvst-prep`.

### JNVST Entrance Exam Prep Hub (`/jnvst-prep`)
- **Question Banks (56 Unique Bilingual Questions):** `data/jnvst-types.ts`, `data/jnvst-prep.ts`, `data/jnvst-class6-bank.ts` (40 Class 6), `data/jnvst-class9.ts` (16 Class 9).
- **Additional Datasets:** `data/jnv-syllabus.ts` (exam patterns & document checklist), `data/jnvst-papers.ts` (8 paper/OMR entries with `url: null` until real PDFs are added — zero fake links), `data/jnvst-pyq-qa.ts` (6 bilingual solved PYQ Q&As).
- **7-Tab Client (`components/JnvstPrepClient.tsx`):** Overview & Planner (includes `NvsRegionsStrip`), Topic Practice, Timed Mock Test (no ads during active test), Papers & PYQs, PYQ Q&A, Interactive Mini-OMR, and Saved Bookmarks/History.
- **SEO & Footer CTA:** Prominent glowing cyan **"JNVST Prep Hub / नवोदय तैयारी हब"** CTA button in `components/Footer.tsx`, plus `/jnvst-prep` & `/e-jnv` links, `app/sitemap.ts` entries, and `SoftwareApplication` + `EducationalOrganization` JSON-LD.

### Navo (`e-JNV`) AI Tutor
- **Grounded Local Engine:** `lib/ejnvTutor.ts` — instant zero-cost bilingual answers pulling strictly from local verified datasets (`jnv-syllabus`, `jnv-faq`, `jnv-houses`, `jnvst-pyq-qa`, `jnvst-prep`, `nvs-regions`, `jnv-schools`). Refuses fabricated dates, cutoffs, phone numbers, or addresses and points users to `https://navodaya.gov.in`.
- **Rate-Limited API Route:** `app/api/ejnv-tutor/route.ts` — in-memory per-IP rate limit (`20 req/min`), 400-char input cap, zero secrets exposed, safe fallback to local grounded replies.
- **Floating Drawer:** `components/EjnvTutorDrawer.tsx` — mounted in `app/layout.tsx` (`no-print`), capped at 20 `localStorage` messages, starter chips, `speechSynthesis` **Listen / सुनें** (`en-IN`/`hi-IN`), **Copy Summary**, offline/local-mode banner, **Suggest Topic** → `/contribute`, and **Open Full Workspace** link.
- **Dedicated Workspace (`/e-jnv`):** `app/e-jnv/page.tsx` + `components/EjnvWorkspaceClient.tsx` — 6 topic presets, Copy/Listen/Pin to Notes/`.txt` export/Make Flashcard, interactive printable **7-Day Study Plan Builder**, **Parent Summary** copy button, offline/local-mode banner, and `NvsRegionsStrip`.
- **Analytics & Quiz Bridge:** `lib/ejnvAnalytics.ts` (client-only `localStorage` counters, `.txt` export, reset) and `lib/ejnvQuizBridge.ts` (flashcards + subject detection).

### Community, Campus Life, Auth & Admin
- **Bilingual Content Pages:** `/faq` (`FAQPage` JSON-LD), `/campus-life` (4 Houses: Aravalli, Nilgiri, Shivalik, Udaigiri), `/resources`, `/tracker` (DOB eligibility, unofficial cutoff estimator, printable document checklist), `/quiz`, `/alumni`, `/contribute`, `/updates`, `/about`, `/contact`, `/privacy-policy`, `/disclaimer`, `/terms`.
- **Right-Corner Auth Popup:** `components/AuthCornerModal.tsx` + `components/AuthProvider.tsx` + `lib/auth.ts` (`prompt: 'select_account'`, Email/Password, reset password, strict `isAdminUser` gate).
- **Diagnostics & Seed:** `/admin/seed` (idempotent starter notices + chunked 25/50-doc regional sync with pause/resume), `/admin/status` (`e-JNV Tutor & Auth Readiness` card), `/admin/backup` (JSON export/restore).

---

## 3. Firebase Spark ($0/month) Quota Protection

- **Zero Unthrottled Listeners:** Automated check (`npm run verify:ejnv`) enforces zero `onSnapshot` calls across `app/`, `components/`, `lib/`, and `data/`.
- **Local-Dataset First:** `/directory`, `/resources`, `/tracker`, `/jnvst-prep`, `/e-jnv`, `/faq`, and `/campus-life` render from bundled static files (`0` Firestore reads).
- **Bounded `localStorage`:** Chat history (`20` messages), pinned notes (`30`), mock attempt history (`15`), quiz history, bookmarks, and analytics stay strictly client-side.
- **Firestore Security Rules (`firestore.rules`):** Public read on `notices`, `schools`, `resources`, `quizzes`, `alumni`; validated size-bounded public create-only (`status == 'pending'`) on `submissions`; strict `isAdmin()` (`email_verified == true` + `admin == true` claim or allowlisted email) for all writes/moderation.
- **Graceful Fallback:** `lib/firestore.ts` wraps every Firestore read in `try/catch` falling back to `data/starter-notices.ts` and local samples.

---

## 4. Auth, Domain & Workspace Hygiene

- **Firebase Authorized Domains:** Confirm `jnvtimes.in` and `www.jnvtimes.in` are listed under **Firebase Console → Authentication → Settings → Authorized domains** (`https://console.firebase.google.com/project/jnvtimes-in/authentication/providers`).
- **Admin Env Var:** Set `NEXT_PUBLIC_ADMIN_EMAILS` in `.env.local` and Vercel Project Environment Variables, keep `firestore.rules` aligned, and run `firebase deploy --only firestore:rules`.
- **GitHub Codespace Hygiene:** Leave the stopped GitHub Codespace preview tab untouched when deploying via Antigravity/Vercel.
- **Secrets Guard:** Never stage or commit `.env.local`.

---

## 5. Pre-Deploy Gate & Rollback Steps

### Pre-Deploy Verification Commands
```bash
npm run verify:ejnv
npx tsc --noEmit
npm run lint
npm run build
```

### Rollback Procedure (Zero Downtime)
1. **Vercel Instant Rollback:** Open **Vercel Dashboard → `jnvtimes-in` → Deployments**, select the previous `READY` production deployment (e.g., `18facf3`), click **⋯ → Promote to Production**. (Or run `npx vercel rollback <deployment-url>`.)
2. **Git Rollback:** Revert to the last tagged release:
   ```bash
   git checkout v1.0.0-launch   # inspect, or create a revert commit on main:
   git revert --no-edit <bad-commit-sha>
   git push origin main
   npx vercel --prod --yes
   ```
3. **DNS & Email Safety:** Never modify Hostinger `MX` (`mx1.hostinger.com`, `mx2.hostinger.com`) or `TXT` SPF records during any web rollback (`seller@jnvtimes.in` remains unaffected).
