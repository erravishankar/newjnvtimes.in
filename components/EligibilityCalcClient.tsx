'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CalendarCheck, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { getAllJnvSchools } from '../data/jnv-schools';
import { WHATSAPP_CHANNEL_URL } from '../lib/constants';

export function EligibilityCalcClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [dob, setDob] = useState('');
  const [targetClass, setTargetClass] = useState<'6' | '9' | '11'>('6');
  const [district, setDistrict] = useState('');

  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('district');
      if (q) setDistrict(q);
    } catch {
      // Ignore query parse failures
    }
  }, []);

  const allSchools = useMemo(() => getAllJnvSchools(), []);
  const matchedSchools = useMemo(() => {
    const q = district.trim().toLowerCase();
    if (q.length < 2) return [];
    return allSchools
      .filter(
        (s) =>
          s.district.toLowerCase().includes(q) ||
          s.nameEn.toLowerCase().includes(q) ||
          s.state.toLowerCase().includes(q)
      )
      .slice(0, 3);
  }, [allSchools, district]);

  // Configurable reference windows (verify exact official prospectus each cycle)
  const windows = {
    '6': { min: '2015-05-01', max: '2017-07-31', labelEn: 'May 1, 2015 – July 31, 2017 (reference)', labelHi: '1 मई 2015 – 31 जुलाई 2017 (संदर्भ)' },
    '9': { min: '2012-05-01', max: '2014-07-31', labelEn: 'May 1, 2012 – July 31, 2014 (reference)', labelHi: '1 मई 2012 – 31 जुलाई 2014 (संदर्भ)' },
    '11': { min: '2010-06-01', max: '2012-07-31', labelEn: 'June 1, 2010 – July 31, 2012 (reference)', labelHi: '1 जून 2010 – 31 जुलाई 2012 (संदर्भ)' }
  };

  const w = windows[targetClass];
  const checked = dob.length === 10;
  const inRange = checked && dob >= w.min && dob <= w.max;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="no-print flex flex-wrap gap-2">
        <Link href="/jnvst-prep" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /> {isHi ? 'तैयारी हब' : 'JNVST Prep'}</Link>
      </div>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">{isHi ? 'आयु पात्रता अनुमानक' : 'Client-Side Eligibility Check'}</span>
        <h1 className="page-title">{isHi ? 'JNVST पात्रता कैलकुलेटर' : 'JNVST Eligibility Calculator'}</h1>
        <p className="page-subtitle">
          {isHi
            ? 'जन्मतिथि, कक्षा (6/9/11) और जिला दर्ज करके संदर्भ आयु सीमा जाँचें। अंतिम पुष्टि आधिकारिक प्रॉस्पेक्टस से करें।'
            : 'Check DOB against configurable reference date windows for Class 6, 9, and 11. Always verify against the official annual prospectus.'}
        </p>
      </header>

      <section className="panel-card glass">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="field">
            <label className="field-label">{isHi ? 'जन्मतिथि (DOB)' : 'Date of Birth'}</label>
            <input type="date" className="control-input" value={dob} onChange={(e) => setDob(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">{isHi ? 'लक्षित कक्षा' : 'Target Class'}</label>
            <select className="control-select" value={targetClass} onChange={(e) => setTargetClass(e.target.value as '6' | '9' | '11')}>
              <option value="6">{isHi ? 'कक्षा 6' : 'Class 6'}</option>
              <option value="9">{isHi ? 'कक्षा 9 (LEST)' : 'Class 9 (LEST)'}</option>
              <option value="11">{isHi ? 'कक्षा 11 (LEST)' : 'Class 11 (LEST)'}</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label">{isHi ? 'जिला (वैकल्पिक)' : 'District (optional)'}</label>
            <input
              type="text"
              className="control-input"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder={isHi ? 'उदा. Supaul या Jaipur' : 'e.g. Supaul or Jaipur'}
            />
          </div>
        </div>

        <div className={`eligibility-result ${!checked ? 'verify' : inRange ? 'eligible' : 'ineligible'}`}>
          <strong className="inline-flex items-center gap-1.5">
            <CalendarCheck size={15} />
            {!checked
              ? isHi ? 'कृपया जन्मतिथि चुनें' : 'Select a Date of Birth to check'
              : inRange
                ? isHi ? `संदर्भ सीमा में पात्र (कक्षा ${targetClass})` : `Within reference DOB window (Class ${targetClass})`
                : isHi ? 'संदर्भ सीमा से बाहर — आधिकारिक प्रॉस्पेक्टस जाँचें' : 'Outside reference window — verify latest official prospectus'}
          </strong>
          <span className="text-xs">
            {isHi ? `संदर्भ सीमा: ${w.labelHi}` : `Reference window: ${w.labelEn}`}{district ? ` · ${district}` : ''}
          </span>
        </div>

        {matchedSchools.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'मिलान वाले जिला JNV पेज' : 'Matching District JNV Pages'}
            </span>
            <div className="flex flex-wrap gap-2">
              {matchedSchools.map((s) => (
                <Link
                  key={s.slug}
                  href={`/jnv/${s.stateSlug}/${s.districtSlug}`}
                  className="btn btn-ghost btn-sm"
                >
                  <MapPin size={13} />
                  {isHi ? s.nameHi : `${s.nameEn} (${s.state})`}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Link href="/resources/admission-documents" className="btn btn-primary btn-sm">{isHi ? 'दस्तावेज़ चेकलिस्ट' : 'Document Checklist'}</Link>
          <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">
            <MessageCircle size={13} /> {isHi ? 'WhatsApp अलर्ट' : 'WhatsApp Alerts'}
          </a>
          <Link href="/alerts" className="btn btn-ghost btn-sm">{isHi ? 'सभी अलर्ट' : 'All Alerts'}</Link>
          <Link href="/e-jnv?q=Explain%20JNVST%20eligibility%20and%20rural%20quota" className="btn btn-ghost btn-sm">
            <Sparkles size={13} /> {isHi ? 'नवो से पूछें' : 'Ask Navo'}
          </Link>
        </div>
      </section>
    </div>
  );
}
