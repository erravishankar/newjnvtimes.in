# Search Console, AdSense & Post-Launch Maintenance Checklist (`jnvtimes.in`)

Lightweight maintenance guide for **JNV Times (`jnvtimes.in`)** running on Next.js App Router + Vercel + Firebase Spark Plan.

---

## 1. Google Search Console Setup & Feed Submission

1. Open [Google Search Console](https://search.google.com/search-console) and select the **`jnvtimes.in`** Domain property.
2. Go to **Indexing → Sitemaps** and submit both URLs:
   - `https://jnvtimes.in/sitemap.xml` *(indexes core pages, notices, and all 650 JNV profiles)*
   - `https://jnvtimes.in/feed.xml` *(RSS 2.0 feed of latest 20 notices)*
3. Wait 24–72 hours and verify both show **Status: Success** with zero canonical/indexing errors.
4. Use **URL Inspection** to request initial indexing on:
   - `https://jnvtimes.in/`
   - `https://jnvtimes.in/directory`
   - `https://jnvtimes.in/resources`
   - `https://jnvtimes.in/tracker`
   - `https://jnvtimes.in/updates`

---

## 2. Verify AdSense `ads.txt` & Head Script

1. Confirm `https://jnvtimes.in/ads.txt` returns HTTP `200 OK` with the exact line:
   ```text
   google.com, pub-8560573045448892, DIRECT, f08c47fec0942fa0
   ```
2. Inside **Google AdSense → Sites → `jnvtimes.in`**, verify:
   - **ads.txt status:** `Authorized` *(may take up to 24–48 hours after DNS cutover to refresh)*
   - **Auto ads / verification:** Active (detected via `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8560573045448892" crossorigin="anonymous">`)
3. Check Core Web Vitals inside Search Console monthly — all `<AdUnit />` slots reserve fixed `min-height` (`96px` / `112px` / `250px`) to prevent Cumulative Layout Shift (CLS).

---

## 3. Monitor 301 Redirects from Old WordPress URLs

Run these checks anytime from Terminal:

```bash
curl -sS -o /dev/null -w "about-us: %{http_code} -> %{redirect_url}\n" https://jnvtimes.in/about-us
curl -sS -o /dev/null -w "contact-us: %{http_code} -> %{redirect_url}\n" https://jnvtimes.in/contact-us
curl -sS -o /dev/null -w "privacy: %{http_code} -> %{redirect_url}\n" https://jnvtimes.in/privacy
curl -sS -o /dev/null -w "category: %{http_code} -> %{redirect_url}\n" https://jnvtimes.in/category/news
curl -sS -o /dev/null -w "wp-login: %{http_code} -> %{redirect_url}\n" https://jnvtimes.in/wp-login.php
```

Every line should print **`301`**.

To add redirects for any top-ranking legacy WordPress article discovered under **Search Console → Indexing → Pages (Not found / 404)**:
1. Open `next.config.mjs` and add entries inside `async redirects()` with `statusCode: 301`.
2. Commit, push to `main`, and redeploy via `npx vercel --prod`.

---

## 4. Publishing Draft Notices from `scripts/sample-notices.json`

Five reviewed, bilingual (`EN | हिं`) draft notices live in `scripts/sample-notices.json`:
1. `jnvst-admission-window-overview`
2. `jnvst-exam-pattern-syllabus-guide`
3. `jnv-required-documents-checklist`
4. `nvs-region-wise-jnv-directory-guide`
5. `jnv-alumni-spotlight-call-2027`

To publish:
1. Sign in at `https://jnvtimes.in/admin/login` (ensure `jnvtimes.in` and `www.jnvtimes.in` are in Firebase Authorized domains).
2. Review each notice text against current-year NVS circulars, then add/publish the ones you want inside `/admin` (or import selectively via `/admin/backup` after changing `"status"`).
3. Keep official links strictly pointing to `navodaya.gov.in`, `ncert.nic.in`, `cbse.gov.in`, or `cbseacademic.nic.in`.

---

## 5. Monthly Spark-Plan & Email Hygiene

- **Firestore Spark-plan quotas:** Public `/directory`, `/resources`, and `/tracker` read static bundled datasets (0 Firestore reads). Admin `/admin/seed` skips duplicate slugs and chunks writes at 25–50 docs per batch.
- **No real-time listeners:** Zero `onSnapshot` listeners exist in the codebase.
- **Uptime monitor:** Point UptimeRobot (free) to `https://jnvtimes.in/api/health` (expected: HTTP `200`, `"firestoreConnected": true`).
- **Email continuity:** Never remove `MX` (`mx1.hostinger.com`, `mx2.hostinger.com`) or SPF/DKIM/DMARC `TXT` records from Hostinger DNS so `seller@jnvtimes.in` stays live.
- **Backups:** Export a monthly timestamped JSON snapshot from `https://jnvtimes.in/admin/backup`.
