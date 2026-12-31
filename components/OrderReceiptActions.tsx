'use client';

import { Download, Printer } from 'lucide-react';

export interface OrderReceiptActionsProps {
  txnid: string;
  payuMihpayid: string;
  itemId: string;
  itemTitle: string;
  originalAmount: number;
  couponCode: string | null;
  discountAmount: number;
  amount: number;
  refundedAmount: number;
  paymentMode: string;
  status: string;
  createdAt: string;
}

export function OrderReceiptActions({
  txnid,
  payuMihpayid,
  itemId,
  itemTitle,
  originalAmount,
  couponCode,
  discountAmount,
  amount,
  refundedAmount,
  paymentMode,
  status,
  createdAt
}: OrderReceiptActionsProps) {
  const handlePrint = () => {
    if (typeof window !== 'undefined') window.print();
  };

  const handleDownloadTxt = () => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const content = [
      'JNV Times (https://jnvtimes.in) — Official Payment Receipt',
      '============================================================',
      `Transaction ID  : ${txnid}`,
      `PayU Ref ID     : ${payuMihpayid || 'N/A'}`,
      `Item ID         : ${itemId || 'N/A'}`,
      `Item Title      : ${itemTitle}`,
      `Original Amount : INR ${Number(originalAmount).toFixed(2)}`,
      `Coupon Code     : ${couponCode || 'None'}`,
      `Discount        : INR ${Number(discountAmount).toFixed(2)}`,
      `Net Paid Amount : INR ${Number(amount).toFixed(2)}`,
      `Refunded Amount : INR ${Number(refundedAmount).toFixed(2)}`,
      `Payment Mode    : ${paymentMode || 'N/A'}`,
      `Status          : ${status.toUpperCase()}`,
      `Date            : ${createdAt}`,
      '============================================================',
      'Canonical URL: https://jnvtimes.in/orders',
      'Note: No personal buyer PII or internal admin IDs included.'
    ].join('\n');

    const safeTxn = txnid.replace(/[^a-zA-Z0-9_-]/g, '') || 'order';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jnvtimes-receipt-${safeTxn}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="print:hidden no-print flex flex-wrap gap-2">
      <button
        type="button"
        onClick={handleDownloadTxt}
        className="btn btn-ghost btn-sm min-h-[40px] inline-flex items-center gap-1.5"
      >
        <Download size={14} />
        <span>Download Receipt (.txt)</span>
      </button>
      <button
        type="button"
        onClick={handlePrint}
        className="btn btn-ghost btn-sm min-h-[40px] inline-flex items-center gap-1.5"
      >
        <Printer size={14} />
        <span>Print / Save PDF</span>
      </button>
    </div>
  );
}
