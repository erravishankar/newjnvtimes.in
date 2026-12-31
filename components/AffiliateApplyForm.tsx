'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Copy, Send } from 'lucide-react';
import { submitAffiliateApplicationAction } from '../app/affiliate/actions';

const CHANNEL_TYPES = [
  'YouTube',
  'Telegram',
  'Instagram',
  'Blog/Website',
  'WhatsApp Group',
  'Coaching/School',
  'Other'
] as const;

export function AffiliateApplyForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [fullName, setFullName] = useState('');
  const [preferredRefCode, setPreferredRefCode] = useState('');
  const [channelType, setChannelType] = useState<(typeof CHANNEL_TYPES)[number]>('YouTube');
  const [channelUrl, setChannelUrl] = useState('');
  const [audienceSize, setAudienceSize] = useState('');
  const [promotionPlan, setPromotionPlan] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const cleanCode = preferredRefCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
  const previewUrl = `https://jnvtimes.in/?ref=${cleanCode || 'YOURCODE'}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[A-Z0-9]{4,16}$/.test(cleanCode)) {
      setError('Referral code must be 4–16 letters or numbers (e.g., RAVI2026).');
      return;
    }
    if (!channelUrl.trim().startsWith('https://')) {
      setError('Channel URL must start with https://');
      return;
    }
    if (promotionPlan.trim().length < 10) {
      setError('Please describe how you will share JNVTimes courses/roadmaps (min 10 chars).');
      return;
    }
    if (!agreeTerms) {
      setError('Please agree to the affiliate fair-play terms before submitting.');
      return;
    }

    startTransition(async () => {
      const res = await submitAffiliateApplicationAction({
        fullName: fullName.trim(),
        preferredRefCode: cleanCode,
        channelType,
        channelUrl: channelUrl.trim(),
        audienceSize: audienceSize.trim(),
        promotionPlan: promotionPlan.trim(),
        agreeTerms
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setSubmittedCode(res.refCode);
      router.refresh();
    });
  };

  if (submittedCode) {
    return (
      <section className="panel-card glass flex flex-col gap-3">
        <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--verified)' }}>
          <CheckCircle2 size={18} />
          <span>Application submitted! Your code is under admin review.</span>
        </div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Requested Referral Code: <strong className="font-mono">{submittedCode}</strong>. Once an
          admin approves your application, your referral link{' '}
          <code style={{ color: 'var(--cyan-text)' }}>
            https://jnvtimes.in/?ref={submittedCode}
          </code>{' '}
          will be activated automatically.
        </p>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="panel-card glass flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-extrabold">Apply to the Affiliate Program</h2>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Submit your details for admin review. Approved partners earn commissions on verified course enrollments.
        </p>
      </div>

      {error ? (
        <div
          className="rounded-xl border px-4 py-2.5 text-xs font-semibold"
          style={{
            borderColor: '#f87171',
            background: 'rgba(248,113,113,0.1)',
            color: '#f87171'
          }}
        >
          {error}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-semibold">
          <span>Full Name *</span>
          <input
            type="text"
            required
            maxLength={80}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Ravi Shankar"
            className="rounded-xl border px-3 py-2 text-sm"
            style={{
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-chip)',
              color: 'var(--text-main)'
            }}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold">
          <span>Preferred Referral Code (4–16 alphanumeric) *</span>
          <input
            type="text"
            required
            maxLength={16}
            value={cleanCode}
            onChange={(e) => setPreferredRefCode(e.target.value)}
            placeholder="RAVI2026"
            className="rounded-xl border px-3 py-2 font-mono text-sm uppercase"
            style={{
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-chip)',
              color: 'var(--cyan-text)'
            }}
          />
        </label>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs"
        style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
      >
        <span style={{ color: 'var(--text-muted)' }}>
          Future Referral Link Preview:{' '}
          <code style={{ color: 'var(--cyan-text)' }}>{previewUrl}</code>
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(previewUrl).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center gap-1 font-semibold"
          style={{ color: 'var(--cyan-text)' }}
        >
          <Copy size={13} />
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs font-semibold">
          <span>Channel Type *</span>
          <select
            value={channelType}
            onChange={(e) => setChannelType(e.target.value as (typeof CHANNEL_TYPES)[number])}
            className="rounded-xl border px-3 py-2 text-sm"
            style={{
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-chip)',
              color: 'var(--text-main)'
            }}
          >
            {CHANNEL_TYPES.map((ct) => (
              <option key={ct} value={ct}>
                {ct}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold sm:col-span-2">
          <span>Channel / Website URL (https://) *</span>
          <input
            type="url"
            required
            maxLength={300}
            value={channelUrl}
            onChange={(e) => setChannelUrl(e.target.value)}
            placeholder="https://youtube.com/@yourchannel"
            className="rounded-xl border px-3 py-2 text-sm"
            style={{
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-chip)',
              color: 'var(--text-main)'
            }}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-xs font-semibold">
        <span>Audience Size (optional)</span>
        <input
          type="text"
          maxLength={60}
          value={audienceSize}
          onChange={(e) => setAudienceSize(e.target.value)}
          placeholder="e.g., 1,000 - 10,000"
          className="rounded-xl border px-3 py-2 text-sm"
          style={{
            borderColor: 'var(--border-subtle)',
            background: 'var(--bg-chip)',
            color: 'var(--text-main)'
          }}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold">
        <span>How will you share jnvtimes.in courses &amp; roadmaps? * (max 400 chars)</span>
        <textarea
          required
          rows={3}
          maxLength={400}
          value={promotionPlan}
          onChange={(e) => setPromotionPlan(e.target.value)}
          placeholder="Describe your JNVST/exam prep audience and how you plan to share study roadmaps and courses..."
          className="rounded-xl border px-3 py-2 text-sm"
          style={{
            borderColor: 'var(--border-subtle)',
            background: 'var(--bg-chip)',
            color: 'var(--text-main)'
          }}
        />
      </label>

      <label className="flex items-start gap-2.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <input
          type="checkbox"
          checked={agreeTerms}
          onChange={(e) => setAgreeTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4"
        />
        <span>
          I confirm there will be no self-referrals, spam, or misleading ads, and I agree to the{' '}
          <a href="/affiliate/terms" className="underline" style={{ color: 'var(--cyan-text)' }}>
            Affiliate Program Terms
          </a>
          .
        </span>
      </label>

      <div>
        <button
          type="submit"
          disabled={isPending}
          className="btn btn-primary btn-sm inline-flex items-center gap-2"
        >
          <Send size={14} />
          <span>{isPending ? 'Submitting...' : 'Submit Affiliate Application'}</span>
        </button>
      </div>
    </form>
  );
}
