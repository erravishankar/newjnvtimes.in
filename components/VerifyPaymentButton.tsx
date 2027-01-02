'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, RefreshCw } from 'lucide-react';

export function VerifyPaymentButton({ txnid }: { txnid: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleVerify = async () => {
    setLoading(true);
    setMsg('');
    try {
      const res = await fetch('/api/payu/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ txnid })
      });
      const json = (await res.json()) as {
        ok?: boolean;
        status?: string;
        reconciled?: boolean;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setMsg(json.error || 'Could not reach PayU right now. Please try again.');
        setLoading(false);
        return;
      }
      if (json.status === 'paid') {
        setMsg('Payment confirmed! Unlocking your course...');
      } else if (json.status === 'failed') {
        setMsg('Gateway reported payment failure.');
      } else {
        setMsg('Still awaiting final bank/PayU confirmation. Check again in 30 seconds.');
      }
      router.refresh();
    } catch {
      setMsg('Network error while verifying payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        disabled={loading}
        onClick={() => void handleVerify()}
        className="btn btn-primary btn-sm min-h-[40px] inline-flex items-center gap-1.5 w-fit"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
        {loading ? 'Verifying with PayU...' : 'Re-Verify Payment Status'}
      </button>
      {msg ? (
        <span className="text-xs" style={{ color: 'var(--cyan-text)' }}>
          {msg}
        </span>
      ) : null}
    </div>
  );
}
