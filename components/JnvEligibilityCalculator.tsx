'use client';

import { useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { trackJnvEvent } from '../lib/ga4-jnv';

interface JnvEligibilityCalculatorProps {
  defaultDistrict?: string;
}

export function JnvEligibilityCalculator({ defaultDistrict }: JnvEligibilityCalculatorProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [dob, setDob] = useState('');
  const [targetClass, setTargetClass] = useState<'6' | '9' | '11'>('6');
  const [submittedCheck, setSubmittedCheck] = useState(false);

  const windows = {
    '6': {
      min: '2015-05-01',
      max: '2017-07-31',
      en: 'May 1, 2015 – Jul 31, 2017 (ref.)',
      hi: '1 मई 2015 – 31 जुलाई 2017 (संदर्भ)'
    },
    '9': {
      min: '2012-05-01',
      max: '2014-07-31',
      en: 'May 1, 2012 – Jul 31, 2014 (ref.)',
      hi: '1 मई 2012 – 31 जुलाई 2014 (संदर्भ)'
    },
    '11': {
      min: '2010-06-01',
      max: '2012-07-31',
      en: 'Jun 1, 2010 – Jul 31, 2012 (ref.)',
      hi: '1 जून 2010 – 31 जुलाई 2012 (संदर्भ)'
    }
  };

  const w = windows[targetClass];
  const checked = submittedCheck && dob.length === 10;
  const eligible = checked && dob >= w.min && dob <= w.max;

  const handleExplicitCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (dob.length !== 10) return;
    setSubmittedCheck(true);
    const inRange = dob >= w.min && dob <= w.max;
    const districtSlug = defaultDistrict
      ? defaultDistrict.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
      : undefined;

    // Fires ONLY on explicit submit (never onChange keystrokes); zero DOB/PII sent
    trackJnvEvent({
      name: 'jnv_eligibility_checked',
      params: {
        exam_class: targetClass,
        result_status: inRange ? 'eligible' : 'ineligible',
        same_district: Boolean(districtSlug),
        ...(districtSlug ? { district_slug: districtSlug } : {})
      }
    });
  };

  return (
    <form
      onSubmit={handleExplicitCheck}
      className="rounded-xl p-3.5 flex flex-col gap-3"
      style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="inline-flex items-center gap-1.5 text-sm">
          <CalendarCheck size={15} style={{ color: 'var(--cyan-text)' }} />
          {isHi ? 'त्वरित DOB पात्रता जाँच' : 'Quick DOB Eligibility Check'}
        </strong>
        {defaultDistrict && (
          <span className="badge badge-neutral text-[10px]">{defaultDistrict}</span>
        )}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-[1fr_1fr_auto] items-end">
        <div className="field">
          <label className="field-label">{isHi ? 'जन्मतिथि (DOB)' : 'Date of Birth'}</label>
          <input
            type="date"
            className="control-input"
            value={dob}
            onChange={(e) => {
              setDob(e.target.value);
              setSubmittedCheck(false);
            }}
          />
        </div>
        <div className="field">
          <label className="field-label">{isHi ? 'लक्षित कक्षा' : 'Target Class'}</label>
          <select
            className="control-select"
            value={targetClass}
            onChange={(e) => {
              setTargetClass(e.target.value as '6' | '9' | '11');
              setSubmittedCheck(false);
            }}
          >
            <option value="6">{isHi ? 'कक्षा 6 (JNVST)' : 'Class 6 (JNVST)'}</option>
            <option value="9">{isHi ? 'कक्षा 9 (LEST)' : 'Class 9 (LEST)'}</option>
            <option value="11">{isHi ? 'कक्षा 11 (LEST)' : 'Class 11 (LEST)'}</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={dob.length !== 10}
          className="btn btn-primary btn-sm min-h-[44px]"
        >
          {isHi ? 'पात्रता जाँचें' : 'Check Eligibility'}
        </button>
      </div>

      <div className={`eligibility-result ${!checked ? 'verify' : eligible ? 'eligible' : 'ineligible'}`}>
        <strong className="text-xs">
          {!checked
            ? isHi ? 'जन्मतिथि चुनकर "पात्रता जाँचें" दबाएँ' : 'Select Date of Birth and click "Check Eligibility"'
            : eligible
              ? isHi ? `संदर्भ सीमा में पात्र (कक्षा ${targetClass})` : `Within reference DOB window (Class ${targetClass})`
              : isHi ? 'संदर्भ सीमा से बाहर — आधिकारिक प्रॉस्पेक्टस सत्यापित करें' : 'Outside reference window — verify official NVS prospectus'}
        </strong>
        <span className="text-[11px]">{isHi ? w.hi : w.en}</span>
      </div>
    </form>
  );
}
