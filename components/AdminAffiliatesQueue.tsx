'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, PauseCircle, PlayCircle, XCircle } from 'lucide-react';
import { approveAffiliateAction, toggleAffiliateActiveAction } from '../app/admin/affiliates/actions';
import { rejectAffiliateApplicationAction } from '../app/admin/affiliates/reject-action';

export interface AdminAffiliateAppRow {
  id: string;
  userId: string;
  applicantName: string;
  requestedCode: string;
  assignedCode: string;
  affiliateId: string;
  payoutMethod: string;
  payoutRefMasked: string;
  promotionUrl: string;
  status: string;
  commissionRate: number | null;
  affiliateActive: boolean | null;
  rejectionReasonNote: string;
  createdAt: string;
}

interface AdminAffiliatesQueueProps {
  apps: AdminAffiliateAppRow[];
  statusFilter: string;
  counts: {
    pending: number;
    approved: number;
    rejected: number;
  };
}

const FILTER_TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' }
];

const REJECT_REASONS = [
  { value: 'invalid_payout_details', label: 'Invalid Payout Details' },
  { value: 'code_unavailable', label: 'Code Unavailable' },
  { value: 'low_reach_or_spam', label: 'Low Reach / Spam Risk' },
  { value: 'policy_violation', label: 'Policy Violation' },
  { value: 'other', label: 'Other' }
];

export function AdminAffiliatesQueue({
  apps,
  statusFilter,
  counts
}: AdminAffiliatesQueueProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [rateInputs, setRateInputs] = useState<Record<string, string>>({});
  const [rejectOpenId, setRejectOpenId] = useState<string | null>(null);
  const [rejectCode, setRejectCode] = useState('invalid_payout_details');
  const [rejectNote, setRejectNote] = useState('');

  const handleApprove = (app: AdminAffiliateAppRow) => {
    const rawPct = rateInputs[app.id] ?? '20';
    const pct = Number(rawPct);
    if (!Number.isFinite(pct) || pct < 1 || pct > 50) {
      setFeedback({ type: 'err', text: 'Commission rate must be between 1% and 50%.' });
      return;
    }

    setBusyId(app.id);
    setFeedback(null);
    startTransition(async () => {
      const res = await approveAffiliateAction({
        applicationId: app.id,
        commissionRate: Number((pct / 100).toFixed(4))
      });
      setBusyId(null);
      if (!res.ok) {
        setFeedback({ type: 'err', text: `Approval failed: ${res.reason}` });
        return;
      }
      setFeedback({
        type: 'ok',
        text: `Approved ${res.code} at ${Math.round(res.commissionRate * 100)}% commission.`
      });
      router.refresh();
    });
  };

  const handleReject = (app: AdminAffiliateAppRow) => {
    const trimmed = rejectNote.trim();
    if (trimmed.length < 5) {
      setFeedback({ type: 'err', text: 'Rejection note must be at least 5 characters.' });
      return;
    }

    setBusyId(app.id);
    setFeedback(null);
    startTransition(async () => {
      const res = await rejectAffiliateApplicationAction({
        applicationId: app.id,
        reasonCode: rejectCode,
        reasonNote: trimmed
      });
      setBusyId(null);
      if (!res.ok) {
        setFeedback({ type: 'err', text: `Rejection failed: ${res.reason}` });
        return;
      }
      setRejectOpenId(null);
      setRejectNote('');
      setFeedback({ type: 'ok', text: `Rejected application ${app.requestedCode}.` });
      router.refresh();
    });
  };

  const handleToggleActive = (app: AdminAffiliateAppRow) => {
    if (!app.affiliateId) return;
    const nextActive = app.affiliateActive === false;
    setBusyId(app.id);
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleAffiliateActiveAction({
        affiliateId: app.affiliateId,
        nextActive
      });
      setBusyId(null);
      if (!res.ok) {
        setFeedback({ type: 'err', text: `Update failed: ${res.reason}` });
        return;
      }
      setFeedback({
        type: 'ok',
        text: nextActive
          ? `Reactivated affiliate ${app.assignedCode || app.requestedCode}.`
          : `Suspended affiliate ${app.assignedCode || app.requestedCode}.`
      });
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Summary KPI Row */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="panel-card glass">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Pending Applications
          </div>
          <div className="mt-1 text-2xl font-extrabold" style={{ color: '#FFB020' }}>
            {counts.pending}
          </div>
        </div>
        <div className="panel-card glass">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Approved Affiliates
          </div>
          <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>
            {counts.approved}
          </div>
        </div>
        <div className="panel-card glass">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Rejected / Suspended
          </div>
          <div className="mt-1 text-2xl font-extrabold" style={{ color: '#f87171' }}>
            {counts.rejected}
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
              href={`/admin/affiliates?status=${tab.key}`}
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

      {/* Applications List */}
      {apps.length === 0 ? (
        <section className="panel-card glass">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            No affiliate applications match the selected filter.
          </p>
        </section>
      ) : (
        <div className="grid gap-3">
          {apps.map((app) => {
            const isRowBusy = isPending && busyId === app.id;
            const rateValue = rateInputs[app.id] ?? (app.commissionRate !== null ? String(Math.round(app.commissionRate * 100)) : '20');
            const isSuspended = app.status === 'approved' && app.affiliateActive === false;
            return (
              <article key={app.id} className="panel-card glass flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="font-mono text-base" style={{ color: 'var(--cyan-text)' }}>
                        {app.assignedCode || app.requestedCode}
                      </strong>
                      <span className="text-xs font-semibold">
                        {app.applicantName || 'Applicant'}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                        style={{
                          background:
                            app.status === 'approved' && !isSuspended
                              ? 'rgba(16,185,129,0.16)'
                              : app.status === 'rejected' || isSuspended
                                ? 'rgba(248,113,113,0.16)'
                                : 'rgba(255,176,32,0.16)',
                          color:
                            app.status === 'approved' && !isSuspended
                              ? 'var(--verified)'
                              : app.status === 'rejected' || isSuspended
                                ? '#f87171'
                                : '#FFB020'
                        }}
                      >
                        {isSuspended ? 'suspended' : app.status}
                      </span>
                    </div>

                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      User: <code>{app.userId || '—'}</code> · {app.payoutMethod.toUpperCase()} ({app.payoutRefMasked})
                      {app.commissionRate !== null ? ` · Rate: ${Math.round(app.commissionRate * 100)}%` : ''}
                      {app.createdAt ? ` · ${app.createdAt.slice(0, 10)}` : ''}
                    </div>

                    {app.promotionUrl && app.promotionUrl.startsWith('https://') ? (
                      <div className="text-xs">
                        Channel:{' '}
                        <a
                          href={app.promotionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                          style={{ color: 'var(--cyan-text)' }}
                        >
                          {app.promotionUrl}
                        </a>
                      </div>
                    ) : null}

                    {app.rejectionReasonNote ? (
                      <div className="text-xs" style={{ color: '#f87171' }}>
                        Rejection Note: {app.rejectionReasonNote}
                      </div>
                    ) : null}
                  </div>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    {app.status === 'pending_review' ? (
                      <>
                        <label className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                          <span>Rate %</span>
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={rateValue}
                            onChange={(e) =>
                              setRateInputs((prev) => ({ ...prev, [app.id]: e.target.value }))
                            }
                            className="w-16 rounded-lg border px-2 py-1 text-xs"
                            style={{
                              borderColor: 'var(--border-subtle)',
                              background: 'var(--bg-chip)',
                              color: 'var(--text-main)'
                            }}
                          />
                        </label>

                        <button
                          type="button"
                          disabled={isRowBusy}
                          onClick={() => handleApprove(app)}
                          className="btn btn-sm inline-flex items-center gap-1.5"
                          style={{ background: 'var(--verified)', color: '#04120b' }}
                        >
                          <CheckCircle2 size={14} />
                          <span>{isRowBusy ? 'Saving...' : 'Approve'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isRowBusy}
                          onClick={() =>
                            setRejectOpenId((prev) => (prev === app.id ? null : app.id))
                          }
                          className="btn btn-ghost btn-sm inline-flex items-center gap-1.5"
                          style={{ color: '#f87171', borderColor: '#f87171' }}
                        >
                          <XCircle size={14} />
                          <span>Reject</span>
                        </button>
                      </>
                    ) : null}

                    {app.status === 'approved' && app.affiliateId ? (
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => handleToggleActive(app)}
                        className="btn btn-ghost btn-sm inline-flex items-center gap-1.5"
                        style={{
                          color: isSuspended ? 'var(--verified)' : '#FFB020',
                          borderColor: isSuspended ? 'var(--verified-border)' : '#FFB020'
                        }}
                      >
                        {isSuspended ? <PlayCircle size={14} /> : <PauseCircle size={14} />}
                        <span>
                          {isRowBusy
                            ? 'Updating...'
                            : isSuspended
                              ? 'Reactivate'
                              : 'Suspend'}
                        </span>
                      </button>
                    ) : null}
                  </div>
                </div>

                {rejectOpenId === app.id ? (
                  <div
                    className="flex flex-wrap items-center gap-2 rounded-xl border p-3"
                    style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                  >
                    <select
                      value={rejectCode}
                      onChange={(e) => setRejectCode(e.target.value)}
                      className="rounded-lg border px-2.5 py-1.5 text-xs"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        background: 'var(--bg-modal)',
                        color: 'var(--text-main)'
                      }}
                    >
                      {REJECT_REASONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Rejection reason (min 5 chars)..."
                      value={rejectNote}
                      onChange={(e) => setRejectNote(e.target.value)}
                      maxLength={300}
                      className="min-w-[220px] flex-1 rounded-lg border px-3 py-1.5 text-xs"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        background: 'var(--bg-modal)',
                        color: 'var(--text-main)'
                      }}
                    />
                    <button
                      type="button"
                      disabled={isRowBusy}
                      onClick={() => handleReject(app)}
                      className="btn btn-sm"
                      style={{ background: '#f87171', color: '#1b0505' }}
                    >
                      Confirm Reject
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
