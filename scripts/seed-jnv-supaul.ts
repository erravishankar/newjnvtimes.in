#!/usr/bin/env node
/**
 * Dry-Run-First Firebase Admin Seed Script for `jnvSchools/bihar-supaul`
 * Usage:
 *   Dry-run (default): npx tsx scripts/seed-jnv-supaul.ts
 *   Live apply:        FIREBASE_SERVICE_ACCOUNT_JSON='...' npx tsx scripts/seed-jnv-supaul.ts --apply
 *
 * Security Guardrails:
 *   - Never commits service account keys to Git; reads strictly from env var or ADC.
 *   - Validates schema, ID, YYYY-MM-DD `lastVerifiedAt`, and `faqs` before any write.
 *   - Rejects personal phone numbers, Aadhaar/ID patterns, or `.vercel.app` staging links.
 */

import fs from 'node:fs';
import path from 'node:path';

interface SeedFaq {
  qEn: string;
  qHi: string;
  aEn: string;
  aHi: string;
}

interface SeedRecord {
  id: string;
  stateSlug: string;
  districtSlug: string;
  region: string;
  affiliationNo: string;
  establishedYear: number;
  pinCode: string;
  addressDisplay: string;
  mapsQuery: string;
  officialWebsiteUrl: string;
  lastVerifiedAt: string;
  verificationStatus: 'verified' | 'needs-review';
  sourceNote: string;
  faqs: SeedFaq[];
}

const APPLY = process.argv.includes('--apply');
const DATA_PATH = path.join(process.cwd(), 'data', 'jnv-supaul.json');

function validateSeed(rawText: string): SeedRecord {
  if (/\.vercel\.app/i.test(rawText)) {
    throw new Error('Staging .vercel.app URL detected in data/jnv-supaul.json');
  }
  if (/\b\d{4}\s?\d{4}\s?\d{4}\b/.test(rawText)) {
    throw new Error('Possible 12-digit ID/Aadhaar pattern detected in seed data');
  }
  if (/\+91[-\s]?\d{10}\b/.test(rawText)) {
    throw new Error('Possible personal mobile number detected in seed data');
  }

  const data = JSON.parse(rawText) as SeedRecord;
  if (data.id !== 'bihar-supaul') {
    throw new Error(`Expected id="bihar-supaul", got "${data.id}"`);
  }
  if (!data.stateSlug || !data.districtSlug || !data.region) {
    throw new Error('Missing stateSlug, districtSlug, or region');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.lastVerifiedAt)) {
    throw new Error(`lastVerifiedAt must match YYYY-MM-DD, got "${data.lastVerifiedAt}"`);
  }
  if (!['verified', 'needs-review'].includes(data.verificationStatus)) {
    throw new Error(`Invalid verificationStatus: "${data.verificationStatus}"`);
  }
  if (!Array.isArray(data.faqs) || data.faqs.length === 0) {
    throw new Error('Expected non-empty bilingual faqs[] array');
  }
  for (const [idx, faq] of data.faqs.entries()) {
    if (!faq.qEn || !faq.qHi || !faq.aEn || !faq.aHi) {
      throw new Error(`Incomplete bilingual FAQ entry at index ${idx}`);
    }
  }
  return data;
}

async function main() {
  if (!fs.existsSync(DATA_PATH)) {
    throw new Error(`Missing seed file: ${DATA_PATH}`);
  }
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  const seed = validateSeed(raw);

  console.log('=== jnvtimes.in Seed Validator (jnvSchools/bihar-supaul) ===');
  console.log(`Mode               : ${APPLY ? 'LIVE APPLY (--apply)' : 'DRY-RUN (no writes)'}`);
  console.log(`Document ID        : jnvSchools/${seed.id}`);
  console.log(`Verification       : ${seed.verificationStatus}`);
  console.log(`Last Verified At   : ${seed.lastVerifiedAt}`);
  console.log(`Official URL       : ${JSON.stringify(seed.officialWebsiteUrl)}`);
  console.log(`Bilingual FAQs     : ${seed.faqs.length}`);

  if (!APPLY) {
    console.log('PASS: Dry-run schema validation succeeded. Re-run with --apply + FIREBASE_SERVICE_ACCOUNT_JSON to write.');
    return;
  }

  // Dynamic import so zero-dependency builds pass when firebase-admin is absent
  const adminModName = 'firebase-admin';
  const admin = (await import(/* webpackIgnore: true */ adminModName)).default as {
    apps: unknown[];
    initializeApp: (opts?: unknown) => void;
    credential: { cert: (json: unknown) => unknown; applicationDefault: () => unknown };
    firestore: () => {
      collection: (name: string) => {
        doc: (id: string) => { set: (data: unknown, opts?: unknown) => Promise<void> };
        add: (data: unknown) => Promise<{ id: string }>;
      };
    };
  };

  if (admin.apps.length === 0) {
    const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (rawCred) {
      admin.initializeApp({ credential: admin.credential.cert(JSON.parse(rawCred)) });
    } else {
      admin.initializeApp({ credential: admin.credential.applicationDefault() });
    }
  }

  const db = admin.firestore();
  const nowIso = new Date().toISOString();

  await db.collection('jnvSchools').doc(seed.id).set(
    {
      ...seed,
      updatedAt: nowIso
    },
    { merge: true }
  );

  const auditRef = await db.collection('importLogs').add({
    collection: 'jnvSchools',
    docId: seed.id,
    status: 'applied',
    lastVerifiedAt: seed.lastVerifiedAt,
    createdAt: nowIso
  });

  console.log(`SUCCESS: Upserted jnvSchools/${seed.id} (audit log importLogs/${auditRef.id}).`);
}

main().catch((err) => {
  console.error('ERROR:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
