import type { Metadata } from 'next';
import { CartPageClient } from '../../components/CartPageClient';

export const metadata: Metadata = {
  title: { absolute: 'Your Cart & Checkout | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/cart' },
  robots: { index: false, follow: false }
};

export default function CartPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Network-Only · Server-Verified</span>
          <h1 className="page-title">Shopping Cart</h1>
          <p className="page-subtitle">
            Review your courses and study kits, apply a coupon code, and complete payment securely via PayU.
          </p>
        </header>
        <CartPageClient mode="cart" />
      </div>
    </main>
  );
}
