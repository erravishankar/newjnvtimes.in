/* ==========================================================================
   JNV Directory Build Pipeline (/scripts/build-jnv-directory.ts)
   --------------------------------------------------------------------------
   Parses the official/public Wikipedia list of Jawahar Navodaya Vidyalayas
   (derived from NVS directories) and merges verified `streams` / `est` data
   from the project's existing curated `js/data/jnvs.js` (`FEATURED_JNVS`).

   Usage:
     node --experimental-strip-types scripts/build-jnv-directory.ts
     node --experimental-strip-types scripts/build-jnv-directory.ts --refresh

   Strict Data Integrity Policy:
     - Never invent fake addresses, phone numbers, coordinates, or streams.
     - Missing `establishedYear`, `stream`, and `officialWebsite` remain `null`.
     - Maps Amaravati Region (AP & A&N Islands) into `Hyderabad` so every
       entry belongs strictly to one of the 8 core NVS regions.
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type NvsRegion =
  | 'Bhopal'
  | 'Chandigarh'
  | 'Hyderabad'
  | 'Jaipur'
  | 'Lucknow'
  | 'Patna'
  | 'Pune'
  | 'Shillong';

export interface JnvDirectoryEntry {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  state: string;
  district: string;
  region: NvsRegion;
  establishedYear: number | null;
  stream: string | null;
  status: 'active' | 'pending';
  sourceUrl: string;
  officialWebsite: string | null;
  lastVerified: string;
}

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

const WIKI_API_URL =
  'https://en.wikipedia.org/w/api.php?action=parse&page=List_of_Jawahar_Navodaya_Vidyalayas&prop=wikitext&format=json';
const WIKI_PAGE_URL = 'https://en.wikipedia.org/wiki/List_of_Jawahar_Navodaya_Vidyalayas';
const LAST_VERIFIED = '2026-12-30';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SNAPSHOT_PATH = path.join(ROOT, 'data', 'sources', 'wikipedia-jnv-list.json');
const OUTPUT_PATH = path.join(ROOT, 'data', 'jnv-schools.json');
const CURATED_PATH = path.join(ROOT, 'js', 'data', 'jnvs.js');

const STATE_NAME_MAP: Record<string, string> = {
  'Andaman and Nicobar Islands': 'Andaman & Nicobar Islands',
  'Jammu and Kashmir': 'Jammu & Kashmir',
  'Dadra & Nagar Haveli and Daman & Diu': 'Dadra & Nagar Haveli and Daman & Diu'
};

const REGION_MAP: Record<string, NvsRegion> = {
  'Bhopal Region': 'Bhopal',
  'Chandigarh Region': 'Chandigarh',
  // Map newer Amaravati carve-out back to its core 8-region NVS group
  'Amaravati Region': 'Hyderabad',
  'Hyderabad Region': 'Hyderabad',
  'Jaipur Region': 'Jaipur',
  'Lucknow region': 'Lucknow',
  'Lucknow Region': 'Lucknow',
  'Patna Region': 'Patna',
  'Pune Region': 'Pune',
  'Shillong Region': 'Shillong'
};

// Verified Hindi spellings for major cities/districts (fallback uses standard Devanagari prefix + English district)
const HINDI_DISTRICT_NAMES: Record<string, string> = {
  Agra: 'आगरा',
  Ahmedabad: 'अहमदाबाद',
  Aizawl: 'आइजोल',
  Ajmer: 'अजमेर',
  Almora: 'अल्मोड़ा',
  Amravati: 'अमरावती',
  Amritsar: 'अमृतसर',
  Bareilly: 'बरेली',
  Bastar: 'बस्तर',
  'Bengaluru Urban': 'बेंगलुरु शहरी',
  Bhagalpur: 'भागलपुर',
  Bhopal: 'भोपाल',
  Bilaspur: 'बिलासपुर',
  Bokaro: 'बोकारो',
  Chandigarh: 'चंडीगढ़',
  Cuttack: 'कटक',
  Darbhanga: 'दरभंगा',
  Darjeeling: 'दार्जिलिंग',
  Dehradun: 'देहरादून',
  Dhanbad: 'धनबाद',
  Dibrugarh: 'डिब्रूगढ़',
  Durg: 'दुर्ग',
  'East Khasi Hills': 'पूर्वी खासी हिल्स',
  Ernakulam: 'एर्नाकुलम',
  Gangtok: 'गंगटोक',
  Gaya: 'गया',
  Gorakhpur: 'गोरखपुर',
  Guntur: 'गुंटूर',
  Gwalior: 'ग्वालियर',
  Hisar: 'हिसार',
  'Imphal West': 'इम्फाल पश्चिम',
  Indore: 'इंदौर',
  Jabalpur: 'जबलपुर',
  Jaipur: 'जयपुर',
  Jammu: 'जम्मू',
  Jhajjar: 'झज्जर',
  Jodhpur: 'जोधपुर',
  Jorhat: 'जोरहाट',
  Kangra: 'कांगड़ा',
  'Kanpur Nagar': 'कानपुर नगर',
  Kargil: 'कारगिल',
  Khordha: 'खोर्दा',
  Kohima: 'कोहिमा',
  Kozhikode: 'कोझिकोड',
  Leh: 'लेह',
  Lucknow: 'लखनऊ',
  Ludhiana: 'लुधियाना',
  Muzaffarpur: 'मुज़फ़्फ़रपुर',
  Mysuru: 'मैसूरु',
  Nagpur: 'नागपुर',
  Nainital: 'नैनीताल',
  Nashik: 'नासिक',
  Patna: 'पटना',
  Prayagraj: 'प्रयागराज',
  Puducherry: 'पुदुचेरी',
  Pune: 'पुणे',
  Raipur: 'रायपुर',
  Rajkot: 'राजकोट',
  Ranchi: 'रांची',
  'Ranga Reddy': 'रंगारेड्डी',
  Rohtak: 'रोहतक',
  Sambalpur: 'संबलपुर',
  Shimla: 'शिमला',
  Srinagar: 'श्रीनगर',
  Surat: 'सूरत',
  Thiruvananthapuram: 'तिरुवनंतपुरम',
  Udaipur: 'उदयपुर',
  Varanasi: 'वाराणसी',
  Visakhapatnam: 'विशाखापत्तनम',
  Warangal: 'वारंगल',
  'West Tripura': 'पश्चिम त्रिपुरा'
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripWikiMarkup(raw: string): string {
  let out = raw;
  out = out.replace(/<!--[\s\S]*?-->/g, '');
  out = out.replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '');
  out = out.replace(/<ref[^/]*\/>/gi, '');
  out = out.replace(/<[^>]+>/g, '');
  // [[Target|Label]] -> Label, [[Target]] -> Target
  out = out.replace(/\[\[[^|\]]*\|([^\]]+)\]\]/g, '$1');
  out = out.replace(/\[\[([^\]]+)\]\]/g, '$1');
  // Handle rare unbracketed wiki pipe labels (e.g., "Target|Jawahar Navodaya Vidyalaya, District")
  if (out.includes('|') && !/https?:\/\//i.test(out)) {
    const parts = out.split('|').map((p) => p.trim()).filter(Boolean);
    if (parts.length > 1) out = parts[parts.length - 1];
  }
  // [https://url Label] -> Label
  out = out.replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/gi, '$1');
  out = out.replace(/\[https?:\/\/[^\]]+\]/gi, '');
  out = out.replace(/''+/g, '');
  out = out.replace(/\s+/g, ' ').trim();
  return out;
}

function extractUrl(raw: string): string | null {
  const m = raw.match(/https?:\/\/[^\s\]|<"']+/i);
  if (!m) return null;
  const candidate = m[0].trim();
  return candidate.startsWith('http://') || candidate.startsWith('https://') ? candidate : null;
}

function extractYear(raw: string): number | null {
  const clean = stripWikiMarkup(raw);
  const m = clean.match(/\b(198[5-9]|199\d|20[0-2]\d)\b/);
  return m ? Number(m[1]) : null;
}

function normalizeDistrict(nameEn: string): string {
  let d = nameEn
    .replace(/^Jawahar Navodaya Vidyalaya\s*,?\s*/i, '')
    .replace(/^JNV\s+/i, '')
    .trim();
  // Clean stray trailing punctuation
  d = d.replace(/[,.;:]+$/, '').trim();
  return d || nameEn;
}

function normalizeLookupKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function loadCuratedLookup(): Map<string, { est?: number; streams?: string }> {
  const lookup = new Map<string, { est?: number; streams?: string }>();
  if (!fs.existsSync(CURATED_PATH)) return lookup;
  const content = fs.readFileSync(CURATED_PATH, 'utf8');
  const rowRegex =
    /\{\s*name:\s*'([^']+)'\s*,\s*district:\s*'([^']+)'\s*,\s*state:\s*'([^']+)'\s*,\s*region:\s*'([^']+)'\s*,\s*est:\s*(\d{4})\s*,\s*streams:\s*'([^']+)'/g;
  let match: RegExpExecArray | null;
  while ((match = rowRegex.exec(content)) !== null) {
    const [, name, district, state, , est, streams] = match;
    const entry = { est: Number(est), streams: streams.trim() };
    lookup.set(`${normalizeLookupKey(state)}::${normalizeLookupKey(district)}`, entry);
    lookup.set(`${normalizeLookupKey(state)}::${normalizeLookupKey(name.replace(/^JNV\s+/i, ''))}`, entry);
  }
  return lookup;
}

async function loadWikitext(): Promise<string> {
  const shouldRefresh = process.argv.includes('--refresh');
  if (shouldRefresh) {
    const res = await fetch(WIKI_API_URL, {
      headers: { 'User-Agent': 'JNVTimesDirectoryBuilder/1.0 (https://jnvtimes.in; hello@jnvtimes.in)' }
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch Wikipedia API: HTTP ${res.status}`);
    }
    const json = (await res.json()) as { parse?: { wikitext?: { '*'?: string } } };
    fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(json, null, 2));
    return json.parse?.wikitext?.['*'] || '';
  }

  if (!fs.existsSync(SNAPSHOT_PATH)) {
    throw new Error(
      `Snapshot not found at ${SNAPSHOT_PATH}. Run with --refresh to fetch from Wikipedia API.`
    );
  }
  const json = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8')) as {
    parse?: { wikitext?: { '*'?: string } };
  };
  return json.parse?.wikitext?.['*'] || '';
}

function buildDirectory(wikitext: string): JnvDirectoryEntry[] {
  const curated = loadCuratedLookup();
  const entries: JnvDirectoryEntry[] = [];
  const usedSlugs = new Set<string>();

  let currentRegionRaw = '';
  let currentRegion: NvsRegion | null = null;
  let currentStateRaw = '';
  let currentState = '';
  let inTable = false;
  let currentRow: string[] = [];

  const flushRow = () => {
    if (!currentRow.length) return;
    const cells: string[] = [];
    for (const ln of currentRow) {
      if (ln.startsWith('!')) {
        currentRow = [];
        return;
      }
      if (ln.startsWith('|')) {
        for (const part of ln.slice(1).split('||')) {
          cells.push(part.trim());
        }
      }
    }
    currentRow = [];

    if (!currentRegion || !currentState || cells.length < 2) return;
    if (!cells.some((c) => /Navodaya|JNV/i.test(c))) return;

    const rawName = stripWikiMarkup(cells[1]);
    if (!rawName || /^Name$/i.test(rawName)) return;

    const nameEn = rawName.replace(/\s+/g, ' ').trim();
    const district = normalizeDistrict(nameEn);
    const curatedMatch =
      curated.get(`${normalizeLookupKey(currentState)}::${normalizeLookupKey(district)}`) ||
      curated.get(
        `${normalizeLookupKey(currentState)}::${normalizeLookupKey(district.replace(/-i$/i, ''))}`
      );

    const parsedYear = cells[2] ? extractYear(cells[2]) : null;
    const establishedYear = parsedYear ?? curatedMatch?.est ?? null;
    const rawUrl = cells[3] ? extractUrl(cells[3]) : null;
    const officialWebsite = rawUrl && /navodaya\.gov\.in/i.test(rawUrl) ? rawUrl : null;
    const wikiAnchor = currentStateRaw.replace(/\s+/g, '_');
    const sourceUrl = officialWebsite ?? `${WIKI_PAGE_URL}#${wikiAnchor}`;
    const stream = curatedMatch?.streams ?? null;

    const isPending = /proposed|upcoming|pending|sanctioned only|not operational/i.test(
      `${nameEn} ${cells[2] || ''}`
    );
    const status: 'active' | 'pending' = isPending ? 'pending' : 'active';

    // Build deterministic unique slug
    let slug = slugify(`jnv-${district}`);
    if (!slug || slug === 'jnv') {
      slug = slugify(`jnv-${currentState}-${entries.length + 1}`);
    }
    if (usedSlugs.has(slug)) {
      const stateSlug = slugify(`${slug}-${currentState}`);
      slug = usedSlugs.has(stateSlug) ? `${stateSlug}-${entries.length + 1}` : stateSlug;
    }
    usedSlugs.add(slug);

    const hindiLabel = HINDI_DISTRICT_NAMES[district] ?? district;
    const nameHi = `जवाहर नवोदय विद्यालय, ${hindiLabel}`;

    entries.push({
      id: slug,
      slug,
      nameEn,
      nameHi,
      state: currentState,
      district,
      region: currentRegion,
      establishedYear,
      stream,
      status,
      sourceUrl,
      officialWebsite,
      lastVerified: LAST_VERIFIED
    });
  };

  for (const rawLine of wikitext.split(/\r?\n/)) {
    const s = rawLine.trim();
    if (/^==\s*[^=]/.test(s)) {
      flushRow();
      inTable = false;
      const m = s.match(/^==\s*(.*?)\s*==$/);
      if (m) {
        currentRegionRaw = m[1].trim();
        if (/^References/i.test(currentRegionRaw)) break;
        currentRegion = REGION_MAP[currentRegionRaw] ?? null;
      }
    } else if (/^===\s*[^=]/.test(s)) {
      flushRow();
      inTable = false;
      const m = s.match(/^===\s*(.*?)\s*===$/);
      if (m) {
        currentStateRaw = m[1].trim();
        currentState = STATE_NAME_MAP[currentStateRaw] ?? currentStateRaw;
      }
    } else if (s.startsWith('{|')) {
      flushRow();
      inTable = true;
    } else if (s.startsWith('|}')) {
      flushRow();
      inTable = false;
    } else if (inTable && s.startsWith('|-')) {
      flushRow();
    } else if (inTable && (s.startsWith('|') || s.startsWith('!'))) {
      if (s !== '|+') currentRow.push(s);
    }
  }
  flushRow();

  return entries.sort((a, b) => {
    const byRegion = a.region.localeCompare(b.region);
    if (byRegion !== 0) return byRegion;
    const byState = a.state.localeCompare(b.state);
    if (byState !== 0) return byState;
    return a.nameEn.localeCompare(b.nameEn);
  });
}

function validateAndReport(entries: JnvDirectoryEntry[]): void {
  const seenSlugs = new Set<string>();
  const duplicateSlugs: string[] = [];
  const invalidRegions: string[] = [];
  const regionCounts: Record<NvsRegion, number> = {
    Bhopal: 0,
    Chandigarh: 0,
    Hyderabad: 0,
    Jaipur: 0,
    Lucknow: 0,
    Patna: 0,
    Pune: 0,
    Shillong: 0
  };
  let missingYear = 0;
  let missingOfficialUrl = 0;
  let missingStream = 0;
  let pendingCount = 0;

  for (const e of entries) {
    if (seenSlugs.has(e.slug)) duplicateSlugs.push(e.slug);
    seenSlugs.add(e.slug);
    if (!VALID_REGIONS.includes(e.region)) invalidRegions.push(`${e.slug}:${e.region}`);
    else regionCounts[e.region]++;
    if (e.establishedYear === null) missingYear++;
    if (e.officialWebsite === null) missingOfficialUrl++;
    if (e.stream === null) missingStream++;
    if (e.status === 'pending') pendingCount++;
  }

  console.log('=== JNV Directory Build Summary ===');
  console.log(`Total Schools:          ${entries.length}`);
  console.log(`Unique Slugs:           ${seenSlugs.size} (duplicates: ${duplicateSlugs.length})`);
  console.log(`Invalid Regions:        ${invalidRegions.length}`);
  console.log(`Missing Established Yr: ${missingYear}`);
  console.log(`Missing Official URL:   ${missingOfficialUrl}`);
  console.log(`Missing Stream Info:    ${missingStream}`);
  console.log(`Status Pending:         ${pendingCount}`);
  console.log('\nBy NVS Region:');
  for (const r of VALID_REGIONS) {
    console.log(`  ${r.padEnd(12)} : ${regionCounts[r]}`);
  }

  if (duplicateSlugs.length || invalidRegions.length) {
    throw new Error(
      `Validation failed! duplicates=${duplicateSlugs.join(',')} invalidRegions=${invalidRegions.join(',')}`
    );
  }
}

async function main() {
  const wikitext = await loadWikitext();
  const entries = buildDirectory(wikitext);
  validateAndReport(entries);
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(entries, null, 2) + '\n');
  console.log(`\nWrote ${entries.length} records to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
