'use client';

import { useEffect, useState } from 'react';
import { Check, Printer, RotateCcw, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { trackJnvEvent } from '../lib/ga4-jnv';

const SCHOOL_ID = 'bihar-supaul';
const STORAGE_KEY = 'jnv-supaul-docs-v1';
const GA4_COMPLETED_KEY = `jnv-ga4-completed-${SCHOOL_ID}`;

interface DocItem {
  id: string;
  tag: 'required' | 'conditional' | 'selection';
  titleEn: string;
  titleHi: string;
  noteEn: string;
  noteHi: string;
}

const DOC_ITEMS: readonly DocItem[] = [
  {
    id: 'dob-certificate',
    tag: 'required',
    titleEn: 'Date of Birth (DOB) Certificate',
    titleHi: 'जन्म तिथि (DOB) प्रमाणपत्र',
    noteEn: 'Issued by a competent government authority matching the online application form.',
    noteHi: 'सक्षम सरकारी अधिकारी द्वारा जारी, आवेदन पत्र के विवरण से मेल खाता हुआ।'
  },
  {
    id: 'rural-study-cert',
    tag: 'required',
    titleEn: 'Class 3–5 Study / Rural Certificate (BEO/DEO Counter-Signed)',
    titleHi: 'कक्षा 3–5 अध्ययन / ग्रामीण प्रमाणपत्र (BEO/DEO प्रति-हस्ताक्षरित)',
    noteEn: 'Verified by Headmaster and BEO/DEO as per NVS rules for rural quota eligibility.',
    noteHi: 'ग्रामीण कोटा पात्रता हेतु NVS नियमों के अनुसार प्रधानाध्यापक व BEO/DEO द्वारा सत्यापित।'
  },
  {
    id: 'domicile-supaul',
    tag: 'required',
    titleEn: 'Residence / Domicile Proof Matching Supaul District',
    titleHi: 'सुपौल जिले का निवास / अधिवास प्रमाणपत्र',
    noteEn: 'Valid parent/candidate district residence proof per the annual NVS prospectus.',
    noteHi: 'वार्षिक NVS प्रॉस्पेक्टस के अनुसार अभिभावक/अभ्यर्थी का मान्य सुपौल जिला निवास प्रमाण।'
  },
  {
    id: 'category-cert',
    tag: 'conditional',
    titleEn: 'Caste / EWS / PwD Certificate (if applicable)',
    titleHi: 'जाति / EWS / दिव्यांग (PwD) प्रमाणपत्र (यदि लागू हो)',
    noteEn: 'SC/ST/OBC-NCL, EWS, or Divyang certificate in the prescribed government format.',
    noteHi: 'निर्धारित सरकारी प्रारूप में SC/ST/OBC-NCL, EWS या दिव्यांग प्रमाणपत्र।'
  },
  {
    id: 'photos-medical',
    tag: 'selection',
    titleEn: 'Passport-Size Photographs & Medical Fitness / Undertaking',
    titleHi: 'पासपोर्ट-आकार के फ़ोटो व चिकित्सा फिटनेस / घोषणापत्र',
    noteEn: 'Required during final selection verification at the school campus.',
    noteHi: 'विद्यालय परिसर में अंतिम चयन सत्यापन के समय आवश्यक।'
  }
];

const TAG_LABELS = {
  required: { en: 'Required', hi: 'अनिवार्य', cls: 'badge-verified' },
  conditional: { en: 'Conditional', hi: 'सशर्त', cls: 'badge-amber' },
  selection: { en: 'Selection Stage', hi: 'चयन चरण', cls: 'badge-new' }
} as const;

export function JnvDocumentChecklist() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(raw)) {
        const valid = raw.filter((id): id is string =>
          typeof id === 'string' && DOC_ITEMS.some((d) => d.id === id)
        );
        setCheckedIds(valid.slice(0, DOC_ITEMS.length));
      }
    } catch {
      // Ignore parse/storage errors
    }
  }, []);

  const persist = (next: string[]) => {
    setCheckedIds(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(0, DOC_ITEMS.length)));
    } catch {
      // Ignore quota errors
    }
  };

  const toggle = (id: string) => {
    const willBeChecked = !checkedIds.includes(id);
    const next = willBeChecked
      ? [...checkedIds, id]
      : checkedIds.filter((x) => x !== id);
    persist(next);

    trackJnvEvent({
      name: 'jnv_checklist_item_toggled',
      params: {
        school_id: SCHOOL_ID,
        doc_id: id,
        checked: willBeChecked,
        completed_count: next.length
      }
    });

    // Fire completion event strictly ONCE per school completion
    const requiredIds = DOC_ITEMS.filter((d) => d.tag === 'required').map((d) => d.id);
    const requiredDone = requiredIds.every((rid) => next.includes(rid));
    if (next.length === DOC_ITEMS.length) {
      try {
        if (localStorage.getItem(GA4_COMPLETED_KEY) !== '1') {
          localStorage.setItem(GA4_COMPLETED_KEY, '1');
          trackJnvEvent({
            name: 'jnv_checklist_completed',
            params: {
              school_id: SCHOOL_ID,
              total_items: DOC_ITEMS.length,
              required_completed: requiredDone
            }
          });
        }
      } catch {
        // Ignore storage errors
      }
    }
  };

  const reset = () => {
    persist([]);
  };

  const done = checkedIds.length;
  const total = DOC_ITEMS.length;
  const pct = Math.round((done / total) * 100);

  return (
    <section className="panel-card glass" aria-labelledby="supaul-docs-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="supaul-docs-heading" className="text-lg font-bold">
            {isHi ? 'JNV सुपौल प्रवेश दस्तावेज़ चेकलिस्ट' : 'JNV Supaul Admission Document Checklist'}
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? 'चेकलिस्ट केवल आपके ब्राउज़र में सहेजी जाती है — कोई आधार या निजी ID नंबर न दर्ज करें।'
              : 'Saved locally in your browser only — never enter Aadhaar or sensitive ID digits.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print">
          <span className="badge badge-new">
            {done}/{total} {isHi ? 'तैयार' : 'ready'}
          </span>
          <button type="button" onClick={reset} className="btn btn-ghost btn-sm" disabled={done === 0}>
            <RotateCcw size={13} /> {isHi ? 'रीसेट' : 'Reset'}
          </button>
          <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
            <Printer size={13} /> {isHi ? 'प्रिंट करें' : 'Print'}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div
        className="h-2 w-full overflow-hidden rounded-full no-print"
        style={{ background: 'rgba(255,255,255,0.08)' }}
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${pct}%`, background: 'var(--cyan)' }}
        />
      </div>

      <ul className="grid gap-2.5" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {DOC_ITEMS.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          const tagMeta = TAG_LABELS[item.tag];
          return (
            <li key={item.id}>
              <label
                className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl p-3 transition"
                style={{
                  border: `1px solid ${isChecked ? 'var(--verified-border)' : 'var(--border)'}`,
                  background: isChecked ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255,255,255,0.02)'
                }}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggle(item.id)}
                  className="mt-1 h-4 w-4 accent-cyan-400"
                />
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {isHi ? item.titleHi : item.titleEn}
                    </span>
                    <span className={`badge ${tagMeta.cls} text-[10px]`}>
                      {isHi ? tagMeta.hi : tagMeta.en}
                    </span>
                    {isChecked && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold" style={{ color: '#10b981' }}>
                        <Check size={12} /> {isHi ? 'तैयार' : 'Ready'}
                      </span>
                    )}
                  </div>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {isHi ? item.noteHi : item.noteEn}
                  </span>
                </div>
              </label>
            </li>
          );
        })}
      </ul>

      <p className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <ShieldCheck size={13} style={{ color: 'var(--cyan-text)' }} />
        {isHi
          ? 'गोपनीयता सुरक्षित: कोई भी व्यक्तिगत डेटा सर्वर पर नहीं भेजा जाता।'
          : 'Privacy safe: zero documents, phone numbers, or Aadhaar/ID digits are uploaded.'}
      </p>
    </section>
  );
}
