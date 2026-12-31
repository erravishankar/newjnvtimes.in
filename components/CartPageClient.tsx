'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { enrollFreeCourseAction } from '../app/courses/actions';
import { useCart } from './CartProvider';
import { useAuth } from './AuthProvider';
import { submitHiddenPayUForm } from './PayUCheckoutButton';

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

  const [firstname, setFirstname] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);
  const [proceeding, setProceeding] = useState(false);
  const [error, setError] = useState('');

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

  const handleProceedToCheckout = async () => {
    setError('');
    setProceeding(true);
    try {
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

    setLoading(true);
    try {
      const res = await fetch('/api/payu/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: resolvedItems.map((x) => ({
            itemId: x.itemId,
            itemType: x.itemType,
            quantity: x.quantity
          })),
          firstname: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          couponCode: couponCode.trim().toUpperCase() || undefined,
          shippingAddress: hasPhysicalItems
            ? {
                addressLine: addressLine.trim(),
                city: city.trim(),
                state: stateName.trim(),
                pincode: pincode.trim()
              }
            : undefined
        })
      });
      const json = (await res.json()) as {
        ok?: boolean;
        actionUrl?: string;
        fields?: Record<string, string>;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.actionUrl || !json.fields) {
        setError(json.error || 'Could not initiate PayU checkout.');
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
              Unavailable items were removed:{' '}
              {unavailableItems.map((u) => u.itemId).join(', ')}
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
          <Link href="/products" className="btn btn-ghost btn-sm">
            Browse Products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Cart Items */}
      <section className="flex flex-col gap-3 lg:col-span-2">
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
          return (
            <article
              key={`${item.itemType}:${item.itemId}`}
              className="panel-card glass flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <strong className="text-base">{item.title}</strong>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {item.itemType === 'product' ? 'Physical Product' : 'Digital Course'} ·{' '}
                  {!hasResolved && isHydrating
                    ? 'Loading authoritative price...'
                    : `₹${unitPrice.toFixed(2)} each`}
                  {item.stock !== null ? ` · In Stock: ${item.stock}` : ''}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateQuantity(item.itemId, item.itemType, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border"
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
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <strong className="min-w-20 text-right text-base">
                  {!hasResolved && isHydrating ? '—' : `₹${lineTotal.toFixed(2)}`}
                </strong>

                <button
                  type="button"
                  aria-label="Remove item"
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

        <div>
          <button type="button" onClick={clearCart} className="btn btn-ghost btn-sm">
            Clear Entire Cart
          </button>
        </div>
      </section>

      {/* Summary / Checkout Form */}
      {mode === 'cart' ? (
        <aside className="panel-card glass flex flex-col gap-3 h-fit">
          <strong className="text-base">Order Summary</strong>
          <div className="flex flex-col gap-2 border-y py-3 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            {displayList.map((item) => {
              const unitPrice = item.unitPrice ?? item.price;
              const lineTotal = item.lineTotal ?? unitPrice * item.quantity;
              return (
                <div key={`${item.itemType}:${item.itemId}`} className="flex items-center justify-between gap-2">
                  <span style={{ color: 'var(--text-muted)' }}>
                    {item.title} × {item.quantity} (₹{unitPrice.toFixed(2)})
                  </span>
                  <strong>
                    {!hasResolved && isHydrating ? '—' : `₹${lineTotal.toFixed(2)}`}
                  </strong>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-base font-extrabold">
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
            className="btn btn-primary w-full justify-center min-h-[44px] disabled:opacity-60"
          >
            {proceeding || isHydrating ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ArrowRight size={16} />
            )}
            <span>Proceed to Checkout</span>
          </button>
        </aside>
      ) : (
        <form onSubmit={handleCheckout} className="panel-card glass flex flex-col gap-3 h-fit">
          <div className="flex items-center justify-between">
            <strong className="text-base">Checkout Summary</strong>
            <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
              {!hasResolved && isHydrating ? 'Calculating...' : `₹${subtotal.toFixed(2)}`}
            </strong>
          </div>

          <div className="flex flex-col gap-1.5 border-y py-2.5 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            {displayList.map((item) => {
              const unitPrice = item.unitPrice ?? item.price;
              const lineTotal = item.lineTotal ?? unitPrice * item.quantity;
              return (
                <div key={`${item.itemType}:${item.itemId}`} className="flex items-center justify-between gap-2">
                  <span style={{ color: 'var(--text-muted)' }}>
                    {item.title} × {item.quantity} (₹{unitPrice.toFixed(2)})
                  </span>
                  <strong>
                    {!hasResolved && isHydrating ? '—' : `₹${lineTotal.toFixed(2)}`}
                  </strong>
                </div>
              );
            })}
            <div className="mt-1 flex items-center justify-between border-t pt-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <strong>₹{subtotal.toFixed(2)}</strong>
            </div>
            {couponCode.trim() ? (
              <div className="flex items-center justify-between">
                <span style={{ color: 'var(--text-muted)' }}>
                  Coupon ({couponCode.trim().toUpperCase()})
                </span>
                <span style={{ color: 'var(--cyan-text)' }}>Verified at PayU</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between text-sm font-extrabold">
              <span>Payable Total</span>
              <span style={{ color: 'var(--cyan-text)' }}>₹{subtotal.toFixed(2)}</span>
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
              className="rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{
                borderColor: '#f87171',
                background: 'rgba(248,113,113,0.1)',
                color: '#f87171'
              }}
            >
              {error}
            </div>
          ) : null}

          {isSingleFreeCourse ? (
            <button
              type="submit"
              disabled={loading || isHydrating}
              className="btn btn-primary w-full justify-center min-h-[44px]"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              <span>Enroll Free Now</span>
            </button>
          ) : (
            <>
              <input
                type="text"
                required
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
                placeholder="Full Name *"
                className="control-input min-h-[42px]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address *"
                className="control-input min-h-[42px]"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-Digit Mobile Number *"
                className="control-input min-h-[42px]"
              />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon Code (optional)"
                className="control-input min-h-[42px] font-mono uppercase"
              />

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
                      onChange={(e) => setPincode(e.target.value)}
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
                className="btn btn-primary w-full justify-center min-h-[44px] disabled:opacity-60"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
                <span>
                  {loading
                    ? 'Redirecting to PayU...'
                    : `Pay ₹${subtotal.toFixed(2)} with PayU`}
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
  );
}
