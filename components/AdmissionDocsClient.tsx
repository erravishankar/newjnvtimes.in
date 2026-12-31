'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckSquare, Printer, RotateCcw, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { ADMISSION_DOCUMENTS } from '../data/jnv-syllabus';

const DOC_KEY = 'jnvtimes-admission-docs-v1';
const MAX_LOCAL = 20;

export function AdmissionDocsClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [checked, setChecked] = useState<string[]>([]);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(DOC_KEY) || '[]');
      if (Array.isArray(s)) setChecked(s.slice(0, MAX_LOCAL));
    } catch {
      // ignore
    }
  }, []);

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev].slice(0, MAX_LOCAL);
      try {
        localStorage.setItem(DOC_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="no-print flex flex-wrap gap-2">
        <Link href="/resources" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /> {isHi ? 'संसाधन' : 'Resources'}</Link>
        <Link href="/jnvst-prep/eligibility" className="btn btn-amber btn-sm">{isHi ? 'पात्रता कैलकुलेटर' : 'Eligibility Check'}</Link>
      </div>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <CheckSquare size={12} /> {checked.length}/{ADMISSION_DOCUMENTS.length}
        </span>
        <h1 className="page-title">{isHi ? 'प्रवेश दस्तावेज़ चेकलिस्ट' : 'Admission Document Checklist'}</h1>
        <p className="page-subtitle">
          {isHi
            ? 'जन्म प्रमाण पत्र, ग्रामीण/शहरी प्रमाण, निवास व श्रेणी प्रमाण पत्रों की इंटरैक्टिव व प्रिंटेबल सूची।'
            : 'Interactive localStorage tick-list and A4 @media print sheet for verification day.'}
        </p>
      </header>

      <div className="eligibility-result eligible text-xs leading-relaxed">
        <strong className="inline-flex items-center gap-1.5">
          <ShieldCheck size={14} /> {isHi ? 'गोपनीयता सुरक्षा' : 'Zero Sensitive ID Collection'}
        </strong>
        <span>
          {isHi
            ? 'यह पृष्ठ आधार या किसी भी संवेदनशील ID नंबर को एकत्र, लॉग या सहेजता नहीं है।'
            : 'This page never collects, logs, or stores Aadhaar or any sensitive personal ID digits.'}
        </span>
      </div>

      <section className="panel-card glass">
        <div className="no-print flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
            <Printer size={13} /> {isHi ? 'A4 प्रिंट' : 'Print A4'}
          </button>
          <button type="button" onClick={() => { setChecked([]); try { localStorage.removeItem(DOC_KEY); } catch { /* ignore */ } }} className="btn btn-ghost btn-sm">
            <RotateCcw size={13} /> {isHi ? 'रीसेट' : 'Reset'}
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {ADMISSION_DOCUMENTS.map((doc) => {
            const done = checked.includes(doc.id);
            return (
              <label
                key={doc.id}
                className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm"
                style={{
                  borderColor: done ? 'var(--verified-border)' : 'var(--border-subtle)',
                  background: done ? 'var(--verified-soft)' : 'var(--bg-input)'
                }}
              >
                <input type="checkbox" checked={done} onChange={() => toggle(doc.id)} className="mt-1 h-4 w-4 accent-cyan-400" />
                <span className="flex-1">
                  <strong className="block">{isHi ? doc.labelHi : doc.labelEn}</strong>
                  <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                    {isHi ? doc.requiredForHi : doc.requiredForEn}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}
