# Switching `jnvtimes.in` Live (Hostinger WordPress → Vercel)

Zero-downtime migration checklist for **JNV Times (`jnvtimes.in`)** — Next.js App Router + Firebase Spark Plan + Google AdSense.

> [!IMPORTANT]
> **Pre-flight status:** `public/ads.txt`, `app/sitemap.ts`, `app/robots.ts`, `app/feed.xml/route.ts`, global AdSense `<head>` script, and 301 WordPress redirects are already configured and verified. All canonical URLs point to `https://jnvtimes.in`.

---

## 1. Vercel Deployment & Environment Variables

### Option A — Deploy via Existing Linked Project (Fastest)
The repo is already linked to Vercel project `jnvtimes-in` with all environment variables uploaded:

```bash
cd /Users/er.ravi/.gemini/antigravity/scratch/jnvtimes
npx vercel --prod
```

*(To enable automatic deploys on every `git push`, connect GitHub first at `https://vercel.com/account/login-connections`, then run `npx vercel git connect`.)*

### Option B — Fresh Import in Vercel Dashboard
1. Go to **Vercel Dashboard → Add New → Project** and import `erravishankar/newjnvtimes.in` (`main` branch).
2. Keep **Framework Preset** as `Next.js` (Root Directory: `./`).
3. Under **Environment Variables**, add all **8 required keys** (+ optional canonical URL) for **Production**, **Preview**, and **Development** (copy values from your local `.env.local` — never commit `.env.local` to Git):
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_GA_ID` (`G-8K902S8Z5B`)
   - `NEXT_PUBLIC_ADSENSE_CLIENT_ID` (`ca-pub-8560573045448892`)
   - `NEXT_PUBLIC_SITE_URL` (`https://jnvtimes.in`) *(recommended)*
4. Click **Deploy**, then open **Project Settings → Domains** and add `jnvtimes.in` and `www.jnvtimes.in`.

---

## 2. Update DNS Records in Hostinger (Keep Email Working!)

Open **Hostinger hPanel → Domains → `jnvtimes.in` → DNS / Nameservers → DNS Records**.

1. **Delete or replace** only the old WordPress web records pointing to Hostinger parking/hosting IPs (`@` `A` records such as `92.112.198.244` / `77.37.76.86` and any old `www` `CNAME`/`A`).
2. **Add these records:**

| Type | Name / Host | Target / Points to | TTL |
|------|-------------|---------------------|-----|
| `A` | `@` | `76.76.21.21` | `300` (or Default) |
| `CNAME` | `www` | `cname.vercel-dns.com` | `300` (or Default) |

> [!TIP]
> **Vercel project-specific DNS values:** If **Vercel → Settings → Domains** shows newer recommended records for `jnvtimes-in`, you can use those directly instead:
> - `A` (`@`) → `216.198.79.1` *(optional secondary `A`: `64.29.17.1`)*
> - `CNAME` (`www`) → `27f0c89b8614d0e9.vercel-dns-017.com.`

> [!CAUTION]
> **DO NOT touch your `MX` or `TXT` records** (including SPF, DKIM, and DMARC entries). Leaving them unchanged ensures your Hostinger email (`seller@jnvtimes.in` and any other `@jnvtimes.in` mailboxes) keeps sending and receiving without interruption.

3. Wait 5–30 minutes for DNS propagation; Vercel automatically issues and renews SSL certificates for `jnvtimes.in` and `www.jnvtimes.in`.

---

## 3. Firebase Authorized Domains (Required for `/admin/login`)

1. Open **Firebase Console → Project `jnvtimes-in` → Authentication → Settings → Authorized domains**.
2. Click **Add domain** and add:
   - `jnvtimes.in`
   - `www.jnvtimes.in`
   - `jnvtimes-in.vercel.app` *(if not already listed)*
3. Confirm Firestore rules are deployed (`firebase deploy --only firestore:rules`) and your admin user exists under **Authentication → Users**.

---

## 4. Optional: Map Specific Old WordPress Post URLs (301 Redirects)

General WordPress redirects (`/category/:slug*`, `/tag/:slug*`, `/about-us`, `/contact-us`, `/privacy`, `/wp-admin`, `/wp-login.php`, and `/:year/:month/:slug*`) are already live in `next.config.mjs`.

To redirect any specific high-traffic legacy article URLs so you keep their Google rankings:
1. Open `next.config.mjs` and find the comment block inside `async redirects()`.
2. Add exact `301` entries, for example:
   ```js
   { source: '/jnvst-class-6-syllabus-pdf', destination: '/resources', statusCode: 301 },
   { source: '/navodaya-result-2025-check-online', destination: '/updates', statusCode: 301 },
   ```
3. Commit, push to `main`, and redeploy to Vercel.

---

## 5. Post-Cutover Live Checks

Once DNS flips, verify each URL returns HTTP `200` (or `301` for legacy paths):
- `https://jnvtimes.in/`
- `https://jnvtimes.in/api/health` → `{"status":"ok","firestoreConnected":true,...}`
- `https://jnvtimes.in/ads.txt` → `google.com, pub-8560573045448892, DIRECT, f08c47fec0942fa0`
- `https://jnvtimes.in/sitemap.xml` → submit in **Google Search Console**
- `https://jnvtimes.in/robots.txt`
- `https://jnvtimes.in/feed.xml`
- `https://jnvtimes.in/about-us` → HTTP `301` redirect to `/about`
- `https://jnvtimes.in/admin/login` → test admin sign-in (and `/admin/seed` if collections are empty)
- Send a test email to/from `seller@jnvtimes.in` to confirm mail continuity.
