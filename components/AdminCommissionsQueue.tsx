'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Unlock } from 'lucide-react';
import {
  markCommissionPaidAction,
  rejectHeldCommissionAction,
  releaseHeldCommissionAction,
  unlockEligibleCommissionsAction
} from '../app/admin/payouts/actions';

export interface AdminCommissionRow {
  txnid: string;
  affiliateUserId: string;
  refCode: string;
  commissionAmount: number;
  pendingClawbackForAffiliate: number;
  unlockAt: string;
  status: string;
  riskFlags: string[];
  payoutRef: string;
  paidAt: string;
  createdAt: string;
}

interface AdminCommissionsQueueProps {
  commissions: AdminCommissionRow[];
  statusFilter: string;
  kpis: {
    lockedTotal: number;
    pendingTotal: number;
    clawbacksPendingTotal: number;
    paidTotal: number;
  };
}

const FILTER_TABS = [
  { key: 'locked', label: 'Locked (Ready)' },
  { key: 'pending', label: 'Pending (7-Day Hold)' },
  { key: 'held_review', label: 'Held Review (Fraud)' },
  { key: 'paid', label: 'Paid' },
  { key: 'all', label: 'All' }
];

export function AdminCommissionsQueue({
  commissions,
  statusFilter,
  kpis
}: AdminCommissionsQueueProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [utrInputs, setUtrInputs] = useState<Record<string, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleMarkPaid = (txnid: string) => {
    const payoutRef = (utrInputs[txnid] || '').trim();
    const payoutNote = (noteInputs[txnid] || '').trim();
    if (!payoutRef) {
      setFeedback({ type: 'err', text: `Enter a UTR / payout reference for ${txnid}.` });
      return;
    }

    setBusyId(txnid);
    setFeedback(null);
    startTransition(async () => {
      const res = await markCommissionPaidAction(txnid, payoutRef, payoutNote);
      setBusyId(null);
      if (!res.ok) {
        setFeedback({ type: 'err', text: `Failed to mark ${txnid} paid: ${res.reason}` });
        return;
      }
      setFeedback({ type: 'ok', text: `Marked ${txnid} as paid (Ref: ${payoutRef}).` });
      router.refresh();
    });
  };

  const handleUnlockEligible = () => {
    setBusyId('__unlock__');
    setFeedback(null);
    startTransition(async () => {
      const res = await unlockEligibleCommissionsAction();
      setBusyId(null);
      if (!res.ok) {
        setFeedback({ type: 'err', text: `Unlock failed: ${res.reason}` });
        return;
      }
      setFeedback({
        type: 'ok',
        text: `Promoted ${res.unlockedCount ?? 0} eligible commissions from pending to locked.`
      });
      router.refresh();
    });
  };

  const handleReleaseHeld = (txnid: string) => {
    setBusyId(txnid);
    setFeedback(null);
    startTransition(async () => {
      const res = await releaseHeldCommissionAction(txnid);
      setBusyId(null);
      if (!res.ok) {
        setFeedback({ type: 'err', text: `Release failed: ${res.reason}` });
        return;
      }
      setFeedback({ type: 'ok', text: `Released ${txnid} from fraud review.` });
      router.refresh();
    });
  };

  const handleRejectHeld = (txnid: string) => {
    setBusyId(txnid);
    setFeedback(null);
    startTransition(async () => {
      const res = await rejectHeldCommissionAction(txnid);
      setBusyId(null);
      if (!res.ok) {
        setFeedback({ type: 'err', text: `Reject failed: ${res.reason}` });
        return;
      }
      setFeedback({ type: 'ok', text: `Rejected & reversed ${txnid}.` });
      router.refresh();
    });
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold">Commissions Ledger &amp; Clawback Deductions</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Review <code>affiliateCommissions</code>, promote 7-day unlocked entries, and mark <code>locked</code> payouts as <code>paid</code>.
          </p>
        </div>
        <button
          type="button"
          disabled={isPending && busyId === '__unlock__'}
          onClick={handleUnlockEligible}
          className="btn btn-ghost btn-sm inline-flex items-center gap-1.5"
        >
          <Unlock size={14} />
          <span>
            {isPending && busyId === '__unlock__'
              ? 'Unlocking...'
              : 'Unlock Eligible Pending'}
          </span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="panel-card glass">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Locked Ready-to-Pay
          </div>
          <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
            ₹{kpis.lockedTotal.toFixed(2)}
          </div>
        </div>
        <div className="panel-card glass">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Pending Hold
          </div>
          <div className="mt-1 text-2xl font-extrabold" style={{ color: '#FFB020' }}>
            ₹{kpis.pendingTotal.toFixed(2)}
          </div>
        </div>
        <div className="panel-card glass">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Clawbacks Pending
          </div>
          <div className="mt-1 text-2xl font-extrabold" style={{ color: '#f87171' }}>
            ₹{kpis.clawbacksPendingTotal.toFixed(2)}
          </div>
        </div>
        <div className="panel-card glass">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Total Paid Out
          </div>
          <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>
            ₹{kpis.paidTotal.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTER_TABS.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <Link
              key={tab.key}
              href={`/admin/payouts?status=${tab.key}`}
              className="rounded-full border px-4 py-1.5 text-xs font-semibold transition"
              style={{
                borderColor: active ? 'var(--border-glow)' : 'var(--border-subtle)',
                background: active ? 'var(--cyan-soft)' : 'var(--bg-chip)',
                color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
              }}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {feedback ? (
        <div
          className="rounded-xl border px-4 py-3 text-xs font-semibold"
          style={{
            borderColor: feedback.type === 'ok' ? 'var(--verified-border)' : '#f87171',
            background: feedback.type === 'ok' ? 'rgba(16,185,129,0.1)' : 'rgba(248,113,113,0.1)',
            color: feedback.type === 'ok' ? 'var(--verified)' : '#f87171'
          }}
        >
          {feedback.text}
        </div>
      ) : null}

      {commissions.length === 0 ? (
        <div className="panel-card glass">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            No commissions found for the selected filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {commissions.map((c) => {
            const isRowBusy = isPending && busyId === c.txnid;
            const netEstimate = Math.max(
              0,
              Number((c.commissionAmount - c.pendingClawbackForAffiliate).toFixed(2))
            );
            return (
              <article key={c.txnid} className="panel-card glass flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/payment/status?txnid=${encodeURIComponent(c.txnid)}`}
                        className="font-mono text-sm font-bold underline"
                        style={{ color: 'var(--cyan-text)' }}
                      >
                        {c.txnid}
                      </Link>
                      <span className="font-mono text-xs font-semibold">
                        {c.refCode || '—'}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                        style={{
                          background:
                            c.status === 'paid'
                              ? 'rgba(16,185,129,0.16)'
                              : c.status === 'locked'
                                ? 'var(--cyan-soft)'
                                : 'rgba(255,176,32,0.16)',
                          color:
                            c.status === 'paid'
                              ? 'var(--verified)'
                              : c.status === 'locked'
                                ? 'var(--cyan-text)'
                                : '#FFB020'
                        }}
                      >
                        {c.status}
                      </span>
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Affiliate UID: <code>{c.affiliateUserId || '—'}</code> · Commission:{' '}
                      <strong>₹{c.commissionAmount.toFixed(2)}</strong>
                      {c.pendingClawbackForAffiliate > 0 ? (
                        <span style={{ color: '#f87171' }}>
                          {' '}
                          · Pending Clawbacks: ₹{c.pendingClawbackForAffiliate.toFixed(2)} (Net: ₹{netEstimate.toFixed(2)})
                        </span>
                      ) : null}
                      {c.unlockAt ? ` · Unlock: ${c.unlockAt.slice(0, 10)}` : ''}
                    </div>
                    {c.riskFlags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {c.riskFlags.map((flag) => (
                          <span
                            key={flag}
                            className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                            style={{ background: 'rgba(248,113,113,0.16)', color: '#f87171' }}
                          >
                            {flag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {c.status === 'paid' && (c.payoutRef || c.paidAt) ? (
                      <div className="text-xs" style={{ color: 'var(--verified)' }}>
                        UTR / Ref: <code>{c.payoutRef || '—'}</code> · Paid: {c.paidAt.slice(0, 10)}
                      </div>
                    ) : null}
                  </div>

                  {c.status === 'held_review' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => handleReleaseHeld(c.txnid)}
                        className="btn btn-sm"
                        style={{ background: 'var(--verified)', color: '#04120b' }}
                      >
                        {isRowBusy ? 'Saving...' : 'Release'}
                      </button>
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => handleRejectHeld(c.txnid)}
                        className="btn btn-ghost btn-sm"
                        style={{ color: '#f87171', borderColor: '#f87171' }}
                      >
                        Reject Commission
                      </button>
                    </div>
                  ) : null}

                  {c.status === 'locked' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        placeholder="UTR / Payout Ref"
                        value={utrInputs[c.txnid] || ''}
                        onChange={(e) =>
                          setUtrInputs((prev) => ({ ...prev, [c.txnid]: e.target.value }))
                        }
                        maxLength={100}
                        className="w-40 rounded-lg border px-2.5 py-1.5 text-xs"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          background: 'var(--bg-chip)',
                          color: 'var(--text-main)'
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Optional note"
                        value={noteInputs[c.txnid] || ''}
                        onChange={(e) =>
                          setNoteInputs((prev) => ({ ...prev, [c.txnid]: e.target.value }))
                        }
                        maxLength={300}
                        className="w-36 rounded-lg border px-2.5 py-1.5 text-xs"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          background: 'var(--bg-chip)',
                          color: 'var(--text-main)'
                        }}
                      />
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => handleMarkPaid(c.txnid)}
                        className="btn btn-sm inline-flex items-center gap-1.5"
                        style={{ background: 'var(--verified)', color: '#04120b' }}
                      >
                        <CheckCircle2 size={14} />
                        <span>{isRowBusy ? 'Saving...' : 'Mark Paid'}</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
