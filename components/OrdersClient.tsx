'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle
} from 'lucide-react';
import { OrderReceiptActions } from './OrderReceiptActions';

export type OrderStatus = 'paid' | 'pending' | 'failed' | 'refunded' | 'partially_refunded';
export type FilterKey = 'all' | OrderStatus;

export interface OrderLineItemSnapshot {
  itemId: string;
  itemType: 'course' | 'product';
  title: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface BuyerOrderRow {
  txnid: string;
  payuMihpayid: string;
  itemId: string;
  itemTitle: string;
  items: OrderLineItemSnapshot[];
  hasPhysicalItems: boolean;
  shippingCityPin: string | null;
  originalAmount: number;
  amount: number;
  discountAmount: number;
  refundedAmount: number;
  couponCode: string | null;
  paymentMode: string;
  status: OrderStatus;
  createdAt: string;
}

const FILTER_PILLS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'paid', label: 'Paid' },
  { key: 'pending', label: 'Pending' },
  { key: 'failed', label: 'Failed' },
  { key: 'refunded', label: 'Refunded' },
  { key: 'partially_refunded', label: 'Partially Refunded' }
];

function statusBadgeClass(status: OrderStatus): string {
  if (status === 'paid') return 'badge-verified';
  if (status === 'pending' || status === 'partially_refunded') return 'badge-amber';
  return 'badge-neutral';
}

function StatusIcon({ status }: { status: OrderStatus }) {
  if (status === 'paid') return <CheckCircle2 size={14} style={{ color: 'var(--verified)' }} />;
  if (status === 'pending') return <Clock size={14} style={{ color: '#FFB020' }} />;
  if (status === 'refunded' || status === 'partially_refunded') {
    return <RefreshCw size={14} style={{ color: '#FFB020' }} />;
  }
  return <XCircle size={14} style={{ color: '#f87171' }} />;
}

export function OrdersClient({
  orders,
  initialFilter = 'all'
}: {
  orders: BuyerOrderRow[];
  initialFilter?: FilterKey;
}) {
  const [filter, setFilter] = useState<FilterKey>(initialFilter);
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<FilterKey, number> = {
      all: orders.length,
      paid: 0,
      pending: 0,
      failed: 0,
      refunded: 0,
      partially_refunded: 0
    };
    for (const o of orders) {
      map[o.status] = (map[o.status] || 0) + 1;
    }
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (q) {
        const hay = `${o.txnid} ${o.payuMihpayid} ${o.itemTitle} ${o.couponCode || ''} ${o.items
          .map((i) => i.title)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, filter, query]);

  const hasFilters = filter !== 'all' || query.trim() !== '';

  return (
    <div className="flex flex-col gap-4">
      {/* Search + Filter Controls */}
      <div className="print:hidden no-print panel-card glass flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-subtle)' }}
            />
            <input
              type="search"
              aria-label="Search orders"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Transaction ID (JNV...), PayU Ref, or Course..."
              className="control-input min-h-[42px] pl-9"
            />
          </div>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setQuery('');
              }}
              className="btn btn-ghost btn-sm min-h-[42px]"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          ) : null}
          <span className="text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
            {filtered.length} order(s)
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-2" aria-label="Order status filter">
          {FILTER_PILLS.map((pill) => {
            const active = filter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setFilter(pill.key)}
                className="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
                style={{
                  borderColor: active ? 'var(--border-glow)' : 'var(--border-subtle)',
                  background: active ? 'var(--cyan-soft)' : 'var(--bg-chip)',
                  color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
                }}
              >
                {pill.label} ({counts[pill.key] || 0})
              </button>
            );
          })}
        </nav>
      </div>

      {/* Order Cards */}
      {filtered.length === 0 ? (
        <section className="panel-card glass items-center py-10 text-center">
          <h2 className="text-lg font-bold">
            {orders.length === 0 ? 'No Orders Yet' : 'No Orders Match This Filter'}
          </h2>
          <p className="max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
            {orders.length === 0
              ? 'Once you complete a purchase on JNV Times, your orders and receipts will appear here.'
              : 'Try clearing your search or selecting All above.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/courses" className="btn btn-primary min-h-[44px]">
              Browse Courses
            </Link>
            <Link href="/my-courses" className="btn btn-ghost min-h-[44px]">
              My Courses
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid gap-3">
          {filtered.map((order) => (
            <article key={order.txnid} className="panel-card glass flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusIcon status={order.status} />
                    <strong className="text-base">{order.itemTitle}</strong>
                    <span className={`badge uppercase text-[10px] ${statusBadgeClass(order.status)}`}>
                      {order.status.replace('_', ' ')}
                    </span>
                  </div>

                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    TXN: <code className="font-mono">{order.txnid}</code>
                    {order.payuMihpayid ? ` · PayU Ref: ${order.payuMihpayid}` : ''}
                    {` · Mode: ${order.paymentMode} · ${order.createdAt.slice(0, 19).replace('T', ' ')}`}
                  </span>

                  {/* Itemized line items */}
                  {order.items.length > 0 ? (
                    <div
                      className="mt-1.5 flex flex-col gap-1 rounded-xl border p-2.5 text-xs"
                      style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                    >
                      {order.items.map((it, idx) => (
                        <div key={`${it.itemId}-${idx}`} className="flex items-center justify-between gap-3">
                          <span style={{ color: 'var(--text-muted)' }}>
                            {it.title} × {it.quantity} (₹{it.unitPrice.toFixed(2)})
                          </span>
                          <strong>₹{it.lineTotal.toFixed(2)}</strong>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <span>Original: ₹{order.originalAmount.toFixed(2)}</span>
                    {order.couponCode || order.discountAmount > 0 ? (
                      <span className="badge badge-new text-[10px]">
                        {order.couponCode ? `Coupon ${order.couponCode}` : 'Discount'}
                        {order.discountAmount > 0 ? ` · Saved ₹${order.discountAmount.toFixed(2)}` : ''}
                      </span>
                    ) : null}
                    {order.refundedAmount > 0 ? (
                      <span className="font-semibold" style={{ color: '#FFB020' }}>
                        Refunded: ₹{order.refundedAmount.toFixed(2)}
                      </span>
                    ) : null}
                    {order.hasPhysicalItems && order.shippingCityPin ? (
                      <span className="inline-flex items-center gap-1">
                        <Package size={12} /> Ship to: {order.shippingCityPin}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
                    ₹{order.amount.toFixed(2)}
                  </strong>
                  <div className="print:hidden no-print flex flex-wrap justify-end gap-2">
                    {order.status === 'paid' ? (
                      <Link href="/my-courses" className="btn btn-primary btn-sm min-h-[40px]">
                        Access Course →
                      </Link>
                    ) : order.status === 'failed' && order.itemId ? (
                      <Link
                        href={`/checkout/${encodeURIComponent(order.itemId)}`}
                        className="btn btn-primary btn-sm min-h-[40px]"
                      >
                        Retry Payment
                      </Link>
                    ) : null}
                    <Link
                      href={`/payment/status?txnid=${encodeURIComponent(order.txnid)}`}
                      className="btn btn-ghost btn-sm min-h-[40px]"
                    >
                      <span>Receipt &amp; Status</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>
              </div>

              <OrderReceiptActions
                txnid={order.txnid}
                payuMihpayid={order.payuMihpayid}
                itemId={order.itemId}
                itemTitle={order.itemTitle}
                originalAmount={order.originalAmount}
                couponCode={order.couponCode}
                discountAmount={order.discountAmount}
                amount={order.amount}
                refundedAmount={order.refundedAmount}
                paymentMode={order.paymentMode}
                status={order.status}
                createdAt={order.createdAt}
              />
            </article>
          ))}
        </div>
      )}

      {/* ACID & PayU Security Guarantee */}
      <section
        className="print:hidden no-print panel-card glass flex flex-col gap-2 text-xs"
        style={{ color: 'var(--text-muted)' }}
      >
        <strong className="inline-flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-main)' }}>
          <ShieldCheck size={15} style={{ color: 'var(--verified)' }} />
          Verified ACID Order Ledger &amp; Refund Reconciliation
        </strong>
        <p>
          Every PayU transaction is verified with SHA-512 signatures and processed inside an atomic Firestore transaction that unlocks course access, updates inventory, and clears your cart together. Need help with a pending payment or refund? Share your Transaction ID (<code>JNV...</code>) via{' '}
          <Link href="/contact" className="underline" style={{ color: 'var(--cyan-text)' }}>
            Contact Support
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
