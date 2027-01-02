'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search } from 'lucide-react';

export function PaymentLookupForm() {
  const router = useRouter();
  const [txnid, setTxnid] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = txnid.trim();
    if (!clean) return;
    router.push(`/payment/status?txnid=${encodeURIComponent(clean)}`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
      <div className="relative flex-1 min-w-[220px]">
        <Search
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 opacity-60"
        />
        <input
          type="text"
          required
          value={txnid}
          onChange={(e) => setTxnid(e.target.value)}
          placeholder="Enter Transaction ID (e.g., JNV173...)"
          className="control-input min-h-[44px] pl-9 font-mono text-sm"
        />
      </div>
      <button type="submit" className="btn btn-primary min-h-[44px] inline-flex items-center gap-1.5">
        Check Status <ArrowRight size={14} />
      </button>
    </form>
  );
}
