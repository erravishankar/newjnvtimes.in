'use client';

import { useState, useTransition } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { settlePayoutAction } from '../app/admin/payouts/actions';

export interface AdminPayoutRow {
  id: string;
  amount: number;
  affiliateId: string;
  commissionCount: number;
  method: string;
  referenceMasked: string;
  requestedAt: string;
  unresolvedAlertsCount: number;
}

interface AdminPayoutQueueProps {
  rows: AdminPayoutRow[];
}

export function AdminPayoutQueue({ rows }: AdminPayoutQueueProps) {
  const [utrMap, setUtrMap] = useState<Record<string, string>>({});
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [isPending, startTransition] = useTransition();

  const handleSettle = (row: AdminPayoutRow) => {
    const utrOrRef = (utrMap[row.id] || '').trim();
    const note = (noteMap[row.id] || '').trim();
    if (utrOrRef.length < 4) {
      setFeedback((p) => ({
        ...p,
        [row.id]: { ok: false, text: 'Enter a valid non-empty UTR / Bank Reference before settling.' }
      }));
      return;
    }

    const alertWarning =
      row.unresolvedAlertsCount > 0
        ? `\nWARNING: ${row.unresolvedAlertsCount} unresolved clawback/refund alert(s) exist for this payout!`
        : '';

    const confirmed = window.confirm(
      `Confirm settlement of ₹${row.amount} for payout ${row.id} (${row.referenceMasked}) with UTR "${utrOrRef}"?${alertWarning}`
    );
    if (!confirmed) return;

    startTransition(async () => {
      const res = await settlePayoutAction({
        payoutId: row.id,
        utrOrRef,
        note: note || undefined
      });
      if (!res.ok) {
        setFeedback((p) => ({
          ...p,
          [row.id]: { ok: false, text: `Settlement failed: ${res.reason} (HTTP ${res.httpStatus})` }
        }));
        return;
      }
      if (res.alreadyPaid) {
        setFeedback((p) => ({
          ...p,
          [row.id]: { ok: true, text: `Already paid (idempotent replay) — UTR: ${res.utrOrRef}` }
        }));
        return;
      }
      setFeedback((p) => ({
        ...p,
        [row.id]: {
          ok: true,
          text: `Settled ₹${res.settledAmount} — ${res.paidCommissionsCount} paid / ${res.skippedReversedCommissions} reversed skipped.`
        }
      }));
    });
  };

  if (rows.length === 0) {
    return (
      <section className="panel-card glass">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          No `pending_review` payouts in queue.
        </p>
      </section>
    );
  }

  return (
    <div className="grid gap-3">
      {rows.map((row) => {
        const msg = feedback[row.id];
        return (
          <article key={row.id} className="panel-card glass">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-base">₹{row.amount}</strong>
                <span className="badge badge-new text-[10px]">{row.id}</span>
                <span className="badge badge-neutral text-[10px]">{row.method}</span>
              </div>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Requested: {row.requestedAt}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-3 text-xs">
              <div className="modal-info-box">
                <span>Affiliate ID</span>
                <strong>{row.affiliateId}</strong>
              </div>
              <div className="modal-info-box">
                <span>Commissions</span>
                <strong>{row.commissionCount}</strong>
              </div>
              <div className="modal-info-box">
                <span>Masked Reference</span>
                <strong>{row.referenceMasked}</strong>
              </div>
            </div>

            {row.unresolvedAlertsCount > 0 && (
              <div
                className="flex items-center gap-2 rounded-lg p-2.5 text-xs"
                style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.35)' }}
              >
                <ShieldAlert size={15} style={{ color: '#ef4444', flexShrink: 0 }} />
                <span>
                  <strong>Clawback Guard:</strong> {row.unresolvedAlertsCount} unresolved `payoutAlerts` item(s) flagged for this payout ID — review refunds before settling!
                </span>
              </div>
            )}

            <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] items-end">
              <div className="field">
                <label className="field-label">UTR / Bank Reference *</label>
                <input
                  type="text"
                  className="control-input"
                  placeholder="e.g. 436512349876"
                  value={utrMap[row.id] || ''}
                  onChange={(e) => setUtrMap((p) => ({ ...p, [row.id]: e.target.value }))}
                />
              </div>
              <div className="field">
                <label className="field-label">Admin Note (optional)</label>
                <input
                  type="text"
                  className="control-input"
                  placeholder="UPI batch verified"
                  value={noteMap[row.id] || ''}
                  onChange={(e) => setNoteMap((p) => ({ ...p, [row.id]: e.target.value }))}
                />
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleSettle(row)}
                className="btn btn-primary btn-sm min-h-[44px]"
              >
                Settle Payout
              </button>
            </div>

            {msg && (
              <div
                className="inline-flex items-center gap-1.5 text-xs font-medium"
                style={{ color: msg.ok ? '#10b981' : '#ef4444' }}
              >
                {msg.ok ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                {msg.text}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
