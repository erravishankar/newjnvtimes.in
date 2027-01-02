'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useLanguage } from '../../app/components/LanguageProvider';
import { ToolLayout, type ToolFaqItem } from '../ToolLayout';

const JNVST_WINDOWS = {
  class6: {
    labelEn: 'JNVST Class 6 (2027 Session)',
    labelHi: 'JNVST कक्षा 6 (सत्र 2027)',
    minDob: '2015-05-01',
    maxDob: '2017-07-31',
    cutoffDate: '2027-07-31'
  },
  class9: {
    labelEn: 'JNVST Class 9 Lateral Entry (2027 Session)',
    labelHi: 'JNVST कक्षा 9 लेटरल एंट्री (सत्र 2027)',
    minDob: '2012-05-01',
    maxDob: '2014-07-31',
    cutoffDate: '2027-07-31'
  }
} as const;

export const JNVST_AGE_FAQS: ToolFaqItem[] = [
  {
    qEn: 'Is there any age relaxation in JNVST Class 6 or Class 9?',
    qHi: 'क्या JNVST कक्षा 6 या 9 में आयु छूट मिलती है?',
    aEn: 'No. Navodaya Vidyalaya Samiti (NVS) enforces a strict Date of Birth window equally for all categories (General, OBC, SC, ST).',
    aHi: 'नहीं। नवोदय विद्यालय समिति (NVS) सभी श्रेणियों (General, OBC, SC, ST) के लिए समान जन्म तिथि सीमा लागू करती है।'
  },
  {
    qEn: 'Are both start and end dates inclusive?',
    qHi: 'क्या शुरुआती और अंतिम दोनों तिथियां शामिल हैं?',
    aEn: 'Yes, candidates born on either boundary date are eligible as per official NVS prospectus rules.',
    aHi: 'हाँ, आधिकारिक NVS प्रॉस्पेक्टस के अनुसार दोनों सीमा तिथियों पर जन्मे छात्र पात्र होते हैं।'
  }
];

function computeExactYMD(dobStr: string, refStr: string) {
  const dob = new Date(`${dobStr}T00:00:00`);
  const ref = new Date(`${refStr}T00:00:00`);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(ref.getTime()) || dob > ref) return null;
  let years = ref.getFullYear() - dob.getFullYear();
  let months = ref.getMonth() - dob.getMonth();
  let days = ref.getDate() - dob.getDate();
  if (days < 0) {
    const prevMonth = new Date(ref.getFullYear(), ref.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }
  return { years, months, days };
}

export function JnvstAgeTool() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [targetClass, setTargetClass] = useState<'class6' | 'class9'>('class6');
  const [dob, setDob] = useState('2016-06-15');

  const win = JNVST_WINDOWS[targetClass];

  const evaluation = useMemo(() => {
    if (!dob) return { status: 'empty' as const };
    const d = new Date(`${dob}T00:00:00`);
    if (Number.isNaN(d.getTime())) return { status: 'invalid' as const };
    const [y, m, day] = dob.split('-').map(Number);
    if (d.getFullYear() !== y || d.getMonth() + 1 !== m || d.getDate() !== day) {
      return { status: 'invalid' as const };
    }
    const minD = new Date(`${win.minDob}T00:00:00`);
    const maxD = new Date(`${win.maxDob}T00:00:00`);
    const age = computeExactYMD(dob, win.cutoffDate);
    if (!age) return { status: 'future' as const };
    const eligible = d >= minD && d <= maxD;
    return { status: 'ok' as const, eligible, age };
  }, [dob, win]);

  const shareText =
    evaluation.status === 'ok'
      ? `JNVST ${targetClass === 'class6' ? 'Class 6' : 'Class 9'} Eligibility Check: ${evaluation.eligible ? 'ELIGIBLE ✅' : 'NOT ELIGIBLE ❌'} (Age on cutoff: ${evaluation.age.years}y ${evaluation.age.months}m ${evaluation.age.days}d)`
      : undefined;

  return (
    <ToolLayout
      canonicalPath="/tools/jnvst-age-calculator"
      badgeEn="NVS Official Window · Class 6 & Class 9"
      badgeHi="NVS आधिकारिक सीमा · कक्षा 6 व कक्षा 9"
      titleEn="JNVST Age Eligibility Calculator"
      titleHi="JNVST आयु पात्रता कैलकुलेटर"
      subtitleEn="Check Navodaya Vidyalaya Class 6 & Class 9 Date of Birth eligibility with leap-year safe validation."
      subtitleHi="जन्म तिथि डालकर नवोदय विद्यालय कक्षा 6 व कक्षा 9 की सटीक पात्रता तुरंत जांचें।"
      shareText={shareText}
      faqs={JNVST_AGE_FAQS}
    >
      <section className="panel-card glass flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTargetClass('class6');
              setDob('2016-06-15');
            }}
            className={`btn btn-sm ${targetClass === 'class6' ? 'btn-primary' : 'btn-ghost'}`}
          >
            {isHi ? 'कक्षा 6 (Class 6)' : 'Class 6 Entrance'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTargetClass('class9');
              setDob('2013-06-15');
            }}
            className={`btn btn-sm ${targetClass === 'class9' ? 'btn-primary' : 'btn-ghost'}`}
          >
            {isHi ? 'कक्षा 9 (Class 9)' : 'Class 9 Lateral Entry'}
          </button>
        </div>

        <label className="flex flex-col gap-1 text-xs font-semibold max-w-sm">
          <span>{isHi ? 'छात्र की जन्म तिथि (Date of Birth)' : "Student's Date of Birth"}</span>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="control-input text-sm"
          />
        </label>

        <div className="text-xs rounded-xl border p-3" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
          {isHi ? 'मान्य जन्म तिथि सीमा:' : 'Allowed DOB Window:'}{' '}
          <strong className="font-mono">{win.minDob}</strong> →{' '}
          <strong className="font-mono">{win.maxDob}</strong>{' '}
          ({isHi ? 'दोनों तिथियां शामिल' : 'both dates inclusive'})
        </div>

        {evaluation.status === 'invalid' || evaluation.status === 'future' ? (
          <p className="text-xs text-red-400">
            {isHi ? 'कृपया एक मान्य जन्म तिथि दर्ज करें।' : 'Please enter a valid calendar Date of Birth.'}
          </p>
        ) : evaluation.status === 'ok' ? (
          <div
            className="rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3"
            style={{
              borderColor: evaluation.eligible ? 'rgba(16,185,129,0.5)' : 'rgba(248,113,113,0.5)',
              background: evaluation.eligible ? 'rgba(16,185,129,0.1)' : 'rgba(248,113,113,0.1)'
            }}
          >
            <div className="flex items-center gap-2 font-bold text-sm" style={{ color: evaluation.eligible ? 'var(--verified)' : '#f87171' }}>
              {evaluation.eligible ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              <span>
                {evaluation.eligible
                  ? isHi
                    ? `${win.labelHi} के लिए पात्र (ELIGIBLE)`
                    : `ELIGIBLE for ${win.labelEn}`
                  : isHi
                    ? `${win.labelHi} के लिए अपात्र (NOT ELIGIBLE)`
                    : `NOT ELIGIBLE for ${win.labelEn}`}
              </span>
            </div>
            <div className="text-xs font-mono">
              {isHi ? 'कट-ऑफ पर आयु:' : 'Age on cutoff:'} {evaluation.age.years}y {evaluation.age.months}m {evaluation.age.days}d
            </div>
          </div>
        ) : null}
      </section>
    </ToolLayout>
  );
}
