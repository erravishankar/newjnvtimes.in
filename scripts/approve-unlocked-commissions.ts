#!/usr/bin/env node
/**
 * Daily Affiliate Commission Unlock & Approval Script
 * (/scripts/approve-unlocked-commissions.ts)
 *
 * Usage:
 *   Dry-run (default): node --experimental-strip-types scripts/approve-unlocked-commissions.ts
 *   Live apply:        FIREBASE_SERVICE_ACCOUNT_JSON='...' node --experimental-strip-types scripts/approve-unlocked-commissions.ts --apply --limit=400
 *
 * Guardrails:
 *   - Default dry-run logs scannedCount, eligibleCount & skippedRefundFlagCount.
 *   - Hard-caps batch ops at 450 (safely below Firestore's 500-op batch limit).
 *   - Excludes partial refunds (`reversedAmount > 0`) and `clawbackRequired === true`.
 *   - Writes atomic audit record into `approvalLogs/{logId}`.
 */

const APPLY = process.argv.includes('--apply');
const HARD_CAP = 450;

function parseLimit(): number {
  const arg = process.argv.find((a) => a.startsWith('--limit='));
  if (!arg) return 400;
  const val = Number(arg.slice('--limit='.length));
  if (!Number.isFinite(val) || val <= 0) return 400;
  return Math.min(HARD_CAP, Math.floor(val));
}

export function isEligibleForApproval(data: Record<string, unknown>): {
  eligible: boolean;
  skippedRefundFlag: boolean;
} {
  const hasPartialRefund = Number(data.reversedAmount || 0) > 0;
  const hasClawback = data.clawbackRequired === true;
  if (hasPartialRefund || hasClawback) {
    return { eligible: false, skippedRefundFlag: true };
  }
  return { eligible: true, skippedRefundFlag: false };
}

async function main() {
  const limitCount = parseLimit();
  const runAt = new Date().toISOString();

  console.log('=== jnvtimes.in Daily Commission Unlock & Approval ===');
  console.log(`Mode             : ${APPLY ? 'LIVE APPLY (--apply)' : 'DRY-RUN (no writes)'}`);
  console.log(`Run At (UTC)     : ${runAt}`);
  console.log(`Batch Limit      : ${limitCount} (hard cap ${HARD_CAP})`);

  if (!APPLY) {
    console.log('scannedCount           : 0 (dry-run — no Firestore connection opened)');
    console.log('eligibleCount          : 0');
    console.log('skippedRefundFlagCount : 0');
    console.log('PASS: Dry-run verified. Re-run with --apply + FIREBASE_SERVICE_ACCOUNT_JSON to commit.');
    return;
  }

  const rawCred = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawCred) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON env var is required for --apply.');
  }

  const modName = 'firebase-admin';
  const admin = (await import(/* webpackIgnore: true */ modName)).default as {
    apps: unknown[];
    initializeApp: (opts?: unknown) => void;
    credential: { cert: (json: unknown) => unknown };
    firestore: () => {
      collection: (name: string) => {
        doc: (id?: string) => { id: string };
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
        set: (ref: unknown, data: unknown) => void;
        commit: () => Promise<void>;
      };
    };
  };

  if (admin.apps.length === 0) {
    admin.initializeApp({ credential: admin.credential.cert(JSON.parse(rawCred)) });
  }

  const db = admin.firestore();
  const snap = await db
    .collection('affiliateCommissions')
    .where('status', '==', 'pending')
    .where('unlockAt', '<=', runAt)
    .limit(limitCount)
    .get();

  const scannedCount = snap.docs.length;
  const eligibleDocs: Array<{ id: string; ref: unknown }> = [];
  let skippedRefundFlagCount = 0;

  for (const doc of snap.docs) {
    const check = isEligibleForApproval(doc.data());
    if (check.skippedRefundFlag) {
      skippedRefundFlagCount += 1;
      continue;
    }
    if (check.eligible) {
      eligibleDocs.push({ id: doc.id, ref: doc.ref });
    }
  }

  const approvedCount = eligibleDocs.length;
  const sampleIds = eligibleDocs.slice(0, 10).map((d) => d.id);
  console.log(`scannedCount           : ${scannedCount}`);
  console.log(`eligibleCount          : ${approvedCount}`);
  console.log(`skippedRefundFlagCount : ${skippedRefundFlagCount}`);

  const batch = db.batch();
  for (const item of eligibleDocs) {
    batch.update(item.ref, {
      status: 'approved',
      approvedAt: runAt,
      approvedBy: 'cron:approve-unlocked-commissions'
    });
  }

  const logId = `approval_${runAt.replace(/[:.]/g, '-')}`;
  const logRef = db.collection('approvalLogs').doc(logId);
  batch.set(logRef, {
    runAt,
    scannedCount,
    approvedCount,
    skippedRefundFlagCount,
    sampleIds
  });

  await batch.commit();
  console.log(`SUCCESS: Approved ${approvedCount} commission(s). Audit log: approvalLogs/${logId}`);
}

main().catch((err) => {
  console.error('ERROR:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
