#!/usr/bin/env node
/**
 * Read-Only Affiliate Payout Audit & Reconciliation Script
 * (/scripts/audit-affiliate-payouts.ts)
 *
 * Usage:
 *   All payouts:       FIREBASE_SERVICE_ACCOUNT_JSON='...' npx tsx scripts/audit-affiliate-payouts.ts
 *   Filter + save log: FIREBASE_SERVICE_ACCOUNT_JSON='...' npx tsx scripts/audit-affiliate-payouts.ts --status=paid --save-log
 *
 * Checks:
 *   - missing_commission
 *   - missing_clawback
 *   - payout_id_mismatch
 *   - reversed_included_in_paid (only when payoutRef or paidAt is set on a reversed doc)
 *   - clawback_total_mismatch
 *   - net_amount_mismatch (|expectedNet - compareTarget| > 0.01)
 *   - orphan_locked_commission (locked commission without valid payoutRequests doc)
 *
 * Exit code 1 whenever discrepancies.length > 0 (CI/cron alert ready).
 */

import path from 'node:path';
import { getAdminDb, type AdminFirestoreLike } from '../lib/firebase-admin';

export const FIRESTORE_IN_LIMIT = 30;
export const TOLERANCE = 0.01;

export type DiscrepancyType =
  | 'missing_commission'
  | 'missing_clawback'
  | 'payout_id_mismatch'
  | 'reversed_included_in_paid'
  | 'clawback_total_mismatch'
  | 'net_amount_mismatch'
  | 'orphan_locked_commission';

export interface Discrepancy {
  type: DiscrepancyType;
  payoutId: string | null;
  refId: string;
  detail: string;
}

export interface PayoutAuditInput {
  id: string;
  status: string;
  amount: number;
  settledAmount?: number;
  clawbackTotal?: number;
  commissionIds: string[];
  clawbackIds: string[];
}

export interface CommissionAuditDoc {
  id: string;
  payoutId?: string | null;
  status?: string;
  commissionAmount?: number;
  payoutRef?: string | null;
  paidAt?: string | null;
}

export interface ClawbackAuditDoc {
  id: string;
  amount?: number;
  appliedAmount?: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function chunkArray<T>(items: T[], size = FIRESTORE_IN_LIMIT): T[][] {
  const unique = Array.from(new Set(items.filter(Boolean)));
  const chunks: T[][] = [];
  for (let i = 0; i < unique.length; i += size) {
    chunks.push(unique.slice(i, i + size));
  }
  return chunks;
}

export function reconcilePayoutRecord(
  payout: PayoutAuditInput,
  commMap: Map<string, CommissionAuditDoc>,
  clawMap: Map<string, ClawbackAuditDoc>
): Discrepancy[] {
  const issues: Discrepancy[] = [];
  let expectedGross = 0;

  for (const cid of payout.commissionIds) {
    const c = commMap.get(cid);
    if (!c) {
      issues.push({
        type: 'missing_commission',
        payoutId: payout.id,
        refId: cid,
        detail: `Commission ${cid} referenced by payout ${payout.id} was not found.`
      });
      continue;
    }

    if (String(c.payoutId || '') !== payout.id) {
      issues.push({
        type: 'payout_id_mismatch',
        payoutId: payout.id,
        refId: cid,
        detail: `Commission ${cid} has payoutId="${c.payoutId || ''}", expected "${payout.id}".`
      });
    }

    if (c.status === 'reversed') {
      if (Boolean(c.payoutRef) || Boolean(c.paidAt)) {
        issues.push({
          type: 'reversed_included_in_paid',
          payoutId: payout.id,
          refId: cid,
          detail: `Reversed commission ${cid} still has payoutRef/paidAt recorded.`
        });
      }
      continue;
    }

    expectedGross = round2(expectedGross + Number(c.commissionAmount || 0));
  }

  let expectedClawbackTotal = 0;
  for (const cbid of payout.clawbackIds) {
    const cb = clawMap.get(cbid);
    if (!cb) {
      issues.push({
        type: 'missing_clawback',
        payoutId: payout.id,
        refId: cbid,
        detail: `Clawback ${cbid} referenced by payout ${payout.id} was not found.`
      });
      continue;
    }
    const deducted = cb.appliedAmount !== undefined ? Number(cb.appliedAmount) : Number(cb.amount || 0);
    expectedClawbackTotal = round2(expectedClawbackTotal + Math.max(0, deducted));
  }

  if (
    payout.clawbackTotal !== undefined &&
    Math.abs(expectedClawbackTotal - Number(payout.clawbackTotal)) > TOLERANCE
  ) {
    issues.push({
      type: 'clawback_total_mismatch',
      payoutId: payout.id,
      refId: payout.id,
      detail: `Expected clawbackTotal=${expectedClawbackTotal.toFixed(2)}, found ${Number(payout.clawbackTotal).toFixed(2)}.`
    });
  }

  // Only enforce gross/net reconciliation when payout carries explicit commissionIds
  if (payout.commissionIds.length > 0) {
    const expectedNet = round2(Math.max(0, expectedGross - expectedClawbackTotal));
    const compareTarget =
      payout.status === 'paid' && payout.settledAmount !== undefined
        ? Number(payout.settledAmount)
        : Number(payout.amount || 0);
    if (Math.abs(expectedNet - compareTarget) > TOLERANCE) {
      issues.push({
        type: 'net_amount_mismatch',
        payoutId: payout.id,
        refId: payout.id,
        detail: `Expected net=${expectedNet.toFixed(2)} (gross=${expectedGross.toFixed(2)} - clawbacks=${expectedClawbackTotal.toFixed(2)}), found ${compareTarget.toFixed(2)}.`
      });
    }
  }

  return issues;
}

export function findOrphanLockedCommissions(
  lockedComms: CommissionAuditDoc[],
  validPayoutIds: Set<string>
): Discrepancy[] {
  const issues: Discrepancy[] = [];
  for (const c of lockedComms) {
    const pid = String(c.payoutId || '').trim();
    if (!pid || !validPayoutIds.has(pid)) {
      issues.push({
        type: 'orphan_locked_commission',
        payoutId: pid || null,
        refId: c.id,
        detail: `Locked commission ${c.id} references missing/invalid payoutId="${pid}".`
      });
    }
  }
  return issues;
}

async function fetchDocsByIds(
  db: AdminFirestoreLike,
  collectionName: string,
  ids: string[]
): Promise<Map<string, Record<string, unknown>>> {
  const foundMap = new Map<string, Record<string, unknown>>();
  const chunks = chunkArray(ids, FIRESTORE_IN_LIMIT);

  for (const chunk of chunks) {
    // Prefer batched `in` query (<= 30 IDs per Firestore limit)
    try {
      const snap = await db
        .collection(collectionName)
        .where('__name__', 'in', chunk)
        .limit(chunk.length)
        .get();
      for (const doc of snap.docs) {
        if (doc.exists !== false) {
          foundMap.set(doc.id, doc.data() || {});
        }
      }
      continue;
    } catch {
      // Fallback to direct doc gets if runtime/query does not support __name__ `in`
    }

    const docs = await Promise.all(
      chunk.map((id) => db.collection(collectionName).doc(id).get())
    );
    for (const doc of docs) {
      if (doc.exists) {
        foundMap.set(doc.id, doc.data() || {});
      }
    }
  }

  return foundMap;
}

function parseArg(prefix: string): string | null {
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : null;
}

async function main() {
  const statusFilter = parseArg('--status=');
  const saveLog = process.argv.includes('--save-log');
  const runAt = new Date().toISOString();

  console.log('=== jnvtimes.in Read-Only Affiliate Payout Audit ===');
  console.log(`Run At (UTC)   : ${runAt}`);
  console.log(`Status Filter  : ${statusFilter || 'ALL'}`);
  console.log(`Save Report    : ${saveLog ? 'ENABLED (payoutAuditReports)' : 'DISABLED'}`);

  const db = await getAdminDb();
  if (!db) {
    console.log('INFO: FIREBASE_SERVICE_ACCOUNT_JSON is not set — skipping live Firestore audit (0 discrepancies checked).');
    return;
  }

  const payoutQuery = statusFilter
    ? db.collection('payoutRequests').where('status', '==', statusFilter).limit(500)
    : db.collection('payoutRequests').where('status', 'in', ['pending_review', 'processing', 'paid', 'rejected']).limit(500);

  const payoutSnap = await payoutQuery.get();
  const payouts: PayoutAuditInput[] = payoutSnap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      id: doc.id,
      status: String(d.status || ''),
      amount: Number(d.amount || 0),
      settledAmount: d.settledAmount !== undefined ? Number(d.settledAmount) : undefined,
      clawbackTotal: d.clawbackTotal !== undefined ? Number(d.clawbackTotal) : undefined,
      commissionIds: Array.isArray(d.commissionIds) ? d.commissionIds.map(String) : [],
      clawbackIds: Array.isArray(d.clawbackIds) ? d.clawbackIds.map(String) : []
    };
  });

  const allCommIds = payouts.flatMap((p) => p.commissionIds);
  const allClawIds = payouts.flatMap((p) => p.clawbackIds);

  const [rawCommMap, rawClawMap, lockedSnap] = await Promise.all([
    fetchDocsByIds(db, 'affiliateCommissions', allCommIds),
    fetchDocsByIds(db, 'affiliateClawbacks', allClawIds),
    db.collection('affiliateCommissions').where('status', '==', 'locked').limit(500).get()
  ]);

  const commMap = new Map<string, CommissionAuditDoc>();
  for (const [id, d] of rawCommMap.entries()) {
    commMap.set(id, {
      id,
      payoutId: typeof d.payoutId === 'string' ? d.payoutId : null,
      status: typeof d.status === 'string' ? d.status : undefined,
      commissionAmount: Number(d.commissionAmount || 0),
      payoutRef: typeof d.payoutRef === 'string' ? d.payoutRef : null,
      paidAt: typeof d.paidAt === 'string' ? d.paidAt : null
    });
  }

  const clawMap = new Map<string, ClawbackAuditDoc>();
  for (const [id, d] of rawClawMap.entries()) {
    clawMap.set(id, {
      id,
      amount: Number(d.amount || 0),
      appliedAmount: d.appliedAmount !== undefined ? Number(d.appliedAmount) : undefined
    });
  }

  const discrepancies: Discrepancy[] = [];
  for (const p of payouts) {
    discrepancies.push(...reconcilePayoutRecord(p, commMap, clawMap));
  }

  const validPayoutIds = new Set(payouts.map((p) => p.id));
  const lockedComms: CommissionAuditDoc[] = lockedSnap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      id: doc.id,
      payoutId: typeof d.payoutId === 'string' ? d.payoutId : null,
      status: 'locked'
    };
  });

  if (!statusFilter) {
    discrepancies.push(...findOrphanLockedCommissions(lockedComms, validPayoutIds));
  }

  console.log(`Scanned Payouts: ${payouts.length}`);
  console.log(`Locked Comms   : ${lockedComms.length}`);
  console.log(`Discrepancies  : ${discrepancies.length}`);
  for (const issue of discrepancies) {
    console.error(`[${issue.type}] payout=${issue.payoutId || 'none'} ref=${issue.refId}: ${issue.detail}`);
  }

  if (saveLog) {
    const reportId = `aud_${Date.now()}`;
    await db.collection('payoutAuditReports').doc(reportId).set({
      runAt,
      statusFilter: statusFilter || 'ALL',
      scannedPayouts: payouts.length,
      lockedCommissions: lockedComms.length,
      discrepancyCount: discrepancies.length,
      discrepancies: discrepancies.slice(0, 200),
      status: discrepancies.length > 0 ? 'failed' : 'passed'
    });
    console.log(`Saved report to payoutAuditReports/${reportId}`);
  }

  if (discrepancies.length > 0) {
    process.exitCode = 1;
  }
}

const isMain =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('audit-affiliate-payouts.ts');

if (isMain) {
  main().catch((err) => {
    console.error('Audit failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
