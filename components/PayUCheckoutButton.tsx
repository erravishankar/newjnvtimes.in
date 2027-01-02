'use client';

import { useState } from 'react';
import { Loader2, Lock } from 'lucide-react';

interface PayUCheckoutButtonProps {
  itemId: string;
  itemTitle: string;
  amount: number;
  buyerUserId?: string;
  firstname: string;
  email: string;
  phone: string;
  label?: string;
  className?: string;
  disabled?: boolean;
}

let payuSubmitLock = false;

export function submitHiddenPayUForm(actionUrl: string, fields: Record<string, string>) {
  // Prevent accidental double-submission that triggers PayU "Too many Requests"
  if (payuSubmitLock) return;
  payuSubmitLock = true;
  setTimeout(() => {
    payuSubmitLock = false;
  }, 10000);

  // Defensive sanitization against Markdown-wrapped or relative URLs
  let safeUrl = String(actionUrl || '').trim().replace(/^['"]|['"]$/g, '');
  const mdMatch = safeUrl.match(/\((https:\/\/(?:secure|test)\.payu\.in\/_payment[^)\s]*)\)/i);
  if (mdMatch && mdMatch[1]) {
    safeUrl = mdMatch[1].trim();
  } else {
    const plainMatch = safeUrl.match(/https:\/\/(?:secure|test)\.payu\.in\/_payment/i);
    if (plainMatch && plainMatch[0]) {
      safeUrl = plainMatch[0].trim();
    }
  }
  if (!/^https:\/\/(?:secure|test)\.payu\.in\//i.test(safeUrl)) {
    safeUrl = 'https://secure.payu.in/_payment';
  }

  // Remove any previously injected hidden PayU form
  const prev = document.getElementById('jnv-payu-redirect-form');
  if (prev) prev.remove();

  const form = document.createElement('form');
  form.id = 'jnv-payu-redirect-form';
  form.method = 'POST';
  form.action = safeUrl;
  form.style.display = 'none';

  for (const [key, value] of Object.entries(fields)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = value;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
}

export function PayUCheckoutButton({
  itemId,
  itemTitle,
  amount,
  buyerUserId = '',
  firstname,
  email,
  phone,
  label,
  className = 'btn btn-primary min-h-[44px]',
  disabled = false
}: PayUCheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePay = async () => {
    if (disabled || loading) return;
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/payu/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId,
          itemTitle,
          amount,
          buyerUserId,
          firstname,
          email,
          phone
        })
      });
      const json = (await res.json()) as {
        ok?: boolean;
        actionUrl?: string;
        fields?: Record<string, string>;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.actionUrl || !json.fields) {
        setError(json.error || 'Unable to start PayU checkout. Please try again.');
        setLoading(false);
        return;
      }
      submitHiddenPayUForm(json.actionUrl, json.fields);
    } catch {
      setError('Network error while connecting to PayU.');
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handlePay}
        disabled={disabled || loading}
        className={className}
      >
        {loading ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Redirecting to PayU...
          </>
        ) : (
          <>
            <Lock size={14} />
            {label || `Pay ₹${Number(amount).toFixed(2)} via PayU`}
          </>
        )}
      </button>
      {error && (
        <p role="alert" className="text-xs" style={{ color: '#f87171' }}>
          {error}
        </p>
      )}
    </div>
  );
}
