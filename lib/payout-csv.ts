/* ==========================================================================
   Admin Payout Batch CSV Helper (/lib/payout-csv.ts)
   - Neutralizes CSV formula injection (Excel / Sheets / LibreOffice).
   - Exports strictly masked payout fields — never raw UPI, account numbers,
     or buyer PII.
   ========================================================================== */

export interface PayoutCsvRow {
  payoutId: string;
  affiliateId: string;
  method: string;
  referenceMasked: string;
  ifsc: string;
  amount: number;
  commissionCount: number;
  requestedAt: string;
  status: string;
}

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function csvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = FORMULA_PREFIX_RE.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const PAYOUT_CSV_HEADERS = [
  'payoutId',
  'affiliateId',
  'method',
  'referenceMasked',
  'ifsc',
  'amount',
  'commissionCount',
  'requestedAt',
  'status'
] as const;

export function sanitizeCsvHeader(value: string): string {
  return csvCell(value);
}

export function buildPayoutBatchCsv(rows: PayoutCsvRow[]): string {
  const lines: string[] = [PAYOUT_CSV_HEADERS.map((h) => csvCell(h)).join(',')];
  for (const row of rows) {
    lines.push(
      [
        row.payoutId,
        row.affiliateId,
        row.method,
        row.referenceMasked,
        row.ifsc,
        Number.isFinite(row.amount) ? row.amount.toFixed(2) : '0.00',
        Number.isFinite(row.commissionCount) ? row.commissionCount : 0,
        row.requestedAt,
        row.status
      ]
        .map((cell) => csvCell(cell))
        .join(',')
    );
  }
  return `${lines.join('\r\n')}\r\n`;
}
