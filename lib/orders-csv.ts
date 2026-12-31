/* ==========================================================================
   Admin Orders CSV Export Helper (/lib/orders-csv.ts)
   - Reuses `csvCell` for RFC-4180 quoting & formula-injection neutralization.
   - Prepends UTF-8 BOM (\uFEFF) for clean Excel / Google Sheets rendering.
   - Strictly exports ZERO buyer PII.
   ========================================================================== */

import { csvCell } from './payout-csv';

export interface OrderExportRow {
  txnid: string;
  payuMihpayid: string;
  itemId: string;
  itemTitle: string;
  originalAmount: number;
  couponCode: string;
  discountAmount: number;
  amount: number;
  refundedAmount: number;
  paymentMode: string;
  refCode: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export const ORDER_CSV_HEADERS = [
  'txnid',
  'payuMihpayid',
  'itemId',
  'itemTitle',
  'originalAmount',
  'couponCode',
  'discountAmount',
  'amount',
  'refundedAmount',
  'paymentMode',
  'refCode',
  'status',
  'createdAt',
  'updatedAt'
] as const;

export function buildOrdersCsv(rows: OrderExportRow[]): string {
  const lines: string[] = [ORDER_CSV_HEADERS.map((h) => csvCell(h)).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.txnid,
        r.payuMihpayid,
        r.itemId,
        r.itemTitle,
        Number(r.originalAmount || 0).toFixed(2),
        r.couponCode,
        Number(r.discountAmount || 0).toFixed(2),
        Number(r.amount || 0).toFixed(2),
        Number(r.refundedAmount || 0).toFixed(2),
        r.paymentMode,
        r.refCode,
        r.status,
        r.createdAt,
        r.updatedAt
      ]
        .map((c) => csvCell(c))
        .join(',')
    );
  }
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
