'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, ShieldCheck, Wallet } from 'lucide-react';
import { useAuth } from './AuthProvider';

interface AffiliateWithdrawCardProps {
  affiliateId: string;
  approvedBalance: number;
  pendingClawbacksTotal: number;
  minThreshold: number;
  payoutRefMasked: string;
}

const ERROR_MESSAGES: Record<string, string> = {
  affiliate_not_found: 'Affiliate profile not found.',
  affiliate_inactive: 'Your affiliate account is currently inactive or suspended.',
  no_approved_commissions: 'No unlocked/approved commissions are ready for withdrawal yet.',
  below_threshold: 'Net withdrawable balance is below the minimum ₹500 threshold.'
};

export function AffiliateWithdrawCard({
  affiliateId,
  approvedBalance,
  pendingClawbacksTotal,
  minThreshold,
  payoutRefMasked
}: AffiliateWithdrawCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const netWithdrawable = Math.max(0, Number((approvedBalance - pendingClawbacksTotal).toFixed(2)));
  const eligible = netWithdrawable >= minThreshold && approvedBalance > 0;

  const handleWithdraw = async () => {
    setError('');
    setSuccessMsg('');
    if (!user) {
      setError('Please sign in to request a payout.');
      return;
    }
    setBusy(true);
    try {
      const idToken = await user.getIdToken();
      const today = new Date().toISOString().slice(0, 10);
      const res = await fetch('/api/affiliate/payout-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({
          affiliateId,
          idempotencyKey: `po_${affiliateId}_${today}`
        })
      });
      const json = (await res.json()) as {
        ok?: boolean;
        payoutId?: string;
        amount?: number;
        alreadyExists?: boolean;
        reason?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        const msg = json.reason
          ? ERROR_MESSAGES[json.reason] || json.reason
          : json.error || 'Could not submit payout request.';
        setError(msg);
        setBusy(false);
        return;
      }
      setSuccessMsg(
        json.alreadyExists
          ? `Payout request ${json.payoutId} is already queued for review (₹${Number(json.amount || netWithdrawable).toFixed(2)}).`
          : `Payout request ${json.payoutId} submitted for ₹${Number(json.amount || netWithdrawable).toFixed(2)}! Admin will settle via UTR shortly.`
      );
      router.refresh();
    } catch {
      setError('Network error while submitting payout request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel-card glass flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wallet size={18} style={{ color: 'var(--cyan-text)' }} />
          <h2 className="text-lg font-extrabold">Withdraw Earnings</h2>
        </div>
        <span className="badge badge-new text-[10px]">
          Min Threshold: ₹{minThreshold.toFixed(0)} · Dest: {payoutRefMasked || 'Configured UPI/Bank'}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
          <span className="block" style={{ color: 'var(--text-muted)' }}>
            Approved Gross
          </span>
          <strong className="text-base" style={{ color: 'var(--cyan-text)' }}>
            ₹{approvedBalance.toFixed(2)}
          </strong>
        </div>
        <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
          <span className="block" style={{ color: 'var(--text-muted)' }}>
            Open Clawbacks
          </span>
          <strong className="text-base" style={{ color: pendingClawbacksTotal > 0 ? '#f87171' : 'var(--verified)' }}>
            −₹{pendingClawbacksTotal.toFixed(2)}
          </strong>
        </div>
        <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
          <span className="block" style={{ color: 'var(--text-muted)' }}>
            Net Withdrawable
          </span>
          <strong className="text-base" style={{ color: 'var(--verified)' }}>
            ₹{netWithdrawable.toFixed(2)}
          </strong>
        </div>
      </div>

      {error ? (
        <p role="alert" className="form-status err">
          {error}
        </p>
      ) : null}
      {successMsg ? (
        <p role="status" className="form-status ok inline-flex items-center gap-1.5">
          <CheckCircle2 size={14} /> {successMsg}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <ShieldCheck size={13} style={{ color: 'var(--verified)' }} />
          Atomic Firestore transaction · 7-day refund lock · Idempotent payout ID
        </span>
        <button
          type="button"
          onClick={handleWithdraw}
          disabled={busy || !eligible}
          className="btn btn-primary btn-sm min-h-[42px] disabled:opacity-50"
        >
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Wallet size={15} />}
          <span>
            {busy
              ? 'Submitting Payout…'
              : eligible
                ? `Request Payout (₹${netWithdrawable.toFixed(2)})`
                : `Need ₹${Math.max(0, minThreshold - netWithdrawable).toFixed(0)} more to withdraw`}
          </span>
        </button>
      </div>
    </section>
  );
}
