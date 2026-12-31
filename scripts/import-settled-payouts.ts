#!/usr/bin/env node
/**
 * Settled Payout CSV Importer (/scripts/import-settled-payouts.ts)
 *
 * Usage:
 *   Dry-run (default): node --experimental-strip-types scripts/import-settled-payouts.ts --file=./settled-batch.csv
 *   Live apply:        FIREBASE_SERVICE_ACCOUNT_JSON='...' node --experimental-strip-types scripts/import-settled-payouts.ts --file=./settled-batch.csv --apply --admin-uid=<UID> [--strict-amount]
 *
 * Note:
 *   - Supports RFC-4180 quoted CSV fields and \n, \r\n, or lone \r endings.
 *   - Strips a single leading `'` added by CSV formula-injection neutralization.
 *   - Defaults to dry-run; live writes require --apply and --admin-uid=<UID> (or ADMIN_SETTLE_UID).
 *   - Writes summary audit record to `payoutImportLogs` (Admin SDK only).
 */

import fs from 'node:fs';
import path from 'node:path';
import { settleAffiliatePayout } from '../lib/affiliate-payout-settle';
import { getAdminDb } from '../lib/firebase-admin';

export interface ParsedBatchRow {
  lineNumber: number;
  payoutId: string;
  utrOrRef: string;
  amountInr: number | null;
}

export interface PreparedBatchResult {
  validRows: ParsedBatchRow[];
  skipped: Array<{ lineNumber: number; payoutId: string; reason: string }>;
  duplicateUtrWarnings: Array<{ lineNumber: number; payoutId: string; utrOrRef: string }>;
  totalDataRows: number;
}

export function cleanUtr(raw: string): string {
  const trimmed = (raw || '').trim();
  const stripped = trimmed.startsWith("'") ? trimmed.slice(1) : trimmed;
  return stripped.trim().slice(0, 80);
}

/**
 * Full RFC-4180 CSV parser handling \r\n, \n, and lone \r endings,
 * quoted fields, escaped quotes (""), and embedded commas/newlines.
 */
export function parseCsvRows(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      if (text[i + 1] === '\n') i += 1;
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => !(r.length === 1 && r[0].trim() === ''));
}

export function prepareSettledBatch(csvText: string): PreparedBatchResult {
  const rows = parseCsvRows(csvText);
  if (rows.length === 0) {
    throw new Error('CSV file is empty.');
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const payoutIdIdx = headers.indexOf('payout_id');
  const utrIdx = headers.indexOf('utr_or_ref_fill');
  const amountIdx = headers.indexOf('amount_inr');

  if (payoutIdIdx === -1 || utrIdx === -1) {
    throw new Error(
      'CSV is missing required headers: "payout_id" and "utr_or_ref_fill".'
    );
  }

  const seenPayoutIds = new Set<string>();
  const seenUtrs = new Set<string>();
  const validRows: ParsedBatchRow[] = [];
  const skipped: Array<{ lineNumber: number; payoutId: string; reason: string }> = [];
  const duplicateUtrWarnings: Array<{ lineNumber: number; payoutId: string; utrOrRef: string }> = [];

  for (let i = 1; i < rows.length; i += 1) {
    const lineNumber = i + 1;
    const cols = rows[i];
    const payoutId = (cols[payoutIdIdx] || '').trim().replace(/^'/, '').trim();
    const utrOrRef = cleanUtr(cols[utrIdx] || '');

    if (!payoutId) {
      skipped.push({ lineNumber, payoutId: '', reason: 'blank_payout_id' });
      continue;
    }
    if (seenPayoutIds.has(payoutId)) {
      skipped.push({ lineNumber, payoutId, reason: 'duplicate_payout_id' });
      continue;
    }
    seenPayoutIds.add(payoutId);

    if (!utrOrRef) {
      skipped.push({ lineNumber, payoutId, reason: 'blank_utr' });
      continue;
    }

    if (seenUtrs.has(utrOrRef)) {
      duplicateUtrWarnings.push({ lineNumber, payoutId, utrOrRef });
    } else {
      seenUtrs.add(utrOrRef);
    }

    let amountInr: number | null = null;
    if (amountIdx !== -1) {
      const rawAmt = (cols[amountIdx] || '').trim().replace(/^'/, '').replace(/,/g, '');
      if (rawAmt !== '') {
        const parsed = Number(rawAmt);
        if (!Number.isFinite(parsed) || parsed < 0) {
          skipped.push({ lineNumber, payoutId, reason: 'invalid_amount_inr' });
          continue;
        }
        amountInr = Number(parsed.toFixed(2));
      }
    }

    validRows.push({ lineNumber, payoutId, utrOrRef, amountInr });
  }

  return {
    validRows,
    skipped,
    duplicateUtrWarnings,
    totalDataRows: Math.max(0, rows.length - 1)
  };
}

function parseArg(prefix: string): string | null {
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : null;
}

async function main() {
  const fileArg = parseArg('--file=');
  const apply = process.argv.includes('--apply');
  const strictAmount = process.argv.includes('--strict-amount');
  const adminUid = parseArg('--admin-uid=') || (process.env.ADMIN_SETTLE_UID || '').trim();

  if (!fileArg) {
    console.error('Usage: --file=./settled-batch.csv [--apply --admin-uid=<UID>] [--strict-amount]');
    process.exit(1);
  }

  const resolvedPath = path.resolve(process.cwd(), fileArg);
  if (!fs.existsSync(resolvedPath)) {
    console.error(`File not found: ${resolvedPath}`);
    process.exit(1);
  }

  const csvText = fs.readFileSync(resolvedPath, 'utf8');
  const prepared = prepareSettledBatch(csvText);

  console.log('=== jnvtimes.in Settled Payout CSV Importer ===');
  console.log(`Source File   : ${path.basename(resolvedPath)}`);
  console.log(`Mode          : ${apply ? 'LIVE APPLY (--apply)' : 'DRY-RUN (no writes)'}`);
  console.log(`Strict Amount : ${strictAmount ? 'ENABLED (tolerance 0.01)' : 'DISABLED'}`);
  console.log(`Data Rows     : ${prepared.totalDataRows}`);
  console.log(`Valid Rows    : ${prepared.validRows.length}`);
  console.log(`Skipped Rows  : ${prepared.skipped.length}`);

  for (const w of prepared.duplicateUtrWarnings) {
    console.warn(`WARN line ${w.lineNumber} (${w.payoutId}): duplicate UTR "${w.utrOrRef}" in batch`);
  }
  for (const s of prepared.skipped) {
    console.log(`SKIP line ${s.lineNumber} (${s.payoutId || '—'}): ${s.reason}`);
  }

  if (!apply) {
    console.log('Dry-run complete. Re-run with --apply --admin-uid=<UID> to commit settlements.');
    return;
  }

  if (!adminUid) {
    console.error('ERROR: --apply requires --admin-uid=<UID> or ADMIN_SETTLE_UID env var.');
    process.exit(1);
  }

  const db = await getAdminDb();
  if (!db) {
    console.error('ERROR: FIREBASE_SERVICE_ACCOUNT_JSON is not configured.');
    process.exit(1);
  }

  const results: Array<{
    lineNumber: number;
    payoutId: string;
    ok: boolean;
    alreadyPaid?: boolean;
    reason?: string;
  }> = [];

  let succeeded = 0;
  let failed = 0;

  for (const row of prepared.validRows) {
    if (strictAmount && row.amountInr !== null) {
      const snap = await db.collection('payoutRequests').doc(row.payoutId).get();
      if (!snap.exists) {
        failed += 1;
        results.push({
          lineNumber: row.lineNumber,
          payoutId: row.payoutId,
          ok: false,
          reason: 'payout_not_found'
        });
        continue;
      }
      const fsAmount = Number(snap.data()?.amount || 0);
      if (Math.abs(row.amountInr - fsAmount) > 0.01) {
        failed += 1;
        results.push({
          lineNumber: row.lineNumber,
          payoutId: row.payoutId,
          ok: false,
          reason: `amount_mismatch (csv=${row.amountInr}, firestore=${fsAmount})`
        });
        continue;
      }
    }

    const res = await settleAffiliatePayout(db, {
      payoutId: row.payoutId,
      utrOrRef: row.utrOrRef,
      settledByAdminUid: adminUid,
      note: `CSV import (line ${row.lineNumber})`
    });

    if (res.ok) {
      succeeded += 1;
      results.push({
        lineNumber: row.lineNumber,
        payoutId: row.payoutId,
        ok: true,
        alreadyPaid: res.alreadyPaid
      });
    } else {
      failed += 1;
      results.push({
        lineNumber: row.lineNumber,
        payoutId: row.payoutId,
        ok: false,
        reason: res.reason
      });
    }
  }

  const createdAt = new Date().toISOString();
  const safeUidPrefix = adminUid.slice(0, 8).replace(/[^a-zA-Z0-9_-]/g, '');
  const logId = `imp_${Date.now()}_${safeUidPrefix}`;

  await db.collection('payoutImportLogs').doc(logId).set({
    sourceFile: path.basename(resolvedPath),
    settledByAdminUid: adminUid,
    totalRows: prepared.totalDataRows,
    succeeded,
    failed: failed + prepared.skipped.length,
    results,
    createdAt
  });

  console.log(`Import finished: succeeded=${succeeded}, failed=${failed}, skipped=${prepared.skipped.length}, logId=${logId}`);
}

const isMain =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('import-settled-payouts.ts');

if (isMain) {
  main().catch((err) => {
    console.error('Importer failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
