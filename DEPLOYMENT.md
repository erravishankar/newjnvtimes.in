# Live Launch & Custom Domain Checklist — `jnvtimes.in` (Firebase Spark Free Plan)

This setup runs **100% on the free Firebase Spark Plan** — no Blaze billing account or Firebase Storage is required. PDFs and images are served from direct HTTPS links (Google Drive share links auto-convert via `/lib/fileUtils.ts` and `js/services/file-utils.js`, alongside Cloudinary or GitHub raw links).

---

## 1. Create the Free Firebase Project (Spark Plan)
1. Open the [Firebase Console](https://console.firebase.google.com/) and create a project (keep the default **Spark Free** plan).
2. **Cloud Firestore:** *Build → Firestore Database → Create database* → **Production mode** → region **`asia-south1 (Mumbai)`**.
3. **Authentication:** *Build → Authentication → Sign-in method* → enable **Email/Password**.
4. **Skip Firebase Storage** (not needed — use Google Drive, Cloudinary, or GitHub raw HTTPS URLs).
5. *Project Settings → General → Your apps → Web* → copy `apiKey`, `authDomain`, `projectId`, and `appId`.

---

## 2. Add Keys & Deploy Firestore Rules (No Storage)
1. Copy `.env.local.example` → `.env.local` and fill in your `NEXT_PUBLIC_FIREBASE_*` keys (plus optional `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_ADSENSE_CLIENT_ID`).
   - For the standalone SPA preview, paste the same values inside `js/services/firebase-config.js`.
2. Deploy **only** Firestore rules (and optionally Hosting):
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add
   firebase deploy --only firestore:rules
   ```
   *(If hosting on Firebase Hosting instead of Vercel, run `firebase deploy --only firestore:rules,hosting`.)*

---

## 3. Create Admin User & Seed Initial Data
1. *Firebase Console → Authentication → Users → Add user* → enter your admin email & strong password.
2. Sign in at **`/admin/login`** → open **`/admin/seed`** → click **Seed Initial Data** (inserts 4 Notices, 8 regional Schools, and 4 PYQs; idempotent by `slug`).
3. **Hosting PDFs Free on Google Drive:**
   - Upload PDF → right-click → *Share → General access: Anyone with the link (Viewer)* → copy link.
   - Paste the `/file/d/ID/view` share link directly into `/admin` → JNV Times automatically converts it into direct download (`/uc?export=download&id=ID`) and preview (`/file/d/ID/preview`) links!

---

## 4. Connect Custom Domain `jnvtimes.in` (Hostinger / Registrar DNS + SSL)

### Option A — Vercel (Recommended for Next.js App Router)
1. In Vercel → *Project Settings → Domains* → add **`jnvtimes.in`** and **`www.jnvtimes.in`**.
2. Open **Hostinger hPanel → Domains → `jnvtimes.in` → DNS / Nameservers** and add:

| Type | Name / Host | Value / Points To | TTL |
|---|---|---|---|
| `A` | `@` | `76.76.21.21` | `300` (or default) |
| `CNAME` | `www` | `cname.vercel-dns.com` | `300` (or default) |

3. Remove any conflicting old `A` or `AAAA` parking records for `@`.
4. Vercel automatically issues a free **Let's Encrypt SSL certificate** once DNS propagates (usually 5–30 min).

### Option B — Firebase Hosting (Free Spark Tier)
1. Run `firebase deploy --only hosting`.
2. In *Firebase Console → Hosting → Add custom domain*, enter **`jnvtimes.in`**.
3. Copy the exact `TXT` verification record and `A` record(s) displayed by Firebase into **Hostinger DNS** (Firebase displays project-specific IPs).
4. Repeat for `www.jnvtimes.in` as a redirect to `jnvtimes.in`.
5. Wait for automatic **SSL certificate provisioning** (status turns **Connected**).

### Important — Authorize Your Domain in Firebase Auth
- *Firebase Console → Authentication → Settings → Authorized domains → Add domain*:
  - Add **`jnvtimes.in`**
  - Add **`www.jnvtimes.in`**

---

## 5. Submit `sitemap.xml` to Google Search Console
1. Open [Google Search Console](https://search.google.com/search-console/).
2. Click **Add Property** → select **Domain** → enter `jnvtimes.in`.
3. Copy the Google verification `TXT` record into **Hostinger DNS** (`Name: @`, `Type: TXT`) and click **Verify**.
4. Inside Search Console → left menu **Sitemaps** → enter:
   ```text
   https://jnvtimes.in/sitemap.xml
   ```
   and click **Submit**.
5. Use **URL Inspection** to request initial indexing for:
   - `https://jnvtimes.in/`
   - `https://jnvtimes.in/tracker`
   - `https://jnvtimes.in/resources`
   - `https://jnvtimes.in/directory`
   - `https://jnvtimes.in/updates`

---

## Final Pre-Launch Checklist
- [ ] `https://jnvtimes.in` loads over HTTPS with valid SSL padlock (no mixed-content warnings).
- [ ] `https://jnvtimes.in/robots.txt` disallows `/admin` & `/admin/login` and lists `sitemap.xml`.
- [ ] `https://jnvtimes.in/manifest.webmanifest` / `manifest.json` installs cleanly on Android/Chrome with `#090D16` theme color.
- [ ] Google Drive PDF links pasted in `/admin` auto-convert and download cleanly in `/resources` and `/updates/[slug]`.
- [ ] Trust pages load cleanly: `/about`, `/contact`, `/privacy-policy`, `/disclaimer`.
- [ ] Empty Firestore collections render graceful empty states with zero crashes.
- [ ] Dark/light theme, `EN | हिं` toggle, and live countdown clocks show zero hydration mismatches.
