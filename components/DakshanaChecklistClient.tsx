'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckSquare, Printer, RotateCcw, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { DAKSHANA_CHECKLIST } from '../data/partners-dakshana';

const CHECK_KEY = 'jnvtimes-dakshana-checklist-v1';

export function DakshanaChecklistClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [checked, setChecked] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CHECK_KEY) || '[]');
      if (Array.isArray(saved)) setChecked(saved.slice(0, 20));
    } catch {
      // ignore
    }
  }, []);

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 20);
      try {
        localStorage.setItem(CHECK_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const reset = () => {
    setChecked([]);
    try {
      localStorage.removeItem(CHECK_KEY);
    } catch {
      // ignore
    }
  };

  const pct = Math.round((checked.length / DAKSHANA_CHECKLIST.length) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="no-print flex flex-wrap gap-2">
        <Link href="/partners/dakshana" className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} /> {isHi ? 'दक्षिणा गाइड' : 'Dakshana Guide'}
        </Link>
        <Link href="/e-jnv?topic=dakshana-ncst" className="btn btn-primary btn-sm">
          <Sparkles size={14} /> {isHi ? 'नवो से पूछें' : 'Ask Navo'}
        </Link>
      </div>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-amber w-fit">
          <CheckSquare size={12} /> {checked.length}/{DAKSHANA_CHECKLIST.length} ({pct}%)
        </span>
        <h1 className="page-title">
          {isHi ? 'दक्षिणा दस्तावेज़ व तैयारी चेकलिस्ट' : 'Dakshana Readiness & Document Checklist'}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'आपके ब्राउज़र (localStorage) में स्वतः सहेजी जाती है — A4 पर साफ प्रिंट करने हेतु उपयुक्त।'
            : 'Saved locally in your browser (0 Firestore writes) with clean A4 @media print output.'}
        </p>
      </header>

      <section className="panel-card glass">
        <div className="no-print flex flex-wrap justify-between gap-2">
          <span className="text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
            {isHi ? `पूर्णता प्रगति: ${pct}%` : `Readiness Progress: ${pct}%`}
          </span>
          <div className="flex gap-2">
            <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
              <Printer size={13} /> {isHi ? 'A4 प्रिंट करें' : 'Print A4'}
            </button>
            <button type="button" onClick={reset} className="btn btn-ghost btn-sm">
              <RotateCcw size={13} /> {isHi ? 'रीसेट' : 'Reset'}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {DAKSHANA_CHECKLIST.map((item) => {
            const done = checked.includes(item.id);
            return (
              <label
                key={item.id}
                className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm"
                style={{
                  borderColor: done ? 'var(--verified-border)' : 'var(--border-subtle)',
                  background: done ? 'var(--verified-soft)' : 'var(--bg-input)'
                }}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => toggle(item.id)}
                  className="mt-1 h-4 w-4 accent-cyan-400"
                />
                <span className="flex-1">
                  <strong className="block">{isHi ? item.labelHi : item.labelEn}</strong>
                  <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                    {isHi ? item.categoryHi : item.categoryEn}
                  </span>
                </span>
              </label>
            );
          })}
        </div>

        <p className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
          {isHi
            ? 'अस्वीकरण: वास्तविक दस्तावेज़ सूची वर्तमान आधिकारिक दक्षिणा/NVS परिपत्र के अनुसार सत्यापित करें।'
            : 'Disclaimer: Confirm final required document formats directly in the official current-cycle Dakshana/NVS notification.'}
        </p>
      </section>
    </div>
  );
}
