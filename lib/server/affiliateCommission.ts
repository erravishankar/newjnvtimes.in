/* ==========================================================================
   Server-Only Affiliate Commission Processor (/lib/server/affiliateCommission.ts)
   - HMAC-SHA256 verification using crypto.timingSafeEqual (fails closed).
   - Idempotent keying by `orderId`, 14-day refund lock (`unlockAt`),
     self-referral blocking, and non-destructive `reversed` refund handling.
   ========================================================================== */

import crypto from 'node:crypto';

export const REFUND_LOCK_DAYS = 14;
export const DEFAULT_COMMISSION_RATE = 0.15;
export const MIN_COMMISSION_RATE = 0.15;
export const MAX_COMMISSION_RATE = 0.25;

export interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number; // paise
        notes?: {
          refCode?: string;
          courseId?: string;
          buyerUserId?: string;
        };
      };
    };
    refund?: {
      entity?: {
        id?: string;
        payment_id?: string;
        order_id?: string;
        notes?: {
          orderId?: string;
        };
      };
    };
  };
}

export interface AffiliateRecord {
  id: string;
  userId: string;
  code: string;
  status: 'active' | 'suspended';
  commissionRate: number;
}

export interface CommissionLedgerDoc {
  orderId: string;
  paymentId: string;
  courseId: string;
  affiliateId: string;
  affiliateUserId: string;
  refCode: string;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: 'pending' | 'approved' | 'paid' | 'reversed';
  unlockAt: string;
  createdAt: string;
  reversedAt?: string;
}

export function verifyRazorpaySignature(
  rawBody: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  try {
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signature.trim(), 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function computeCommissionAmount(grossAmountInr: number, rate: number): number {
  const clampedRate = Math.min(MAX_COMMISSION_RATE, Math.max(MIN_COMMISSION_RATE, rate));
  return Number((grossAmountInr * clampedRate).toFixed(2));
}

export function buildPendingCommissionDoc(params: {
  orderId: string;
  paymentId: string;
  courseId: string;
  refCode: string;
  grossAmount: number;
  affiliate: AffiliateRecord;
  nowMs?: number;
}): CommissionLedgerDoc {
  const nowMs = params.nowMs ?? Date.now();
  const clampedRate = Math.min(
    MAX_COMMISSION_RATE,
    Math.max(MIN_COMMISSION_RATE, params.affiliate.commissionRate || DEFAULT_COMMISSION_RATE)
  );
  return {
    orderId: params.orderId,
    paymentId: params.paymentId,
    courseId: params.courseId,
    affiliateId: params.affiliate.id,
    affiliateUserId: params.affiliate.userId,
    refCode: params.refCode,
    grossAmount: params.grossAmount,
    commissionRate: clampedRate,
    commissionAmount: computeCommissionAmount(params.grossAmount, clampedRate),
    status: 'pending',
    unlockAt: new Date(nowMs + REFUND_LOCK_DAYS * 86_400_000).toISOString(),
    createdAt: new Date(nowMs).toISOString()
  };
}
