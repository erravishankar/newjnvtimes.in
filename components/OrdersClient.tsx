'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { OrderReceiptActions } from './OrderReceiptActions';

export type OrderStatus = 'paid' | 'pending' | 'failed' | 'refunded' | 'partially_refunded';
export type FilterKey = 'all' | OrderStatus;
type SortKey = 'newest' | 'oldest' | 'amount_desc' | 'amount_asc';
type RangeKey = 'all' | '7d' | '30d' | '90d';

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

const FILTER_PILLS: { key: FilterKey; en: string; hi: string }[] = [
  { key: 'all', en: 'All', hi: 'सभी' },
  { key: 'paid', en: 'Paid', hi: 'भुगतान पूर्ण' },
  { key: 'pending', en: 'Pending', hi: 'लंबित' },
  { key: 'failed', en: 'Failed', hi: 'असफल' },
  { key: 'refunded', en: 'Refunded', hi: 'रिफंड' },
  { key: 'partially_refunded', en: 'Partial Refund', hi: 'आंशिक रिफंड' }
];

function escapeCsvCell(value: unknown): string {
  const s = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  if (/[",\n\r]/.test(safe)) return `"${safe.replace(/"/g, '""')}"`;
  return safe;
}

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
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [filter, setFilter] = useState<FilterKey>(initialFilter);
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [range, setRange] = useState<RangeKey>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
    const nowMs = Date.now();
    const rangeMs =
      range === '7d'
        ? 7 * 86400000
        : range === '30d'
          ? 30 * 86400000
          : range === '90d'
            ? 90 * 86400000
            : 0;

    const rows = orders.filter((o) => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (rangeMs > 0) {
        const ts = Date.parse(o.createdAt);
        if (!Number.isFinite(ts) || nowMs - ts > rangeMs) return false;
      }
      if (q) {
        const hay = `${o.txnid} ${o.payuMihpayid} ${o.itemTitle} ${o.couponCode || ''} ${o.items
          .map((i) => i.title)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...rows].sort((a, b) => {
      if (sortBy === 'oldest') return Date.parse(a.createdAt || '0') - Date.parse(b.createdAt || '0');
      if (sortBy === 'amount_desc') return b.amount - a.amount;
      if (sortBy === 'amount_asc') return a.amount - b.amount;
      return Date.parse(b.createdAt || '0') - Date.parse(a.createdAt || '0');
    });
  }, [orders, filter, sortBy, range, query]);

  const kpis = useMemo(() => {
    let paidSpent = 0;
    let totalSaved = 0;
    let totalRefunded = 0;
    let paidCount = 0;
    for (const o of filtered) {
      if (o.status === 'paid' || o.status === 'partially_refunded') {
        paidSpent += o.amount;
        paidCount += 1;
      }
      totalSaved += o.discountAmount || 0;
      totalRefunded += o.refundedAmount || 0;
    }
    return { paidSpent, totalSaved, totalRefunded, paidCount };
  }, [filtered]);

  const handleCopyTxn = async (txnid: string) => {
    await navigator.clipboard.writeText(txnid).catch(() => undefined);
    setCopiedId(txnid);
    setTimeout(() => setCopiedId((prev) => (prev === txnid ? null : prev)), 1500);
  };

  const handleExportCsv = () => {
    const header = [
      'txnid',
      'payu_ref',
      'item_title',
      'status',
      'payment_mode',
      'original_amount_inr',
      'coupon_code',
      'discount_inr',
      'final_amount_inr',
      'refunded_inr',
      'created_at'
    ];
    const lines = [
      header.join(','),
      ...filtered.map((o) =>
        [
          o.txnid,
          o.payuMihpayid,
          o.itemTitle,
          o.status,
          o.paymentMode,
          o.originalAmount.toFixed(2),
          o.couponCode || '',
          o.discountAmount.toFixed(2),
          o.amount.toFixed(2),
          o.refundedAmount.toFixed(2),
          o.createdAt
        ]
          .map(escapeCsvCell)
          .join(',')
      )
    ];
    const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jnvtimes-my-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasFilters = filter !== 'all' || range !== 'all' || query.trim() !== '';

  return (
    <div className="flex flex-col gap-4">
      {/* Live KPI Summary Row */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="panel-card glass">
          <span className="text-[11px] uppercase" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'कुल ऑर्डर्स' : 'Orders Shown'}
          </span>
          <div className="text-2xl font-extrabold mt-0.5">
            {filtered.length}{' '}
            <span className="text-xs font-semibold" style={{ color: 'var(--verified)' }}>
              ({kpis.paidCount} {isHi ? 'भुगतान पूर्ण' : 'paid'})
            </span>
          </div>
        </div>
        <div className="panel-card glass">
          <span className="text-[11px] uppercase" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'कुल भुगतान राशि' : 'Total Spent'}
          </span>
          <div className="text-2xl font-extrabold mt-0.5" style={{ color: 'var(--cyan-text)' }}>
            ₹{kpis.paidSpent.toFixed(2)}
          </div>
        </div>
        <div className="panel-card glass">
          <span className="text-[11px] uppercase" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'कूपन बचत' : 'Coupon Savings'}
          </span>
          <div className="text-2xl font-extrabold mt-0.5" style={{ color: 'var(--verified)' }}>
            ₹{kpis.totalSaved.toFixed(2)}
          </div>
        </div>
        <div className="panel-card glass">
          <span className="text-[11px] uppercase" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'रिफंड राशि' : 'Total Refunded'}
          </span>
          <div className="text-2xl font-extrabold mt-0.5" style={{ color: '#FFB020' }}>
            ₹{kpis.totalRefunded.toFixed(2)}
          </div>
        </div>
      </section>

      {/* Search + Date + Sort + Export Controls */}
      <div className="print:hidden no-print panel-card glass flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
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
              placeholder={
                isHi
                  ? 'TXN ID, PayU Ref, कोर्स या कूपन खोजें...'
                  : 'Search by TXN ID (JNV...), PayU Ref, Course, or Coupon...'
              }
              className="control-input min-h-[42px] pl-9"
            />
          </div>
          <select
            aria-label="Date range filter"
            value={range}
            onChange={(e) => setRange(e.target.value as RangeKey)}
            className="control-input min-h-[42px] w-auto text-xs"
          >
            <option value="all">{isHi ? 'संपूर्ण समय' : 'All Time'}</option>
            <option value="7d">{isHi ? 'पिछले 7 दिन' : 'Last 7 Days'}</option>
            <option value="30d">{isHi ? 'पिछले 30 दिन' : 'Last 30 Days'}</option>
            <option value="90d">{isHi ? 'पिछले 90 दिन' : 'Last 90 Days'}</option>
          </select>
          <select
            aria-label="Sort orders"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="control-input min-h-[42px] w-auto text-xs"
          >
            <option value="newest">{isHi ? 'नवीनतम पहले' : 'Newest First'}</option>
            <option value="oldest">{isHi ? 'पुराने पहले' : 'Oldest First'}</option>
            <option value="amount_desc">{isHi ? 'राशि: अधिक से कम' : 'Amount: High → Low'}</option>
            <option value="amount_asc">{isHi ? 'राशि: कम से अधिक' : 'Amount: Low → High'}</option>
          </select>
          {filtered.length > 0 ? (
            <button
              type="button"
              onClick={handleExportCsv}
              className="btn btn-ghost btn-sm min-h-[42px] inline-flex items-center gap-1.5"
            >
              <Download size={14} /> {isHi ? 'CSV डाउनलोड' : 'Export CSV'}
            </button>
          ) : null}
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setRange('all');
                setQuery('');
              }}
              className="btn btn-ghost btn-sm min-h-[42px]"
            >
              <RotateCcw size={14} /> {isHi ? 'रीसेट' : 'Reset'}
            </button>
          ) : null}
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
                {isHi ? pill.hi : pill.en} ({counts[pill.key] || 0})
              </button>
            );
          })}
        </nav>
      </div>

      {/* Order Cards */}
      {filtered.length === 0 ? (
        <section className="panel-card glass items-center py-10 text-center">
          <h2 className="text-lg font-bold">
            {orders.length === 0
              ? isHi
                ? 'अभी कोई ऑर्डर नहीं है'
                : 'No Orders Yet'
              : isHi
                ? 'इस फ़िल्टर से कोई ऑर्डर नहीं मिला'
                : 'No Orders Match This Filter'}
          </h2>
          <p className="max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
            {orders.length === 0
              ? isHi
                ? 'JNV Times पर खरीदारी पूरी करने के बाद आपके ऑर्डर्स और रसीदें यहाँ दिखेंगी।'
                : 'Once you complete a purchase on JNV Times, your orders and receipts will appear here.'
              : isHi
                ? 'अपनी खोज या फ़िल्टर रीसेट करके देखें।'
                : 'Try clearing your search or selecting All above.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/courses" className="btn btn-primary min-h-[44px]">
              {isHi ? 'कोर्सेस देखें' : 'Browse Courses'}
            </Link>
            <Link href="/my-courses" className="btn btn-ghost min-h-[44px]">
              {isHi ? 'मेरे कोर्सेस' : 'My Courses'}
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

                  <span className="flex flex-wrap items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                    TXN: <code className="font-mono">{order.txnid}</code>
                    <button
                      type="button"
                      onClick={() => void handleCopyTxn(order.txnid)}
                      className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                      style={{ background: 'var(--bg-chip)', color: 'var(--cyan-text)' }}
                    >
                      <Copy size={10} /> {copiedId === order.txnid ? 'Copied' : 'Copy'}
                    </button>
                    {order.payuMihpayid ? ` · PayU Ref: ${order.payuMihpayid}` : ''}
                    {` · ${order.paymentMode} · ${order.createdAt.slice(0, 19).replace('T', ' ')}`}
                  </span>

                  {/* Mini Transaction Timeline */}
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    <span style={{ color: 'var(--verified)' }}>● Initiated</span>
                    <span>→</span>
                    <span
                      style={{
                        color:
                          order.status === 'paid' || order.status === 'refunded' || order.status === 'partially_refunded'
                            ? 'var(--verified)'
                            : order.status === 'failed'
                              ? '#f87171'
                              : '#FFB020'
                      }}
                    >
                      ● {order.status === 'failed' ? 'Payment Failed' : order.status === 'pending' ? 'Awaiting PayU' : 'PayU Verified'}
                    </span>
                    {order.status === 'paid' ? (
                      <>
                        <span>→</span>
                        <span style={{ color: 'var(--verified)' }}>● Access Unlocked</span>
                      </>
                    ) : order.status === 'refunded' || order.status === 'partially_refunded' ? (
                      <>
                        <span>→</span>
                        <span style={{ color: '#FFB020' }}>● Refund Processed</span>
                      </>
                    ) : null}
                  </div>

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
                        {isHi ? 'कोर्स खोलें →' : 'Access Course →'}
                      </Link>
                    ) : order.status === 'failed' && order.itemId ? (
                      <Link
                        href={`/checkout/${encodeURIComponent(order.itemId)}`}
                        className="btn btn-primary btn-sm min-h-[40px]"
                      >
                        {isHi ? 'पुनः भुगतान करें' : 'Retry Payment'}
                      </Link>
                    ) : null}
                    <Link
                      href={`/payment/status?txnid=${encodeURIComponent(order.txnid)}`}
                      className="btn btn-ghost btn-sm min-h-[40px]"
                    >
                      <span>{isHi ? 'रसीद व स्थिति' : 'Receipt & Status'}</span>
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
          {isHi ? 'सत्यापित ACID ऑर्डर लेजर व रिफंड सुरक्षा' : 'Verified ACID Order Ledger & Refund Reconciliation'}
        </strong>
        <p>
          {isHi
            ? 'हर PayU लेनदेन SHA-512 सिग्नेचर द्वारा सत्यापित और एटॉमिक Firestore ट्रांज़ैक्शन में संसाधित होता है। सहायता के लिए अपना TXN ID ('
            : 'Every PayU transaction is verified with SHA-512 signatures and processed inside an atomic Firestore transaction that unlocks course access, updates inventory, and clears your cart together. Need help? Share your Transaction ID ('}
          <code>JNV...</code>) via{' '}
          <Link href="/contact" className="underline" style={{ color: 'var(--cyan-text)' }}>
            {isHi ? 'सपोर्ट टीम' : 'Contact Support'}
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
