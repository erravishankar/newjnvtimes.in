'use client';

import { useState, useTransition } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  resolveClawbackAlertAction,
  type ClawbackResolution
} from '../app/admin/clawbacks/actions';

export interface AdminClawbackRow {
  alertId: string;
  reversedAmount: number;
  commissionId: string;
  payoutId: string;
  previousStatus: string;
  refundId: string;
  createdAt: string;
}

interface AdminClawbackQueueProps {
  rows: AdminClawbackRow[];
}

export function AdminClawbackQueue({ rows }: AdminClawbackQueueProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [resMap, setResMap] = useState<Record<string, ClawbackResolution>>({});
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [isPending, startTransition] = useTransition();

  const handleResolve = (row: AdminClawbackRow) => {
    const resolution = resMap[row.alertId] || 'carry_forward_debit';
    const note = (noteMap[row.alertId] || '').trim();

    const ok = window.confirm(
      isHi
        ? `क्या आप अलर्ट ${row.alertId} (₹${row.reversedAmount}) को "${resolution}" के रूप में हल करना चाहते हैं?`
        : `Resolve clawback alert ${row.alertId} (₹${row.reversedAmount}) as "${resolution}"?`
    );
    if (!ok) return;

    startTransition(async () => {
      const res = await resolveClawbackAlertAction({
        alertId: row.alertId,
        resolution,
        resolutionNote: note || undefined
      });
      if (!res.ok) {
        setFeedback((p) => ({
          ...p,
          [row.alertId]: {
            ok: false,
            text: isHi ? `विफल: ${res.reason}` : `Failed: ${res.reason} (HTTP ${res.httpStatus})`
          }
        }));
        return;
      }
      if (res.alreadyResolved) {
        setFeedback((p) => ({
          ...p,
          [row.alertId]: {
            ok: true,
            text: isHi ? 'पहले ही हल किया जा चुका है।' : 'Already resolved (idempotent replay).'
          }
        }));
        return;
      }
      setFeedback((p) => ({
        ...p,
        [row.alertId]: {
          ok: true,
          text: res.debitCreated
            ? isHi
              ? `डेबिट लेजर affiliateClawbacks/${row.alertId}_debit बनाया गया।`
              : `Resolved — created affiliateClawbacks/${row.alertId}_debit.`
            : isHi
              ? `अलर्ट हल किया गया (${res.resolution})।`
              : `Resolved as ${res.resolution}.`
        }
      }));
    });
  };

  if (rows.length === 0) {
    return (
      <section className="panel-card glass">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {isHi
            ? 'कोई लंबित क्लॉबैक / भुगतान अलर्ट नहीं है।'
            : 'No unresolved clawback or payout alerts in queue.'}
        </p>
      </section>
    );
  }

  return (
    <div className="grid gap-3">
      {rows.map((row) => {
        const msg = feedback[row.alertId];
        return (
          <article key={row.alertId} className="panel-card glass">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <ShieldAlert size={16} style={{ color: '#f59e0b' }} />
                <strong className="text-base">₹{row.reversedAmount}</strong>
                <span className="badge badge-amber text-[10px]">{row.alertId}</span>
                <span className="badge badge-neutral text-[10px]">{row.previousStatus}</span>
              </div>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {row.createdAt}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-3 text-xs">
              <div className="modal-info-box">
                <span>Commission ID</span>
                <strong>{row.commissionId}</strong>
              </div>
              <div className="modal-info-box">
                <span>Payout ID</span>
                <strong>{row.payoutId}</strong>
              </div>
              <div className="modal-info-box">
                <span>Refund ID</span>
                <strong>{row.refundId}</strong>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-[220px_1fr_auto] items-end">
              <div className="field">
                <label className="field-label">{isHi ? 'समाधान' : 'Resolution'}</label>
                <select
                  className="control-select"
                  value={resMap[row.alertId] || 'carry_forward_debit'}
                  onChange={(e) =>
                    setResMap((p) => ({
                      ...p,
                      [row.alertId]: e.target.value as ClawbackResolution
                    }))
                  }
                >
                  <option value="carry_forward_debit">carry_forward_debit</option>
                  <option value="recovered_external">recovered_external</option>
                  <option value="waived">waived</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">{isHi ? 'ऑडिट नोट (वैकल्पिक)' : 'Audit Note (optional)'}</label>
                <input
                  type="text"
                  className="control-input"
                  placeholder={isHi ? 'विवरण लिखें' : 'Refund verified / note'}
                  value={noteMap[row.alertId] || ''}
                  onChange={(e) => setNoteMap((p) => ({ ...p, [row.alertId]: e.target.value }))}
                />
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleResolve(row)}
                className="btn btn-primary btn-sm min-h-[44px]"
              >
                {isHi ? 'हल करें' : 'Resolve Alert'}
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
