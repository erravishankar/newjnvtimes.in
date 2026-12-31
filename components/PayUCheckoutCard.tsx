'use client';

import { useState } from 'react';
import { Loader2, Lock, ShieldCheck } from 'lucide-react';
import { submitHiddenPayUForm } from './PayUCheckoutButton';

interface PayUCheckoutCardProps {
  itemId: string;
  itemTitle: string;
  amount: number;
  buyerUserId?: string;
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\d{10}$/;

export function PayUCheckoutCard({
  itemId,
  itemTitle,
  amount,
  buyerUserId = '',
  defaultName = '',
  defaultEmail = '',
  defaultPhone = ''
}: PayUCheckoutCardProps) {
  const [firstname, setFirstname] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState(defaultPhone);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = firstname.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!PHONE_RE.test(cleanPhone)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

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
          firstname: cleanName,
          email: cleanEmail,
          phone: cleanPhone
        })
      });
      const json = (await res.json()) as {
        ok?: boolean;
        actionUrl?: string;
        fields?: Record<string, string>;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.actionUrl || !json.fields) {
        setError(json.error || 'Could not initiate PayU payment. Please try again.');
        setLoading(false);
        return;
      }

      submitHiddenPayUForm(json.actionUrl, json.fields);
    } catch {
      setError('Network error while connecting to PayU. Please retry.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="panel-card glass" style={{ gap: 16 }}>
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl p-3"
        style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
      >
        <div>
          <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Order Item
          </span>
          <strong className="text-sm">{itemTitle}</strong>
        </div>
        <div className="text-right">
          <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Total (INR)
          </span>
          <strong className="text-lg">₹{Number(amount).toFixed(2)}</strong>
        </div>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="payu-firstname">
          Full Name
        </label>
        <input
          id="payu-firstname"
          type="text"
          required
          className="control-input min-h-[44px]"
          placeholder="Your full name"
          value={firstname}
          onChange={(e) => setFirstname(e.target.value)}
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="payu-email">
          Email Address
        </label>
        <input
          id="payu-email"
          type="email"
          required
          className="control-input min-h-[44px]"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="payu-phone">
          10-Digit Mobile Number
        </label>
        <input
          id="payu-phone"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          required
          className="control-input min-h-[44px]"
          placeholder="9876543210"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg p-2.5 text-xs"
          style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#fca5a5'
          }}
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn btn-primary min-h-[44px] w-full justify-center disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Redirecting to PayU...
          </>
        ) : (
          <>
            <Lock size={14} />
            Pay ₹{Number(amount).toFixed(2)} Securely with PayU
          </>
        )}
      </button>

      <p className="inline-flex items-center justify-center gap-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <ShieldCheck size={13} />
        SHA-512 verified · Server-authoritative INR pricing · jnvtimes.in
      </p>
    </form>
  );
}
