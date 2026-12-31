'use client';

import { useEffect, useState } from 'react';
import { Bell, MessageCircle, Send } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { TELEGRAM_CHANNEL_URL, WHATSAPP_CHANNEL_URL } from '../lib/constants';

const PREFS_KEY = 'jnvtimes-alert-prefs-v1';
const TOPICS = [
  { id: 'jnvst-forms', en: 'JNVST Form Windows (Class 6/9/11)', hi: 'JNVST आवेदन सूचनाएँ (कक्षा 6/9/11)' },
  { id: 'admit-cards', en: 'Admit Card & Exam Day Notices', hi: 'एडमिट कार्ड व परीक्षा दिवस सूचनाएँ' },
  { id: 'results', en: 'Result & Selection List Alerts', hi: 'परिणाम व चयन सूची अलर्ट' },
  { id: 'nvs-jobs', en: 'NVS Recruitment (TGT/PGT/Staff)', hi: 'NVS शिक्षक व स्टाफ भर्ती अलर्ट' }
];

export function AlertsPrefsClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [selected, setSelected] = useState<string[]>(['jnvst-forms', 'results']);
  const [pushState, setPushState] = useState<string>('unsupported');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '[]');
      if (Array.isArray(saved) && saved.length) setSelected(saved.slice(0, 20));
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPushState(Notification.permission);
    }
  }, []);

  const toggleTopic = (id: string) => {
    setSelected((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 20);
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const requestPush = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setPushState(perm);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit"><Bell size={12} /> {isHi ? '0 Firestore राइट · ऑप्ट-इन' : 'Opt-In · Zero Backend Keys'}</span>
        <h1 className="page-title">{isHi ? 'पुश / WhatsApp / Telegram अलर्ट' : 'Alert Preferences & Instant Channels'}</h1>
        <p className="page-subtitle">
          {isHi
            ? 'अपने पसंदीदा अलर्ट विषय चुनें और हमारे आधिकारिक WhatsApp / Telegram चैनलों से जुड़ें।'
            : 'Choose alert topics locally in your browser and join our instant WhatsApp / Telegram channels.'}
        </p>
      </header>

      <section className="panel-card glass">
        <h2 className="panel-title">{isHi ? 'पसंदीदा अलर्ट विषय' : 'Preferred Alert Topics'}</h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {TOPICS.map((t) => {
            const on = selected.includes(t.id);
            return (
              <label
                key={t.id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm"
                style={{
                  borderColor: on ? 'var(--verified-border)' : 'var(--border-subtle)',
                  background: on ? 'var(--verified-soft)' : 'var(--bg-input)'
                }}
              >
                <input type="checkbox" checked={on} onChange={() => toggleTopic(t.id)} className="h-4 w-4 accent-cyan-400" />
                <span>{isHi ? t.hi : t.en}</span>
              </label>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button type="button" onClick={requestPush} className="btn btn-primary btn-sm" disabled={pushState === 'granted' || pushState === 'unsupported'}>
            <Bell size={14} />
            {pushState === 'granted'
              ? isHi ? 'ब्राउज़र अनुमति सक्रिय' : 'Browser Alerts Enabled'
              : pushState === 'unsupported'
                ? isHi ? 'पुश समर्थित नहीं' : 'Push Unsupported'
                : isHi ? 'ब्राउज़र पुश अनुमति दें' : 'Enable Browser Permission'}
          </button>
          <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">
            <MessageCircle size={14} /> {isHi ? 'WhatsApp चैनल' : 'Join WhatsApp Channel'}
          </a>
          <a href={TELEGRAM_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
            <Send size={14} /> {isHi ? 'Telegram चैनल' : 'Join Telegram'}
          </a>
        </div>
        <p className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
          {isHi
            ? 'कोई निजी फोन नंबर या संवेदनशील ID एकत्र नहीं की जाती; प्राथमिकताएँ केवल आपके ब्राउज़र में सहेजी जाती हैं।'
            : 'No phone numbers or IDs are collected; topic preferences stay strictly in your browser.'}
        </p>
      </section>
    </div>
  );
}
