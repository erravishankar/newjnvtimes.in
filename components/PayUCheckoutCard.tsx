'use client';

import { useEffect, useState } from 'react';
import { Loader2, Lock, ShieldCheck, Tag } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { submitHiddenPayUForm } from './PayUCheckoutButton';

interface PublicPromoChip {
  code: string;
  type: 'percent' | 'flat';
  value: number;
}

interface PayUCheckoutCardProps {
  itemId: string;
  itemTitle: string;
  amount: number;
  buyerUserId?: string;
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\d{10}$/;

const COUPON_ERROR_LABELS: Record<string, string> = {
  coupon_not_found: 'Coupon code not found.',
  coupon_inactive: 'This coupon is currently inactive.',
  coupon_expired: 'This coupon has expired.',
  coupon_usage_limit_reached: 'This coupon has reached its maximum usage limit.',
  coupon_min_order_not_met: 'Order amount does not meet the minimum required for this coupon.',
  coupon_item_not_eligible: 'This coupon is not valid for the selected item.',
  coupon_invalid_config: 'This coupon is temporarily unavailable.'
};

interface AppliedCouponState {
  couponCode: string;
  discountAmount: number;
  finalAmount: number;
}

export function PayUCheckoutCard({
  itemId,
  itemTitle,
  amount,
  defaultName = '',
  defaultEmail = '',
  defaultPhone = ''
}: PayUCheckoutCardProps) {
  const { user } = useAuth();
  const [firstname, setFirstname] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState(defaultPhone);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponState | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [publicPromos, setPublicPromos] = useState<PublicPromoChip[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/payu/public-coupons')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { ok?: boolean; coupons?: PublicPromoChip[] } | null) => {
        if (!cancelled && j?.ok && Array.isArray(j.coupons)) {
          setPublicPromos(j.coupons);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const payableAmount = appliedCoupon ? appliedCoupon.finalAmount : Number(amount);

  const handleApplyCoupon = async (overrideCode?: string) => {
    setCouponError('');
    const clean = (overrideCode ?? couponCode).trim().toUpperCase();
    if (!clean) {
      setCouponError('Enter a coupon code first.');
      return;
    }
    if (overrideCode) setCouponCode(clean);
    setCouponLoading(true);
    try {
      const res = await fetch('/api/payu/coupon-preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          couponCode: clean,
          items: [{ itemId, itemType: 'course', quantity: 1 }]
        })
      });
      const json = (await res.json()) as {
        ok?: boolean;
        breakdown?: {
          couponCode: string | null;
          discountAmount: number;
          finalAmount: number;
        };
        error?: string;
      };
      if (!res.ok || !json.ok || !json.breakdown || !json.breakdown.couponCode) {
        setAppliedCoupon(null);
        setCouponError(
          json.error ? COUPON_ERROR_LABELS[json.error] || json.error : 'Invalid coupon code.'
        );
        return;
      }
      setAppliedCoupon({
        couponCode: json.breakdown.couponCode,
        discountAmount: json.breakdown.discountAmount,
        finalAmount: json.breakdown.finalAmount
      });
    } catch {
      setCouponError('Network error while checking coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = firstname.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!PHONE_RE.test(cleanPhone)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const cleanCoupon = appliedCoupon?.couponCode || couponCode.trim().toUpperCase();

    setLoading(true);
    try {
      const payload = JSON.stringify({
        itemId,
        firstname: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        couponCode: cleanCoupon || undefined
      });
      let res = await fetch('/api/payu/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload
      });
      if (res.status === 401 && user) {
        const freshToken = await user.getIdToken(true);
        await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: freshToken })
        });
        res = await fetch('/api/payu/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload
        });
      }
      const json = (await res.json()) as {
        ok?: boolean;
        actionUrl?: string;
        fields?: Record<string, string>;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.actionUrl || !json.fields) {
        const friendly = json.error ? COUPON_ERROR_LABELS[json.error] || json.error : '';
        setError(friendly || 'Could not initiate PayU payment. Please try again.');
        setLoading(false);
        return;
      }

      submitHiddenPayUForm(json.actionUrl, json.fields);
    } catch {
      setError('Network error while connecting to PayU. Please retry.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="panel-card glass" style={{ gap: 16 }}>
      {/* Enterprise Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
        <span className="font-bold" style={{ color: 'var(--cyan-text)' }}>
          1. Course Selected → 2. Billing &amp; PayU → 3. Instant Access
        </span>
        <span className="inline-flex items-center gap-1 font-mono" style={{ color: 'var(--verified)' }}>
          <ShieldCheck size={13} /> SHA-512
        </span>
      </div>

      <div
        className="flex flex-col gap-2 rounded-xl p-3.5"
        style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Order Item
            </span>
            <strong className="text-sm">{itemTitle}</strong>
          </div>
          <div className="text-right">
            <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Payable (INR)
            </span>
            <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
              ₹{payableAmount.toFixed(2)}
            </strong>
          </div>
        </div>
        {appliedCoupon ? (
          <div
            className="flex items-center justify-between border-t pt-2 text-xs font-semibold"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--verified)' }}
          >
            <span>Coupon ({appliedCoupon.couponCode})</span>
            <span>−₹{appliedCoupon.discountAmount.toFixed(2)}</span>
          </div>
        ) : null}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="payu-firstname">
          Full Name
        </label>
        <input
          id="payu-firstname"
          type="text"
          required
          className="control-input min-h-[44px]"
          placeholder="Your full name"
          value={firstname}
          onChange={(e) => setFirstname(e.target.value)}
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="payu-email">
          Email Address
        </label>
        <input
          id="payu-email"
          type="email"
          required
          className="control-input min-h-[44px]"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="payu-phone">
          10-Digit Mobile Number
        </label>
        <input
          id="payu-phone"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          required
          className="control-input min-h-[44px]"
          placeholder="9876543210"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="payu-coupon">
          Promo / Coupon Code (optional)
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              id="payu-coupon"
              type="text"
              autoComplete="off"
              className="control-input min-h-[44px] pl-9 font-mono uppercase"
              placeholder="e.g., JNV50"
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value.toUpperCase());
                if (appliedCoupon) setAppliedCoupon(null);
                if (couponError) setCouponError('');
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => handleApplyCoupon()}
            disabled={couponLoading || !couponCode.trim()}
            className="btn btn-ghost btn-sm min-h-[44px] shrink-0"
          >
            {couponLoading ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
          </button>
        </div>
        {publicPromos.length > 0 ? (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Available:
            </span>
            {publicPromos.map((p) => (
              <button
                key={p.code}
                type="button"
                onClick={() => handleApplyCoupon(p.code)}
                disabled={couponLoading}
                className="rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold transition hover:brightness-110"
                style={{
                  borderColor: 'var(--border-glow)',
                  background: 'var(--cyan-soft)',
                  color: 'var(--cyan-text)'
                }}
              >
                {p.code} · {p.type === 'percent' ? `${p.value}% OFF` : `₹${p.value} OFF`}
              </button>
            ))}
          </div>
        ) : null}
        {couponError ? (
          <span className="text-[11px]" style={{ color: '#fca5a5' }}>
            {couponError}
          </span>
        ) : appliedCoupon ? (
          <span className="text-[11px] font-semibold" style={{ color: 'var(--verified)' }}>
            Applied {appliedCoupon.couponCode}: saved ₹{appliedCoupon.discountAmount.toFixed(2)}
          </span>
        ) : (
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Discount is verified securely on the server at checkout.
          </span>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg p-2.5 text-xs"
          style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#fca5a5'
          }}
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn btn-primary min-h-[46px] w-full justify-center disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Redirecting to PayU...
          </>
        ) : (
          <>
            <Lock size={14} />
            Pay ₹{payableAmount.toFixed(2)} Securely with PayU
          </>
        )}
      </button>

      <p
        className="inline-flex items-center justify-center gap-1.5 text-[11px]"
        style={{ color: 'var(--text-muted)' }}
      >
        <ShieldCheck size={13} />
        SHA-512 verified · Server-authoritative INR pricing · jnvtimes.in
      </p>
    </form>
  );
}
