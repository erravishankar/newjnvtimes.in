import type { Metadata } from 'next';
import Link from 'next/link';
import { Handshake, ShieldCheck } from 'lucide-react';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: 'Course Affiliate Program (15%–25% Share) | JNVTimes' },
  description:
    'Join the JNVTimes Course Affiliate Program — 15% to 25% commission share, 30-day last-click cookie attribution, anti-fraud protections, and verified UPI payouts.',
  alternates: { canonical: 'https://jnvtimes.in/affiliate' }
};

export default function AffiliateOverviewPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Handshake size={12} /> 15%–25% Share · 30-Day Cookie
          </span>
          <h1 className="page-title">JNVTimes Course Affiliate Program</h1>
          <p className="page-subtitle">
            Share JNVST & academic prep courses with fellow Navodayans and earn verified UPI commissions with strict anti-fraud protections and transparent lock periods.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/affiliate/dashboard" className="btn btn-primary btn-sm">Partner Portal</Link>
            <Link href="/affiliate/terms" className="btn btn-ghost btn-sm">Program Terms & GST/TDS</Link>
            <Link href="/courses" className="btn btn-ghost btn-sm">Browse Courses</Link>
          </div>
        </header>

        <section className="grid gap-3 sm:grid-cols-3">
          <div className="panel-card glass">
            <strong className="text-base">15%–25% Commission</strong>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Calculated strictly server-side from verified `payment.captured` gateway webhooks.
            </p>
          </div>
          <div className="panel-card glass">
            <strong className="text-base">30-Day Last-Click</strong>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              `?ref=CODE` sets an `HttpOnly`, `SameSite=Lax`, `Secure` cookie (`jnv_ref`) with hashed abuse-check logs.
            </p>
          </div>
          <div className="panel-card glass">
            <strong className="text-base">₹500–₹1,000 Payout Min</strong>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Verified UPI / bank payouts after a 14–30 day refund/chargeback lock window.
            </p>
          </div>
        </section>

        <section className="panel-card glass">
          <h2 className="text-base font-bold inline-flex items-center gap-2">
            <ShieldCheck size={16} style={{ color: 'var(--cyan-text)' }} />
            Anti-Fraud & Fair Play
          </h2>
          <ul className="text-sm list-disc pl-5 flex flex-col gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <li>Self-referrals (`buyerUserId === referrerUserId`) are blocked automatically.</li>
            <li>Refunded or chargeback orders automatically reverse commission status to `reversed`.</li>
            <li>Client-side query parameters never create or modify commission balances.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
