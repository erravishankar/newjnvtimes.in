/* ==========================================================================
   Monthly Affiliate Commission & Payout Statement (/lib/affiliate-statement.ts)
   - UTF-8 BOM (\uFEFF) for clean Excel ₹ rendering.
   - Reuses `csvCell` formula-injection neutralization (leading =, +, -, @, \t, \r).
   - Zero buyer PII: exports orderId, courseTitle, status & referenceMasked only.
   ========================================================================== */

import type {
  AffiliateDashboardData,
  ConversionRecord,
  OpenClawbackItem,
  PayoutRecord
} from '../types/affiliate';
import { csvCell } from './payout-csv';

export const STATEMENT_MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export interface MonthlyStatement {
  month: string;
  code: string;
  conversions: ConversionRecord[];
  clawbacks: OpenClawbackItem[];
  payouts: PayoutRecord[];
  grossCommission: number;
  reversedOrClawbackTotal: number;
  payoutsTotal: number;
  netActivity: number;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function matchesMonth(dateStr: string | undefined, month: string): boolean {
  return typeof dateStr === 'string' && dateStr.startsWith(month);
}

export function getCurrentStatementMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export function buildMonthlyStatement(
  data: Pick<AffiliateDashboardData, 'code' | 'conversions' | 'openClawbacks' | 'payouts'>,
  month: string
): MonthlyStatement {
  const safeMonth = STATEMENT_MONTH_RE.test(month) ? month : getCurrentStatementMonth();

  const conversions = data.conversions.filter((c) => matchesMonth(c.createdAt, safeMonth));
  const clawbacks = data.openClawbacks.filter((cb) => matchesMonth(cb.createdAt, safeMonth));
  const payouts = data.payouts.filter(
    (p) => matchesMonth(p.paidAt, safeMonth) || matchesMonth(p.requestedAt, safeMonth)
  );

  const grossCommission = round2(
    conversions
      .filter((c) => c.status !== 'reversed')
      .reduce((sum, c) => sum + Math.max(0, Number(c.commissionAmount) || 0), 0)
  );

  const reversedTotal = conversions
    .filter((c) => c.status === 'reversed')
    .reduce((sum, c) => sum + Math.max(0, Number(c.commissionAmount) || 0), 0);
  const clawbackTotal = clawbacks.reduce(
    (sum, cb) => sum + Math.max(0, Number(cb.remainingAmount ?? cb.amount) || 0),
    0
  );
  const reversedOrClawbackTotal = round2(reversedTotal + clawbackTotal);

  const payoutsTotal = round2(
    payouts
      .filter((p) => p.status === 'paid')
      .reduce((sum, p) => sum + Math.max(0, Number(p.amount) || 0), 0)
  );

  const netActivity = round2(grossCommission - reversedOrClawbackTotal - payoutsTotal);

  return {
    month: safeMonth,
    code: data.code || 'YOURCODE',
    conversions,
    clawbacks,
    payouts,
    grossCommission,
    reversedOrClawbackTotal,
    payoutsTotal,
    netActivity
  };
}

export function buildStatementCsv(statement: MonthlyStatement): string {
  const lines: string[] = [];

  lines.push(
    [
      'Section',
      'Date',
      'ID',
      'orderId',
      'courseTitle',
      'status',
      'referenceMasked',
      'Amount (₹)'
    ]
      .map((h) => csvCell(h))
      .join(',')
  );

  // Summary block
  const summaryRows: Array<[string, number]> = [
    ['Gross Commission', statement.grossCommission],
    ['Adjustments / Clawbacks', -statement.reversedOrClawbackTotal],
    ['Paid Out', -statement.payoutsTotal],
    ['Net Activity', statement.netActivity]
  ];
  for (const [label, amt] of summaryRows) {
    lines.push(
      ['SUMMARY', statement.month, statement.code, '', label, '', '', `₹${amt.toFixed(2)}`]
        .map((c) => csvCell(c))
        .join(',')
    );
  }

  for (const c of statement.conversions) {
    lines.push(
      [
        'CONVERSION',
        c.createdAt,
        c.id,
        c.orderId,
        c.courseId,
        c.status,
        '',
        `₹${(Number(c.commissionAmount) || 0).toFixed(2)}`
      ]
        .map((cell) => csvCell(cell))
        .join(',')
    );
  }

  for (const cb of statement.clawbacks) {
    const effAmt = Number(cb.remainingAmount ?? cb.amount) || 0;
    lines.push(
      [
        'CLAWBACK',
        cb.createdAt,
        cb.id,
        cb.commissionId || '',
        cb.reason || 'Refund adjustment',
        cb.status,
        '',
        `-₹${effAmt.toFixed(2)}`
      ]
        .map((cell) => csvCell(cell))
        .join(',')
    );
  }

  for (const p of statement.payouts) {
    lines.push(
      [
        'PAYOUT',
        p.paidAt || p.requestedAt,
        p.id,
        '',
        p.utrOrRef || '',
        p.status,
        p.referenceMasked,
        `₹${(Number(p.amount) || 0).toFixed(2)}`
      ]
        .map((cell) => csvCell(cell))
        .join(',')
    );
  }

  // UTF-8 BOM ensures Excel decodes ₹ cleanly
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function downloadStatementCsv(
  data: Pick<AffiliateDashboardData, 'code' | 'conversions' | 'openClawbacks' | 'payouts'>,
  month: string
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const statement = buildMonthlyStatement(data, month);
  const csv = buildStatementCsv(statement);
  const safeCode = statement.code.replace(/[^A-Z0-9_-]/gi, '') || 'PARTNER';
  const filename = `affiliate-statement-${safeCode}-${statement.month}.csv`;

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printStatementView(): void {
  if (typeof window === 'undefined') return;
  window.print();
}
