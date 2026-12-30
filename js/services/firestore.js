/* ==========================================================================
   Firestore Data Service for jnvtimes.in
   - Supports live Cloud Firestore via REST API v1 (zero npm bundle weight!)
   - Seamlessly falls back to localStorage-seeded collections until live
     Firebase keys are placed in js/services/firebase-config.js
   - Supports one-click seeding for both local mock store and live Firestore
   ========================================================================== */

import { getActiveFirebaseConfig } from './firebase-config.js';
import { getAdminIdToken } from './admin-auth.js';
import {
  SEED_NOTICES,
  SEED_SCHOOLS,
  SEED_RESOURCES,
  SEED_SUBMISSIONS,
  slugify
} from './seed-data.js';
import {
  INITIAL_SEED_NOTICES,
  INITIAL_SEED_SCHOOLS,
  INITIAL_SEED_RESOURCES,
  INITIAL_SEED_QUIZZES,
  INITIAL_SEED_ALUMNI
} from './initial-seed.js';

const DB_KEY = 'jnvtimes-mock-firestore-v1';

/* ---------- Firestore REST Codec ---------- */
function toFsValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) return { arrayValue: { values: val.map(toFsValue) } };
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) fields[k] = toFsValue(v);
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFsValue(fv) {
  if (!fv || typeof fv !== 'object') return null;
  if ('nullValue' in fv) return null;
  if ('booleanValue' in fv) return fv.booleanValue;
  if ('integerValue' in fv) return Number(fv.integerValue);
  if ('doubleValue' in fv) return Number(fv.doubleValue);
  if ('stringValue' in fv) return fv.stringValue;
  if ('timestampValue' in fv) return fv.timestampValue;
  if ('arrayValue' in fv) return (fv.arrayValue.values || []).map(fromFsValue);
  if ('mapValue' in fv) {
    const out = {};
    for (const [k, v] of Object.entries(fv.mapValue.fields || {})) out[k] = fromFsValue(v);
    return out;
  }
  return null;
}

function fromFsDoc(doc) {
  const out = { id: doc.name ? doc.name.split('/').pop() : '' };
  for (const [k, v] of Object.entries(doc.fields || {})) out[k] = fromFsValue(v);
  return out;
}

function getBaseUrl() {
  const cfg = getActiveFirebaseConfig();
  const origin = cfg.emulatorHost
    ? cfg.emulatorHost.replace(/\/$/, '')
    : 'https://firestore.googleapis.com';
  return `${origin}/v1/projects/${cfg.projectId}/databases/(default)/documents`;
}

function keyParam() {
  const cfg = getActiveFirebaseConfig();
  return cfg.apiKey ? `?key=${encodeURIComponent(cfg.apiKey)}` : '';
}

/* ---------- Fallback Mock Store ---------- */
function buildInitialStore() {
  return {
    notices: SEED_NOTICES.map((n, i) => ({ id: `notice-${i + 1}`, ...n })),
    schools: SEED_SCHOOLS.map((s) => ({ id: s.slug, ...s })),
    resources: SEED_RESOURCES.map((r, i) => ({ id: `res-${i + 1}`, ...r })),
    submissions: SEED_SUBMISSIONS.map((s, i) => ({ id: `sub-${i + 1}`, ...s })),
    seededAt: new Date().toISOString()
  };
}

function readLocalStore() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.notices) && Array.isArray(parsed.schools) && Array.isArray(parsed.resources)) {
        return parsed;
      }
    }
  } catch {}
  const initial = buildInitialStore();
  writeLocalStore(initial);
  return initial;
}

function writeLocalStore(store) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(store));
  } catch {}
}

export function getDataSourceMode() {
  const cfg = getActiveFirebaseConfig();
  return cfg.isConfigured ? 'firestore' : 'mock';
}

/* ---------- Generic REST Helpers ---------- */
async function fsList(collection) {
  const res = await fetch(`${getBaseUrl()}/${collection}${keyParam()}${keyParam() ? '&' : '?'}pageSize=200`);
  if (!res.ok) throw new Error(`Firestore list failed: ${res.status}`);
  const data = await res.json();
  return (data.documents || []).map(fromFsDoc);
}

async function fsStructuredQuery(collection, filters = []) {
  const url = `${getBaseUrl()}:runQuery${keyParam()}`;
  const structuredQuery = {
    from: [{ collectionId: collection }],
    limit: 200
  };
  if (filters.length === 1) {
    structuredQuery.where = {
      fieldFilter: {
        field: { fieldPath: filters[0].field },
        op: filters[0].op || 'EQUAL',
        value: toFsValue(filters[0].value)
      }
    };
  } else if (filters.length > 1) {
    structuredQuery.where = {
      compositeFilter: {
        op: 'AND',
        filters: filters.map((f) => ({
          fieldFilter: {
            field: { fieldPath: f.field },
            op: f.op || 'EQUAL',
            value: toFsValue(f.value)
          }
        }))
      }
    };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery })
  });
  if (!res.ok) throw new Error(`Firestore query failed: ${res.status}`);
  const rows = await res.json();
  return rows.filter((r) => r.document).map((r) => fromFsDoc(r.document));
}

async function fsAdd(collection, data) {
  const fields = {};
  for (const [k, v] of Object.entries(data)) fields[k] = toFsValue(v);
  const res = await fetch(`${getBaseUrl()}/${collection}${keyParam()}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields })
  });
  if (!res.ok) throw new Error(`Firestore create failed: ${res.status}`);
  return fromFsDoc(await res.json());
}

/* ---------- Public Collection APIs ---------- */

// 1. Notices
export async function getNotices({ category = 'All', priority = 'All', query = '' } = {}) {
  let items;
  if (getDataSourceMode() === 'firestore') {
    try {
      const filters = [];
      if (category && category !== 'All') filters.push({ field: 'category', value: category });
      if (priority && priority !== 'All') filters.push({ field: 'priority', value: priority });
      items = filters.length ? await fsStructuredQuery('notices', filters) : await fsList('notices');
    } catch {
      items = readLocalStore().notices;
    }
  } else {
    items = readLocalStore().notices;
  }

  const q = query.trim().toLowerCase();
  return items
    .filter((n) => {
      if (category && category !== 'All' && n.category !== category) return false;
      if (priority && priority !== 'All' && n.priority !== priority) return false;
      if (q && !`${n.title} ${n.summary} ${n.content} ${n.category}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => {
      if (Boolean(b.isPinned) !== Boolean(a.isPinned)) return b.isPinned ? 1 : -1;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
}

export async function getNoticeBySlug(slug) {
  if (getDataSourceMode() === 'firestore') {
    try {
      const rows = await fsStructuredQuery('notices', [{ field: 'slug', value: slug }]);
      if (rows[0]) return rows[0];
    } catch {}
  }
  return readLocalStore().notices.find((n) => n.slug === slug) || null;
}

// 2. Schools
export async function getSchools({ region = 'All', state = 'All', query = '' } = {}) {
  let items;
  if (getDataSourceMode() === 'firestore') {
    try {
      const filters = [];
      if (region && region !== 'All') filters.push({ field: 'region', value: region });
      if (state && state !== 'All') filters.push({ field: 'state', value: state });
      items = filters.length ? await fsStructuredQuery('schools', filters) : await fsList('schools');
    } catch {
      items = readLocalStore().schools;
    }
  } else {
    items = readLocalStore().schools;
  }

  const q = query.trim().toLowerCase();
  return items
    .filter((s) => {
      if (region && region !== 'All' && s.region !== region) return false;
      if (state && state !== 'All' && s.state !== state) return false;
      if (q && !`${s.name} ${s.district} ${s.state} ${s.region}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getSchoolBySlug(slug) {
  if (getDataSourceMode() === 'firestore') {
    try {
      const rows = await fsStructuredQuery('schools', [{ field: 'slug', value: slug }]);
      if (rows[0]) return rows[0];
    } catch {}
  }
  return readLocalStore().schools.find((s) => s.slug === slug) || null;
}

// 3. Resources
export async function getResources({
  classLevel = 'All',
  subject = 'All',
  examType = 'All',
  year = 'All',
  query = '',
  sort = 'newest'
} = {}) {
  let items;
  if (getDataSourceMode() === 'firestore') {
    try {
      const filters = [];
      if (classLevel && classLevel !== 'All') filters.push({ field: 'classLevel', value: classLevel });
      if (subject && subject !== 'All') filters.push({ field: 'subject', value: subject });
      if (examType && examType !== 'All') filters.push({ field: 'examType', value: examType });
      if (year && year !== 'All') filters.push({ field: 'year', value: Number(year) });
      items = filters.length ? await fsStructuredQuery('resources', filters) : await fsList('resources');
    } catch {
      items = readLocalStore().resources;
    }
  } else {
    items = readLocalStore().resources;
  }

  const q = query.trim().toLowerCase();
  return items
    .filter((r) => {
      if (classLevel && classLevel !== 'All' && r.classLevel !== classLevel) return false;
      if (subject && subject !== 'All' && r.subject !== subject) return false;
      if (examType && examType !== 'All' && r.examType !== examType) return false;
      if (year && year !== 'All' && String(r.year) !== String(year)) return false;
      if (q && !`${r.title} ${r.subject} ${r.classLevel} ${r.examType} ${r.year}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) =>
      sort === 'popular'
        ? (b.downloadsCount || 0) - (a.downloadsCount || 0)
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function incrementResourceDownload(resourceId) {
  if (getDataSourceMode() === 'firestore') {
    try {
      const cfg = getActiveFirebaseConfig();
      const docPath = `projects/${cfg.projectId}/databases/(default)/documents/resources/${resourceId}`;
      const res = await fetch(`${getBaseUrl()}:commit${keyParam()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          writes: [
            {
              transform: {
                document: docPath,
                fieldTransforms: [{ fieldPath: 'downloadsCount', increment: { integerValue: '1' } }]
              }
            }
          ]
        })
      });
      if (res.ok) {
        const out = await res.json();
        const transformed = out.writeResults?.[0]?.transformResults?.[0];
        if (transformed) return Number(fromFsValue(transformed));
      }
    } catch {}
  }

  const store = readLocalStore();
  const item = store.resources.find((r) => r.id === resourceId);
  if (item) {
    item.downloadsCount = (Number(item.downloadsCount) || 0) + 1;
    writeLocalStore(store);
    return item.downloadsCount;
  }
  return null;
}

// 4. Submissions
export async function getSubmissions() {
  let items;
  if (getDataSourceMode() === 'firestore') {
    try {
      items = await fsList('submissions');
    } catch {
      items = readLocalStore().submissions;
    }
  } else {
    items = readLocalStore().submissions;
  }
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createSubmission({ name, role, schoolName, title, message, type = 'campus' }) {
  const doc = {
    name: name.trim(),
    role: role.trim(),
    schoolName: schoolName.trim(),
    title: title.trim(),
    message: message.trim(),
    type: type === 'alumni' ? 'alumni' : 'campus',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  if (getDataSourceMode() === 'firestore') {
    try {
      return await fsAdd('submissions', doc);
    } catch {}
  }

  const store = readLocalStore();
  const created = { id: `sub-${Date.now().toString(36)}`, ...doc };
  store.submissions.unshift(created);
  writeLocalStore(store);
  return created;
}

/* ---------- One-Click Seed Helper ---------- */
export async function seedDatabase({ pushToLive = false } = {}) {
  const fresh = buildInitialStore();
  writeLocalStore(fresh);

  if (pushToLive && getDataSourceMode() === 'firestore') {
    const sets = [
      ['notices', SEED_NOTICES],
      ['schools', SEED_SCHOOLS],
      ['resources', SEED_RESOURCES],
      ['submissions', SEED_SUBMISSIONS]
    ];
    let pushed = 0;
    for (const [col, docs] of sets) {
      for (const d of docs) {
        const docId = d.slug || slugify(d.title || d.name) || undefined;
        const fields = {};
        for (const [k, v] of Object.entries(d)) fields[k] = toFsValue(v);
        const target = docId
          ? `${getBaseUrl()}/${col}/${docId}${keyParam()}`
          : `${getBaseUrl()}/${col}${keyParam()}`;
        const method = docId ? 'PATCH' : 'POST';
        const res = await fetch(target, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields })
        });
        if (res.ok) pushed++;
      }
    }
    return { mode: 'firestore', pushed, counts: getStoreCounts(fresh) };
  }

  return { mode: 'mock', pushed: 0, counts: getStoreCounts(fresh) };
}

function getStoreCounts(store) {
  return {
    notices: store.notices.length,
    schools: store.schools.length,
    resources: store.resources.length,
    submissions: store.submissions.length
  };
}

export function getLocalCounts() {
  return getStoreCounts(readLocalStore());
}

export function getSeedPayloadJson() {
  return JSON.stringify(
    {
      notices: SEED_NOTICES,
      schools: SEED_SCHOOLS,
      resources: SEED_RESOURCES,
      submissions: SEED_SUBMISSIONS
    },
    null,
    2
  );
}

/* ---------- Authenticated Admin CRUD Operations ---------- */
function adminHeaders() {
  const token = getAdminIdToken();
  const h = { 'Content-Type': 'application/json' };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function fsUpsert(collection, id, data) {
  const fields = {};
  for (const [k, v] of Object.entries(data)) fields[k] = toFsValue(v);
  const res = await fetch(`${getBaseUrl()}/${collection}/${encodeURIComponent(id)}${keyParam()}`, {
    method: 'PATCH',
    headers: adminHeaders(),
    body: JSON.stringify({ fields })
  });
  if (!res.ok) throw new Error(`Firestore save failed (${res.status}). Check admin auth claim.`);
  return fromFsDoc(await res.json());
}

async function fsDelete(collection, id) {
  const res = await fetch(`${getBaseUrl()}/${collection}/${encodeURIComponent(id)}${keyParam()}`, {
    method: 'DELETE',
    headers: adminHeaders()
  });
  if (!res.ok) throw new Error(`Firestore delete failed (${res.status}).`);
}

// Notices CRUD
export async function upsertNotice(notice, existingId = '') {
  const slug = notice.slug ? slugify(notice.slug) : slugify(notice.title);
  const payload = {
    title: notice.title.trim(),
    slug,
    category: notice.category,
    priority: notice.priority,
    summary: notice.summary.trim(),
    content: notice.content.trim(),
    pdfUrl: notice.pdfUrl?.trim() || '#generated-pdf',
    publishedAt: notice.publishedAt || new Date().toISOString(),
    isPinned: Boolean(notice.isPinned)
  };
  const docId = existingId || slug;

  if (getDataSourceMode() === 'firestore') {
    return await fsUpsert('notices', docId, payload);
  }

  const store = readLocalStore();
  const idx = store.notices.findIndex((n) => n.id === docId || n.slug === docId);
  const record = { id: idx >= 0 ? store.notices[idx].id : `notice-${Date.now().toString(36)}`, ...payload };
  if (idx >= 0) store.notices[idx] = record;
  else store.notices.unshift(record);
  writeLocalStore(store);
  return record;
}

export async function togglePinNotice(idOrSlug) {
  const store = readLocalStore();
  const all = await getNotices();
  const target = all.find((n) => n.id === idOrSlug || n.slug === idOrSlug);
  if (!target) throw new Error('Notice not found');
  const nextPinned = !target.isPinned;

  if (getDataSourceMode() === 'firestore') {
    return await fsUpsert('notices', target.id, { ...target, isPinned: nextPinned });
  }

  const idx = store.notices.findIndex((n) => n.id === target.id || n.slug === target.slug);
  if (idx >= 0) {
    store.notices[idx].isPinned = nextPinned;
    writeLocalStore(store);
    return store.notices[idx];
  }
  return null;
}

export async function deleteNotice(idOrSlug) {
  if (getDataSourceMode() === 'firestore') {
    await fsDelete('notices', idOrSlug);
    return;
  }
  const store = readLocalStore();
  store.notices = store.notices.filter((n) => n.id !== idOrSlug && n.slug !== idOrSlug);
  writeLocalStore(store);
}

// Resources CRUD
export async function upsertResource(resource, existingId = '') {
  const payload = {
    title: resource.title.trim(),
    classLevel: resource.classLevel,
    subject: resource.subject,
    examType: resource.examType,
    year: Number(resource.year) || new Date().getFullYear(),
    fileUrl: resource.fileUrl?.trim() || '#generated-pdf',
    downloadsCount: Number(resource.downloadsCount) || 0,
    createdAt: resource.createdAt || new Date().toISOString()
  };
  const docId = existingId || `res-${Date.now().toString(36)}`;

  if (getDataSourceMode() === 'firestore') {
    return await fsUpsert('resources', docId, payload);
  }

  const store = readLocalStore();
  const idx = store.resources.findIndex((r) => r.id === docId);
  const record = { id: docId, ...payload };
  if (idx >= 0) store.resources[idx] = record;
  else store.resources.unshift(record);
  writeLocalStore(store);
  return record;
}

export async function deleteResource(id) {
  if (getDataSourceMode() === 'firestore') {
    await fsDelete('resources', id);
    return;
  }
  const store = readLocalStore();
  store.resources = store.resources.filter((r) => r.id !== id);
  writeLocalStore(store);
}

// Schools CRUD
export async function upsertSchool(school, existingId = '') {
  const slug = school.slug ? slugify(school.slug) : slugify(school.name);
  const payload = {
    name: school.name.trim(),
    slug,
    state: school.state.trim(),
    district: school.district.trim(),
    region: school.region,
    establishedYear: Number(school.establishedYear) || 1986,
    website: school.website?.trim() || 'https://navodaya.gov.in',
    summary: school.summary.trim(),
    imageUrl: school.imageUrl?.trim() || ''
  };
  const docId = existingId || slug;

  if (getDataSourceMode() === 'firestore') {
    return await fsUpsert('schools', docId, payload);
  }

  const store = readLocalStore();
  const idx = store.schools.findIndex((s) => s.id === docId || s.slug === docId);
  const record = { id: docId, ...payload };
  if (idx >= 0) store.schools[idx] = record;
  else store.schools.unshift(record);
  writeLocalStore(store);
  return record;
}

export async function deleteSchool(idOrSlug) {
  if (getDataSourceMode() === 'firestore') {
    await fsDelete('schools', idOrSlug);
    return;
  }
  const store = readLocalStore();
  store.schools = store.schools.filter((s) => s.id !== idOrSlug && s.slug !== idOrSlug);
  writeLocalStore(store);
}

// Submissions Moderation
export async function updateSubmissionStatus(id, status, { publishToNotices = false } = {}) {
  const valid = status === 'approved' ? 'approved' : 'rejected';
  let sub = null;

  if (getDataSourceMode() === 'firestore') {
    const all = await getSubmissions();
    sub = all.find((x) => x.id === id);
    if (!sub) throw new Error('Submission not found');
    sub = await fsUpsert('submissions', id, { ...sub, status: valid });
  } else {
    const store = readLocalStore();
    const idx = store.submissions.findIndex((x) => x.id === id);
    if (idx < 0) throw new Error('Submission not found');
    store.submissions[idx].status = valid;
    sub = store.submissions[idx];
    writeLocalStore(store);
  }

  if (valid === 'approved' && publishToNotices && sub) {
    await upsertNotice({
      title: sub.title,
      slug: slugify(sub.title),
      category: 'Campus News',
      priority: 'New',
      summary: `${sub.schoolName} (${sub.role}: ${sub.name}) — ${sub.message.slice(0, 120)}`,
      content: `${sub.message}\n\nSubmitted by ${sub.name} (${sub.role}, ${sub.schoolName}).`,
      pdfUrl: '#generated-pdf',
      isPinned: false
    });
  }
  return sub;
}

export async function deleteSubmission(id) {
  if (getDataSourceMode() === 'firestore') {
    await fsDelete('submissions', id);
    return;
  }
  const store = readLocalStore();
  store.submissions = store.submissions.filter((s) => s.id !== id);
  writeLocalStore(store);
}

/* ---------- Idempotent Admin Seed Utility (checks existing `slug`) ---------- */
export async function seedInitialDataIdempotent() {
  const report = {
    mode: getDataSourceMode(),
    notices: { inserted: 0, skipped: 0 },
    schools: { inserted: 0, skipped: 0 },
    resources: { inserted: 0, skipped: 0 },
    quizzes: { inserted: 0, skipped: 0 },
    alumni: { inserted: 0, skipped: 0 }
  };

  const upsertIfMissing = async (colName, items, bucket) => {
    let existing = [];
    try {
      if (getDataSourceMode() === 'firestore') {
        existing = await fsList(colName);
      } else {
        existing = readLocalStore()[colName] || [];
      }
    } catch {
      existing = [];
    }

    const existingSlugs = new Set(existing.map((d) => d.slug).filter(Boolean));

    for (const item of items) {
      if (existingSlugs.has(item.slug)) {
        bucket.skipped++;
        continue;
      }
      if (getDataSourceMode() === 'firestore') {
        await fsUpsert(colName, item.slug, item);
      } else {
        const store = readLocalStore();
        store[colName] = store[colName] || [];
        store[colName].unshift({ id: item.slug, ...item });
        writeLocalStore(store);
      }
      existingSlugs.add(item.slug);
      bucket.inserted++;
    }
  };

  await upsertIfMissing('notices', INITIAL_SEED_NOTICES, report.notices);
  await upsertIfMissing('schools', INITIAL_SEED_SCHOOLS, report.schools);
  await upsertIfMissing('resources', INITIAL_SEED_RESOURCES, report.resources);
  await upsertIfMissing('quizzes', INITIAL_SEED_QUIZZES, report.quizzes);
  await upsertIfMissing('alumni', INITIAL_SEED_ALUMNI, report.alumni);

  return report;
}

/* ---------- Full Export & Dry-Run Restore Backup Utilities ---------- */
export async function exportAllCollectionsBackup() {
  const [notices, schools, resources, submissions, quizzes, alumni] = await Promise.all([
    getNotices(),
    getSchools(),
    getResources(),
    getSubmissions(),
    getDailyQuizQuestions(),
    getAlumni()
  ]);

  return {
    app: 'jnvtimes.in',
    version: 2,
    exportedAt: new Date().toISOString(),
    counts: {
      notices: notices.length,
      schools: schools.length,
      resources: resources.length,
      submissions: submissions.length,
      quizzes: quizzes.length,
      alumni: alumni.length
    },
    collections: { notices, schools, resources, submissions, quizzes, alumni }
  };
}

export function validateBackupPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid JSON structure: expected an object.');
  }
  const cols = raw.collections && typeof raw.collections === 'object' ? raw.collections : raw;
  const pick = (k) => (Array.isArray(cols[k]) ? cols[k] : []);
  const notices = pick('notices');
  const schools = pick('schools');
  const resources = pick('resources');
  const submissions = pick('submissions');
  const quizzes = pick('quizzes');
  const alumni = pick('alumni');
  const total = notices.length + schools.length + resources.length + submissions.length + quizzes.length + alumni.length;
  if (total === 0) {
    throw new Error('No recognizable collections found (expected notices, schools, resources, submissions, quizzes, or alumni).');
  }
  return {
    collections: { notices, schools, resources, submissions, quizzes, alumni },
    counts: {
      notices: notices.length,
      schools: schools.length,
      resources: resources.length,
      submissions: submissions.length,
      quizzes: quizzes.length,
      alumni: alumni.length,
      total
    }
  };
}

export async function restoreCollectionsFromBackup(validated) {
  const { collections } = validated;
  const report = { notices: 0, schools: 0, resources: 0, submissions: 0, quizzes: 0, alumni: 0 };
  const allCols = ['notices', 'schools', 'resources', 'submissions', 'quizzes', 'alumni'];

  if (getDataSourceMode() === 'firestore') {
    for (const colName of allCols) {
      for (const item of collections[colName] || []) {
        const docId = item.slug || item.id || slugify(item.title || item.name || `${colName}-${Date.now()}`);
        await fsUpsert(colName, docId, item);
        report[colName]++;
      }
    }
    return report;
  }

  const store = readLocalStore();
  for (const colName of allCols) {
    const incoming = collections[colName] || [];
    if (!incoming.length) continue;
    const byKey = new Map();
    for (const existing of store[colName] || []) {
      byKey.set(existing.slug || existing.id, existing);
    }
    for (const item of incoming) {
      const key = item.slug || item.id || slugify(item.title || item.name || `${colName}-${Date.now()}`);
      byKey.set(key, { ...item, id: item.id || key });
      report[colName]++;
    }
    store[colName] = [...byKey.values()];
  }
  writeLocalStore(store);
  return report;
}

/* ---------- Daily JNVST Quick Quiz (`quizzes` collection + fallback) ---------- */
const FALLBACK_QUIZZES = [
  {
    id: 'q-mat-1',
    section: 'Mental Ability',
    question: 'Find the odd one out: 16, 25, 36, 48, 64',
    questionHi: 'विषम संख्या चुनिए: 16, 25, 36, 48, 64',
    options: ['16', '25', '48', '64'],
    correctIndex: 2,
    explanation: '16 (4²), 25 (5²), 36 (6²), and 64 (8²) are perfect squares; 48 is not a perfect square.',
    explanationHi: '16 (4²), 25 (5²), 36 (6²) और 64 (8²) पूर्ण वर्ग हैं; 48 पूर्ण वर्ग नहीं है।'
  },
  {
    id: 'q-arith-1',
    section: 'Arithmetic',
    question: 'A student scores 75% in an 80-mark test. How many marks did the student get?',
    questionHi: 'एक छात्र ने 80 अंकों की परीक्षा में 75% अंक प्राप्त किए। उसे कितने अंक मिले?',
    options: ['55', '60', '64', '65'],
    correctIndex: 1,
    explanation: '75% of 80 = (75 / 100) × 80 = (3 / 4) × 80 = 60 marks.',
    explanationHi: '80 का 75% = (3/4) × 80 = 60 अंक।'
  },
  {
    id: 'q-lang-1',
    section: 'Language',
    question: 'Choose the antonym (opposite word) of "Diligent":',
    questionHi: '"Diligent" (परिश्रमी) का विलोम शब्द चुनिए:',
    options: ['Careful', 'Lazy', 'Honest', 'Active'],
    correctIndex: 1,
    explanation: '"Diligent" means hardworking and attentive; its opposite is "Lazy".',
    explanationHi: '"Diligent" का अर्थ परिश्रमी होता है; इसका विलोम "Lazy" (आलसी) है।'
  },
  {
    id: 'q-mat-2',
    section: 'Mental Ability',
    question: 'Complete the series: 3, 6, 12, 24, ?',
    questionHi: 'श्रृंखला पूरी कीजिए: 3, 6, 12, 24, ?',
    options: ['36', '42', '48', '54'],
    correctIndex: 2,
    explanation: 'Each term doubles the previous one (×2): 24 × 2 = 48.',
    explanationHi: 'प्रत्येक पद पिछले पद का दोगुना है: 24 × 2 = 48।'
  },
  {
    id: 'q-arith-2',
    section: 'Arithmetic',
    question: 'What is the perimeter of a square whose area is 49 cm²?',
    questionHi: 'उस वर्ग का परिमाप क्या है जिसका क्षेत्रफल 49 सेमी² है?',
    options: ['14 cm', '21 cm', '28 cm', '49 cm'],
    correctIndex: 2,
    explanation: 'Side = √49 = 7 cm. Perimeter = 4 × side = 4 × 7 = 28 cm.',
    explanationHi: 'भुजा = √49 = 7 सेमी। परिमाप = 4 × 7 = 28 सेमी।'
  }
];

export async function getDailyQuizQuestions() {
  if (getDataSourceMode() === 'firestore') {
    try {
      const items = await fsList('quizzes');
      if (items.length) return items;
    } catch {}
    return FALLBACK_QUIZZES;
  }
  const local = readLocalStore().quizzes;
  return Array.isArray(local) && local.length ? local : FALLBACK_QUIZZES;
}

/* ---------- Alumni Directory (`alumni` collection + fallback) ---------- */
const FALLBACK_ALUMNI = [
  {
    id: 'al-1',
    name: 'Ananya Sharma',
    batchYear: 2016,
    homeJnv: 'JNV Jaipur',
    region: 'Jaipur',
    field: 'Civil Services',
    role: 'IAS Officer (Allied)',
    bio: 'Mentors rural JNV students preparing for UPSC & state civil services every weekend.'
  },
  {
    id: 'al-2',
    name: 'Karthik Nair',
    batchYear: 2017,
    homeJnv: 'JNV Ernakulam',
    region: 'Hyderabad',
    field: 'Tech',
    role: 'Senior Software Engineer',
    bio: 'Built open-source learning tools after migrating from Kerala to Rajasthan during Class IX.'
  },
  {
    id: 'al-3',
    name: 'Dr. Kavita Deshmukh',
    batchYear: 2014,
    homeJnv: 'JNV Pune',
    region: 'Pune',
    field: 'Medicine',
    role: 'Resident Physician, AIIMS',
    bio: 'Coordinates free NEET guidance & mental wellness sessions for senior Navodayans.'
  },
  {
    id: 'al-4',
    name: 'Rohan Verma',
    batchYear: 2015,
    homeJnv: 'JNV Lucknow',
    region: 'Lucknow',
    field: 'Tech',
    role: 'Space Systems Engineer',
    bio: 'Works on satellite telemetry systems; active supporter of ATL robotics clubs in UP.'
  },
  {
    id: 'al-5',
    name: 'Dr. Priya Sinha',
    batchYear: 2012,
    homeJnv: 'JNV Patna',
    region: 'Patna',
    field: 'Academia',
    role: 'Assistant Professor, Physics',
    bio: 'Researches renewable solar materials and mentors Olympiad aspirants across Bihar.'
  },
  {
    id: 'al-6',
    name: 'Amanpreet Singh',
    batchYear: 2018,
    homeJnv: 'JNV Amritsar',
    region: 'Chandigarh',
    field: 'Entrepreneurship',
    role: 'Founder, AgriTech Startup',
    bio: 'Connects rural Punjab farmers with soil-moisture sensors built by college interns.'
  },
  {
    id: 'al-7',
    name: 'Meghna Tiwari',
    batchYear: 2016,
    homeJnv: 'JNV Bhopal',
    region: 'Bhopal',
    field: 'Civil Services',
    role: 'Deputy Collector (MP PCS)',
    bio: 'Passionate about rural schooling infrastructure and scholarship outreach.'
  },
  {
    id: 'al-8',
    name: 'Lalrinpuii Sailo',
    batchYear: 2019,
    homeJnv: 'JNV Aizawl',
    region: 'Shillong',
    field: 'Entrepreneurship',
    role: 'Co-Founder, EdTech Studio',
    bio: 'Designs bilingual learning content tailored for students across the Northeast.'
  }
];

export async function getAlumni() {
  if (getDataSourceMode() === 'firestore') {
    try {
      const items = await fsList('alumni');
      if (items.length) return items;
    } catch {}
    return FALLBACK_ALUMNI;
  }
  const local = readLocalStore().alumni;
  return Array.isArray(local) && local.length ? local : FALLBACK_ALUMNI;
}
