'use client';

import Link from 'next/link';
import { BookOpen, Compass, MapPin } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { NVS_REGIONS_META } from '../data/nvs-regions';
import { getAllJnvStates } from '../data/jnv-schools';

export function NvsRegionsStrip() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const allStates = getAllJnvStates();

  return (
    <section className="panel-card glass">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="panel-title">
            <Compass
              size={18}
              style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }}
            />
            {isHi ? 'सभी 8 NVS रीजन में अपना JNV खोजें' : 'Explore All 8 NVS Regions'}
          </h2>
          <p className="panel-desc">
            {isHi
              ? 'हर राज्य और जिले के विद्यार्थी सीधे अपने रीजन के जवाहर नवोदय विद्यालय व अध्ययन संसाधन देख सकते हैं।'
              : 'Helping students across every state and rural district discover their local JNV and study resources.'}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <Link href="/directory" className="btn btn-primary btn-sm">
            <MapPin size={14} />
            {isHi ? 'सभी 652 JNV' : 'All 652 JNVs'}
          </Link>
          <Link href="/resources" className="btn btn-ghost btn-sm">
            <BookOpen size={14} />
            {isHi ? 'अध्ययन संसाधन' : 'Study Resources'}
          </Link>
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {NVS_REGIONS_META.map((r) => (
          <Link
            key={r.id}
            href={`/directory?region=${encodeURIComponent(r.id)}`}
            className="modal-info-box flex flex-col gap-1 transition-transform hover:-translate-y-0.5"
            style={{ textDecoration: 'none' }}
          >
            <strong style={{ color: 'var(--cyan-text)', fontSize: '0.9rem' }}>
              {isHi ? r.labelHi : r.labelEn}
            </strong>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              {(isHi ? r.statesHi : r.statesEn).slice(0, 4).join(', ')}
              {r.statesEn.length > 4 ? ` +${r.statesEn.length - 4}` : ''}
            </span>
          </Link>
        ))}
      </div>

      {/* Direct Home → State Hub links (ensures ≤ 3-click depth to all 648 districts) */}
      <div className="pt-2" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="mb-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          {isHi ? 'राज्यवार JNV हब (सभी 35 राज्य / UT)' : 'Browse JNV State Hubs (All 35 States & UTs)'}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {allStates.map((st) => (
            <Link
              key={st.stateSlug}
              href={`/jnv/${st.stateSlug}`}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '0.74rem', padding: '5px 10px' }}
            >
              {isHi ? st.stateNameHi : st.stateName} ({st.count})
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
