'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { Check, Copy, Lock, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { useAuth } from './AuthProvider';
import { db, isFirebaseReady } from '../lib/firebase';
import type {
  AffiliateDashboardData,
  ConversionRecord,
  PayoutRecord
} from '../types/affiliate';

const DEFAULT_MIN_THRESHOLD = 500;

export function AffiliatePartnerDashboard() {
  const { lang } = useLanguage();
  const { user, openModal } = useAuth();
  const isHi = lang === 'hi';

  const [data, setData] = useState<AffiliateDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [payoutState, setPayoutState] = useState<'idle' | 'submitting' | 'ok' | 'error'>('idle');
  const [payoutMsg, setPayoutMsg] = useState('');

  useEffect(() => {
    if (!user || !isFirebaseReady || !db) {
      setData(null);
      return;
    }

    let cancelled = false;
    setLoading(true);

    void (async () => {
      try {
        const affQ = query(
          collection(db!, 'affiliates'),
          where('userId', '==', user.uid),
          limit(1)
        );
        const affSnap = await getDocs(affQ);
        if (cancelled) return;

        if (affSnap.empty) {
          setData(null);
          return;
        }

        const affDoc = affSnap.docs[0].data() as Record<string, unknown>;
        const code = String(affDoc.code || 'YOURCODE').toUpperCase();
        const rateNum = Number(affDoc.commissionRate || 0.15);
        const commissionRatePct = rateNum <= 1 ? Math.round(rateNum * 100) : Math.round(rateNum);

        // Owner-scoped query matching firestore.rules `affiliateUserId == uid`
        const commQ = query(
          collection(db!, 'affiliateCommissions'),
          where('affiliateUserId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(20)
        );
        const payoutQ = query(
          collection(db!, 'payoutRequests'),
          where('affiliateUserId', '==', user.uid),
          orderBy('requestedAt', 'desc'),
          limit(20)
        );

        const [commSnap, payoutSnap] = await Promise.all([
          getDocs(commQ).catch(() => null),
          getDocs(payoutQ).catch(() => null)
        ]);

        if (cancelled) return;

        const conversions: ConversionRecord[] = commSnap
          ? commSnap.docs.map((doc) => {
              const cd = doc.data() as Record<string, unknown>;
              return {
                id: doc.id,
                orderId: String(cd.orderId || doc.id),
                courseId: String(cd.courseId || 'jnvst-prep'),
                grossAmount: Number(cd.grossAmount || 0),
                commissionAmount: Number(cd.commissionAmount || 0),
                status: (cd.status as ConversionRecord['status']) || 'pending',
                clawbackRequired: Boolean(cd.clawbackRequired),
                unlockAt: String(cd.unlockAt || '—'),
                createdAt: String(cd.createdAt || '—'),
                payoutId: typeof cd.payoutId === 'string' ? cd.payoutId : undefined
              };
            })
          : [];

        const payouts: PayoutRecord[] = payoutSnap
          ? payoutSnap.docs.map((doc) => {
              const pd = doc.data() as Record<string, unknown>;
              return {
                id: doc.id,
                amount: Number(pd.amount || 0),
                status: (pd.status as PayoutRecord['status']) || 'processing',
                referenceMasked: String(pd.referenceMasked || affDoc.upiOrPayoutRefMasked || '****'),
                utrOrRef: typeof pd.utrOrRef === 'string' ? pd.utrOrRef : undefined,
                requestedAt: String(pd.requestedAt || '—'),
                paidAt: typeof pd.paidAt === 'string' ? pd.paidAt : undefined
              };
            })
          : [];

        const pendingBalance = conversions
          .filter((c) => c.status === 'pending')
          .reduce((s, c) => s + c.commissionAmount, 0);
        const approvedBalance = conversions
          .filter((c) => c.status === 'approved' && !c.payoutId)
          .reduce((s, c) => s + c.commissionAmount, 0);

        setData({
          code,
          shareUrl: `https://jnvtimes.in/courses/jnvst-prep?ref=${encodeURIComponent(code)}`,
          commissionRatePct,
          clicks30d: Number(affDoc.clicks30d || 0),
          conversions30d: conversions.length,
          pendingBalance: Number((affDoc.pendingBalance ?? pendingBalance) || 0),
          approvedBalance: Number((affDoc.approvedBalance ?? approvedBalance) || 0),
          totalEarned: Number(affDoc.totalEarned || 0),
          minPayoutThreshold: Number(affDoc.minPayoutThreshold || DEFAULT_MIN_THRESHOLD),
          referenceMasked: String(affDoc.upiOrPayoutRefMasked || '****'),
          payouts,
          conversions
        });
      } catch {
        setData(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) {
    return (
      <section className="panel-card glass items-center text-center py-10">
        <Lock size={28} style={{ color: 'var(--cyan-text)' }} />
        <h2 className="text-lg font-bold">
          {isHi ? 'पार्टनर डैशबोर्ड देखने के लिए साइन इन करें' : 'Sign In to Access Affiliate Partner Dashboard'}
        </h2>
        <p className="text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
          {isHi
            ? 'आपके रेफ़रल लिंक, स्वीकृत बैलेंस और मास्क्ड UPI भुगतान स्थिति केवल आपके खाते को ही दिखाई देती है।'
            : 'Your referral code, approved commissions, and masked payout references are owner-scoped and never cached.'}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => openModal('signin')} className="btn btn-primary">
            {isHi ? 'साइन इन करें' : 'Sign In'}
          </button>
          <Link href="/affiliate/terms" className="btn btn-ghost">
            {isHi ? 'प्रोग्राम नियम' : 'Program Terms'}
          </Link>
        </div>
      </section>
    );
  }

  const shareUrl = data?.shareUrl || 'https://jnvtimes.in/courses/jnvst-prep?ref=YOURCODE';
  const minThreshold = data?.minPayoutThreshold ?? DEFAULT_MIN_THRESHOLD;
  const approvedBal = data?.approvedBalance ?? 0;
  const canRequestPayout = approvedBal >= minThreshold && payoutState !== 'submitting';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const onRequestPayout = async () => {
    if (!canRequestPayout) return;
    setPayoutState('submitting');
    setPayoutMsg('');
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/affiliate/payout-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        }
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; payoutId?: string };
      if (!res.ok || !json.ok) {
        setPayoutState('error');
        setPayoutMsg(
          json.error || (isHi ? 'भुगतान अनुरोध विफल रहा।' : 'Payout request failed.')
        );
        return;
      }
      setPayoutState('ok');
      setPayoutMsg(
        isHi
          ? `भुगतान अनुरोध प्रक्रिया में (${json.payoutId || 'processing'})।`
          : `Payout request queued (${json.payoutId || 'processing'}).`
      );
    } catch {
      setPayoutState('error');
      setPayoutMsg(isHi ? 'नेटवर्क त्रुटि।' : 'Network error — please try again.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 2x2 KPI Grid */}
      <section className="grid gap-3 sm:grid-cols-2">
        <div className="panel-card glass">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'क्लिक (30 दिन)' : 'Clicks (30d)'}
          </span>
          <strong className="text-2xl">{loading ? '…' : (data?.clicks30d ?? 0)}</strong>
        </div>
        <div className="panel-card glass">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'कन्वर्ज़न (30 दिन)' : 'Conversions (30d)'}
          </span>
          <strong className="text-2xl">{loading ? '…' : (data?.conversions30d ?? 0)}</strong>
        </div>
        <div className="panel-card glass">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'लंबित बैलेंस' : 'Pending Balance'}
          </span>
          <strong className="text-2xl">₹{loading ? '…' : (data?.pendingBalance ?? 0)}</strong>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? `स्वीकृत: ₹${approvedBal} · न्यूनतम भुगतान: ₹${minThreshold}`
              : `Approved: ₹${approvedBal} · Min threshold: ₹${minThreshold}`}
          </span>
        </div>
        <div className="panel-card glass">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'कुल अर्जित' : 'Total Earned'}
          </span>
          <strong className="text-2xl" style={{ color: '#10b981' }}>
            ₹{loading ? '…' : (data?.totalEarned ?? 0)}
          </strong>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {isHi ? `दर: ${data?.commissionRatePct ?? 15}%` : `Commission rate: ${data?.commissionRatePct ?? 15}%`}
          </span>
        </div>
      </section>

      {/* Referral Link & Request Payout CTA */}
      <section className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold inline-flex items-center gap-2">
            <ShieldCheck size={16} style={{ color: 'var(--cyan-text)' }} />
            {isHi ? 'रेफ़रल लिंक व भुगतान अनुरोध' : 'Referral Link & Payout Request'}
          </h2>
          <span className="badge badge-neutral text-[10px]">
            {isHi ? `मास्क्ड UPI/बैंक: ${data?.referenceMasked ?? '****'}` : `Masked Ref: ${data?.referenceMasked ?? '****'}`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <code className="flex-1 truncate rounded-lg px-3 py-2 text-xs" style={{ border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
            {shareUrl}
          </code>
          <button type="button" onClick={handleCopy} className="btn btn-ghost btn-sm min-h-[44px]">
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? (isHi ? 'कॉपी हुआ' : 'Copied') : (isHi ? 'लिंक कॉपी' : 'Copy Link')}
          </button>
          <button
            type="button"
            disabled={!canRequestPayout}
            onClick={onRequestPayout}
            className="btn btn-primary btn-sm min-h-[44px] disabled:opacity-45"
          >
            <Wallet size={13} />
            {payoutState === 'submitting'
              ? isHi ? 'प्रोसेसिंग...' : 'Submitting...'
              : isHi ? 'भुगतान का अनुरोध करें' : 'Request Payout'}
          </button>
        </div>

        {payoutMsg && (
          <p className="text-xs" style={{ color: payoutState === 'ok' ? '#10b981' : '#ef4444' }}>
            {payoutMsg}
          </p>
        )}

        <div className="flex flex-wrap gap-3 text-xs pt-1">
          <Link href="/affiliate/terms" className="underline" style={{ color: 'var(--cyan-text)' }}>
            {isHi ? 'लॉक पीरियड व GST/TDS नियम' : 'Lock Period, Terms & GST/TDS'}
          </Link>
          <Link href="/e-jnv?topic=affiliate-help" className="inline-flex items-center gap-1 underline" style={{ color: 'var(--cyan-text)' }}>
            <Sparkles size={12} /> {isHi ? 'नवो से सहायता लें' : 'Ask e-JNV Affiliate Help'}
          </Link>
        </div>
      </section>

      {/* Recent Conversions (Zero Buyer PII) */}
      <section className="panel-card glass">
        <h2 className="text-base font-bold">
          {isHi ? 'हाल के कन्वर्ज़न (ग्राहक PII रहित)' : 'Recent Conversions (No Buyer PII)'}
        </h2>
        {!data || data.conversions.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? 'अभी कोई सत्यापित कन्वर्ज़न नहीं है।'
              : 'No conversions recorded yet. Commissions appear strictly after verified gateway webhooks.'}
          </p>
        ) : (
          <div className="grid gap-2 text-xs">
            {data.conversions.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl p-3"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
              >
                <div>
                  <strong>{c.courseId}</strong> · {c.orderId}
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Unlock: {c.unlockAt}
                    {c.clawbackRequired ? ' · Clawback Flagged' : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <strong>₹{c.commissionAmount}</strong>
                  <span className="badge badge-neutral uppercase text-[10px]">{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Payout History */}
      <section className="panel-card glass">
        <h2 className="text-base font-bold">
          {isHi ? 'भुगतान इतिहास' : 'Payout History'}
        </h2>
        {!data || data.payouts.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'अभी कोई भुगतान अनुरोध नहीं है।' : 'No payouts requested yet.'}
          </p>
        ) : (
          <div className="grid gap-2 text-xs">
            {data.payouts.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl p-3"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
              >
                <div>
                  <strong>₹{p.amount}</strong> · {p.referenceMasked}
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Requested: {p.requestedAt}
                    {p.paidAt ? ` · Paid: ${p.paidAt}` : ''}
                  </div>
                </div>
                <span className="badge badge-neutral uppercase text-[10px]">{p.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
