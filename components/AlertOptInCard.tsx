'use client';

import { useEffect, useState } from 'react';
import { Bell, Check, Mail, MessageCircle, Send } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { ALERT_TOPIC_OPTIONS } from '../data/jnv-alerts';
import { TELEGRAM_CHANNEL_URL, WHATSAPP_CHANNEL_URL } from '../lib/constants';
import { trackJnvEvent } from '../lib/ga4-jnv';

const SUB_KEY = 'jnvtimes-alert-prefs-v1';
const EMAIL_KEY = 'jnvtimes-email-digest-v1';
const MAX_TOPICS = 20;

interface AlertOptInCardProps {
  defaultStateSlug?: string;
  compact?: boolean;
}

export function AlertOptInCard({ defaultStateSlug, compact = false }: AlertOptInCardProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [topics, setTopics] = useState<string[]>(() => {
    const base = ['jnvst-6'];
    if (defaultStateSlug) base.push(`state-${defaultStateSlug}`);
    return base;
  });
  const [pushState, setPushState] = useState<'default' | 'granted' | 'denied' | 'unsupported'>('default');
  const [pushNote, setPushNote] = useState('');
  const [email, setEmail] = useState('');
  const [emailSaved, setEmailSaved] = useState(false);

  const optionList = defaultStateSlug &&
    !ALERT_TOPIC_OPTIONS.some((t) => t.id === `state-${defaultStateSlug}`)
    ? [
        ...ALERT_TOPIC_OPTIONS,
        {
          id: `state-${defaultStateSlug}`,
          labelEn: `State: ${defaultStateSlug.replace(/-/g, ' ')}`,
          labelHi: `राज्य: ${defaultStateSlug.replace(/-/g, ' ')}`
        }
      ]
    : [...ALERT_TOPIC_OPTIONS];

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SUB_KEY) || '[]');
      if (Array.isArray(saved) && saved.length > 0) {
        const merged = defaultStateSlug && !saved.includes(`state-${defaultStateSlug}`)
          ? [...saved, `state-${defaultStateSlug}`]
          : saved;
        setTopics(merged.slice(0, MAX_TOPICS));
      }
      const savedEmail = localStorage.getItem(EMAIL_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setEmailSaved(true);
      }
    } catch {
      // Ignore storage errors
    }

    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPushState('unsupported');
    } else {
      setPushState(Notification.permission);
    }
  }, [defaultStateSlug]);

  const toggleTopic = (id: string) => {
    setTopics((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, MAX_TOPICS);
      try {
        localStorage.setItem(SUB_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleEnablePush = async () => {
    const primaryTopic = topics[0] || 'jnvst-6';
    const sourcePage = typeof window !== 'undefined' ? window.location.pathname : '/alerts';
    trackJnvEvent({
      name: 'jnv_alert_opt_in_clicked',
      params: { channel: 'fcm_push', topic: primaryTopic, source_page: sourcePage }
    });

    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPushState('unsupported');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setPushState(perm);
      if (perm === 'granted' && 'serviceWorker' in navigator) {
        await navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/' });
        trackJnvEvent({
          name: 'jnv_alert_opt_in_completed',
          params: {
            channel: 'fcm_push',
            topic: primaryTopic,
            ...(defaultStateSlug ? { district_slug: defaultStateSlug } : {})
          }
        });
        const hasVapid = Boolean(process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY);
        setPushNote(
          hasVapid
            ? isHi
              ? 'वेब पुश सेवा सक्रिय हो गई।'
              : 'Web Push worker registered and active.'
            : isHi
              ? 'अनुमति सहेजी गई! लाइव FCM पुश के लिए VAPID कुंजी जोड़ें या WhatsApp चैनल से जुड़ें।'
              : 'Permission saved! Connect NEXT_PUBLIC_FIREBASE_VAPID_KEY for live FCM pushes, or join WhatsApp below.'
        );
      }
    } catch {
      setPushNote(isHi ? 'पुश अनुमति सक्षम नहीं हो सकी।' : 'Could not enable Web Push permission.');
    }
  };

  const handleEmailSignup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) return;
    const primaryTopic = topics[0] || 'jnvst-6';
    const sourcePage = typeof window !== 'undefined' ? window.location.pathname : '/alerts';
    trackJnvEvent({
      name: 'jnv_alert_opt_in_clicked',
      params: { channel: 'email', topic: primaryTopic, source_page: sourcePage }
    });
    try {
      localStorage.setItem(EMAIL_KEY, cleaned);
    } catch {
      // Ignore storage errors
    }
    setEmailSaved(true);
    trackJnvEvent({
      name: 'jnv_alert_opt_in_completed',
      params: {
        channel: 'email',
        topic: primaryTopic,
        ...(defaultStateSlug ? { district_slug: defaultStateSlug } : {})
      }
    });
  };

  return (
    <section className="panel-card glass" style={compact ? { padding: 16 } : undefined}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="panel-title inline-flex items-center gap-2">
            <Bell size={18} style={{ color: 'var(--cyan-text)' }} />
            {isHi ? 'तुरंत अलर्ट प्राप्त करें (मुफ़्त · लॉगिन आवश्यक नहीं)' : 'Instant Exam & Result Alerts (Free · No Login)'}
          </h2>
          <p className="panel-desc">
            {isHi
              ? 'वेब पुश (FCM), उच्च-पहुँच WhatsApp चैनल या साप्ताहिक ईमेल डाइजेस्ट चुनें।'
              : 'Subscribe via Web Push (FCM), high-open-rate WhatsApp Channel, or optional weekly email digest.'}
          </p>
        </div>
        <span className="badge badge-new">Spark $0/mo</span>
      </div>

      {/* Topic Selector */}
      <div className={`grid gap-2 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {optionList.map((opt) => {
          const active = topics.includes(opt.id);
          return (
            <label
              key={opt.id}
              className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-medium"
              style={{
                borderColor: active ? 'var(--verified-border)' : 'var(--border)',
                background: active ? 'rgba(0, 240, 255, 0.08)' : 'rgba(255,255,255,0.02)'
              }}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={() => toggleTopic(opt.id)}
                className="h-4 w-4 accent-cyan-400"
              />
              <span className="capitalize">{isHi ? opt.labelHi : opt.labelEn}</span>
            </label>
          );
        })}
      </div>

      {/* Channel Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleEnablePush}
          disabled={pushState === 'granted' || pushState === 'unsupported'}
          className="btn btn-primary btn-sm min-h-[44px]"
        >
          <Bell size={14} />
          {pushState === 'granted'
            ? isHi ? 'वेब पुश अनुमति सक्रिय' : 'Web Push Enabled'
            : pushState === 'denied'
              ? isHi ? 'ब्राउज़र में अनुमति ब्लॉक है' : 'Push Blocked in Browser'
              : pushState === 'unsupported'
                ? isHi ? 'पुश समर्थित नहीं' : 'Push Not Supported'
                : isHi ? 'वेब पुश (FCM) चालू करें' : 'Enable Web Push (FCM)'}
        </button>

        <a
          href={WHATSAPP_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            const primaryTopic = topics[0] || 'jnvst-6';
            const sourcePage = typeof window !== 'undefined' ? window.location.pathname : '/alerts';
            trackJnvEvent({
              name: 'jnv_alert_opt_in_clicked',
              params: { channel: 'whatsapp', topic: primaryTopic, source_page: sourcePage }
            });
            trackJnvEvent({
              name: 'jnv_alert_opt_in_completed',
              params: {
                channel: 'whatsapp',
                topic: primaryTopic,
                ...(defaultStateSlug ? { district_slug: defaultStateSlug } : {})
              }
            });
          }}
          className="btn btn-whatsapp btn-sm min-h-[44px]"
        >
          <MessageCircle size={14} />
          {isHi ? 'WhatsApp चैनल से जुड़ें' : 'Join WhatsApp Channel'}
        </a>

        <a
          href={TELEGRAM_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost btn-sm min-h-[44px]"
        >
          <Send size={14} />
          {isHi ? 'Telegram चैनल' : 'Join Telegram'}
        </a>
      </div>

      {pushNote && (
        <p className="text-xs" style={{ color: 'var(--cyan-text)' }}>
          {pushNote}
        </p>
      )}

      {/* Optional Weekly Email Digest */}
      {!compact && (
        <form
          onSubmit={handleEmailSignup}
          className="mt-1 flex flex-col gap-2 rounded-xl p-3 sm:flex-row sm:items-center"
          style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
        >
          <div className="flex flex-1 items-center gap-2">
            <Mail size={15} style={{ color: 'var(--cyan-text)', flexShrink: 0 }} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailSaved(false);
              }}
              placeholder={
                isHi
                  ? 'साप्ताहिक PYQ व कटऑफ ईमेल डाइजेस्ट (वैकल्पिक)'
                  : 'Optional weekly PYQ & cutoff email digest'
              }
              className="control-input w-full"
            />
          </div>
          <button type="submit" className="btn btn-ghost btn-sm min-h-[44px]">
            {emailSaved ? (
              <>
                <Check size={14} /> {isHi ? 'प्राथमिकता सहेजी गई' : 'Saved Locally'}
              </>
            ) : isHi ? (
              'साप्ताहिक डाइजेस्ट सहेजें'
            ) : (
              'Save Digest Preference'
            )}
          </button>
        </form>
      )}
      {!compact && (
        <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          {isHi
            ? 'गोपनीयता: प्राथमिकताएँ केवल आपके ब्राउज़र (localStorage) में सहेजी जाती हैं; कोई फ़ोन नंबर या संवेदनशील ID नहीं ली जाती।'
            : 'Privacy note: preferences stay strictly in your browser (localStorage) until you opt into a live mailing list; no phone numbers or IDs collected.'}
        </p>
      )}
    </section>
  );
}
