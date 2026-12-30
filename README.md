# JNV Times (`jnvtimes.in`)

**The Pulse of Every Navodayan** — independent, bilingual (`EN | हिं`), mobile-first, PWA-ready digital hub for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants across India.

## What's Inside
- **Live Zero-Dependency SPA Preview:** `index.html`, `styles/`, `js/`, `sw.js`, `offline.html`, `server.mjs`
- **Next.js App Router + SEO + Trust Pages:** `app/` (`page.tsx`, `updates/`, `directory/`, `about/`, `contact/`, `privacy-policy/`, `disclaimer/`, `offline/`, `manifest.ts`, `sitemap.ts`, `robots.ts`, `error.tsx`, `not-found.tsx`), `components/` (`Analytics.tsx`, `AdUnit.tsx`), `next.config.mjs`
- **Firebase Production Rules & Seeders:** `firestore.rules`, `storage.rules`, `firebase.json`, `scripts/seed-firestore.mjs`, `/admin/seed`

## Step-by-Step Setup & Deployment

### 1. Paste Firebase Keys into `.env.local`
```bash
cp .env.local.example .env.local
```
Fill in:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- Optional: `NEXT_PUBLIC_GA_ID` (GA4) and `NEXT_PUBLIC_ADSENSE_CLIENT_ID` (AdSense)

*(For the zero-dependency SPA preview without Next.js, add the same keys in `js/services/firebase-config.js`.)*

### 2. Deploy Firestore & Storage Security Rules
```bash
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy --only firestore:rules,storage
```
- `firestore.rules`: Public read on `notices`, `schools`, `resources`; public create-only (`status == "pending"`) on `submissions`; write/update/delete strictly for authenticated users (`request.auth != null`).
- `storage.rules`: Public read under `/resources/`, `/notices/`, `/schools/`; write/upload/delete strictly for authenticated users (`request.auth != null`).

### 3. Seed Initial Data (Idempotent — Zero Duplicates)
- **In-app:** Sign in at `/admin/login`, open **`/admin/seed`** (or click **Seed Initial Data** in `/admin`). It checks existing documents by `slug` and inserts:
  - **4 sample Notices** (JNVST Class 6 Admission, Class 9 Lateral Entry, CBSE Board Results, Campus News)
  - **8 sample JNV Schools** (one from each region: Patna, Lucknow, Bhopal, Chandigarh, Hyderabad, Jaipur, Pune, Shillong)
  - **4 sample PYQs/Resources** (Class 6 Mental Ability, Arithmetic, Language, Class 10 CBSE Maths)
- **Or via CLI:**
  ```bash
  FIREBASE_PROJECT_ID=your-project FIREBASE_API_KEY=your-key node scripts/seed-firestore.mjs
  ```

### 4. Run Locally / Build for Production
- **Zero-dependency SPA Preview:**
  ```bash
  node server.mjs
  # Open http://127.0.0.1:4173
  ```
- **Next.js App Router Build (once integrated into your Next.js host repo):**
  ```bash
  npm install
  npm run build
  npm run start
  ```

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for custom domain (`jnvtimes.in`) SSL, admin user setup, and post-launch checks.
