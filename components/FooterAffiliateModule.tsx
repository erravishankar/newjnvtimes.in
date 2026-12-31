'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Handshake } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';

export function FooterAffiliateModule() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  const sanitized = code.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
  const refCode = sanitized || 'YOURCODE';
  const previewUrl = `https://jnvtimes.in/courses/jnvst-prep?ref=${refCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(previewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = previewUrl;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Ignore copy failure
      }
    }
  };

  return (
    <section
      aria-label={isHi ? 'कोर्स एफिलिएट प्रोग्राम' : 'Course Affiliate Program'}
      className="container mt-6 rounded-2xl p-4"
      style={{
        border: '1px solid var(--border-subtle)',
        background: 'rgba(0, 240, 255, 0.04)'
      }}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <Handshake size={16} style={{ color: 'var(--cyan-text)' }} />
            <strong className="text-sm" style={{ color: 'var(--text-primary)' }}>
              {isHi ? 'कोर्स एफिलिएट प्रोग्राम' : 'Course Affiliate Program'}
            </strong>
            <span className="badge badge-new text-[10px]">
              {isHi ? '15%–25% शेयर' : '15%–25% Share'}
            </span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? '30-दिन लास्ट-क्लिक कुकी · सत्यापित UPI भुगतान (₹500–₹1,000 न्यूनतम थ्रेशोल्ड)।'
              : '30-day last-click cookie · Verified UPI payouts (₹500–₹1,000 minimum threshold).'}
          </p>
          <div className="mt-1 flex flex-wrap gap-2 text-xs font-semibold">
            <Link href="/affiliate/terms" className="underline" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'प्रोग्राम नियम (Terms)' : 'Program Terms'}
            </Link>
            <span style={{ color: 'var(--text-subtle)' }}>·</span>
            <Link href="/affiliate/dashboard" className="underline" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'पार्टनर पोर्टल' : 'Partner Portal'}
            </Link>
            <span style={{ color: 'var(--text-subtle)' }}>·</span>
            <Link href="/affiliate" className="underline" style={{ color: 'var(--text-muted)' }}>
              {isHi ? 'पूरी जानकारी' : 'Overview'}
            </Link>
          </div>
        </div>

        {/* Quick Referral Link Builder */}
        <div className="flex flex-col gap-1.5 sm:min-w-[340px]">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={sanitized}
              onChange={(e) => setCode(e.target.value)}
              aria-label={isHi ? 'एफिलिएट रेफ़रल कोड' : 'Affiliate referral code'}
              placeholder={isHi ? 'कोड लिखें (A-Z, 0-9, _ -)' : 'Enter code (A-Z, 0-9, _ -)'}
              className="control-input flex-1 text-xs"
              style={{ minHeight: 38, padding: '6px 10px' }}
            />
            <button
              type="button"
              onClick={handleCopy}
              className="btn btn-primary btn-sm shrink-0"
              style={{ minHeight: 38 }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? (isHi ? 'कॉपी हुआ' : 'Copied') : (isHi ? 'लिंक कॉपी' : 'Copy Link')}
            </button>
          </div>
          <code
            className="block truncate rounded-lg px-2.5 py-1 text-[11px]"
            style={{
              background: 'rgba(0,0,0,0.22)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)'
            }}
          >
            {previewUrl}
          </code>
        </div>
      </div>
    </section>
  );
}
