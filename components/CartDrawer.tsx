'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from './CartProvider';

export function CartDrawer() {
  const {
    items,
    resolvedItems,
    subtotal,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart,
    isHydrating
  } = useCart();

  if (!drawerOpen) return null;

  const hasResolved = resolvedItems.length > 0;
  const displayList = hasResolved
    ? resolvedItems
    : items.map((x) => ({
        ...x,
        title: x.itemId,
        unitPrice: 0,
        price: 0,
        lineTotal: 0,
        stock: null,
        active: true,
        image: ''
      }));

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end backdrop-blur-sm"
      style={{ background: 'var(--bg-backdrop)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) setDrawerOpen(false);
      }}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto border-l p-6"
        style={{ background: 'var(--bg-modal)', borderColor: 'var(--border-glow)' }}
        aria-label="Shopping Cart"
      >
        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 text-xl font-extrabold">
            <ShoppingBag size={20} style={{ color: 'var(--cyan-text)' }} />
            <span>Your Cart ({items.length})</span>
          </h2>
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setDrawerOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <X size={18} />
          </button>
        </div>

        {displayList.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Your cart is empty. Browse courses or study kits to add items.
            </p>
            <Link
              href="/courses"
              onClick={() => setDrawerOpen(false)}
              className="btn btn-primary btn-sm"
            >
              Browse Courses
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-1 flex-col gap-3">
              {displayList.map((item) => {
                const maxQty =
                  item.stock !== null ? Math.min(10, Math.max(1, item.stock)) : 10;
                return (
                  <div
                    key={`${item.itemType}:${item.itemId}`}
                    className="flex flex-col gap-2 rounded-xl border p-3"
                    style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <strong className="text-sm">{item.title}</strong>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {item.itemType === 'product' ? 'Physical Product' : 'Digital Course'} ·{' '}
                          {!hasResolved && isHydrating
                            ? 'Loading price...'
                            : `₹${(item.unitPrice ?? item.price).toFixed(2)}`}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => removeItem(item.itemId, item.itemType)}
                        className="p-1 text-xs"
                        style={{ color: '#f87171' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateQuantity(item.itemId, item.itemType, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span className="min-w-6 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQuantity(item.itemId, item.itemType, item.quantity + 1)
                          }
                          disabled={item.quantity >= maxQty}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <strong className="text-sm">
                        {!hasResolved && isHydrating
                          ? '—'
                          : `₹${((item.unitPrice ?? item.price) * item.quantity).toFixed(2)}`}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="mb-3 flex items-center justify-between text-sm font-bold">
                <span>Estimated Subtotal</span>
                <span style={{ color: 'var(--cyan-text)' }}>
                  {!hasResolved && isHydrating ? 'Calculating...' : `₹${subtotal.toFixed(2)}`}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <Link
                  href="/cart"
                  onClick={() => {
                    void refreshCart();
                    setDrawerOpen(false);
                  }}
                  className="btn btn-primary w-full justify-center"
                >
                  Review Cart &amp; Checkout
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="btn btn-ghost btn-sm w-full justify-center"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
