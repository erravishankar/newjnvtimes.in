import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CheckCircle2, Clock, Handshake, ShieldCheck, XCircle } from 'lucide-react';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Affiliate Partner Dashboard | JNVTimes' },
  description:
    'Check your JNVTimes Course Affiliate application status, canonical referral link, click count, conversion ledger, and earnings breakdown.',
  alternates: { canonical: 'https://jnvtimes.in/affiliate' },
  robots: { index: false, follow: false }
};

export default async function AffiliatePage() {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/affiliate');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    redirect('/login?next=/affiliate');
  }

  let uid = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    redirect('/login?next=/affiliate');
  }

  const [affSnap, appSnap] = await Promise.all([
    db.collection('affiliates').where('userId', '==', uid).limit(1).get().catch(() => ({ docs: [] })),
    db
      .collection('affiliateApplications')
      .where('userId', '==', uid)
      .orderBy('createdAt', 'desc')
      .limit(1)
      .get()
      .catch(() => ({ docs: [] }))
  ]);

  const affDoc = affSnap.docs[0];
  const appDoc = appSnap.docs[0];
  const affData = affDoc ? affDoc.data() || {} : null;
  const appData = appDoc ? appDoc.data() || {} : null;

  const affStatus = affData ? String(affData.status || 'active').toLowerCase() : '';
  const isApproved =
    Boolean(affData) &&
    (affStatus === 'approved' || affStatus === 'active') &&
    affData?.active !== false;

  if (!isApproved) {
    const appStatus = String(appData?.status || (affData ? affStatus : 'none')).toLowerCase();
    const rejectionReason = String(
      appData?.rejectionReasonNote || affData?.rejectionReason || ''
    );
    const requestedCode = String(appData?.requestedCode || affData?.code || '');

    return (
      <main className="page-shell">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <header className="page-hero" style={{ marginBottom: 0 }}>
            <span className="badge badge-new w-fit inline-flex items-center gap-1">
              <Handshake size={12} /> 15%–25% Share · 30-Day Cookie
            </span>
            <h1 className="page-title">JNVTimes Affiliate Partner Portal</h1>
            <p className="page-subtitle">
              Share JNVST &amp; academic prep courses with fellow Navodayans and earn verified UPI commissions.
            </p>
          </header>

          {appStatus === 'pending_review' || appStatus === 'pending' ? (
            <section className="panel-card glass flex flex-col gap-3">
              <div className="flex items-center gap-2 font-bold" style={{ color: '#FFB020' }}>
                <Clock size={18} />
                <span>Application Under Review</span>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Your affiliate application for code{' '}
                <strong className="font-mono">{requestedCode || '—'}</strong> is currently being
                reviewed by our admin team.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link href="/affiliate/apply" className="btn btn-ghost btn-sm">
                  View Application Details
                </Link>
                <Link href="/affiliate/terms" className="btn btn-ghost btn-sm">
                  Program Terms
                </Link>
              </div>
            </section>
          ) : appStatus === 'rejected' || appStatus === 'suspended' ? (
            <section className="panel-card glass flex flex-col gap-3">
              <div className="flex items-center gap-2 font-bold" style={{ color: '#f87171' }}>
                <XCircle size={18} />
                <span>
                  {appStatus === 'suspended' ? 'Affiliate Account Suspended' : 'Application Rejected'}
                </span>
              </div>
              {rejectionReason ? (
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Reason: {rejectionReason}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Link href="/affiliate/apply" className="btn btn-primary btn-sm">
                  Update &amp; Re-apply
                </Link>
                <Link href="/affiliate/terms" className="btn btn-ghost btn-sm">
                  Program Terms
                </Link>
              </div>
            </section>
          ) : (
            <section className="panel-card glass flex flex-col gap-3">
              <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--cyan-text)' }}>
                <ShieldCheck size={18} />
                <span>Apply to the Affiliate Program</span>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                You don&apos;t have an affiliate application yet. Submit your preferred referral
                code and masked UPI/bank details to get started.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link href="/affiliate/apply" className="btn btn-primary btn-sm">
                  Apply Now
                </Link>
                <Link href="/affiliate/terms" className="btn btn-ghost btn-sm">
                  Program Terms &amp; GST/TDS
                </Link>
              </div>
            </section>
          )}
        </div>
      </main>
    );
  }

  const code = String(affData?.code || '').trim().toUpperCase();
  const referralUrl = `https://jnvtimes.in/courses?ref=${encodeURIComponent(code)}`;
  const clickCount = Number(affData?.clickCount ?? 0);
  const commissionRatePct = Math.round(Number(affData?.commissionRate ?? 0.2) * 100);

  const [commSnap, clawbackSnap] = await Promise.all([
    db
      .collection('affiliateCommissions')
      .where('affiliateUserId', '==', uid)
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('affiliateClawbacks')
      .where('affiliateUserId', '==', uid)
      .where('status', '==', 'pending')
      .limit(100)
      .get()
      .catch(() => ({ docs: [] }))
  ]);

  let pendingHoldTotal = 0;
  let lockedReadyTotal = 0;
  let totalPaid = 0;

  const conversions = commSnap.docs.map((doc) => {
    const d = doc.data() || {};
    const status = String(d.status || 'pending');
    const amt = Number(d.commissionAmount || 0);
    if (Number.isFinite(amt)) {
      if (status === 'pending') pendingHoldTotal += amt;
      else if (status === 'locked' || status === 'approved') lockedReadyTotal += amt;
      else if (status === 'paid') totalPaid += amt;
    }
    return {
      txnid: doc.id,
      courseId: String(d.courseId || '—'),
      grossAmount: Number(d.grossAmount || 0),
      commissionAmount: amt,
      status,
      unlockAt: String(d.unlockAt || ''),
      payoutRef: String(d.payoutRef || ''),
      createdAt: String(d.createdAt || '')
    };
  });

  let pendingClawbacksTotal = 0;
  for (const cb of clawbackSnap.docs) {
    const amt = Number(cb.data()?.clawbackAmount || 0);
    if (Number.isFinite(amt) && amt > 0) pendingClawbacksTotal += amt;
  }

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <CheckCircle2 size={12} /> Approved Partner · {commissionRatePct}% Share
          </span>
          <h1 className="page-title">Affiliate Partner Dashboard</h1>
          <p className="page-subtitle">
            Canonical referral link:{' '}
            <code style={{ color: 'var(--cyan-text)' }}>{referralUrl}</code>
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/affiliate/dashboard" className="btn btn-primary btn-sm">
              Full Payouts &amp; Monthly Statement
            </Link>
            <Link href="/affiliate/terms" className="btn btn-ghost btn-sm">
              Program Terms
            </Link>
          </div>
        </header>

        {/* Summary KPI Row */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Total Clicks
            </div>
            <div className="mt-1 text-2xl font-extrabold">{clickCount}</div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Pending Hold
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: '#FFB020' }}>
              ₹{pendingHoldTotal.toFixed(2)}
            </div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Locked / Ready
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
              ₹{lockedReadyTotal.toFixed(2)}
            </div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Total Paid
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>
              ₹{totalPaid.toFixed(2)}
            </div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Pending Clawbacks
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: '#f87171' }}>
              ₹{pendingClawbacksTotal.toFixed(2)}
            </div>
          </div>
        </section>

        {/* Conversion Ledger */}
        <section className="panel-card glass flex flex-col gap-3">
          <h2 className="text-lg font-extrabold">Conversion &amp; Earnings Ledger</h2>
          {conversions.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No conversions recorded yet. Share your referral link above to start earning.
            </p>
          ) : (
            <div className="grid gap-2.5">
              {conversions.map((c) => (
                <article
                  key={c.txnid}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                >
                  <div className="space-y-0.5">
                    <div className="font-mono text-xs font-bold" style={{ color: 'var(--cyan-text)' }}>
                      {c.txnid} · {c.courseId}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Order: ₹{c.grossAmount.toFixed(2)} · Commission: ₹{c.commissionAmount.toFixed(2)}
                      {c.createdAt ? ` · ${c.createdAt.slice(0, 10)}` : ''}
                      {c.payoutRef ? ` · UTR: ${c.payoutRef}` : ''}
                    </div>
                  </div>
                  <span className="badge badge-amber uppercase text-[10px]">{c.status}</span>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
