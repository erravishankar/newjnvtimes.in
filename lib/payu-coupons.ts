/* ==========================================================================
   Server-Side PayU Coupon Validation Helper (/lib/payu-coupons.ts)
   - Never trust client-supplied discountAmount or finalAmount.
   - Enforces active, expiry, maxUses, minOrderAmount, applicableItemIds,
     percent (with optional maxDiscount cap) / flat discount, and PayU's
     ₹1.00 minimum payable floor.
   ========================================================================== */

export const PAYU_MIN_PAYABLE_INR = 1;

export interface CouponDoc {
  active?: boolean;
  type?: 'percent' | 'flat';
  value?: number;
  maxDiscount?: number;
  minOrderAmount?: number;
  maxUses?: number;
  usedCount?: number;
  expiresAt?: string;
  applicableItemIds?: string[];
}

export interface PriceBreakdown {
  originalAmount: number;
  couponCode: string | null;
  discountAmount: number;
  finalAmount: number;
}

export type CouponEvalFailure =
  | 'coupon_not_found'
  | 'coupon_inactive'
  | 'coupon_expired'
  | 'coupon_usage_limit_reached'
  | 'coupon_min_order_not_met'
  | 'coupon_item_not_eligible'
  | 'coupon_invalid_config';

export type CouponEvalResult =
  | { ok: true; breakdown: PriceBreakdown }
  | { ok: false; reason: CouponEvalFailure };

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function normalizeCouponCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
}

export function evaluateCoupon(
  originalPrice: number,
  itemId: string,
  couponCode: string,
  coupon: CouponDoc | null,
  nowMs = Date.now()
): CouponEvalResult {
  const safeOriginal = round2(Math.max(0, Number(originalPrice) || 0));
  if (!coupon) {
    return { ok: false, reason: 'coupon_not_found' };
  }
  if (coupon.active !== true) {
    return { ok: false, reason: 'coupon_inactive' };
  }

  if (typeof coupon.expiresAt === 'string' && coupon.expiresAt.trim()) {
    const expMs = Date.parse(coupon.expiresAt);
    if (!Number.isFinite(expMs) || expMs < nowMs) {
      return { ok: false, reason: 'coupon_expired' };
    }
  }

  if (coupon.maxUses !== undefined && coupon.maxUses !== null) {
    const maxUses = Number(coupon.maxUses);
    const usedCount = Number(coupon.usedCount || 0);
    if (Number.isFinite(maxUses) && maxUses >= 0 && usedCount >= maxUses) {
      return { ok: false, reason: 'coupon_usage_limit_reached' };
    }
  }

  if (coupon.minOrderAmount !== undefined && coupon.minOrderAmount !== null) {
    const minAmt = Number(coupon.minOrderAmount);
    if (Number.isFinite(minAmt) && safeOriginal < minAmt) {
      return { ok: false, reason: 'coupon_min_order_not_met' };
    }
  }

  if (Array.isArray(coupon.applicableItemIds) && coupon.applicableItemIds.length > 0) {
    const allowed = coupon.applicableItemIds.map((id) => String(id).trim());
    if (!allowed.includes(itemId)) {
      return { ok: false, reason: 'coupon_item_not_eligible' };
    }
  }

  const rawValue = Number(coupon.value || 0);
  if (!Number.isFinite(rawValue) || rawValue <= 0) {
    return { ok: false, reason: 'coupon_invalid_config' };
  }

  let rawDiscount = 0;
  if (coupon.type === 'percent') {
    rawDiscount = (safeOriginal * Math.min(100, rawValue)) / 100;
    if (coupon.maxDiscount !== undefined && coupon.maxDiscount !== null) {
      const cap = Number(coupon.maxDiscount);
      if (Number.isFinite(cap) && cap >= 0) {
        rawDiscount = Math.min(rawDiscount, cap);
      }
    }
  } else if (coupon.type === 'flat') {
    rawDiscount = rawValue;
  } else {
    return { ok: false, reason: 'coupon_invalid_config' };
  }

  // Clamp discount to [0, originalPrice] and enforce PayU ₹1.00 floor
  const clampedDiscount = round2(Math.min(safeOriginal, Math.max(0, rawDiscount)));
  const finalAmount = round2(Math.max(PAYU_MIN_PAYABLE_INR, safeOriginal - clampedDiscount));
  const effectiveDiscount = round2(Math.max(0, safeOriginal - finalAmount));

  return {
    ok: true,
    breakdown: {
      originalAmount: safeOriginal,
      couponCode,
      discountAmount: effectiveDiscount,
      finalAmount
    }
  };
}
