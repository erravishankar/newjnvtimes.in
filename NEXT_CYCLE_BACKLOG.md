# jnvtimes.in — Next-Cycle Content & Maintenance Backlog

All items below are strictly **static/append-only** or moderated via `/admin` so Firestore writes stay near zero on the **Firebase Spark ($0/month)** plan.

## Content Refresh Queue
- [ ] Append next cycle's **Class 6 JNVST** bilingual PYQ Q&As to `data/jnvst-pyq-qa.ts` and `data/jnvst-class6-bank.ts`.
- [ ] Append next cycle's **Class 9 LEST** bilingual practice questions to `data/jnvst-class9.ts`.
- [ ] Replace `url: null` entries in `data/jnvst-papers.ts` only with verified `navodaya.gov.in` or owner Google Drive PDF links.
- [ ] Re-run `scripts/import-jnv-csv.ts` when Navodaya Vidyalaya Samiti publishes updated district school lists / official regional portal URLs.
- [ ] Review and approve pending alumni mentorship tips in `/admin` (never publish unverified phone numbers or personal addresses).
- [ ] Bump `EXAM_SEASON_BANNER.id` in `data/exam-season-banner.ts` when a new JNVST registration window opens.

## Platform Hygiene & Lighthouse Budget
- [ ] Run `npm run verify:ejnv` before every PR/deploy (checks zero `.vercel.app` leaks, balanced `EN | HI` keys, zero `onSnapshot` listeners, zero heavy AI SDKs, valid `public/ads.txt`).
- [ ] Keep shared JS First Load under ~110 kB and avoid adding heavy client AI SDKs (`openai`, `@anthropic-ai/sdk`, `langchain`, `@google/generative-ai`).
- [ ] Set `NEXT_PUBLIC_ADMIN_EMAILS` in `.env.local` and Vercel env vars; align `firestore.rules` `isAdmin()` allowlist and deploy rules via `firebase deploy --only firestore:rules`.
- [ ] Re-check Google Search Console for `https://jnvtimes.in/sitemap.xml` and `https://jnvtimes.in/feed.xml` indexing coverage.
- [ ] Keep `jnvtimes.in` and `www.jnvtimes.in` in Firebase Auth Authorized domains and leave the stopped GitHub Codespace preview tab untouched.
