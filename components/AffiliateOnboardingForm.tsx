'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';
import { AlertTriangle, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { useAuth } from './AuthProvider';
import { db, isFirebaseReady } from '../lib/firebase';
import { submitAffiliateApplicationAction } from '../app/affiliate/apply/actions';

export interface AffiliateApplicationStatusView {
  status: string;
  requestedCode?: string | null;
  rejectionReasonCode?: string | null;
  rejectionReason?: string | null;
}

interface AffiliateOnboardingFormProps {
  initialStatus?: AffiliateApplicationStatusView | null;
}

export function AffiliateOnboardingForm({
  initialStatus = null
}: AffiliateOnboardingFormProps) {
  const { lang } = useLanguage();
  const { user, openModal } = useAuth();
  const isHi = lang === 'hi';

  const [appStatus, setAppStatus] = useState<AffiliateApplicationStatusView | null>(initialStatus);
  const [requestedCode, setRequestedCode] = useState(initialStatus?.requestedCode || '');
  const [payoutMethod, setPayoutMethod] = useState<'upi' | 'bank'>('upi');
  const [upiId, setUpiId] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [channelNote, setChannelNote] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!user || !isFirebaseReady || !db) return;
    let cancelled = false;
    void (async () => {
      try {
        const snap = await getDoc(doc(db!, 'affiliateApplications', `app_${user.uid}`));
        if (cancelled || !snap.exists()) return;
        const d = snap.data() as Record<string, unknown>;
        setAppStatus({
          status: String(d.status || 'pending_review'),
          requestedCode: typeof d.requestedCode === 'string' ? d.requestedCode : null,
          rejectionReasonCode:
            typeof d.rejectionReasonCode === 'string' ? d.rejectionReasonCode : null,
          rejectionReason: typeof d.rejectionReason === 'string' ? d.rejectionReason : null
        });
      } catch {
        // Non-fatal: server-loaded status remains active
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
          {isHi ? 'एफिलिएट आवेदन के लिए साइन इन करें' : 'Sign In to Apply for the Affiliate Program'}
        </h2>
        <p className="text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
          {isHi
            ? 'आपका UPI / बैंक संदर्भ केवल मास्क्ड व हैश्ड रूप में ही सहेजा जाता है।'
            : 'Applications require a signed-in session. Raw UPI IDs and account numbers are never stored in plain text.'}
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

  const sanitizedCode = requestedCode
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 16);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await submitAffiliateApplicationAction({
        requestedCode: sanitizedCode,
        payoutMethod,
        upiId,
        accountNumber,
        ifsc,
        channelNote,
        acceptedTerms
      });
      if (!res.ok) {
        setFeedback({
          ok: false,
          text: isHi
            ? `आवेदन अस्वीकृत: ${res.reason}`
            : `Application error: ${res.reason} (HTTP ${res.httpStatus})`
        });
        return;
      }
      setAppStatus({
        status: 'pending_review',
        requestedCode: res.requestedCode,
        rejectionReasonCode: null,
        rejectionReason: null
      });
      setFeedback({
        ok: true,
        text: isHi
          ? `आवेदन सहेजा गया (${res.applicationId}) · कोड: ${res.requestedCode} · मास्क्ड संदर्भ: ${res.payoutRefMasked}`
          : `Application queued (${res.applicationId}) · Code: ${res.requestedCode} · Masked ref: ${res.payoutRefMasked}`
      });
    });
  };

  return (
    <form onSubmit={handleSubmit} className="panel-card glass">
      {appStatus?.status === 'rejected' && (
        <div
          role="alert"
          className="flex flex-col gap-1 rounded-xl p-3 text-xs"
          style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#fca5a5'
          }}
        >
          <strong className="inline-flex items-center gap-1.5 text-sm">
            <AlertTriangle size={14} />
            {isHi ? 'पिछला आवेदन अस्वीकृत किया गया — कृपया सुधारकर पुनः भेजें' : 'Previous Application Rejected — Please Fix & Re-Submit'}
          </strong>
          {appStatus.rejectionReasonCode && (
            <span>
              {isHi ? 'कारण कोड:' : 'Reason Code:'}{' '}
              <code>{appStatus.rejectionReasonCode}</code>
            </span>
          )}
          {appStatus.rejectionReason && (
            <span>
              {isHi ? 'विवरण:' : 'Note:'} {appStatus.rejectionReason}
            </span>
          )}
        </div>
      )}

      <div className="field">
        <label className="field-label">
          {isHi ? 'पसंदीदा रेफ़रल कोड (3–16 अक्षर: A-Z, 0-9, _ -)' : 'Requested Referral Code (3–16 chars: A-Z, 0-9, _ -)'}
        </label>
        <input
          type="text"
          required
          className="control-input"
          placeholder="NAVO2026"
          value={sanitizedCode}
          onChange={(e) => setRequestedCode(e.target.value)}
        />
      </div>

      {/* UPI vs Bank Transfer Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPayoutMethod('upi')}
          className={`btn btn-sm min-h-[44px] ${payoutMethod === 'upi' ? 'btn-primary' : 'btn-ghost'}`}
        >
          {isHi ? 'UPI आईडी' : 'UPI ID'}
        </button>
        <button
          type="button"
          onClick={() => setPayoutMethod('bank')}
          className={`btn btn-sm min-h-[44px] ${payoutMethod === 'bank' ? 'btn-primary' : 'btn-ghost'}`}
        >
          {isHi ? 'बैंक ट्रांसफ़र (NEFT/IMPS)' : 'Bank Transfer (NEFT/IMPS)'}
        </button>
      </div>

      {payoutMethod === 'upi' ? (
        <div className="field">
          <label className="field-label">{isHi ? 'सत्यापित UPI आईडी' : 'Verified UPI ID'}</label>
          <input
            type="text"
            required
            className="control-input"
            placeholder="name@okicici"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
          />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="field">
            <label className="field-label">{isHi ? 'बैंक खाता संख्या (9–18 अंक)' : 'Bank Account Number (9–18 digits)'}</label>
            <input
              type="text"
              required
              inputMode="numeric"
              className="control-input"
              placeholder="123456789012"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label">{isHi ? 'IFSC कोड' : 'IFSC Code'}</label>
            <input
              type="text"
              required
              className="control-input"
              placeholder="SBIN0001234"
              value={ifsc}
              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
            />
          </div>
        </div>
      )}

      <div className="field">
        <label className="field-label">
          {isHi ? 'प्रमोशन चैनल नोट (YouTube / Telegram / कॉलेज ग्रुप)' : 'Channel Note (YouTube / Telegram / Alumni Group)'}
        </label>
        <textarea
          rows={2}
          className="control-input"
          placeholder={isHi ? 'आप कोर्स कहाँ साझा करेंगे?' : 'Where will you share courses?'}
          value={channelNote}
          onChange={(e) => setChannelNote(e.target.value)}
        />
      </div>

      <label
        className="flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs"
        style={{ borderColor: 'var(--border)' }}
      >
        <input
          type="checkbox"
          required
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-cyan-400"
        />
        <span>
          {isHi
            ? 'मैं स्व-रेफ़रल निषेध, 14–30 दिन रिफ़ंड लॉक, क्लॉबैक व GST/TDS नियमों से सहमत हूँ।'
            : 'I accept the no self-referral rule, 14–30 day refund lock, clawback adjustments, and GST/TDS compliance terms.'}
        </span>
      </label>

      <div
        className="inline-flex items-center gap-1.5 text-[11px]"
        style={{ color: 'var(--text-muted)' }}
      >
        <ShieldCheck size={14} style={{ color: 'var(--cyan-text)' }} />
        {isHi
          ? 'गोपनीयता: संदर्भ केवल मास्क्ड (जैसे pa**@okicici / XXXX1234) व SHA-256 हैश्ड रूप में सहेजा जाता है।'
          : 'Privacy disclosure: references are stored strictly masked (e.g., pa**@okicici / XXXX1234) and salted SHA-256 hashed.'}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button type="submit" disabled={isPending} className="btn btn-primary btn-sm min-h-[44px]">
          {isPending
            ? isHi ? 'सहेजा जा रहा है...' : 'Submitting...'
            : isHi ? 'आवेदन जमा करें' : 'Submit Application'}
        </button>
        <Link href="/affiliate/terms" className="btn btn-ghost btn-sm min-h-[44px]">
          {isHi ? 'प्रोग्राम नियम' : 'Program Terms'}
        </Link>
        <Link href="/affiliate/dashboard" className="btn btn-ghost btn-sm min-h-[44px]">
          {isHi ? 'पार्टनर पोर्टल' : 'Partner Portal'}
        </Link>
      </div>

      {feedback && (
        <div
          className="inline-flex items-center gap-1.5 text-xs font-medium"
          style={{ color: feedback.ok ? '#10b981' : '#ef4444' }}
        >
          {feedback.ok ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
          {feedback.text}
        </div>
      )}
    </form>
  );
}
