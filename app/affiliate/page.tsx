import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CheckCircle2, Clock, Handshake, XCircle } from 'lucide-react';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';
import { AffiliateOnboardingForm } from '../../components/AffiliateOnboardingForm';
import { AffiliateLinkGenerator } from '../../components/AffiliateLinkGenerator';
import { AffiliatePayoutSettingsCard } from '../../components/AffiliatePayoutSettingsCard';
import { AffiliateWithdrawCard } from '../../components/AffiliateWithdrawCard';
import { CopyTextButton } from '../../components/CopyTextButton';
import { ALL_COURSES_CATALOG } from '../../data/courses-catalog';
import { EXAM_ROADMAPS } from '../../data/examRoadmaps';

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
            <AffiliateOnboardingForm
              initialStatus={
                appData
                  ? {
                      status: String(appData.status || 'pending_review'),
                      requestedCode:
                        typeof appData.requestedCode === 'string' ? appData.requestedCode : null,
                      rejectionReasonCode:
                        typeof appData.rejectionReasonCode === 'string'
                          ? appData.rejectionReasonCode
                          : null,
                      rejectionReason:
                        typeof appData.rejectionReason === 'string' ? appData.rejectionReason : null
                    }
                  : null
              }
            />
          )}
        </div>
      </main>
    );
  }

  const code = String(affData?.code || '').trim().toUpperCase();
  const referralUrl = `https://jnvtimes.in/?ref=${encodeURIComponent(code)}`;
  const clickCount = Number(affData?.clickCount ?? 0);
  const rawRate = Number(affData?.commissionRate ?? 0.2);
  const commissionRatePct =
    rawRate > 0.5 && rawRate <= 50 ? Math.round(rawRate) : Math.round(rawRate * 100);

  const [commSnap, clawbackSnap, payoutSnap] = await Promise.all([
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
      .catch(() => ({ docs: [] })),
    db
      .collection('payoutRequests')
      .where('affiliateUserId', '==', uid)
      .orderBy('requestedAt', 'desc')
      .limit(20)
      .get()
      .catch(() => ({ docs: [] }))
  ]);

  let pendingHoldTotal = 0;
  let approvedReadyTotal = 0;
  let lockedQueueTotal = 0;
  let totalPaid = 0;

  const conversions = commSnap.docs.map((doc) => {
    const d = doc.data() || {};
    const status = String(d.status || 'pending');
    const amt = Number(d.commissionAmount || 0);
    if (Number.isFinite(amt)) {
      if (status === 'pending') pendingHoldTotal += amt;
      else if (status === 'approved') approvedReadyTotal += amt;
      else if (status === 'locked') lockedQueueTotal += amt;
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

  const payouts = payoutSnap.docs.map((doc) => {
    const d = doc.data() || {};
    return {
      id: doc.id,
      amount: Number(d.amount || 0),
      status: String(d.status || 'pending_review'),
      utrOrRef: String(d.utrOrRef || ''),
      requestedAt: String(d.requestedAt || ''),
      paidAt: String(d.paidAt || '')
    };
  });

  let pendingClawbacksTotal = 0;
  for (const cb of clawbackSnap.docs) {
    const amt = Number(cb.data()?.clawbackAmount || 0);
    if (Number.isFinite(amt) && amt > 0) pendingClawbacksTotal += amt;
  }

  const conversionRatePct =
    clickCount > 0 ? Math.min(100, Number(((conversions.length / clickCount) * 100).toFixed(1))) : 0;
  const minThreshold = Number(affData?.minPayoutThreshold || 500);
  const payoutRefMasked = String(
    affData?.payoutRefMasked || affData?.upiOrPayoutRefMasked || 'Configured UPI/Bank'
  );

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
            <CopyTextButton text={referralUrl} label="Copy Referral Link" />
            <Link href="/affiliate/dashboard" className="btn btn-ghost btn-sm">
              Full Payouts &amp; Monthly Statement
            </Link>
            <Link href="/affiliate/terms" className="btn btn-ghost btn-sm">
              Program Terms
            </Link>
          </div>
        </header>

        <AffiliateLinkGenerator
          refCode={code}
          courses={ALL_COURSES_CATALOG.map((c) => ({ slug: c.slug, title: c.titleEn }))}
          roadmaps={EXAM_ROADMAPS.map((r) => ({ slug: r.slug, name: r.name }))}
        />

        {/* Summary KPI Row */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Total Clicks
            </div>
            <div className="mt-1 text-2xl font-extrabold">{clickCount}</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Conv. rate: {conversionRatePct}%
            </div>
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
              Ready to Withdraw
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
              ₹{approvedReadyTotal.toFixed(2)}
            </div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              In Payout Queue
            </div>
            <div className="mt-1 text-2xl font-extrabold">₹{lockedQueueTotal.toFixed(2)}</div>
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

        <AffiliatePayoutSettingsCard
          payoutMethod={String(affData?.payoutMethod || 'upi')}
          payoutRefMasked={payoutRefMasked}
          ifsc={typeof affData?.ifsc === 'string' ? affData.ifsc : null}
          accountHolderName={
            typeof affData?.accountHolderName === 'string'
              ? affData.accountHolderName
              : typeof affData?.applicantName === 'string'
                ? affData.applicantName
                : null
          }
          panMasked={typeof affData?.panMasked === 'string' ? affData.panMasked : null}
        />

        <AffiliateWithdrawCard
          affiliateId={affDoc.id}
          approvedBalance={approvedReadyTotal}
          pendingClawbacksTotal={pendingClawbacksTotal}
          minThreshold={minThreshold}
          payoutRefMasked={payoutRefMasked}
        />

        {/* Payout & Withdrawal History */}
        <section className="panel-card glass flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">Payout &amp; Withdrawal History</h2>
            <Link href="/affiliate/dashboard" className="text-xs underline" style={{ color: 'var(--cyan-text)' }}>
              Download Monthly Statement (CSV/PDF) →
            </Link>
          </div>
          {payouts.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No withdrawal requests submitted yet. Once your approved balance reaches ₹{minThreshold.toFixed(0)}, request a payout above.
            </p>
          ) : (
            <div className="grid gap-2.5">
              {payouts.map((p) => (
                <article
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                >
                  <div className="space-y-0.5">
                    <div className="font-mono text-xs font-bold" style={{ color: 'var(--cyan-text)' }}>
                      {p.id} · ₹{p.amount.toFixed(2)}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Requested: {p.requestedAt ? p.requestedAt.slice(0, 10) : '—'}
                      {p.paidAt ? ` · Paid: ${p.paidAt.slice(0, 10)}` : ''}
                      {p.utrOrRef ? ` · UTR: ${p.utrOrRef}` : ''}
                    </div>
                  </div>
                  <span
                    className={`badge uppercase text-[10px] ${
                      p.status === 'paid' ? 'badge-verified' : 'badge-amber'
                    }`}
                  >
                    {p.status.replace('_', ' ')}
                  </span>
                </article>
              ))}
            </div>
          )}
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
