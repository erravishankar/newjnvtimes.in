'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { Check, Copy, Lock, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { useAuth } from './AuthProvider';
import { db, isFirebaseReady } from '../lib/firebase';

interface AffiliateDoc {
  code: string;
  status: 'active' | 'suspended';
  commissionRate: number;
  upiOrPayoutRefMasked: string;
  totalEarned: number;
  pendingBalance: number;
}

interface CommissionRow {
  id: string;
  orderId: string;
  courseId: string;
  commissionAmount: number;
  status: 'pending' | 'approved' | 'paid' | 'reversed';
  unlockAt: string;
}

export function AffiliateDashboardClient() {
  const { lang } = useLanguage();
  const { user, openModal } = useAuth();
  const isHi = lang === 'hi';

  const [affiliate, setAffiliate] = useState<AffiliateDoc | null>(null);
  const [commissions, setCommissions] = useState<CommissionRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user || !isFirebaseReady || !db) {
      setAffiliate(null);
      setCommissions([]);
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
        if (!affSnap.empty) {
          const doc = affSnap.docs[0];
          const d = doc.data() as Partial<AffiliateDoc>;
          setAffiliate({
            code: String(d.code || 'PENDING'),
            status: d.status === 'suspended' ? 'suspended' : 'active',
            commissionRate: Number(d.commissionRate || 15),
            upiOrPayoutRefMasked: String(d.upiOrPayoutRefMasked || 'Not added'),
            totalEarned: Number(d.totalEarned || 0),
            pendingBalance: Number(d.pendingBalance || 0)
          });

          const commQ = query(
            collection(db!, 'affiliateCommissions'),
            where('affiliateId', '==', doc.id),
            limit(20)
          );
          const commSnap = await getDocs(commQ);
          if (!cancelled) {
            setCommissions(
              commSnap.docs.map((c) => {
                const cd = c.data() as Partial<CommissionRow>;
                return {
                  id: c.id,
                  orderId: String(cd.orderId || '—'),
                  courseId: String(cd.courseId || '—'),
                  commissionAmount: Number(cd.commissionAmount || 0),
                  status: (cd.status as CommissionRow['status']) || 'pending',
                  unlockAt: String(cd.unlockAt || '—')
                };
              })
            );
          }
        }
      } catch {
        // Leave empty gracefully if rules/collection not yet populated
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
          {isHi ? 'पार्टनर पोर्टल देखने के लिए साइन इन करें' : 'Sign In to View Your Partner Portal'}
        </h2>
        <p className="text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
          {isHi
            ? 'आपके कमीशन, 30-दिन के लॉक पीरियड और UPI भुगतान स्थिति केवल आपके खाते को ही दिखाई देती है।'
            : 'Your referral code, pending commissions, and masked payout details are owner-scoped and visible only when signed in.'}
        </p>
        <button type="button" onClick={() => openModal('signin')} className="btn btn-primary">
          {isHi ? 'साइन इन करें' : 'Sign In'}
        </button>
      </section>
    );
  }

  const refUrl = `https://jnvtimes.in/courses/jnvst-prep?ref=${affiliate?.code || 'YOURCODE'}`;
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(refUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="modal-info-box">
          <span>{isHi ? 'स्थिति' : 'Partner Status'}</span>
          <strong>{loading ? '…' : affiliate ? affiliate.status : isHi ? 'समीक्षा लंबित' : 'Not Enrolled'}</strong>
        </div>
        <div className="modal-info-box">
          <span>{isHi ? 'कमीशन दर' : 'Commission Rate'}</span>
          <strong>{affiliate ? `${affiliate.commissionRate}%` : '15%–25%'}</strong>
        </div>
        <div className="modal-info-box">
          <span>{isHi ? 'कुल अर्जित' : 'Total Earned'}</span>
          <strong>₹{affiliate?.totalEarned ?? 0}</strong>
        </div>
        <div className="modal-info-box">
          <span>{isHi ? 'लंबित बैलेंस' : 'Pending Balance'}</span>
          <strong>₹{affiliate?.pendingBalance ?? 0}</strong>
        </div>
      </div>

      <section className="panel-card glass">
        <h2 className="text-base font-bold inline-flex items-center gap-2">
          <ShieldCheck size={16} style={{ color: 'var(--cyan-text)' }} />
          {isHi ? 'आपका रेफ़रल लिंक' : 'Your Referral Link'}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <code className="flex-1 rounded-lg px-3 py-2 text-xs" style={{ border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
            {refUrl}
          </code>
          <button type="button" onClick={handleCopy} className="btn btn-primary btn-sm">
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? (isHi ? 'कॉपी हुआ' : 'Copied') : (isHi ? 'कॉपी' : 'Copy')}
          </button>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {isHi ? 'भुगतान संदर्भ (मास्क्ड):' : 'Masked payout ref:'} <strong>{affiliate?.upiOrPayoutRefMasked ?? 'Not configured'}</strong> ·{' '}
          <Link href="/affiliate/terms" className="underline" style={{ color: 'var(--cyan-text)' }}>
            {isHi ? 'नियम व GST/TDS' : 'Terms & GST/TDS'}
          </Link>
        </p>
      </section>

      <section className="panel-card glass">
        <h2 className="text-base font-bold">
          {isHi ? 'हाल के कमीशन (अधिकतम 20)' : 'Recent Commissions (max 20)'}
        </h2>
        {commissions.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? 'अभी कोई सत्यापित भुगतान कमीशन दर्ज नहीं है। कमीशन केवल सत्यापित भुगतान गेटवे वेबहुक से ही जुड़ते हैं।'
              : 'No commission entries yet. Commissions are created strictly server-side from verified payment gateway webhooks.'}
          </p>
        ) : (
          <div className="grid gap-2 text-xs">
            {commissions.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl p-3" style={{ border: '1px solid var(--border)' }}>
                <div>
                  <strong>{c.courseId}</strong> · {c.orderId}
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
    </div>
  );
}
