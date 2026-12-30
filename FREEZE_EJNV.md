# jnvtimes.in — Bilingual (`EN | हिं`) & e-JNV Tutor Archive Freeze

**Status:** FROZEN / PRODUCTION LIVE (`v1.0-ejnv`)  
**Live Domain:** `https://jnvtimes.in`  
**Firebase Project:** `jnvtimes-in` (Spark **$0/month** plan — Auth: Email/Password + Google enabled; **no Blaze / no Storage**)

---

## 1. Rollout Freeze Policy

The core architecture for bilingual (`EN | हिं`) localization, the 8-region / 652-school JNV Directory, `/jnvst-prep`, the **Navo (`e-JNV`)** AI Tutor (`/e-jnv`, `<EjnvTutorDrawer />`, `/api/ejnv-tutor`), and Footer CTAs is **complete and frozen**.

**Going forward, keep `/api/ejnv-tutor` and core UI unchanged.** Only append verified static content or import official CSV updates.

---

## 2. Annual Low-Cost Content Refresh Workflow (Zero Quota Blowouts)

1. **Append New JNVST Class 6 / Class 9 PYQs:**
   - Add bilingual entries (`questionEn` / `questionHi`, `optionsEn` / `optionsHi`, `explanationEn` / `explanationHi`) to `data/jnvst-class6-bank.ts`, `data/jnvst-class9.ts`, or `data/jnvst-pyq-qa.ts`.
   - Update `url` inside `data/jnvst-papers.ts` only with real verified Google Drive / official `navodaya.gov.in` PDF links (leave `null` otherwise).
2. **Refresh the All-India JNV Directory (`data/jnv-schools.json`):**
   - Run `scripts/import-jnv-csv.ts` against an official NVS/government CSV to regenerate `data/jnv-schools.json` in one command with zero Firestore writes.
3. **Exam-Season Banner Updates:**
   - Edit `data/exam-season-banner.ts` (bump `id` so dismissed banners re-appear for the new exam cycle).
4. **Alumni Mentorship Tips & Community News:**
   - Users submit via `/contribute` (validated create-only `status == 'pending'` in `submissions`). Approve/reject inside `/admin`.
5. **Pre-Deploy Verification Gate:**
   ```bash
   npm run verify:ejnv
   npx tsc --noEmit
   npm run lint
   npm run build
   ```

---

## 3. Hotfix & Incident Drill (`fix/ejnv-*` off `v1.0-ejnv`)

1. Branch off the release tag for urgent patches:
   ```bash
   git checkout -b fix/ejnv-<issue-name> v1.0-ejnv
   ```
2. Keep edits minimal, pass `npm run verify:ejnv && npx tsc --noEmit && npm run lint && npm run build`, merge back to `main`, and deploy via `npx vercel --prod --yes`.
3. For instant rollback: promote the previous `READY` deployment in Vercel Dashboard (**jnvtimes-in → Deployments**). Never touch Hostinger `MX`/`TXT` email records (`seller@jnvtimes.in`).

---

## 4. Auth, Domain & Workspace Checklist

- Confirm `jnvtimes.in` and `www.jnvtimes.in` remain listed under **Firebase Console → Authentication → Settings → Authorized domains** (`https://console.firebase.google.com/project/jnvtimes-in/authentication/providers`).
- Leave the stopped GitHub Codespace preview tab untouched when deploying via Antigravity/Vercel.
- Never commit or stage `.env.local`.
