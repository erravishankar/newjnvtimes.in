'use client';

import { useState, useTransition } from 'react';
import { Check, CheckCircle2, Copy, Plus, Power, Trash2 } from 'lucide-react';
import {
  createCouponAction,
  deleteCouponAction,
  toggleCouponActiveAction
} from '../app/admin/coupons/actions';

export interface AdminCouponRow {
  code: string;
  active: boolean;
  isPublic?: boolean;
  type: 'percent' | 'flat';
  value: number;
  maxDiscount: number | null;
  minOrderAmount: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  applicableItemIds: string[];
  createdAt: string;
}

interface AdminCouponsClientProps {
  coupons: AdminCouponRow[];
  nowMs: number;
}

export function AdminCouponsClient({ coupons, nowMs }: AdminCouponsClientProps) {
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'flat'>('percent');
  const [valueInput, setValueInput] = useState('');
  const [maxDiscInput, setMaxDiscInput] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set('code', code.toUpperCase().replace(/[^A-Z0-9_-]/g, ''));

    startTransition(async () => {
      const res = await createCouponAction(formData);
      if (!res.ok) {
        setFeedback({ ok: false, text: `Error: ${res.reason} (HTTP ${res.httpStatus})` });
        return;
      }
      setFeedback({ ok: true, text: `Coupon ${res.code} created and active.` });
      setCode('');
      setValueInput('');
      setMaxDiscInput('');
      form.reset();
    });
  };

  const handleDelete = (row: AdminCouponRow) => {
    if (typeof window !== 'undefined' && !window.confirm(`Delete coupon ${row.code}?`)) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteCouponAction(row.code);
      if (!res.ok) {
        setFeedback({ ok: false, text: `Delete failed for ${row.code}: ${res.reason}` });
        return;
      }
      setFeedback({ ok: true, text: `Coupon ${res.code} deleted.` });
    });
  };

  const handleCopy = async (cpnCode: string) => {
    try {
      await navigator.clipboard.writeText(cpnCode);
      setCopiedCode(cpnCode);
      setTimeout(() => setCopiedCode((c) => (c === cpnCode ? '' : c)), 1500);
    } catch {
      // ignore
    }
  };

  const handleToggle = (row: AdminCouponRow) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleCouponActiveAction(row.code, !row.active);
      if (!res.ok) {
        setFeedback({ ok: false, text: `Toggle failed for ${row.code}: ${res.reason}` });
        return;
      }
      setFeedback({
        ok: true,
        text: `Coupon ${res.code} is now ${res.active ? 'ACTIVE' : 'DISABLED'}.`
      });
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Create Coupon Form */}
      <form onSubmit={handleCreate} className="panel-card glass" style={{ gap: 14 }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold inline-flex items-center gap-2">
            <Plus size={16} style={{ color: 'var(--cyan-text)' }} />
            Create New Coupon
          </h2>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setCode('JNV50');
                setType('flat');
                setValueInput('50');
                setMaxDiscInput('');
                setIsPublic(true);
              }}
              className="btn btn-ghost btn-sm"
            >
              Preset: JNV50 (₹50)
            </button>
            <button
              type="button"
              onClick={() => {
                setCode('WELCOME20');
                setType('percent');
                setValueInput('20');
                setMaxDiscInput('150');
                setIsPublic(true);
              }}
              className="btn btn-ghost btn-sm"
            >
              Preset: WELCOME20 (20%)
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="field">
            <label className="field-label" htmlFor="cpn-code">Code (A-Z, 0-9, _ or -, 3–24)</label>
            <input
              id="cpn-code"
              name="code"
              type="text"
              required
              placeholder="SAVE20"
              className="control-input min-h-[44px]"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24))}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="cpn-type">Discount Type</label>
            <select
              id="cpn-type"
              name="type"
              className="control-input min-h-[44px]"
              value={type}
              onChange={(e) => setType(e.target.value === 'flat' ? 'flat' : 'percent')}
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (₹)</option>
            </select>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="cpn-value">
              Value ({type === 'percent' ? '%' : '₹'})
            </label>
            <input
              id="cpn-value"
              name="value"
              type="number"
              step="0.01"
              min="0.01"
              max={type === 'percent' ? '100' : undefined}
              required
              placeholder={type === 'percent' ? '20' : '100'}
              className="control-input min-h-[44px]"
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
            />
          </div>

          {type === 'percent' && (
            <div className="field">
              <label className="field-label" htmlFor="cpn-max-disc">Max Discount (₹, optional)</label>
              <input
                id="cpn-max-disc"
                name="maxDiscount"
                type="number"
                step="0.01"
                min="0"
                placeholder="200"
                className="control-input min-h-[44px]"
                value={maxDiscInput}
                onChange={(e) => setMaxDiscInput(e.target.value)}
              />
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="cpn-min-order">Min Order Amount (₹, optional)</label>
            <input
              id="cpn-min-order"
              name="minOrderAmount"
              type="number"
              step="0.01"
              min="0"
              placeholder="499"
              className="control-input min-h-[44px]"
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="cpn-max-uses">Max Uses (optional)</label>
            <input
              id="cpn-max-uses"
              name="maxUses"
              type="number"
              min="1"
              placeholder="100"
              className="control-input min-h-[44px]"
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="cpn-expiry">Expires At (optional)</label>
            <input
              id="cpn-expiry"
              name="expiresAt"
              type="date"
              className="control-input min-h-[44px]"
            />
          </div>

          <div className="field sm:col-span-2">
            <label className="field-label" htmlFor="cpn-items">
              Applicable Item IDs (comma-separated, blank = all courses)
            </label>
            <input
              id="cpn-items"
              name="applicableItemIds"
              type="text"
              placeholder="jnvst-class-6, jnvst-class-9"
              className="control-input min-h-[44px]"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            name="isPublic"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          <span>Show as clickable &ldquo;Tap to Apply&rdquo; promo chip on Checkout</span>
        </label>

        {feedback && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-xs"
            style={{ color: feedback.ok ? '#10b981' : '#f87171' }}
          >
            {feedback.ok && <CheckCircle2 size={14} />}
            {feedback.text}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="btn btn-primary btn-sm min-h-[44px] w-fit disabled:opacity-50"
        >
          {isPending ? 'Saving…' : 'Create Coupon'}
        </button>
      </form>

      {/* Coupons Table */}
      <section className="panel-card glass overflow-x-auto">
        <h2 className="text-base font-bold mb-2">All Coupons</h2>
        {coupons.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            No coupons created yet.
          </p>
        ) : (
          <table className="w-full text-left text-xs" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th className="py-2 pr-3">CODE</th>
                <th className="py-2 pr-3">Discount</th>
                <th className="py-2 pr-3">Usage</th>
                <th className="py-2 pr-3">Min Order</th>
                <th className="py-2 pr-3">Items</th>
                <th className="py-2 pr-3">Expires</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Actions</th>
                <th className="py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => {
                const isExpired = c.expiresAt ? Date.parse(c.expiresAt) < nowMs : false;
                const discountLabel =
                  c.type === 'percent'
                    ? `${c.value}% off${c.maxDiscount !== null ? ` (max ₹${c.maxDiscount})` : ''}`
                    : `₹${c.value} flat`;

                return (
                  <tr key={c.code} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td className="py-3 pr-3 font-mono font-bold whitespace-nowrap">{c.code}</td>
                    <td className="py-3 pr-3 whitespace-nowrap">{discountLabel}</td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {c.usedCount} / {c.maxUses !== null ? c.maxUses : '∞'}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {c.minOrderAmount !== null ? `₹${c.minOrderAmount}` : '—'}
                    </td>
                    <td className="py-3 pr-3">
                      {c.applicableItemIds.length > 0 ? c.applicableItemIds.join(', ') : 'All'}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {c.expiresAt ? c.expiresAt.slice(0, 10) : 'Never'}
                      {isExpired && (
                        <span className="badge badge-amber text-[10px] ml-2">Expired</span>
                      )}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggle(c)}
                        className={`btn btn-sm min-h-[40px] ${c.active ? 'btn-primary' : 'btn-ghost'}`}
                      >
                        <Power size={12} />
                        {c.active ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopy(c.code)}
                          className="btn btn-ghost btn-sm min-h-[38px]"
                          aria-label={`Copy ${c.code}`}
                        >
                          {copiedCode === c.code ? <Check size={13} /> : <Copy size={13} />}
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(c)}
                          className="btn btn-ghost btn-sm min-h-[38px]"
                          style={{ color: '#f87171' }}
                          aria-label={`Delete ${c.code}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                      {c.createdAt ? c.createdAt.slice(0, 10) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
