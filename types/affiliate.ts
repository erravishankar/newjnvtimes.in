/* ==========================================================================
   Affiliate Partner Dashboard & Payout Types (/types/affiliate.ts)
   - Strict PII boundary: ZERO buyer name, email, phone, or Aadhaar/ID digits.
   - Payout references are always masked (e.g., `****@okicici`).
   ========================================================================== */

export interface PayoutRecord {
  id: string;
  amount: number;
  status: 'pending_review' | 'processing' | 'paid' | 'rejected';
  referenceMasked: string;
  utrOrRef?: string;
  requestedAt: string;
  paidAt?: string;
}

export interface ConversionRecord {
  id: string;
  orderId: string;
  courseId: string;
  grossAmount: number;
  commissionAmount: number;
  status: 'pending' | 'approved' | 'paid' | 'reversed';
  clawbackRequired?: boolean;
  unlockAt: string;
  createdAt: string;
  payoutId?: string;
}

export interface OpenClawbackItem {
  id: string;
  amount: number;
  remainingAmount?: number;
  reason?: string;
  payoutId?: string | null;
  commissionId?: string | null;
  createdAt: string;
  status: 'open';
}

export interface AffiliateDashboardData {
  code: string;
  shareUrl: string;
  commissionRatePct: number;
  clicks30d: number;
  conversions30d: number;
  pendingBalance: number;
  approvedBalance: number;
  totalEarned: number;
  minPayoutThreshold: number;
  referenceMasked: string;
  payouts: PayoutRecord[];
  conversions: ConversionRecord[];
  openClawbacks: OpenClawbackItem[];
}
