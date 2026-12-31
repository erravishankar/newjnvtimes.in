/* ==========================================================================
   Net Payout Preview Helper (/lib/payout-preview.ts)
   - Implements the exact FIFO greedy clawback deduction rule used for
     carry-forward refund adjustments on partner payouts.
   - Server-side `createAffiliatePayoutRequest` always remains final authority.
   ========================================================================== */

import type { OpenClawbackItem } from '../types/affiliate';

export interface NetPayoutPreview {
  grossApproved: number;
  openClawbacksTotal: number;
  estimatedDeduction: number;
  estimatedNetPayout: number;
  deferredClawbacksTotal: number;
  meetsThreshold: boolean;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function sortClawbacksFifo(items: OpenClawbackItem[]): OpenClawbackItem[] {
  return [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function computeNetPayoutPreview(
  approvedBalance: number,
  openClawbacks: OpenClawbackItem[],
  minThreshold = 500
): NetPayoutPreview {
  const grossApproved = Math.max(0, round2(Number(approvedBalance) || 0));
  const safeThreshold = Math.max(0, round2(Number(minThreshold) || 0));
  const fifoItems = sortClawbacksFifo(openClawbacks);

  let remainingGross = grossApproved;
  let openClawbacksTotal = 0;
  let estimatedDeduction = 0;

  for (const item of fifoItems) {
    const rawAmount = item.remainingAmount ?? item.amount;
    const amt = Math.max(0, round2(Number(rawAmount) || 0));
    if (amt <= 0) continue;

    openClawbacksTotal = round2(openClawbacksTotal + amt);
    if (remainingGross <= 0) continue;

    const deduct = round2(Math.min(remainingGross, amt));
    estimatedDeduction = round2(estimatedDeduction + deduct);
    remainingGross = round2(remainingGross - deduct);
  }

  const deferredClawbacksTotal = round2(Math.max(0, openClawbacksTotal - estimatedDeduction));
  const estimatedNetPayout = round2(remainingGross);
  const meetsThreshold = estimatedNetPayout >= safeThreshold;

  return {
    grossApproved,
    openClawbacksTotal,
    estimatedDeduction,
    estimatedNetPayout,
    deferredClawbacksTotal,
    meetsThreshold
  };
}
