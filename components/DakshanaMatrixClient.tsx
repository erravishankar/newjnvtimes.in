'use client';

import Link from 'next/link';
import { ArrowLeft, ExternalLink, Info, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  DAKSHANA_APPLY_URL,
  DAKSHANA_NCST_JDST_MATRIX,
  DAKSHANA_OFFICIAL_URL
} from '../data/partners-dakshana';

export function DakshanaMatrixClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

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
        <span className="badge badge-new w-fit">
          {isHi ? 'तुलनात्मक मैट्रिक्स' : 'Selection Comparison'}
        </span>
        <h1 className="page-title">
          {isHi ? 'NCST बनाम JDST मैट्रिक्स' : 'NCST vs JDST Matrix'}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'दोनों चयन मार्गों की मुख्य संरचना को सरल रूप में समझें। सटीक तिथियाँ व मानदंड केवल आधिकारिक पोर्टल पर मान्य हैं।'
            : 'Side-by-side conceptual comparison of Dakshana’s JDST and NCST pathways. Official circulars govern exact dates and cutoffs.'}
        </p>
      </header>

      <div className="eligibility-result verify text-xs leading-relaxed">
        <strong className="inline-flex items-center gap-1.5">
          <Info size={14} /> {isHi ? 'स्वतंत्र सूचना संदर्भ' : 'Independent Informational Notice'}
        </strong>
        <span>
          {isHi
            ? 'jnvtimes.in का दक्षिणा फाउंडेशन से कोई आधिकारिक या व्यावसायिक समझौता नहीं है।'
            : 'jnvtimes.in has no official or commercial tie-up with Dakshana Foundation. Always verify rules at dakshana.org.'}
        </span>
      </div>

      <div className="panel-card glass overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <th className="p-3 font-bold">{isHi ? 'मानदंड' : 'Criterion'}</th>
              <th className="p-3 font-bold" style={{ color: 'var(--cyan-text)' }}>JDST</th>
              <th className="p-3 font-bold" style={{ color: 'var(--amber-text)' }}>NCST</th>
            </tr>
          </thead>
          <tbody>
            {DAKSHANA_NCST_JDST_MATRIX.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="p-3 font-semibold">{isHi ? row.criterionHi : row.criterionEn}</td>
                <td className="p-3" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? row.jdstHi : row.jdstEn}
                </td>
                <td className="p-3" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? row.ncstHi : row.ncstEn}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="no-print flex flex-wrap gap-2">
        <a href={DAKSHANA_APPLY_URL} target="_blank" rel="noopener noreferrer" className="btn btn-amber btn-sm">
          apply.scholarship.dakshana.org <ExternalLink size={12} />
        </a>
        <a href={DAKSHANA_OFFICIAL_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
          dakshana.org <ExternalLink size={12} />
        </a>
        <Link href="/partners/dakshana/campuses" className="btn btn-ghost btn-sm">
          {isHi ? 'कैंपस व रोडमैप →' : 'Campuses & Roadmap →'}
        </Link>
      </div>
    </div>
  );
}
