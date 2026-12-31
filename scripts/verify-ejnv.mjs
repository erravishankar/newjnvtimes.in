#!/usr/bin/env node
/**
 * Automated Pre-Deploy Sanity Check for jnvtimes.in (EN | HI + e-JNV Tutor)
 * - Strictly read-only, ZERO Firestore reads or writes (Spark $0/month safe).
 * - Checks staging URL leaks, required routes, bilingual datasets, internal links, and onSnapshot guards.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];
const warnings = [];

function readText(rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf8');
}

function walkFiles(dirRel, predicate) {
  const fullDir = path.join(ROOT, dirRel);
  if (!fs.existsSync(fullDir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
    const rel = path.posix.join(dirRel, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(rel, predicate));
    } else if (!predicate || predicate(rel)) {
      results.push(rel);
    }
  }
  return results;
}

// 1. No .vercel.app staging URLs in sitemap, robots, ads.txt, or app/**/page.tsx
const urlAuditFiles = [
  'app/sitemap.ts',
  'app/robots.ts',
  'public/robots.txt',
  'public/ads.txt',
  ...walkFiles('app', (f) => f.endsWith('/page.tsx') || f === 'app/page.tsx')
];

let scannedUrlFiles = 0;
for (const rel of urlAuditFiles) {
  const txt = readText(rel);
  if (txt === null) continue;
  scannedUrlFiles += 1;
  if (/\.vercel\.app/i.test(txt)) {
    errors.push(`Staging .vercel.app URL found in ${rel}`);
  }
}

// 2. Check ads.txt publisher ID is not a placeholder
const adsTxt = readText('public/ads.txt');
if (!adsTxt) {
  errors.push('Missing public/ads.txt');
} else if (/pub-XXXX/i.test(adsTxt) || !/google\.com,\s*pub-\d{16},\s*DIRECT,\s*f08c47fec0942fa0/.test(adsTxt)) {
  errors.push(`Invalid or placeholder public/ads.txt: ${adsTxt.trim()}`);
}

// 3. Check zero unthrottled Firestore onSnapshot listeners
const codeFiles = [
  ...walkFiles('app', (f) => /\.(ts|tsx|js|jsx)$/.test(f)),
  ...walkFiles('components', (f) => /\.(ts|tsx|js|jsx)$/.test(f)),
  ...walkFiles('lib', (f) => /\.(ts|tsx|js|jsx)$/.test(f)),
  ...walkFiles('data', (f) => /\.(ts|tsx|js|jsx)$/.test(f))
];
for (const rel of codeFiles) {
  const txt = readText(rel);
  if (txt && /\bonSnapshot\s*\(/.test(txt)) {
    errors.push(`Unthrottled Firestore onSnapshot listener found in ${rel}`);
  }
}

// 4. Required core routes
const requiredRoutes = [
  '/e-jnv',
  '/jnvst-prep',
  '/jnvst-prep/omr',
  '/jnvst-prep/alerts',
  '/jnvst-prep/mocks',
  '/jnvst-prep/cutoff-checker',
  '/jnvst-prep/eligibility',
  '/resources/admission-documents',
  '/notices',
  '/community',
  '/alumni/stories',
  '/careers/nvs-jobs',
  '/alerts',
  '/partners/dakshana',
  '/partners/dakshana/ncst-vs-jdst',
  '/partners/dakshana/campuses',
  '/partners/dakshana/checklist',
  '/products',
  '/services',
  '/careers',
  '/courses',
  '/notes',
  '/directory',
  '/resources',
  '/faq',
  '/campus-life',
  '/tracker',
  '/quiz',
  '/alumni',
  '/contribute',
  '/updates',
  '/about',
  '/contact',
  '/privacy-policy',
  '/disclaimer',
  '/terms'
];
for (const route of requiredRoutes) {
  const pagePath = path.join(ROOT, 'app', route.slice(1), 'page.tsx');
  if (!fs.existsSync(pagePath)) {
    errors.push(`Missing required route page: app${route}/page.tsx`);
  }
}

// 5. Sitemap includes key routes
const sitemap = readText('app/sitemap.ts') || '';
for (const route of ['/e-jnv', '/jnvst-prep', '/jnvst-prep/omr', '/partners/dakshana', '/products', '/services', '/careers', '/courses', '/notes', '/directory', '/resources', '/faq', '/campus-life']) {
  if (!sitemap.includes(route)) {
    errors.push(`Route ${route} is missing from app/sitemap.ts`);
  }
}

// 6. Bilingual datasets exist and contain non-empty EN/HI arrays
const tsDatasets = [
  { file: 'data/jnv-syllabus.ts', pairs: [['titleEn', 'titleHi'], ['subjectEn', 'subjectHi'], ['labelEn', 'labelHi']] },
  { file: 'data/jnvst-prep.ts', pairs: [['questionEn', 'questionHi'], ['titleEn', 'titleHi']] },
  { file: 'data/jnvst-class6-bank.ts', pairs: [['questionEn', 'questionHi'], ['explanationEn', 'explanationHi']] },
  { file: 'data/jnvst-class9.ts', pairs: [['questionEn', 'questionHi'], ['explanationEn', 'explanationHi']] },
  { file: 'data/jnvst-pyq-qa.ts', pairs: [['questionEn', 'questionHi'], ['answerEn', 'answerHi'], ['solutionEn', 'solutionHi']] },
  { file: 'data/jnvst-papers.ts', pairs: [['titleEn', 'titleHi'], ['highlightsEn', 'highlightsHi']] },
  { file: 'data/jnv-faq.ts', pairs: [['questionEn', 'questionHi'], ['answerEn', 'answerHi']] },
  { file: 'data/jnv-houses.ts', pairs: [['nameEn', 'nameHi'], ['descriptionEn', 'descriptionHi']] },
  { file: 'data/nvs-regions.ts', pairs: [['labelEn', 'labelHi'], ['hqCityEn', 'hqCityHi']] },
  { file: 'data/starter-notices.ts', pairs: [['titleEn', 'titleHi'], ['summaryEn', 'summaryHi']] },
  { file: 'data/partners-dakshana.ts', pairs: [['titleEn', 'titleHi'], ['questionEn', 'questionHi'], ['answerEn', 'answerHi'], ['criterionEn', 'criterionHi'], ['nameEn', 'nameHi'], ['phaseEn', 'phaseHi']] },
  { file: 'data/footer-modules.ts', pairs: [['titleEn', 'titleHi'], ['summaryEn', 'summaryHi'], ['askPromptEn', 'askPromptHi']] },
  { file: 'data/courses-catalog.ts', pairs: [['titleEn', 'titleHi'], ['subtitleEn', 'subtitleHi'], ['durationEn', 'durationHi']] },
  { file: 'data/indian-exams-index.ts', pairs: [['titleEn', 'titleHi'], ['descEn', 'descHi']] },
  { file: 'data/handwritten-notes-catalog.ts', pairs: [['titleEn', 'titleHi'], ['subjectEn', 'subjectHi'], ['editionEn', 'editionHi']] },
  { file: 'data/jnv-campus-life.ts', pairs: [['activityEn', 'activityHi'], ['titleEn', 'titleHi'], ['itemEn', 'itemHi']] },
  { file: 'data/jnv-high-traffic.ts', pairs: [['titleEn', 'titleHi'], ['questionEn', 'questionHi'], ['answerEn', 'answerHi']] }
];

for (const ds of tsDatasets) {
  const txt = readText(ds.file);
  if (!txt) {
    errors.push(`Missing dataset file: ${ds.file}`);
    continue;
  }
  const hasExportArray = /export const\s+\w+(?::[^=]+)?=\s*\[/.test(txt);
  if (!hasExportArray) {
    errors.push(`Dataset ${ds.file} is missing an exported array`);
  }
  for (const [enKey, hiKey] of ds.pairs) {
    const enCount = (txt.match(new RegExp(`\\b${enKey}:`, 'g')) || []).length;
    const hiCount = (txt.match(new RegExp(`\\b${hiKey}:`, 'g')) || []).length;
    if (enCount === 0 || hiCount === 0 || enCount !== hiCount) {
      errors.push(`Schema drift in ${ds.file}: ${enKey}=${enCount} vs ${hiKey}=${hiCount}`);
    }
  }
}

// 6b. Dependency hygiene — no heavy paid AI SDKs bloating client/server bundle
const pkgRaw = readText('package.json');
if (pkgRaw) {
  const pkg = JSON.parse(pkgRaw);
  const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  for (const banned of ['openai', '@anthropic-ai/sdk', 'langchain', '@google/generative-ai']) {
    if (allDeps[banned]) {
      errors.push(`Heavy/paid AI SDK dependency found in package.json: ${banned}`);
    }
  }
}

// JSON directory check
const schoolsRaw = readText('data/jnv-schools.json');
let schoolsCount = 0;
if (!schoolsRaw) {
  errors.push('Missing data/jnv-schools.json');
} else {
  const schools = JSON.parse(schoolsRaw);
  schoolsCount = Array.isArray(schools) ? schools.length : 0;
  if (schoolsCount < 600) {
    errors.push(`Expected 600+ JNV schools in data/jnv-schools.json, found ${schoolsCount}`);
  }
  const slugs = new Set();
  for (const s of schools) {
    if (!s.slug || !s.nameEn || !s.nameHi || !s.region) {
      errors.push(`Malformed school entry: ${JSON.stringify(s)}`);
      break;
    }
    if (slugs.has(s.slug)) {
      errors.push(`Duplicate school slug in data/jnv-schools.json: ${s.slug}`);
      break;
    }
    slugs.add(s.slug);
  }
}

// 7. Internal static href audit in key components
const linkAuditFiles = [
  'components/Footer.tsx',
  'components/EjnvTutorDrawer.tsx',
  'components/EjnvWorkspaceClient.tsx',
  'components/NvsRegionsStrip.tsx',
  'components/DakshanaPartnerClient.tsx',
  'lib/ejnvTutor.ts'
];

const validStatic = new Set([
  '/',
  '/feed.xml',
  '/sitemap.xml',
  '/robots.txt',
  '/ads.txt',
  ...requiredRoutes,
  '/admin',
  '/admin/login',
  '/admin/seed',
  '/admin/status',
  '/admin/backup',
  '/offline'
]);

const hrefRegex = /href\s*[:=]\s*['"](\/[^'"?#\s$]*)[^'"]*['"]/g;
for (const rel of linkAuditFiles) {
  const txt = readText(rel);
  if (!txt) {
    warnings.push(`Link audit skipped missing file: ${rel}`);
    continue;
  }
  for (const match of txt.matchAll(hrefRegex)) {
    const clean = match[1];
    if (clean.startsWith('/directory/') || clean.startsWith('/updates/')) continue;
    if (!validStatic.has(clean)) {
      errors.push(`Broken internal href "${clean}" in ${rel}`);
    }
  }
}

console.log(`=== jnvtimes.in e-JNV Pre-Deploy Sanity Check (Zero Firestore Writes) ===`);
console.log(`Scanned URL/page files : ${scannedUrlFiles}`);
console.log(`Required routes OK     : ${requiredRoutes.length}`);
console.log(`Bilingual TS datasets  : ${tsDatasets.length}`);
console.log(`JNV directory schools  : ${schoolsCount}`);
console.log(`Warnings               : ${warnings.length}`);
console.log(`Errors                 : ${errors.length}`);

for (const w of warnings) console.warn(`WARN: ${w}`);
if (errors.length > 0) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  process.exit(1);
}
console.log('PASS: All pre-deploy sanity gates succeeded.');
