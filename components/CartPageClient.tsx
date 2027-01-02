'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Zap
} from 'lucide-react';
import { enrollFreeCourseAction } from '../app/courses/actions';
import { useCart } from './CartProvider';
import { useAuth } from './AuthProvider';
import { submitHiddenPayUForm } from './PayUCheckoutButton';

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
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
}

interface PublicPromoChip {
  code: string;
  type: 'percent' | 'flat';
  value: number;
  maxDiscount: number | null;
}

export function CartPageClient({ mode = 'checkout' }: { mode?: 'cart' | 'checkout' }) {
  const router = useRouter();
  const { user, openModal } = useAuth();
  const {
    items,
    resolvedItems,
    unavailableItems,
    subtotal,
    hasPhysicalItems,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart,
    isHydrating
  } = useCart();

  const [firstname, setFirstname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponState | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [publicPromos, setPublicPromos] = useState<PublicPromoChip[]>([]);

  useEffect(() => {
    if (mode !== 'checkout') return;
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
  }, [mode]);

  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);
  const [proceeding, setProceeding] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill billing details once Firebase Auth resolves
  useEffect(() => {
    if (!user) return;
    setFirstname((prev) => prev || user.displayName || '');
    setEmail((prev) => prev || user.email || '');
  }, [user]);

  // Clear applied coupon preview if cart subtotal changes
  useEffect(() => {
    if (appliedCoupon && Math.abs(appliedCoupon.originalAmount - subtotal) > 0.01) {
      setAppliedCoupon(null);
    }
  }, [subtotal, appliedCoupon]);

  const hasResolved = resolvedItems.length > 0;
  const displayList = hasResolved
    ? resolvedItems
    : items.map((x) => ({
        ...x,
        slug: x.itemId,
        title: x.itemId,
        unitPrice: 0,
        price: 0,
        lineTotal: 0,
        mrp: 0,
        stock: null,
        active: true,
        image: ''
      }));

  const isSingleFreeCourse =
    hasResolved &&
    resolvedItems.length === 1 &&
    resolvedItems[0].itemType === 'course' &&
    resolvedItems[0].unitPrice === 0;

  const hasInvalidZeroPrice =
    hasResolved &&
    !isSingleFreeCourse &&
    (subtotal <= 0 || resolvedItems.some((x) => x.unitPrice <= 0));

  const totalMrp = resolvedItems.reduce(
    (sum, x) => sum + Math.max(x.mrp ?? x.unitPrice, x.unitPrice) * x.quantity,
    0
  );
  const catalogSavings = Math.max(0, Number((totalMrp - subtotal).toFixed(2)));
  const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const payableTotal = appliedCoupon
    ? appliedCoupon.finalAmount
    : Math.max(0, Number(subtotal.toFixed(2)));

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
          items: resolvedItems.map((x) => ({
            itemId: x.itemId,
            itemType: x.itemType,
            quantity: x.quantity
          }))
        })
      });
      const json = (await res.json()) as {
        ok?: boolean;
        breakdown?: {
          originalAmount: number;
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
        originalAmount: json.breakdown.originalAmount,
        discountAmount: json.breakdown.discountAmount,
        finalAmount: json.breakdown.finalAmount
      });
    } catch {
      setCouponError('Network error while checking coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleProceedToCheckout = async () => {
    setError('');
    setProceeding(true);
    try {
      if (user) {
        const idToken = await user.getIdToken();
        await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken })
        }).catch(() => undefined);
      }
      await refreshCart();
      router.push('/checkout');
    } finally {
      setProceeding(false);
    }
  };

  const handleFreeEnroll = async () => {
    setError('');
    if (!user) {
      openModal('signin');
      return;
    }
    const target = resolvedItems[0];
    if (!target) return;
    setLoading(true);
    try {
      const res = await enrollFreeCourseAction(target.itemId);
      if (!res.ok) {
        setError(res.error || 'Could not complete free enrollment.');
        setLoading(false);
        return;
      }
      clearCart();
      router.push(`/courses/${encodeURIComponent(target.slug || target.itemId)}/learn`);
    } catch {
      setError('Network error while enrolling.');
      setLoading(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isSingleFreeCourse) {
      await handleFreeEnroll();
      return;
    }

    if (hasInvalidZeroPrice) {
      setError(
        'Price could not be loaded for this item. Please remove and re-add it from the catalog.'
      );
      return;
    }

    if (!user) {
      openModal('signin');
      return;
    }

    const cleanName = firstname.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (hasPhysicalItems) {
      if (
        addressLine.trim().length < 5 ||
        city.trim().length < 2 ||
        !/^\d{6}$/.test(pincode.trim())
      ) {
        setError(
          'Please enter a complete shipping address (including 6-digit PIN code) for physical items.'
        );
        return;
      }
    }

    const activeCouponToSend =
      appliedCoupon?.couponCode || couponCode.trim().toUpperCase() || undefined;

    setLoading(true);
    try {
      const payload = JSON.stringify({
        items: resolvedItems.map((x) => ({
          itemId: x.itemId,
          itemType: x.itemType,
          quantity: x.quantity
        })),
        firstname: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        couponCode: activeCouponToSend,
        shippingAddress: hasPhysicalItems
          ? {
              addressLine: addressLine.trim(),
              city: city.trim(),
              state: stateName.trim(),
              pincode: pincode.trim()
            }
          : undefined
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
        setError(friendly || 'Could not initiate PayU checkout.');
        setLoading(false);
        return;
      }
      submitHiddenPayUForm(json.actionUrl, json.fields);
    } catch {
      setError('Network error while starting PayU checkout.');
      setLoading(false);
    }
  };

  if (displayList.length === 0) {
    return (
      <section className="panel-card glass items-center py-12 text-center">
        {unavailableItems.length > 0 ? (
          <div
            className="mb-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold"
            style={{
              borderColor: 'rgba(245,158,11,0.4)',
              background: 'rgba(245,158,11,0.1)',
              color: '#fbbf24'
            }}
          >
            <AlertTriangle size={14} />
            <span>
              Unavailable items were removed: {unavailableItems.map((u) => u.itemId).join(', ')}
            </span>
          </div>
        ) : null}
        <h2 className="text-lg font-extrabold">Your Cart is Empty</h2>
        <p className="max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
          Add courses, study notes, or products to your cart to proceed to PayU checkout.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/courses" className="btn btn-primary btn-sm">
            Browse Courses
          </Link>
          <Link href="/store" className="btn btn-ghost btn-sm">
            Visit Merch Store
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Enterprise Stepper */}
      <nav
        aria-label="Checkout progress"
        className="panel-card glass flex flex-wrap items-center justify-between gap-3 py-3 px-4 text-xs"
      >
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <span
            className="inline-flex items-center gap-1.5 font-bold"
            style={{ color: mode === 'cart' ? 'var(--cyan-text)' : 'var(--verified)' }}
          >
            <span
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold"
              style={{
                background: mode === 'cart' ? 'var(--cyan)' : 'var(--verified)',
                color: '#061018'
              }}
            >
              1
            </span>
            Cart Review
          </span>
          <span style={{ color: 'var(--text-muted)' }}>→</span>
          <span
            className="inline-flex items-center gap-1.5 font-bold"
            style={{ color: mode === 'checkout' ? 'var(--cyan-text)' : 'var(--text-muted)' }}
          >
            <span
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold"
              style={{
                background: mode === 'checkout' ? 'var(--cyan)' : 'var(--bg-chip)',
                color: mode === 'checkout' ? '#061018' : 'var(--text-muted)'
              }}
            >
              2
            </span>
            Billing &amp; PayU
          </span>
          <span style={{ color: 'var(--text-muted)' }}>→</span>
          <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: 'var(--text-muted)' }}>
            <span
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold"
              style={{ background: 'var(--bg-chip)' }}
            >
              3
            </span>
            Instant Access &amp; Receipt
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 font-mono text-[11px]" style={{ color: 'var(--verified)' }}>
          <ShieldCheck size={14} /> 256-bit TLS · SHA-512
        </span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Cart Items */}
        <section className="flex flex-col gap-3 lg:col-span-7">
          {unavailableItems.length > 0 ? (
            <div
              className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{
                borderColor: 'rgba(245,158,11,0.4)',
                background: 'rgba(245,158,11,0.1)',
                color: '#fbbf24'
              }}
            >
              <AlertTriangle size={14} />
              <span>
                Some items were unavailable or out of stock and removed:{' '}
                {unavailableItems.map((u) => u.itemId).join(', ')}
              </span>
            </div>
          ) : null}

          {displayList.map((item) => {
            const maxQty = item.stock !== null ? Math.min(10, Math.max(1, item.stock)) : 10;
            const unitPrice = item.unitPrice ?? item.price;
            const lineTotal = item.lineTotal ?? unitPrice * item.quantity;
            const mrp = Math.max(item.mrp ?? unitPrice, unitPrice);
            const discountPct =
              mrp > unitPrice && mrp > 0 ? Math.round(((mrp - unitPrice) / mrp) * 100) : 0;

            return (
              <article
                key={`${item.itemType}:${item.itemId}`}
                className="panel-card glass flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                    style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                  >
                    {item.itemType === 'product' ? (
                      <Package size={18} style={{ color: 'var(--cyan-text)' }} />
                    ) : (
                      <Sparkles size={18} style={{ color: 'var(--cyan-text)' }} />
                    )}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-base">{item.title}</strong>
                      {discountPct > 0 ? (
                        <span className="badge badge-verified text-[10px]">{discountPct}% OFF</span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {item.itemType === 'product' ? 'Physical Product' : 'Digital Course'} ·{' '}
                      {!hasResolved && isHydrating ? (
                        'Loading authoritative price...'
                      ) : (
                        <>
                          <strong style={{ color: 'var(--text-main)' }}>
                            ₹{unitPrice.toFixed(2)}
                          </strong>
                          {mrp > unitPrice ? (
                            <span className="ml-1.5 line-through">₹{mrp.toFixed(2)}</span>
                          ) : null}{' '}
                          each
                        </>
                      )}
                      {item.stock !== null ? ` · In Stock: ${item.stock}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateQuantity(item.itemId, item.itemType, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-40"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="min-w-7 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQuantity(item.itemId, item.itemType, item.quantity + 1)}
                      disabled={item.quantity >= maxQty}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-40"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <strong className="min-w-24 text-right text-base">
                    {!hasResolved && isHydrating ? '—' : `₹${lineTotal.toFixed(2)}`}
                  </strong>

                  <button
                    type="button"
                    aria-label={`Remove ${item.title}`}
                    onClick={() => removeItem(item.itemId, item.itemType)}
                    className="p-2"
                    style={{ color: '#f87171' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button type="button" onClick={clearCart} className="btn btn-ghost btn-sm">
              Clear Entire Cart
            </button>
            <Link href="/courses" className="text-xs underline" style={{ color: 'var(--cyan-text)' }}>
              + Add more courses
            </Link>
          </div>
        </section>

        {/* Right: Order Summary / Enterprise Checkout Form */}
        {mode === 'cart' ? (
          <aside className="panel-card glass flex flex-col gap-4 h-fit lg:col-span-5">
            <div className="flex items-center justify-between">
              <strong className="text-base">Order Summary</strong>
              <span className="badge badge-new text-[10px]">
                {resolvedItems.reduce((s, x) => s + x.quantity, 0)} item(s)
              </span>
            </div>

            <div
              className="flex flex-col gap-2 border-y py-3 text-xs"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {displayList.map((item) => {
                const unitPrice = item.unitPrice ?? item.price;
                const lineTotal = item.lineTotal ?? unitPrice * item.quantity;
                return (
                  <div
                    key={`${item.itemType}:${item.itemId}`}
                    className="flex items-center justify-between gap-2"
                  >
                    <span style={{ color: 'var(--text-muted)' }}>
                      {item.title} × {item.quantity} (₹{unitPrice.toFixed(2)})
                    </span>
                    <strong>{!hasResolved && isHydrating ? '—' : `₹${lineTotal.toFixed(2)}`}</strong>
                  </div>
                );
              })}

              {catalogSavings > 0 ? (
                <div
                  className="mt-1 flex items-center justify-between border-t pt-2 font-semibold"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--verified)' }}
                >
                  <span>Total MRP Savings</span>
                  <span>−₹{catalogSavings.toFixed(2)}</span>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-between text-lg font-extrabold">
              <span>Subtotal</span>
              <span style={{ color: 'var(--cyan-text)' }}>
                {!hasResolved && isHydrating ? 'Calculating...' : `₹${subtotal.toFixed(2)}`}
              </span>
            </div>

            {hasInvalidZeroPrice ? (
              <div
                className="rounded-xl border px-3 py-2 text-xs font-semibold"
                style={{
                  borderColor: '#f87171',
                  background: 'rgba(248,113,113,0.1)',
                  color: '#fca5a5'
                }}
              >
                Price could not be loaded for this item. Please remove and re-add it from the catalog.
              </div>
            ) : null}

            <button
              type="button"
              disabled={proceeding || isHydrating || hasInvalidZeroPrice}
              onClick={handleProceedToCheckout}
              className="btn btn-primary w-full justify-center min-h-[46px] disabled:opacity-60"
            >
              {proceeding || isHydrating ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <ArrowRight size={16} />
              )}
              <span>Proceed to Checkout</span>
            </button>

            <div
              className="grid grid-cols-2 gap-2 border-t pt-3 text-[11px]"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <CreditCard size={13} style={{ color: 'var(--cyan-text)' }} />
                UPI, Cards, NetBanking
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap size={13} style={{ color: 'var(--verified)' }} />
                Instant Course Unlock
              </span>
            </div>
          </aside>
        ) : (
          <form onSubmit={handleCheckout} className="panel-card glass flex flex-col gap-3.5 h-fit lg:col-span-5">
            <div className="flex items-center justify-between">
              <strong className="text-base">Billing &amp; Payment</strong>
              <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
                {!hasResolved && isHydrating ? 'Calculating...' : `₹${payableTotal.toFixed(2)}`}
              </strong>
            </div>

            {/* Itemized Breakdown */}
            <div
              className="flex flex-col gap-1.5 border-y py-2.5 text-xs"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {displayList.map((item) => {
                const unitPrice = item.unitPrice ?? item.price;
                const lineTotal = item.lineTotal ?? unitPrice * item.quantity;
                return (
                  <div
                    key={`${item.itemType}:${item.itemId}`}
                    className="flex items-center justify-between gap-2"
                  >
                    <span style={{ color: 'var(--text-muted)' }}>
                      {item.title} × {item.quantity} (₹{unitPrice.toFixed(2)})
                    </span>
                    <strong>{!hasResolved && isHydrating ? '—' : `₹${lineTotal.toFixed(2)}`}</strong>
                  </div>
                );
              })}

              <div
                className="mt-1 flex items-center justify-between border-t pt-1.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                <strong>₹{subtotal.toFixed(2)}</strong>
              </div>

              {appliedCoupon ? (
                <div className="flex items-center justify-between" style={{ color: 'var(--verified)' }}>
                  <span>Coupon ({appliedCoupon.couponCode})</span>
                  <strong>−₹{couponDiscount.toFixed(2)}</strong>
                </div>
              ) : null}

              <div className="flex items-center justify-between text-sm font-extrabold">
                <span>Payable Total</span>
                <span style={{ color: 'var(--cyan-text)' }}>₹{payableTotal.toFixed(2)}</span>
              </div>
            </div>

            {hasInvalidZeroPrice ? (
              <div
                className="rounded-xl border px-3 py-2 text-xs font-semibold"
                style={{
                  borderColor: '#f87171',
                  background: 'rgba(248,113,113,0.1)',
                  color: '#fca5a5'
                }}
              >
                Price could not be loaded for this item. Please remove and re-add it from the catalog.
              </div>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="rounded-xl border px-3 py-2 text-xs font-semibold"
                style={{
                  borderColor: '#f87171',
                  background: 'rgba(248,113,113,0.1)',
                  color: '#fca5a5'
                }}
              >
                {error}
              </div>
            ) : null}

            {isSingleFreeCourse ? (
              <button
                type="submit"
                disabled={loading || isHydrating}
                className="btn btn-primary w-full justify-center min-h-[46px]"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                <span>Enroll Free Now</span>
              </button>
            ) : (
              <>
                <div className="field">
                  <label className="field-label" htmlFor="checkout-name">
                    Full Name *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={firstname}
                    onChange={(e) => setFirstname(e.target.value)}
                    placeholder="Your full name"
                    className="control-input min-h-[42px]"
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="checkout-email">
                    Email Address *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="control-input min-h-[42px]"
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="checkout-phone">
                    10-Digit Mobile Number *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="control-input min-h-[42px]"
                  />
                </div>

                {/* Coupon Apply Row */}
                <div className="field">
                  <label className="field-label" htmlFor="checkout-coupon">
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
                        id="checkout-coupon"
                        type="text"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase());
                          if (appliedCoupon) setAppliedCoupon(null);
                          if (couponError) setCouponError('');
                        }}
                        placeholder="e.g., JNV50"
                        className="control-input min-h-[42px] pl-9 font-mono uppercase"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      disabled={couponLoading || !couponCode.trim() || !hasResolved}
                      className="btn btn-ghost btn-sm min-h-[42px] shrink-0"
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
                          disabled={couponLoading || !hasResolved}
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
                  ) : null}
                </div>

                {hasPhysicalItems ? (
                  <div
                    className="flex flex-col gap-2 border-t pt-2"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="text-xs font-bold" style={{ color: 'var(--cyan-text)' }}>
                      Shipping Address (Required for Physical Items)
                    </span>
                    <input
                      type="text"
                      required
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="House / Street / Village *"
                      className="control-input min-h-[40px]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City / District *"
                        className="control-input min-h-[40px]"
                      />
                      <input
                        type="text"
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="6-Digit PIN *"
                        maxLength={6}
                        className="control-input min-h-[40px]"
                      />
                    </div>
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="State"
                      className="control-input min-h-[40px]"
                    />
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={loading || isHydrating || hasInvalidZeroPrice || !hasResolved}
                  className="btn btn-primary w-full justify-center min-h-[46px] disabled:opacity-60"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
                  <span>
                    {loading
                      ? 'Redirecting to PayU...'
                      : `Pay ₹${payableTotal.toFixed(2)} Securely with PayU`}
                  </span>
                </button>
              </>
            )}

            <p
              className="inline-flex items-center justify-center gap-1.5 text-[11px]"
              style={{ color: 'var(--text-muted)' }}
            >
              <ShieldCheck size={13} />
              SHA-512 verified · Server-authoritative INR pricing · jnvtimes.in
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
