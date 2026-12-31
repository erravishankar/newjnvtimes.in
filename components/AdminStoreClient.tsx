'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Power, Trash2 } from 'lucide-react';
import type { NavodayanMerchItem } from '../data/navodayanMerch';
import { PartnerProductCsvImport } from './PartnerProductCsvImport';
import {
  deletePartnerProductAction,
  togglePartnerProductActiveAction,
  upsertPartnerProductAction
} from '../app/admin/store/actions';

export function AdminStoreClient({ items }: { items: NavodayanMerchItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    const form = e.currentTarget;
    const fd = new FormData(form);

    startTransition(async () => {
      const res = await upsertPartnerProductAction(fd);
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error || 'Save failed.' });
        return;
      }
      setFeedback({ ok: true, text: `Saved partner product "${res.id}".` });
      form.reset();
      router.refresh();
    });
  };

  const handleToggle = (item: NavodayanMerchItem) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await togglePartnerProductActiveAction(item.id, !item.active);
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error || 'Toggle failed.' });
        return;
      }
      setFeedback({
        ok: true,
        text: `${item.id} is now ${!item.active ? 'ACTIVE' : 'PAUSED'}.`
      });
      router.refresh();
    });
  };

  const handleDelete = (item: NavodayanMerchItem) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deletePartnerProductAction(item.id);
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error || 'Delete failed.' });
        return;
      }
      setFeedback({ ok: true, text: `Archived ${item.id}.` });
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PartnerProductCsvImport />
      <form onSubmit={handleSubmit} className="panel-card glass flex flex-col gap-3">
        <h2 className="inline-flex items-center gap-2 text-base font-bold">
          <Plus size={16} style={{ color: 'var(--cyan-text)' }} />
          Add / Update Partner Store Product
        </h2>

        {feedback ? (
          <div
            className="rounded-xl border px-3 py-2 text-xs font-semibold"
            style={{
              borderColor: feedback.ok ? 'var(--verified-border)' : '#f87171',
              background: feedback.ok ? 'rgba(16,185,129,0.1)' : 'rgba(248,113,113,0.1)',
              color: feedback.ok ? 'var(--verified)' : '#f87171'
            }}
          >
            {feedback.text}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input name="id" required placeholder="Slug / ID (e.g., jnv-navy-tee)" className="control-input min-h-[42px]" />
          <input name="title" required placeholder="Product Title *" className="control-input min-h-[42px]" />
          <input name="designTag" defaultValue="JNV Proud" placeholder="Design Tag" className="control-input min-h-[42px]" />

          <select name="category" className="control-input min-h-[42px]">
            <option value="t-shirts">T-Shirts</option>
            <option value="hoodies">Hoodies</option>
            <option value="gifts">Gifts &amp; Mugs</option>
            <option value="accessories">Accessories</option>
            <option value="books">Books</option>
          </select>

          <select name="platform" className="control-input min-h-[42px]">
            <option value="Amazon">Amazon</option>
            <option value="Flipkart">Flipkart</option>
            <option value="Meesho">Meesho</option>
            <option value="Other">Other</option>
          </select>

          <div className="grid grid-cols-2 gap-2">
            <input name="priceInr" type="number" required min="1" placeholder="Price ₹" className="control-input min-h-[42px]" />
            <input name="mrpInr" type="number" min="1" placeholder="MRP ₹" className="control-input min-h-[42px]" />
          </div>

          <input
            name="affiliateUrl"
            type="url"
            required
            placeholder="https://www.amazon.in/dp/..."
            className="control-input min-h-[42px] sm:col-span-2"
          />
          <input
            name="imageUrl"
            type="url"
            defaultValue="https://jnvtimes.in/assets/og-image.svg"
            placeholder="https://... image URL"
            className="control-input min-h-[42px]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs">
            <input type="checkbox" name="featured" className="h-4 w-4" />
            <span>Featured on Store</span>
          </label>
          <button type="submit" disabled={isPending} className="btn btn-primary btn-sm">
            {isPending ? 'Saving...' : 'Save Partner Product'}
          </button>
        </div>
      </form>

      {/* Product List */}
      <div className="grid gap-3">
        {items.map((item) => (
          <article key={item.id} className="panel-card glass flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-sm">{item.title}</strong>
                <span className="badge badge-new text-[10px]">{item.platform}</span>
                <span className={`badge text-[10px] ${item.active ? 'badge-verified' : 'badge-neutral'}`}>
                  {item.active ? 'ACTIVE' : 'PAUSED'}
                </span>
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                <code>{item.id}</code> · {item.category} · ₹{item.priceInr} (MRP ₹{item.mrpInr}) ·{' '}
                <strong style={{ color: 'var(--cyan-text)' }}>{item.clickCount} clicks</strong>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleToggle(item)}
                className="btn btn-ghost btn-sm inline-flex items-center gap-1"
              >
                <Power size={13} />
                <span>{item.active ? 'Pause' : 'Activate'}</span>
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDelete(item)}
                className="btn btn-ghost btn-sm inline-flex items-center gap-1"
                style={{ color: '#f87171' }}
              >
                <Trash2 size={13} />
                <span>Archive</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
