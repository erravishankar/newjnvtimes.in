import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BookOpen, Receipt, ShieldCheck, ShoppingCart } from 'lucide-react';
import { PaymentLookupForm } from '../../components/PaymentLookupForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Payment Center & Receipt Lookup | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/payment' },
  robots: { index: false, follow: false }
};

export default async function PaymentCenterPage({
  searchParams
}: {
  searchParams?: Promise<{ txnid?: string; status?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const txnid = typeof sp?.txnid === 'string' ? sp.txnid.trim() : '';
  const status = typeof sp?.status === 'string' ? sp.status.trim() : '';

  if (txnid) {
    const dest = new URLSearchParams({ txnid });
    if (status) dest.set('status', status);
    redirect(`/payment/status?${dest.toString()}`);
  }

  return (
    <main className="page-shell">
      <div className="container flex max-w-3xl flex-col gap-5">
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <ShieldCheck size={12} /> PayU SHA-512 · Server-Verified Payments
          </span>
          <h1 className="page-title">JNVTimes Payment Center</h1>
          <p className="page-subtitle">
            Complete your cart checkout, verify a PayU transaction ID, or download official receipts anytime.
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-3">
          <h2 className="text-base font-extrabold">Track Payment &amp; Download Receipt</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Enter your transaction ID (starting with <code>JNV</code>) to check live server-verified status and unlock pending courses immediately.
          </p>
          <PaymentLookupForm />
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          <Link href="/cart" className="panel-card glass flex flex-col gap-2 transition hover:brightness-110">
            <ShoppingCart size={20} style={{ color: 'var(--cyan-text)' }} />
            <strong className="text-sm">Review Cart &amp; Pay</strong>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Apply coupon codes &amp; pay securely via PayU.
            </span>
          </Link>
          <Link href="/orders" className="panel-card glass flex flex-col gap-2 transition hover:brightness-110">
            <Receipt size={20} style={{ color: 'var(--verified)' }} />
            <strong className="text-sm">My Orders &amp; Receipts</strong>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              View history, download CSV/PDF receipts &amp; track refunds.
            </span>
          </Link>
          <Link href="/my-courses" className="panel-card glass flex flex-col gap-2 transition hover:brightness-110">
            <BookOpen size={20} style={{ color: '#fbbf24' }} />
            <strong className="text-sm">My Courses Library</strong>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Access all unlocked lessons &amp; exclusive study resources.
            </span>
          </Link>
        </section>
      </div>
    </main>
  );
}
