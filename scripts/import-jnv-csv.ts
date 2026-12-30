/* ==========================================================================
   1-Command Official NVS CSV → /data/jnv-schools.json Importer
   (/scripts/import-jnv-csv.ts)
   --------------------------------------------------------------------------
   Usage:
     node --experimental-strip-types scripts/import-jnv-csv.ts path/to/nvs.csv

   Zero Firebase Quota:
     - Writes strictly to local /data/jnv-schools.json.
     - Never invents fake phone numbers, emails, addresses, or streams.
     - Deduplicates slugs deterministically and validates all 8 NVS regions.
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { JnvDirectoryEntry, NvsRegion } from './build-jnv-directory.ts';

const VALID_REGIONS: NvsRegion[] = [
  'Bhopal',
  'Chandigarh',
  'Hyderabad',
  'Jaipur',
  'Lucknow',
  'Patna',
  'Pune',
  'Shillong'
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT, 'data', 'jnv-schools.json');

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeRegion(raw: string): NvsRegion | null {
  const clean = raw.trim().toLowerCase();
  if (clean.includes('amaravati')) return 'Hyderabad';
  return VALID_REGIONS.find((r) => clean.startsWith(r.toLowerCase())) ?? null;
}

function getColumn(row: Record<string, string>, candidates: string[]): string {
  for (const key of Object.keys(row)) {
    const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (candidates.includes(normalized) && row[key]) {
      return row[key].trim();
    }
  }
  return '';
}

function main() {
  const csvArg = process.argv[2];
  if (!csvArg) {
    console.error('Usage: node --experimental-strip-types scripts/import-jnv-csv.ts <path-to-csv>');
    process.exit(1);
  }

  const csvPath = path.resolve(process.cwd(), csvArg);
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV file not found: ${csvPath}`);
    process.exit(1);
  }

  const rawLines = fs
    .readFileSync(csvPath, 'utf8')
    .split(/\r?\n/)
    .filter((ln) => ln.trim().length > 0);
  if (rawLines.length < 2) {
    console.error('CSV must include a header row and at least one data row.');
    process.exit(1);
  }

  const headers = parseCsvLine(rawLines[0]);
  const usedSlugs = new Set<string>();
  const entries: JnvDirectoryEntry[] = [];
  const skipped: string[] = [];
  const today = new Date().toISOString().slice(0, 10);

  for (let i = 1; i < rawLines.length; i++) {
    const values = parseCsvLine(rawLines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? '';
    });

    const nameEn = getColumn(row, ['name', 'nameen', 'schoolname', 'jnvname']);
    const nameHiRaw = getColumn(row, ['namehi', 'hindiname']);
    const state = getColumn(row, ['state', 'stateut', 'ut']);
    const districtRaw = getColumn(row, ['district', 'city']);
    const regionRaw = getColumn(row, ['region', 'nvsregion', 'ro']);
    const yearRaw = getColumn(row, ['established', 'establishedyear', 'est', 'year']);
    const streamRaw = getColumn(row, ['stream', 'streams']);
    const urlRaw = getColumn(row, ['website', 'officialwebsite', 'sourceurl', 'url']);
    const statusRaw = getColumn(row, ['status']).toLowerCase();

    const region = normalizeRegion(regionRaw);
    if (!nameEn || !state || !region) {
      skipped.push(`Row ${i + 1}: missing name/state/valid region (${nameEn} | ${state} | ${regionRaw})`);
      continue;
    }

    const district = districtRaw || nameEn.replace(/^Jawahar Navodaya Vidyalaya\s*,?\s*/i, '').trim();
    let slug = slugify(`jnv-${district}`);
    if (usedSlugs.has(slug)) {
      const stateSlug = slugify(`${slug}-${state}`);
      slug = usedSlugs.has(stateSlug) ? `${stateSlug}-${i}` : stateSlug;
    }
    usedSlugs.add(slug);

    const parsedYear = /\b(198[5-9]|199\d|20[0-2]\d)\b/.exec(yearRaw);
    const officialWebsite =
      urlRaw && /^https?:\/\/.*navodaya\.gov\.in/i.test(urlRaw) ? urlRaw : null;

    entries.push({
      id: slug,
      slug,
      nameEn,
      nameHi: nameHiRaw || `जवाहर नवोदय विद्यालय, ${district}`,
      state,
      district,
      region,
      establishedYear: parsedYear ? Number(parsedYear[1]) : null,
      stream: streamRaw || null,
      status: statusRaw === 'pending' ? 'pending' : 'active',
      sourceUrl: officialWebsite || urlRaw || 'https://navodaya.gov.in/',
      officialWebsite,
      lastVerified: today
    });
  }

  entries.sort((a, b) =>
    a.region.localeCompare(b.region) ||
    a.state.localeCompare(b.state) ||
    a.nameEn.localeCompare(b.nameEn)
  );

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(entries, null, 2) + '\n');

  console.log(`Imported ${entries.length} valid JNVs into ${OUTPUT_PATH} (skipped: ${skipped.length})`);
  if (skipped.length) {
    console.log('Skipped rows preview:', skipped.slice(0, 5));
  }
}

main();
