'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calculator, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { CUTOFF_BANDS } from '../data/jnv-high-traffic';

export function CutoffCheckerClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [marks, setMarks] = useState(86);
  const [category, setCategory] = useState<'General' | 'OBC' | 'SC' | 'ST'>('General');
  const [area, setArea] = useState<'Rural' | 'Urban'>('Rural');
  const [district, setDistrict] = useState('');

  const band = CUTOFF_BANDS.find((b) => b.category === category && b.area === area) ?? CUTOFF_BANDS[0];
  const verdict =
    marks >= band.maxScore
      ? { cls: 'eligible', en: 'Strong indicative zone (above typical band).', hi: 'मज़बूत अनुमानित स्तर (सामान्य बैंड से ऊपर)।' }
      : marks >= band.minScore
        ? { cls: 'verify', en: 'Borderline / competitive band — keep backup prep ready.', hi: 'सीमांत / प्रतिस्पर्धी बैंड — निरंतर अभ्यास रखें।' }
        : { cls: 'ineligible', en: 'Below typical band — aim to push +8–12 marks in mocks.', hi: 'अनुमानित बैंड से कम — मॉक टेस्ट में +8–12 अंक बढ़ाने का लक्ष्य रखें।' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="no-print flex flex-wrap gap-2">
        <Link href="/jnvst-prep" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /> {isHi ? 'तैयारी हब' : 'JNVST Prep'}</Link>
      </div>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-amber w-fit">{isHi ? 'अनौपचारिक अनुमानक' : 'Indicative Estimate Only'}</span>
        <h1 className="page-title">{isHi ? 'रिज़ल्ट व कटऑफ चेकर' : 'Result & Cutoff Checker'}</h1>
        <p className="page-subtitle">
          {isHi
            ? 'यह आधिकारिक परिणाम नहीं है — पिछले पैटर्न पर आधारित अनुमानित कटऑफ बैंड से अपनी तैयारी का मूल्यांकन करें।'
            : 'NOT official results. Compare your expected score against indicative category & rural/urban bands.'}
        </p>
      </header>

      <section className="panel-card glass">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="field">
            <label className="field-label">{isHi ? 'अनुमानित अंक (/100)' : 'Expected Marks (/100)'}</label>
            <input type="number" min={0} max={100} className="control-input" value={marks} onChange={(e) => setMarks(Math.min(100, Math.max(0, Number(e.target.value) || 0)))} />
          </div>
          <div className="field">
            <label className="field-label">{isHi ? 'श्रेणी' : 'Category'}</label>
            <select className="control-select" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
              {(['General', 'OBC', 'SC', 'ST'] as const).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="field-label">{isHi ? 'क्षेत्र' : 'Area'}</label>
            <select className="control-select" value={area} onChange={(e) => setArea(e.target.value as typeof area)}>
              <option value="Rural">{isHi ? 'ग्रामीण (75% कोटा)' : 'Rural (75% quota)'}</option>
              <option value="Urban">{isHi ? 'शहरी' : 'Urban'}</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label">{isHi ? 'जिला (वैकल्पिक)' : 'District (optional)'}</label>
            <input type="text" className="control-input" value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={isHi ? 'उदा. पटना' : 'e.g. Patna'} />
          </div>
        </div>

        <div className={`eligibility-result ${verdict.cls}`}>
          <strong className="inline-flex items-center gap-1.5">
            <Calculator size={15} /> {isHi ? band.rangeHi : band.rangeEn}{district ? ` · ${district}` : ''}
          </strong>
          <span className="text-xs">{isHi ? verdict.hi : verdict.en}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/jnvst-prep/mocks" className="btn btn-primary btn-sm">{isHi ? 'मॉक टेस्ट दें' : 'Take Mock Test'}</Link>
          <Link href="/e-jnv?q=How%20do%20JNVST%20rural%20quota%20and%20cutoffs%20work%3F" className="btn btn-ghost btn-sm">
            <Sparkles size={13} /> {isHi ? 'नवो से पूछें' : 'Ask Navo'}
          </Link>
        </div>
      </section>
    </div>
  );
}
