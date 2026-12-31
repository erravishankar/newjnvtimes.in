'use client';

import { useMemo, useState } from 'react';
import { Bell, ExternalLink, Pin } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { STATIC_PUBLIC_ALERTS, type AlertCategory } from '../data/jnv-alerts';
import { AlertOptInCard } from './AlertOptInCard';

export function AlertsPrefsClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [category, setCategory] = useState<'all' | AlertCategory>('all');

  const filteredAlerts = useMemo(() => {
    const list =
      category === 'all'
        ? STATIC_PUBLIC_ALERTS
        : STATIC_PUBLIC_ALERTS.filter((a) => a.category === category);
    return [...list].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [category]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit inline-flex items-center gap-1">
          <Bell size={12} /> {isHi ? 'लाइव अलर्ट व सूचनाएँ' : 'Alerts & Notifications Hub'}
        </span>
        <h1 className="page-title">
          {isHi ? 'JNVST अलर्ट, एडमिट कार्ड व परिणाम सूचनाएँ' : 'JNVST Alerts, Admit Card & Result Notifications'}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'पंजीकरण, एडमिट कार्ड, परिणाम और NVS भर्ती के लिए तुरंत वेब पुश (FCM), WhatsApp चैनल और ईमेल डाइजेस्ट सेट करें।'
            : 'Stay ahead of JNVST registration, admit cards, results, and NVS recruitment via Web Push (FCM), WhatsApp Channel, and optional weekly email digest.'}
        </p>
      </header>

      <AlertOptInCard />

      <section className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="panel-title">
            {isHi ? 'सक्रिय सार्वजनिक अलर्ट' : 'Active Public Alerts'}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', en: 'All', hi: 'सभी' },
                { id: 'admission', en: 'Admission', hi: 'प्रवेश' },
                { id: 'admit-card', en: 'Admit Card', hi: 'एडमिट कार्ड' },
                { id: 'result', en: 'Result', hi: 'परिणाम' },
                { id: 'recruitment', en: 'NVS Jobs', hi: 'NVS भर्ती' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`btn btn-sm ${category === tab.id ? 'btn-primary' : 'btn-ghost'}`}
              >
                {isHi ? tab.hi : tab.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          {filteredAlerts.map((alert) => (
            <article
              key={alert.id}
              className="flex flex-col gap-2 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between"
              style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
            >
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  {alert.isPinned && (
                    <span className="badge badge-new inline-flex items-center gap-1">
                      <Pin size={10} /> {isHi ? 'पिन किया गया' : 'Pinned'}
                    </span>
                  )}
                  <span className="badge badge-neutral uppercase text-[10px]">{alert.category}</span>
                  <span className="badge badge-neutral uppercase text-[10px]">{alert.exam}</span>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {alert.publishedAt}
                  </span>
                </div>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {isHi ? alert.titleHi : alert.titleEn}
                </h3>
              </div>

              <a
                href={alert.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm shrink-0"
              >
                {isHi ? 'आधिकारिक पोर्टल' : 'Official Portal'} <ExternalLink size={12} />
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
