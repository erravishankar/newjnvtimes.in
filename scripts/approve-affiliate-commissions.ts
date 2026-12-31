#!/usr/bin/env node
/**
 * Daily Affiliate Commission Unlock Job (/scripts/approve-affiliate-commissions.ts)
 * - Defaults to DRY-RUN (zero writes).
 * - With `--apply`, transitions eligible `pending` commissions (unlockAt <= now,
 *   no refund/chargeback flag) to `"approved"` in bounded batches (<= 400 ops).
 *
 * Usage:
 *   Dry-run: node --experimental-strip-types scripts/approve-affiliate-commissions.ts
 *   Apply:   FIREBASE_SERVICE_ACCOUNT_JSON='...' node --experimental-strip-types scripts/approve-affiliate-commissions.ts --apply
 */

const APPLY = process.argv.includes('--apply');
const BATCH_LIMIT = 400;

async function main() {
  const nowIso = new Date().toISOString();
  console.log('=== jnvtimes.in Affiliate Commission Unlock Job ===');
  console.log(`Mode          : ${APPLY ? 'LIVE APPLY (--apply)' : 'DRY-RUN (no writes)'}`);
  console.log(`Cutoff Time   : ${nowIso}`);
  console.log(`Batch Limit   : ${BATCH_LIMIT} ops`);

  const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!APPLY) {
    console.log('PASS: Dry-run mode active — no Firestore writes executed.');
    return;
  }

  const adminModName = 'firebase-admin';
  const admin = (await import(/* webpackIgnore: true */ adminModName)).default as {
    apps: unknown[];
    initializeApp: (opts?: unknown) => void;
    credential: { cert: (json: unknown) => unknown; applicationDefault: () => unknown };
    firestore: () => {
      collection: (name: string) => {
        where: (f: string, op: string, v: unknown) => {
          where: (f2: string, op2: string, v2: unknown) => {
            limit: (n: number) => {
              get: () => Promise<{ docs: Array<{ id: string; ref: unknown; data: () => Record<string, unknown> }> }>;
            };
          };
        };
      };
      batch: () => {
        update: (ref: unknown, data: unknown) => void;
        commit: () => Promise<void>;
      };
    };
  };

  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: rawCred
        ? admin.credential.cert(JSON.parse(rawCred))
        : admin.credential.applicationDefault()
    });
  }

  const db = admin.firestore();
  const snap = await db
    .collection('affiliateCommissions')
    .where('status', '==', 'pending')
    .where('unlockAt', '<=', nowIso)
    .limit(BATCH_LIMIT)
    .get();

  const eligible = snap.docs.filter((doc) => {
    const d = doc.data();
    return !d.reversedAt && !d.clawbackRequired && !d.disputeOpen;
  });

  if (eligible.length === 0) {
    console.log('No eligible pending commissions ready to unlock.');
    return;
  }

  const batch = db.batch();
  for (const doc of eligible) {
    batch.update(doc.ref, { status: 'approved', approvedAt: nowIso });
  }
  await batch.commit();
  console.log(`SUCCESS: Approved ${eligible.length} commission(s) at ${nowIso}.`);
}

main().catch((err) => {
  console.error('ERROR:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
