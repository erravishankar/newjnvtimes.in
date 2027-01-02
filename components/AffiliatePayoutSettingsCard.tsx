'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, CheckCircle2, Edit3, Loader2, ShieldCheck, Smartphone } from 'lucide-react';
import { updateAffiliatePayoutMethodAction } from '../app/affiliate/actions';
import { useLanguage } from '../app/components/LanguageProvider';

interface AffiliatePayoutSettingsCardProps {
  payoutMethod: string;
  payoutRefMasked: string;
  ifsc?: string | null;
  accountHolderName?: string | null;
  panMasked?: string | null;
}

export function AffiliatePayoutSettingsCard({
  payoutMethod,
  payoutRefMasked,
  ifsc,
  accountHolderName,
  panMasked
}: AffiliatePayoutSettingsCardProps) {
  const router = useRouter();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [editing, setEditing] = useState(false);
  const [method, setMethod] = useState<'upi' | 'bank'>(payoutMethod === 'bank' ? 'bank' : 'upi');
  const [holder, setHolder] = useState(accountHolderName || '');
  const [upiId, setUpiId] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState(ifsc || '');
  const [panNumber, setPanNumber] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    startTransition(async () => {
      const res = await updateAffiliatePayoutMethodAction({
        payoutMethod: method,
        accountHolderName: holder.trim(),
        upiId: method === 'upi' ? upiId.trim() : undefined,
        accountNumber: method === 'bank' ? accountNumber.trim() : undefined,
        ifsc: method === 'bank' ? ifscCode.trim().toUpperCase() : undefined,
        panNumber: panNumber.trim().toUpperCase() || undefined
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setSuccess(
        isHi
          ? `भुगतान माध्यम अपडेट हो गया: ${res.payoutMethod.toUpperCase()} (${res.payoutRefMasked})`
          : `Payout destination updated: ${res.payoutMethod.toUpperCase()} (${res.payoutRefMasked})`
      );
      setUpiId('');
      setAccountNumber('');
      setPanNumber('');
      setEditing(false);
      router.refresh();
    });
  };

  return (
    <section className="panel-card glass flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck size={18} style={{ color: 'var(--verified)' }} />
          <div>
            <h2 className="text-base font-extrabold">
              {isHi ? 'भुगतान गंतव्य एवं KYC विवरण' : 'Payout Destination & KYC Profile'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {isHi
                ? 'रॉ UPI/बैंक नंबर केवल मास्क्ड व हैश्ड रूप में सुरक्षित रहते हैं।'
                : 'Raw UPI IDs, bank accounts, and PAN are never stored in plain text.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing((v) => !v);
            setError('');
          }}
          className="btn btn-ghost btn-sm inline-flex items-center gap-1.5"
        >
          <Edit3 size={13} />
          {editing ? (isHi ? 'बंद करें' : 'Cancel') : isHi ? 'बदलें' : 'Update Payout Method'}
        </button>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
        <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
          <span className="block" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'भुगतान प्रकार' : 'Method'}
          </span>
          <strong className="uppercase">{payoutMethod === 'bank' ? 'Bank Transfer (NEFT/IMPS)' : 'UPI Instant'}</strong>
        </div>
        <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
          <span className="block" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'मास्क्ड खाता / UPI' : 'Masked Destination'}
          </span>
          <strong className="font-mono" style={{ color: 'var(--cyan-text)' }}>
            {payoutRefMasked || 'Not Configured'}
          </strong>
          {ifsc ? <span className="block text-[11px] font-mono">IFSC: {ifsc}</span> : null}
        </div>
        <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
          <span className="block" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'खाताधारक नाम' : 'Account Holder'}
          </span>
          <strong>{accountHolderName || '—'}</strong>
        </div>
        <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
          <span className="block" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'PAN KYC स्थिति' : 'PAN KYC'}
          </span>
          <strong className="font-mono" style={{ color: panMasked ? 'var(--verified)' : 'var(--text-muted)' }}>
            {panMasked || (isHi ? 'वैकल्पिक (सेट नहीं)' : 'Optional (Not set)')}
          </strong>
        </div>
      </div>

      {success ? (
        <div
          className="rounded-xl border px-3 py-2 text-xs font-semibold flex items-center gap-2"
          style={{ borderColor: 'rgba(16,185,129,0.45)', background: 'rgba(16,185,129,0.1)', color: 'var(--verified)' }}
        >
          <CheckCircle2 size={14} />
          <span>{success}</span>
        </div>
      ) : null}

      {editing ? (
        <form onSubmit={handleSave} className="flex flex-col gap-3 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
          {error ? (
            <div
              className="rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{ borderColor: '#f87171', background: 'rgba(248,113,113,0.1)', color: '#f87171' }}
            >
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMethod('upi')}
              className={`btn btn-sm inline-flex items-center gap-1.5 ${method === 'upi' ? 'btn-primary' : 'btn-ghost'}`}
            >
              <Smartphone size={14} /> UPI ID
            </button>
            <button
              type="button"
              onClick={() => setMethod('bank')}
              className={`btn btn-sm inline-flex items-center gap-1.5 ${method === 'bank' ? 'btn-primary' : 'btn-ghost'}`}
            >
              <Building2 size={14} /> Bank Account (IMPS/NEFT)
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'खाताधारक का पूरा नाम' : 'Account Holder Name'}</span>
              <input
                type="text"
                required
                value={holder}
                onChange={(e) => setHolder(e.target.value)}
                placeholder="e.g. Ravi Shankar"
                className="rounded-xl border px-3 py-2 text-sm bg-transparent"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </label>

            {method === 'upi' ? (
              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>{isHi ? 'नया UPI ID' : 'New UPI ID'}</span>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@okicici"
                  className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </label>
            ) : (
              <>
                <label className="flex flex-col gap-1 text-xs font-semibold">
                  <span>{isHi ? 'बैंक खाता संख्या' : 'Bank Account Number'}</span>
                  <input
                    type="text"
                    required
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="9–18 digits"
                    className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold">
                  <span>IFSC Code</span>
                  <input
                    type="text"
                    required
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    placeholder="SBIN0001234"
                    maxLength={11}
                    className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono uppercase"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                </label>
              </>
            )}

            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'PAN नंबर (वैकल्पिक, TDS हेतु)' : 'PAN Number (Optional, for TDS)'}</span>
              <input
                type="text"
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                maxLength={10}
                className="rounded-xl border px-3 py-2 text-sm bg-transparent font-mono uppercase"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </label>
          </div>

          <div>
            <button type="submit" disabled={isPending} className="btn btn-primary btn-sm inline-flex items-center gap-1.5">
              {isPending ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
              {isPending ? (isHi ? 'सहेजा जा रहा है...' : 'Saving...') : isHi ? 'भुगतान विवरण सहेजें' : 'Save Payout Destination'}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
