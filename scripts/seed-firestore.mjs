#!/usr/bin/env node
/* ==========================================================================
   One-Click Cloud Firestore Seed Script for jnvtimes.in
   Usage:
     FIREBASE_PROJECT_ID=your-project FIREBASE_API_KEY=your-key node scripts/seed-firestore.mjs
   Or with local Firestore Emulator:
     FIREBASE_PROJECT_ID=demo-jnvtimes FIRESTORE_EMULATOR_HOST=http://127.0.0.1:8080 node scripts/seed-firestore.mjs
   ========================================================================== */

import {
  SEED_NOTICES,
  SEED_SCHOOLS,
  SEED_RESOURCES,
  SEED_SUBMISSIONS,
  slugify
} from '../js/services/seed-data.js';

const projectId = process.env.FIREBASE_PROJECT_ID;
const apiKey = process.env.FIREBASE_API_KEY || '';
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST || '';

if (!projectId) {
  console.error('Error: Set FIREBASE_PROJECT_ID before running this seed script.');
  console.log('Example: FIREBASE_PROJECT_ID=my-jnv-app FIREBASE_API_KEY=AIza... node scripts/seed-firestore.mjs');
  process.exit(1);
}

const origin = emulatorHost ? emulatorHost.replace(/\/$/, '') : 'https://firestore.googleapis.com';
const baseUrl = `${origin}/v1/projects/${projectId}/databases/(default)/documents`;
const qs = apiKey ? `?key=${encodeURIComponent(apiKey)}` : '';

function toFsValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) return { arrayValue: { values: val.map(toFsValue) } };
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) fields[k] = toFsValue(v);
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

async function seedCollection(name, items) {
  let ok = 0;
  for (const item of items) {
    const docId = item.slug || slugify(item.title || item.name);
    const fields = {};
    for (const [k, v] of Object.entries(item)) fields[k] = toFsValue(v);
    const res = await fetch(`${baseUrl}/${name}/${encodeURIComponent(docId)}${qs}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields })
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Failed ${name}/${docId}: ${res.status} ${txt}`);
    }
    ok++;
  }
  console.log(`Seeded ${ok} documents into "${name}"`);
}

async function main() {
  console.log(`Seeding Firestore project "${projectId}" via ${origin} ...`);
  await seedCollection('notices', SEED_NOTICES);
  await seedCollection('schools', SEED_SCHOOLS);
  await seedCollection('resources', SEED_RESOURCES);
  await seedCollection('submissions', SEED_SUBMISSIONS);
  console.log('All collections seeded successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
