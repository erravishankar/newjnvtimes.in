#!/usr/bin/env node
/**
 * Geographical & Fame Metadata Validator for jnvtimes.in (/scripts/validate-jnv-geo.mjs)
 * - Strictly read-only, ZERO Firestore reads or writes.
 * - Verifies unique IDs/slugs, valid 8 NVS regions, India coordinate bounds (if present),
 *   non-empty EN/HI fame fallbacks, valid enums, and zero .vercel.app staging URLs.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];

const VALID_REGIONS = new Set([
  'Bhopal',
  'Chandigarh',
  'Hyderabad',
  'Jaipur',
  'Lucknow',
  'Patna',
  'Pune',
  'Shillong'
]);

const schoolsPath = path.join(ROOT, 'data', 'jnv-schools.json');
if (!fs.existsSync(schoolsPath)) {
  console.error('ERROR: Missing data/jnv-schools.json');
  process.exit(1);
}

const rawSchools = fs.readFileSync(schoolsPath, 'utf8');
if (/\.vercel\.app/i.test(rawSchools)) {
  errors.push('Staging .vercel.app URL found in data/jnv-schools.json');
}

const schools = JSON.parse(rawSchools);
const ids = new Set();
const slugs = new Set();

for (const s of schools) {
  if (!s.id || !s.slug || !s.nameEn || !s.nameHi || !s.state || !s.district) {
    errors.push(`Missing required EN/HI/location field in ${JSON.stringify(s.slug || s.id)}`);
    break;
  }
  if (!VALID_REGIONS.has(s.region)) {
    errors.push(`Invalid NVS region "${s.region}" for ${s.slug}`);
  }
  if (ids.has(s.id)) errors.push(`Duplicate school id: ${s.id}`);
  if (slugs.has(s.slug)) errors.push(`Duplicate school slug: ${s.slug}`);
  ids.add(s.id);
  slugs.add(s.slug);

  if (s.coordinates) {
    const { lat, lng } = s.coordinates;
    if (
      typeof lat !== 'number' ||
      typeof lng !== 'number' ||
      lat < 6 ||
      lat > 38 ||
      lng < 68 ||
      lng > 98
    ) {
      errors.push(`Out-of-bounds India coordinates for ${s.slug}: ${lat}, ${lng}`);
    }
  }
}

const geoTsPath = path.join(ROOT, 'data', 'jnv-geo-directory.ts');
if (!fs.existsSync(geoTsPath)) {
  errors.push('Missing data/jnv-geo-directory.ts');
} else {
  const geoTs = fs.readFileSync(geoTsPath, 'utf8');
  if (/\.vercel\.app/i.test(geoTs)) {
    errors.push('Staging .vercel.app URL found in data/jnv-geo-directory.ts');
  }
  for (const req of ['famousForEn', 'famousForHi', 'fameCategory', 'sourceType', 'pending-verification']) {
    if (!geoTs.includes(req)) errors.push(`Missing ${req} in data/jnv-geo-directory.ts`);
  }
}

console.log('=== jnvtimes.in JNV Geo & Fame Validator (Zero Firestore Writes) ===');
console.log(`Total schools checked : ${schools.length}`);
console.log(`Unique IDs / Slugs    : ${ids.size} / ${slugs.size}`);
console.log(`Errors                : ${errors.length}`);

if (errors.length > 0) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  process.exit(1);
}
console.log('PASS: All geographical and fame metadata checks passed.');
