'use client';

import { Download, Printer } from 'lucide-react';

interface ReceiptDownloadButtonProps {
  txnid: string;
  payuMihpayid: string;
  itemTitle: string;
  amount: number;
  paymentMode: string;
  status: string;
  date: string;
}

export function ReceiptDownloadButton({
  txnid,
  payuMihpayid,
  itemTitle,
  amount,
  paymentMode,
  status,
  date
}: ReceiptDownloadButtonProps) {
  const handlePrint = () => {
    if (typeof window !== 'undefined') window.print();
  };

  const handleDownloadTxt = () => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const content = [
      'JNV Times (https://jnvtimes.in) — Payment Receipt',
      '==================================================',
      `Transaction ID : ${txnid}`,
      `PayU Ref ID    : ${payuMihpayid || 'N/A'}`,
      `Item           : ${itemTitle}`,
      `Amount (INR)   : INR ${Number(amount).toFixed(2)}`,
      `Payment Mode   : ${paymentMode || 'N/A'}`,
      `Status         : ${status.toUpperCase()}`,
      `Date           : ${date}`,
      '==================================================',
      'Note: No personal buyer PII is stored in this receipt.'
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
    <div className="print:hidden no-print flex flex-wrap gap-2 pt-2">
      <button
        type="button"
        onClick={handlePrint}
        className="btn btn-primary btn-sm min-h-[44px]"
      >
        <Printer size={14} />
        Download PDF / Print Receipt
      </button>
      <button
        type="button"
        onClick={handleDownloadTxt}
        className="btn btn-ghost btn-sm min-h-[44px]"
      >
        <Download size={14} />
        Download .txt
      </button>
    </div>
  );
}
