'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck
} from 'lucide-react';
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

const CHANNEL_TYPES = [
  'YouTube',
  'Telegram',
  'Instagram',
  'Blog/Website',
  'WhatsApp Group',
  'Coaching/School',
  'Other'
] as const;

const ERROR_TEXT: Record<string, { en: string; hi: string }> = {
  unauthorized: { en: 'Please sign in again to submit.', hi: 'जमा करने के लिए पुनः साइन इन करें।' },
  terms_required: { en: 'Please accept the Affiliate Fair-Play Terms.', hi: 'कृपया एफिलिएट नियम स्वीकार करें।' },
  invalid_name: { en: 'Full name must be at least 2 characters.', hi: 'पूरा नाम कम से कम 2 अक्षरों का होना चाहिए।' },
  invalid_phone: { en: 'Enter a valid 10-digit Indian mobile number.', hi: 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें।' },
  invalid_city: { en: 'Enter your city and state.', hi: 'अपना शहर और राज्य दर्ज करें।' },
  invalid_code: { en: 'Code must be 3–16 letters, numbers, _ or -.', hi: 'कोड 3–16 अक्षरों/अंकों का होना चाहिए।' },
  code_taken: { en: 'This referral code is already claimed. Pick another.', hi: 'यह रेफरल कोड पहले से उपयोग में है। दूसरा चुनें।' },
  invalid_channel: { en: 'Select a valid promotion channel.', hi: 'मान्य प्रमोशन चैनल चुनें।' },
  invalid_channel_url: { en: 'Channel URL must start with https://', hi: 'चैनल लिंक https:// से शुरू होना चाहिए।' },
  invalid_promotion_plan: { en: 'Describe your promotion plan (min 10 chars).', hi: 'प्रमोशन योजना कम से कम 10 अक्षरों में लिखें।' },
  invalid_account_holder: { en: 'Enter the account holder name.', hi: 'खाताधारक का नाम दर्ज करें।' },
  invalid_upi: { en: 'Enter a valid UPI ID (e.g., name@okicici).', hi: 'मान्य UPI ID दर्ज करें (जैसे name@okicici)।' },
  invalid_bank_account: { en: 'Bank account number must be 9–18 digits.', hi: 'बैंक खाता संख्या 9–18 अंकों की होनी चाहिए।' },
  invalid_ifsc: { en: 'IFSC must be 11 chars (e.g., SBIN0001234).', hi: 'IFSC कोड 11 अक्षरों का होना चाहिए।' },
  invalid_pan: { en: 'PAN must be 10 characters (e.g., ABCDE1234F).', hi: 'PAN 10 अक्षरों का होना चाहिए (जैसे ABCDE1234F)।' }
};

export function AffiliateOnboardingForm({
  initialStatus = null
}: AffiliateOnboardingFormProps) {
  const { lang } = useLanguage();
  const { user, openModal } = useAuth();
  const router = useRouter();
  const isHi = lang === 'hi';

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [appStatus, setAppStatus] = useState<AffiliateApplicationStatusView | null>(initialStatus);

  // Step 1: Identity & Contact
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [cityState, setCityState] = useState('');
  const [jnvAlumni, setJnvAlumni] = useState('');

  // Step 2: Channel & Referral Code
  const [requestedCode, setRequestedCode] = useState(initialStatus?.requestedCode || '');
  const [channelType, setChannelType] = useState<(typeof CHANNEL_TYPES)[number]>('YouTube');
  const [channelUrl, setChannelUrl] = useState('');
  const [audienceSize, setAudienceSize] = useState('');
  const [promotionPlan, setPromotionPlan] = useState('');

  // Step 3: Payout & KYC
  const [payoutMethod, setPayoutMethod] = useState<'upi' | 'bank'>('upi');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [panNumber, setPanNumber] = useState('');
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
        // Non-fatal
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
          {isHi ? 'एंटरप्राइज़ एफिलिएट ऑनबोर्डिंग के लिए साइन इन करें' : 'Sign In for Enterprise Affiliate Onboarding'}
        </h2>
        <p className="text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
          {isHi
            ? 'आपका मोबाइल, PAN और UPI / बैंक संदर्भ केवल मास्क्ड व हैश्ड रूप में ही सहेजा जाता है।'
            : 'Complete our 3-step partner onboarding. Raw UPI IDs, bank accounts, and PAN numbers are never stored in plain text.'}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => openModal('signin')} className="btn btn-primary">
            {isHi ? 'साइन इन करें' : 'Sign In to Continue'}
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

  const nextStep = () => {
    setFeedback(null);
    if (step === 1) {
      if (fullName.trim().length < 2) {
        setFeedback({ ok: false, text: isHi ? ERROR_TEXT.invalid_name.hi : ERROR_TEXT.invalid_name.en });
        return;
      }
      const digits = phone.replace(/\D/g, '').slice(-10);
      if (!/^[6-9]\d{9}$/.test(digits)) {
        setFeedback({ ok: false, text: isHi ? ERROR_TEXT.invalid_phone.hi : ERROR_TEXT.invalid_phone.en });
        return;
      }
      if (cityState.trim().length < 2) {
        setFeedback({ ok: false, text: isHi ? ERROR_TEXT.invalid_city.hi : ERROR_TEXT.invalid_city.en });
        return;
      }
      if (!accountHolderName.trim()) setAccountHolderName(fullName.trim());
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!/^[A-Z0-9_-]{3,16}$/.test(sanitizedCode)) {
        setFeedback({ ok: false, text: isHi ? ERROR_TEXT.invalid_code.hi : ERROR_TEXT.invalid_code.en });
        return;
      }
      if (!channelUrl.trim().startsWith('https://') || channelUrl.trim().length < 12) {
        setFeedback({ ok: false, text: isHi ? ERROR_TEXT.invalid_channel_url.hi : ERROR_TEXT.invalid_channel_url.en });
        return;
      }
      if (promotionPlan.trim().length < 10) {
        setFeedback({ ok: false, text: isHi ? ERROR_TEXT.invalid_promotion_plan.hi : ERROR_TEXT.invalid_promotion_plan.en });
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await submitAffiliateApplicationAction({
        fullName: fullName.trim(),
        phone: phone.trim(),
        cityState: cityState.trim(),
        jnvAlumni: jnvAlumni.trim() || undefined,
        requestedCode: sanitizedCode,
        channelType,
        channelUrl: channelUrl.trim(),
        audienceSize: audienceSize.trim() || undefined,
        promotionPlan: promotionPlan.trim(),
        payoutMethod,
        accountHolderName: (accountHolderName || fullName).trim(),
        upiId: payoutMethod === 'upi' ? upiId.trim() : undefined,
        accountNumber: payoutMethod === 'bank' ? accountNumber.trim() : undefined,
        ifsc: payoutMethod === 'bank' ? ifsc.trim().toUpperCase() : undefined,
        panNumber: panNumber.trim().toUpperCase() || undefined,
        acceptedTerms
      });
      if (!res.ok) {
        const msg = ERROR_TEXT[res.reason]
          ? isHi
            ? ERROR_TEXT[res.reason].hi
            : ERROR_TEXT[res.reason].en
          : `Application error: ${res.reason}`;
        setFeedback({ ok: false, text: msg });
        return;
      }
      setAppStatus({
        status: 'pending_review',
        requestedCode: res.requestedCode,
        rejectionReasonCode: null,
        rejectionReason: null
      });
      setUpiId('');
      setAccountNumber('');
      setPanNumber('');
      setFeedback({
        ok: true,
        text: isHi
          ? `आवेदन सफलतापूर्वक जमा! कोड ${res.requestedCode} एडमिन समीक्षा में है।`
          : `Application submitted! Code ${res.requestedCode} is now in admin review (Payout: ${res.payoutRefMasked}).`
      });
      router.refresh();
    });
  };

  if (appStatus?.status === 'approved') {
    return (
      <section className="panel-card glass flex flex-col gap-3">
        <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--verified)' }}>
          <CheckCircle2 size={18} />
          <span>{isHi ? 'आपका पार्टनर खाता स्वीकृत है!' : 'Your Affiliate Partner Account is Approved!'}</span>
        </div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {isHi ? 'सक्रिय रेफरल कोड:' : 'Active Referral Code:'}{' '}
          <strong className="font-mono">{appStatus.requestedCode}</strong>
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/affiliate" className="btn btn-primary btn-sm">
            {isHi ? 'पार्टनर डैशबोर्ड व निकासी खोलें' : 'Open Partner Dashboard & Withdraw'}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {appStatus?.status === 'pending_review' && (
        <section className="panel-card glass flex flex-col gap-2" style={{ borderColor: 'rgba(245,158,11,0.45)' }}>
          <div className="flex items-center gap-2 font-bold" style={{ color: '#FFB020' }}>
            <ShieldCheck size={18} />
            <span>
              {isHi ? 'आवेदन एडमिन समीक्षाधीन है' : 'Application Under Enterprise Review'}
            </span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {isHi
              ? `कोड ${appStatus.requestedCode || ''} सत्यापन प्रक्रिया में है। स्वीकृत होते ही आप ₹500+ होने पर सीधे UPI/बैंक में निकासी कर सकेंगे।`
              : `Code ${appStatus.requestedCode || ''} is queued for verification. Once approved, you can generate UTM links and withdraw earnings directly to your verified UPI/Bank.`}
          </p>
        </section>
      )}

      {appStatus?.status === 'rejected' && (
        <section className="panel-card glass flex flex-col gap-2" style={{ borderColor: 'rgba(239,68,68,0.5)' }}>
          <div className="flex items-center gap-2 font-bold" style={{ color: '#f87171' }}>
            <AlertTriangle size={18} />
            <span>{isHi ? 'पिछला आवेदन अस्वीकृत हुआ था' : 'Previous Application Rejected'}</span>
          </div>
          {appStatus.rejectionReason && (
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {isHi ? 'कारण:' : 'Reason:'} {appStatus.rejectionReason}
            </p>
          )}
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? 'आप नीचे विवरण सुधारकर पुनः आवेदन कर सकते हैं।'
              : 'Update your details below and re-submit for review.'}
          </p>
        </section>
      )}

      <form onSubmit={handleSubmit} className="panel-card glass flex flex-col gap-5">
        {/* Stepper Header */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="badge badge-new inline-flex items-center gap-1 text-[10px]">
                <Sparkles size={11} /> {isHi ? 'एंटरप्राइज़ पार्टनर ऑनबोर्डिंग' : 'Enterprise Partner Onboarding'}
              </span>
              <h2 className="text-lg font-extrabold mt-1">
                {step === 1
                  ? isHi
                    ? 'चरण 1: पहचान एवं संपर्क विवरण'
                    : 'Step 1: Partner Identity & Contact'
                  : step === 2
                    ? isHi
                      ? 'चरण 2: चैनल एवं कस्टम रेफरल कोड'
                      : 'Step 2: Channel Reach & Referral Code'
                    : isHi
                      ? 'चरण 3: भुगतान खाता (UPI/बैंक) एवं KYC'
                      : 'Step 3: Payout Destination & KYC'}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    if (n < step) setStep(n as 1 | 2 | 3);
                  }}
                  className="px-2.5 py-1 rounded-full border transition"
                  style={{
                    borderColor: step === n ? 'var(--cyan-text)' : 'var(--border-subtle)',
                    background: step === n ? 'rgba(34,211,238,0.14)' : 'transparent',
                    color: step === n ? 'var(--cyan-text)' : 'var(--text-muted)'
                  }}
                >
                  {n}/3
                </button>
              ))}
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: 'var(--bg-chip)' }}>
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%`, background: 'var(--cyan-text)' }}
            />
          </div>
        </div>

        {feedback && (
          <div
            className="rounded-xl border px-4 py-2.5 text-xs font-semibold"
            style={{
              borderColor: feedback.ok ? 'rgba(16,185,129,0.5)' : '#f87171',
              background: feedback.ok ? 'rgba(16,185,129,0.1)' : 'rgba(248,113,113,0.1)',
              color: feedback.ok ? 'var(--verified)' : '#f87171'
            }}
          >
            {feedback.text}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'पूरा नाम *' : 'Full Legal Name *'}</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ravi Shankar"
                className="rounded-xl border px-3 py-2 text-sm bg-transparent"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'मोबाइल / WhatsApp नंबर *' : 'Mobile / WhatsApp Number *'}</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit Indian mobile"
                className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'शहर एवं राज्य *' : 'City & State *'}</span>
              <input
                type="text"
                required
                value={cityState}
                onChange={(e) => setCityState(e.target.value)}
                placeholder="e.g. Patna, Bihar"
                className="rounded-xl border px-3 py-2 text-sm bg-transparent"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'JNV पूर्व छात्र / विद्यालय (वैकल्पिक)' : 'JNV Alumni / Batch (Optional)'}</span>
              <input
                type="text"
                value={jnvAlumni}
                onChange={(e) => setJnvAlumni(e.target.value)}
                placeholder="e.g. JNV Nalanda (2018)"
                className="rounded-xl border px-3 py-2 text-sm bg-transparent"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </label>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>{isHi ? 'पसंदीदा रेफरल कोड *' : 'Preferred Referral Code *'}</span>
                <input
                  type="text"
                  required
                  value={sanitizedCode}
                  onChange={(e) => setRequestedCode(e.target.value)}
                  placeholder="RAVI2027"
                  maxLength={16}
                  className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono uppercase"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <span className="text-[11px]" style={{ color: 'var(--cyan-text)' }}>
                  {isHi ? 'लिंक पूर्वावलोकन:' : 'Link preview:'} https://jnvtimes.in/?ref={sanitizedCode || 'YOURCODE'}
                </span>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>{isHi ? 'प्रमोशन माध्यम *' : 'Primary Channel *'}</span>
                <select
                  value={channelType}
                  onChange={(e) => setChannelType(e.target.value as (typeof CHANNEL_TYPES)[number])}
                  className="rounded-xl border px-3 py-2 text-sm bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  {CHANNEL_TYPES.map((c) => (
                    <option key={c} value={c} style={{ background: '#0f172a' }}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>{isHi ? 'चैनल / वेबसाइट URL *' : 'Channel / Profile URL *'}</span>
                <input
                  type="url"
                  required
                  value={channelUrl}
                  onChange={(e) => setChannelUrl(e.target.value)}
                  placeholder="https://youtube.com/@yourchannel"
                  className="rounded-xl border px-3 py-2 text-sm bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>{isHi ? 'दर्शक संख्या (वैकल्पिक)' : 'Audience Size (Optional)'}</span>
                <input
                  type="text"
                  value={audienceSize}
                  onChange={(e) => setAudienceSize(e.target.value)}
                  placeholder="e.g. 5,000+ students"
                  className="rounded-xl border px-3 py-2 text-sm bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'आप JNVTimes कोर्स कैसे साझा करेंगे? *' : 'How will you promote JNVTimes courses? *'}</span>
              <textarea
                rows={3}
                required
                value={promotionPlan}
                onChange={(e) => setPromotionPlan(e.target.value)}
                maxLength={400}
                placeholder={
                  isHi
                    ? 'जैसे: JNVST और SSC तैयारी वीडियो के विवरण व Telegram समूह में साझा करेंगे।'
                    : 'e.g. Share JNVST & SSC roadmaps and course links in YouTube descriptions and Telegram study groups.'
                }
                className="rounded-xl border px-3 py-2 text-sm bg-transparent"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </label>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPayoutMethod('upi')}
                className={`btn btn-sm inline-flex items-center gap-1.5 ${payoutMethod === 'upi' ? 'btn-primary' : 'btn-ghost'}`}
              >
                <Smartphone size={14} /> UPI (Instant Settlement)
              </button>
              <button
                type="button"
                onClick={() => setPayoutMethod('bank')}
                className={`btn btn-sm inline-flex items-center gap-1.5 ${payoutMethod === 'bank' ? 'btn-primary' : 'btn-ghost'}`}
              >
                <Building2 size={14} /> Bank Transfer (IMPS / NEFT)
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>{isHi ? 'बैंक / UPI खाताधारक का नाम *' : 'Account Holder Name *'}</span>
                <input
                  type="text"
                  required
                  value={accountHolderName}
                  onChange={(e) => setAccountHolderName(e.target.value)}
                  placeholder="As per Bank / UPI"
                  className="rounded-xl border px-3 py-2 text-sm bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </label>

              {payoutMethod === 'upi' ? (
                <label className="flex flex-col gap-1 text-xs font-semibold">
                  <span>{isHi ? 'UPI ID (मास्क्ड व सुरक्षित) *' : 'UPI ID (Masked & Hashed) *'}</span>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                </label>
              ) : (
                <>
                  <label className="flex flex-col gap-1 text-xs font-semibold">
                    <span>{isHi ? 'बैंक खाता संख्या *' : 'Bank Account Number *'}</span>
                    <input
                      type="text"
                      required
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="9–18 digits"
                      className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold">
                    <span>IFSC Code *</span>
                    <input
                      type="text"
                      required
                      value={ifsc}
                      onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                      placeholder="SBIN0001234"
                      maxLength={11}
                      className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono uppercase"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                  </label>
                </>
              )}

              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>{isHi ? 'PAN कार्ड नंबर (वैकल्पिक, TDS KYC)' : 'PAN Number (Optional, for TDS KYC)'}</span>
                <input
                  type="text"
                  value={panNumber}
                  onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono uppercase"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </label>
            </div>

            <label className="flex items-start gap-2 text-xs leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                {isHi
                  ? 'मैं प्रमाणित करता हूँ कि मैं स्वयं की खरीद पर कमीशन नहीं लूँगा, स्पैम नहीं करूँगा, और 7-दिन रिफंड लॉक तथा ₹500 न्यूनतम निकासी नियम से सहमत हूँ।'
                  : 'I agree to the Affiliate Fair-Play Terms (no self-referrals, no spam/brand bidding, 7-day refund verification lock, and ₹500 minimum withdrawal threshold).'}{' '}
                <Link href="/affiliate/terms" className="underline" style={{ color: 'var(--cyan-text)' }}>
                  {isHi ? 'नियम पढ़ें' : 'Read Terms'}
                </Link>
              </span>
            </label>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                setStep((s) => (s === 3 ? 2 : 1));
              }}
              className="btn btn-ghost btn-sm inline-flex items-center gap-1"
            >
              <ArrowLeft size={14} /> {isHi ? 'पीछे' : 'Back'}
            </button>
          ) : (
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {isHi ? 'सत्यापन के बाद सीधा UPI/बैंक विड्रॉल' : 'Zero-trust masked KYC · ₹500 min payout'}
            </span>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={nextStep}
              className="btn btn-primary btn-sm inline-flex items-center gap-1"
            >
              {isHi ? 'अगला चरण' : 'Next Step'} <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isPending}
              className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              <UserCheck size={14} />
              {isPending
                ? isHi
                  ? 'जमा हो रहा है...'
                  : 'Submitting...'
                : isHi
                  ? 'ऑनबोर्डिंग आवेदन जमा करें'
                  : 'Submit Onboarding Application'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
