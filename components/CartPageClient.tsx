'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, Lock, Minus, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useCart } from './CartProvider';
import { useAuth } from './AuthProvider';
import { submitHiddenPayUForm } from './PayUCheckoutButton';

export function CartPageClient() {
  const { user, openModal } = useAuth();
  const {
    items,
    resolvedItems,
    subtotal,
    hasPhysicalItems,
    updateQuantity,
    removeItem,
    clearCart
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
  const [error, setError] = useState('');

  const displayList =
    resolvedItems.length > 0
      ? resolvedItems
      : items.map((x) => ({
          ...x,
          title: x.itemId,
          price: 0,
          stock: null,
          active: true,
          image: ''
        }));

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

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
      if (addressLine.trim().length < 5 || city.trim().length < 2 || !/^\d{6}$/.test(pincode.trim())) {
        setError('Please enter a complete shipping address (including 6-digit PIN code) for physical items.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/payu/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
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
        {displayList.map((item) => {
          const maxQty = item.stock !== null ? Math.min(10, Math.max(1, item.stock)) : 10;
          return (
            <article key={`${item.itemType}:${item.itemId}`} className="panel-card glass flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong className="text-base">{item.title}</strong>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {item.itemType === 'product' ? 'Physical Product' : 'Digital Course'} · ₹
                  {item.price.toFixed(2)} each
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
                  ₹{(item.price * item.quantity).toFixed(2)}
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

      {/* Checkout Form */}
      <form onSubmit={handleCheckout} className="panel-card glass flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <strong className="text-base">Checkout Summary</strong>
          <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
            ₹{subtotal.toFixed(2)}
          </strong>
        </div>

        {error ? (
          <div
            className="rounded-xl border px-3 py-2 text-xs font-semibold"
            style={{ borderColor: '#f87171', background: 'rgba(248,113,113,0.1)', color: '#f87171' }}
          >
            {error}
          </div>
        ) : null}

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
          <div className="flex flex-col gap-2 border-t pt-2" style={{ borderColor: 'var(--border-subtle)' }}>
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
          disabled={loading}
          className="btn btn-primary w-full justify-center min-h-[44px]"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
          <span>{loading ? 'Connecting to PayU...' : 'Proceed to PayU Checkout'}</span>
        </button>

        <p className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <ShieldCheck size={13} style={{ color: 'var(--verified)' }} />
          <span>Server-verified pricing &amp; SHA-512 PayU security.</span>
        </p>
      </form>
    </div>
  );
}
