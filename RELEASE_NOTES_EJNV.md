# e-JNV Tutor (`Navo`) — Release Notes, Security & Rollback Runbook

Bilingual (`EN | हिं`) operational guide for **JNV Times (`jnvtimes.in`)** — Next.js App Router + Vercel + Firebase Spark Plan.

---

## 1. Architecture Overview / संरचना

| Component | Path | Purpose |
|-----------|------|---------|
| Grounded Engine | `lib/ejnvTutor.ts` | Zero-cost bilingual replies grounded in local verified datasets (`jnv-syllabus.ts`, `jnvst-prep.ts`, `jnvst-pyq-qa.ts`, `jnv-faq.ts`, `jnv-houses.ts`, `nvs-regions.ts`, `jnv-schools.json`) |
| API Route | `app/api/ejnv-tutor/route.ts` | Rate-limited POST endpoint (`20 req/min` per IP, `400`-char input cap, zero secrets exposed, graceful fallback) |
| Floating Drawer | `components/EjnvTutorDrawer.tsx` | Bottom-right `Navo · e-JNV` launcher + drawer (hidden on `@media print`, last 20 messages in `localStorage`) |
| Full Workspace | `app/e-jnv/page.tsx` + `components/EjnvWorkspaceClient.tsx` | Topic presets, Copy / Listen (`speechSynthesis`) / Pin to Notes / Doubt-to-Flashcard bridge, interactive **7-Day Study Plan Builder** |
| Local Telemetry | `lib/ejnvAnalytics.ts` | Bounded `localStorage` counters + `.txt` note export + reset (0 Firestore writes) |
| Quiz Bridge | `lib/ejnvQuizBridge.ts` | Converts pinned replies into `localStorage` flashcards + subject jump to `/jnvst-prep` |
| Diagnostics | `app/admin/status/page.tsx` | Shows `/api/ejnv-tutor` health, local counts, and domain cutover checklist |

---

## 2. Security & Spark-Plan Guardrails

- **`firestore.rules`**:
  - `notices`, `schools`, `resources`, `quizzes`, `alumni`: public `read`, strict **verified admin-only** `write` (`request.auth.token.admin == true` OR allowlisted `email_verified == true` admin email — blocks standard Google sign-in users).
  - `submissions`: public `create`-only with strict length/type/status validation (`status == 'pending'`); admin-only `read`/`update`/`delete`.
- **Deploy updated rules after review:**
  ```bash
  firebase deploy --only firestore:rules
  ```
- **API Safety:** `/api/ejnv-tutor` enforces payload length caps and per-IP sliding-window rate limiting with zero external API keys required.

---

## 3. Rollback to Static-Only Mode / रोलबैक प्रक्रिया

If you ever need to disable the API route without losing any student notes or bookmarks:
1. Client components (`EjnvTutorDrawer.tsx` and `EjnvWorkspaceClient.tsx`) **automatically fall back** to local `answerWithNavo()` if `/api/ejnv-tutor` returns non-200 or is removed.
2. To remove the floating launcher only, comment out `<EjnvTutorDrawer />` in `app/layout.tsx` and redeploy (`npx vercel --prod`).
3. Student `localStorage` keys (`jnvtimes-navo-chat-v1`, `jnvtimes-navo-notes-v1`, `jnvtimes-ejnv-flashcards-v1`) remain untouched.

---

## 4. Domain, Auth & Post-Cutover Verification Checklist

- [ ] Confirm **`jnvtimes.in`** and **`www.jnvtimes.in`** are listed under **Firebase Console → `jnvtimes-in` → Authentication → Settings → Authorized domains** *(Email/Password and Google providers are already enabled)*.
- [ ] Add your exact Google admin email to `NEXT_PUBLIC_ADMIN_EMAILS` in Vercel & `.env.local` (and inside `firestore.rules` `isAdmin()` if not using custom claim `admin: true`).
- [ ] Keep the stopped **GitHub Codespace** preview tab untouched when deploying via **Antigravity / Vercel**.
- [ ] Smoke-test live URLs after deploy:
  - `https://jnvtimes.in/e-jnv`
  - `https://jnvtimes.in/jnvst-prep`
  - `https://jnvtimes.in/ads.txt`
  - `https://jnvtimes.in/sitemap.xml`
  - `https://jnvtimes.in/api/health`
