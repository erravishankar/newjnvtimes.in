'use client';

import Link from 'next/link';
import { CalendarDays, ExternalLink, FileText } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { ACADEMIC_CALENDAR_ITEMS } from '../data/jnv-high-traffic';
import { STARTER_NOTICES } from '../data/starter-notices';

export function NoticesBoardClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">{isHi ? '0 Firestore रीड · स्टैटिक कैलेंडर' : 'Static Academic Calendar & Circulars'}</span>
        <h1 className="page-title">{isHi ? 'शैक्षणिक कैलेंडर व नोटिस बोर्ड' : 'Academic Calendar & Notice Board'}</h1>
        <p className="page-subtitle">
          {isHi
            ? 'अवकाश, कक्षा 9 माइग्रेशन शेड्यूल और CBSE/NVS अपडेट का त्वरित बोर्ड। आधिकारिक पुष्टि navodaya.gov.in पर करें।'
            : 'Spark-safe static board covering holidays, Class 9 migration schedule, and CBSE/NVS cycle reminders.'}
        </p>
      </header>

      <section className="panel-card glass">
        <h2 className="panel-title">
          <CalendarDays size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
          {isHi ? 'वार्षिक शैक्षणिक चक्र' : 'Annual Academic Cycle'}
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ACADEMIC_CALENDAR_ITEMS.map((c) => (
            <article key={c.id} className="modal-info-box flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="badge badge-amber">{isHi ? c.monthHi : c.monthEn}</span>
                <span className="badge badge-new">{c.category}</span>
              </div>
              <strong>{isHi ? c.titleHi : c.titleEn}</strong>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{isHi ? c.noteHi : c.noteEn}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="panel-title">
            <FileText size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--amber-text)' }} />
            {isHi ? 'प्रमुख परिपत्र व मार्गदर्शिकाएँ' : 'Featured Circulars & Guides'}
          </h2>
          <Link href="/updates" className="btn btn-ghost btn-sm">{isHi ? 'सभी लाइव अपडेट →' : 'All Live Updates →'}</Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {STARTER_NOTICES.map((n) => (
            <article key={n.id} className="modal-info-box flex flex-col justify-between gap-2">
              <div>
                <span className="badge badge-new">{isHi ? n.categoryHi : n.category}</span>
                <strong className="mt-1.5 block">{isHi ? n.titleHi : n.titleEn}</strong>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>{isHi ? n.summaryHi : n.summaryEn}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/updates/${n.slug}`} className="btn btn-primary btn-sm">{isHi ? 'पढ़ें' : 'Read'}</Link>
                <a href={n.officialUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                  {isHi ? 'आधिकारिक लिंक' : 'Official'} <ExternalLink size={12} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
