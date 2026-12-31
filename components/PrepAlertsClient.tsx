'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BellRing, ExternalLink, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { ADMISSION_ALERT_WINDOWS } from '../data/jnv-high-traffic';

function calcDays(iso: string): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));
}

export function PrepAlertsClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [daysMap, setDaysMap] = useState<Record<string, number>>({});

  useEffect(() => {
    const next: Record<string, number> = {};
    for (const w of ADMISSION_ALERT_WINDOWS) next[w.id] = calcDays(w.tentativeDateIso);
    setDaysMap(next);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="no-print flex flex-wrap gap-2">
        <Link href="/jnvst-prep" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /> {isHi ? 'तैयारी हब' : 'JNVST Prep'}</Link>
        <Link href="/alerts" className="btn btn-amber btn-sm"><BellRing size={14} /> {isHi ? 'अलर्ट प्राथमिकताएँ' : 'Alert Preferences'}</Link>
      </div>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-amber w-fit">{isHi ? 'अनुमानित समय-रेखा' : 'Indicative Registration Tracker'}</span>
        <h1 className="page-title">{isHi ? 'JNVST फ़ॉर्म व एडमिट कार्ड अलर्ट' : 'JNVST Form & Admit Card Alerts'}</h1>
        <p className="page-subtitle">
          {isHi
            ? 'कक्षा 6, 9 और 11 पार्श्व प्रवेश की संभावित समय-सीमा। सटीक अंतिम तिथियों के लिए सदैव navodaya.gov.in देखें।'
            : 'Live tentative countdowns for Class 6, 9, and 11 lateral entry windows. Official NVS circulars always govern exact dates.'}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {ADMISSION_ALERT_WINDOWS.map((w) => (
          <article key={w.id} className="panel-card glass flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="badge badge-new">{w.classLabel}</span>
                <span className="badge badge-amber">{isHi ? w.statusHi : w.statusEn}</span>
              </div>
              <h2 className="text-lg font-bold">{isHi ? w.titleHi : w.titleEn}</h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {isHi ? w.windowHi : w.windowEn}
              </p>
              <div className="modal-info-box">
                <span>{isHi ? 'संभावित दिन शेष' : 'Tentative Days Left'}</span>
                <strong style={{ color: 'var(--cyan-text)', fontSize: '1.3rem' }}>
                  {daysMap[w.id] !== undefined ? `${daysMap[w.id]} ${isHi ? 'दिन' : 'days'}` : '—'}
                </strong>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={w.officialUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                navodaya.gov.in <ExternalLink size={12} />
              </a>
              <Link href="/e-jnv?q=JNVST%20admission%20dates%20and%20documents" className="btn btn-ghost btn-sm">
                <Sparkles size={12} /> {isHi ? 'नवो से पूछें' : 'Ask Navo'}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
