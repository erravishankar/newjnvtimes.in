import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { CartPageClient } from '../../components/CartPageClient';
import { getAdminAuth } from '../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Checkout | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/checkout' },
  robots: { index: false, follow: false }
};

export default async function MultiItemCheckoutPage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/checkout');
  }

  const adminAuth = await getAdminAuth();
  if (!adminAuth) {
    redirect('/login?next=/checkout');
  }

  try {
    await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    redirect('/login?next=/checkout');
  }

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">PayU SHA-512 · Server-Verified</span>
          <h1 className="page-title">Complete Your Order</h1>
          <p className="page-subtitle">
            Review your items, enter contact &amp; shipping details (if physical), and pay securely via PayU.
          </p>
        </header>
        <CartPageClient mode="checkout" />
      </div>
    </main>
  );
}
