'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, CheckCircle2, Clock, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { useAuth } from './AuthProvider';

interface MissingItem {
  key: string;
  labelEn: string;
  labelHi: string;
  href: string;
  quickEditable?: boolean;
}

interface CompletenessPayload {
  ok: boolean;
  primaryPurpose: 'student' | 'affiliate' | 'alumni' | 'teacher';
  completionPercent: number;
  isComplete: boolean;
  displayName: string;
  cityState: string;
  targetExam: string;
  missingItems: MissingItem[];
}

const SNOOZE_KEY = 'jnv_profile_nudge_snooze_until_v1';
const SNOOZE_MS = 24 * 60 * 60 * 1000;

const PURPOSE_TITLE: Record<string, { en: string; hi: string }> = {
  student: { en: 'Student Profile', hi: 'स्टूडेंट प्रोफाइल' },
  affiliate: { en: 'Affiliate Partner Profile', hi: 'एफिलिएट पार्टनर प्रोफाइल' },
  alumni: { en: 'Alumni Network Profile', hi: 'एलुमनाई नेटवर्क प्रोफाइल' },
  teacher: { en: 'Teacher Hub Profile', hi: 'टीचर हब प्रोफाइल' }
};

export function ProfileCompletenessToast() {
  const pathname = usePathname() || '/';
  const { user, loading } = useAuth();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [data, setData] = useState<CompletenessPayload | null>(null);
  const [visible, setVisible] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [cityState, setCityState] = useState('');
  const [phone, setPhone] = useState('');
  const [targetExam, setTargetExam] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const suppressedRoute =
    pathname.startsWith('/login') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/payment');

  useEffect(() => {
    if (loading || !user || suppressedRoute) {
      setVisible(false);
      return;
    }

    try {
      const until = Number(window.localStorage.getItem(SNOOZE_KEY) || '0');
      if (Number.isFinite(until) && until > Date.now()) {
        return;
      }
    } catch {
      // Ignore storage errors
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/profile/completeness', { cache: 'no-store' });
        if (!res.ok) return;
        const json = (await res.json()) as CompletenessPayload;
        if (cancelled || !json.ok || json.isComplete) return;
        setData(json);
        setDisplayName(json.displayName || '');
        setCityState(json.cityState || '');
        setTargetExam(json.targetExam || '');
        setVisible(true);
      } catch {
        // Non-fatal
      }
    }, 1800);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [loading, user, suppressedRoute]);

  const snoozeFor24h = () => {
    try {
      window.localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  const handleQuickSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    try {
      const res = await fetch('/api/profile/completeness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: displayName.trim() || undefined,
          cityState: cityState.trim() || undefined,
          phone: phone.trim() || undefined,
          targetExam: targetExam.trim() || undefined
        })
      });
      const json = (await res.json()) as CompletenessPayload & { error?: string };
      if (!res.ok || !json.ok) {
        setSaveMsg(json.error || 'Could not update profile.');
        setSaving(false);
        return;
      }
      setData(json);
      setPhone('');
      if (json.isComplete) {
        setSaveMsg(isHi ? 'प्रोफाइल 100% पूर्ण हो गया!' : 'Profile 100% complete!');
        setTimeout(() => setVisible(false), 1800);
      } else {
        setQuickOpen(false);
        setSaveMsg(isHi ? 'विवरण सहेजा गया।' : 'Details saved.');
      }
    } catch {
      setSaveMsg('Network error.');
    } finally {
      setSaving(false);
    }
  };

  if (!visible || !data || data.isComplete) return null;

  const purposeLabel = PURPOSE_TITLE[data.primaryPurpose] || PURPOSE_TITLE.student;
  const hasQuickItems = data.missingItems.some((m) => m.quickEditable);
  const primaryHref = data.missingItems[0]?.href || '/student';

  return (
    <aside
      aria-label="Profile completeness reminder"
      className="fixed bottom-4 right-4 z-50 w-[min(92vw,370px)] rounded-2xl border p-4 shadow-2xl backdrop-blur-xl"
      style={{
        borderColor: 'rgba(34,211,238,0.35)',
        background: 'rgba(11, 18, 32, 0.94)',
        color: '#f8fafc'
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg"
            style={{ background: 'rgba(34,211,238,0.14)', color: 'var(--cyan-text)' }}
          >
            <Sparkles size={15} />
          </span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? purposeLabel.hi : purposeLabel.en} · {data.completionPercent}%
            </div>
            <h3 className="text-sm font-extrabold leading-tight">
              {isHi ? 'अपना प्रोफाइल पूरा करें' : 'Complete Your Profile'}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={snoozeFor24h}
          aria-label="Dismiss reminder for 24 hours"
          className="rounded-lg p-1 opacity-70 hover:opacity-100"
        >
          <X size={15} />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${data.completionPercent}%`, background: 'var(--cyan-text)' }}
        />
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
        {isHi
          ? 'बेहतर रोडमैप, मेंटरशिप और सत्यापित भुगतान के लिए ये जानकारी जोड़ें:'
          : 'Add the remaining details to unlock personalized tools & verified payouts:'}
      </p>

      <ul className="mt-2 flex flex-col gap-1.5 text-xs">
        {data.missingItems.slice(0, 3).map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/70 px-2.5 py-1.5">
            <span className="text-slate-200">{isHi ? item.labelHi : item.labelEn}</span>
            <Link
              href={item.href}
              onClick={snoozeFor24h}
              className="shrink-0 font-bold inline-flex items-center gap-0.5"
              style={{ color: 'var(--cyan-text)' }}
            >
              {isHi ? 'पूरा करें' : 'Fix'} <ArrowRight size={11} />
            </Link>
          </li>
        ))}
      </ul>

      {saveMsg ? (
        <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--verified)' }}>
          <CheckCircle2 size={12} />
          <span>{saveMsg}</span>
        </div>
      ) : null}

      {quickOpen ? (
        <form onSubmit={handleQuickSave} className="mt-3 flex flex-col gap-2 border-t border-slate-800 pt-2.5">
          {!data.displayName ? (
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={isHi ? 'पूरा नाम' : 'Full Name'}
              className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs"
            />
          ) : null}
          {!data.cityState ? (
            <input
              type="text"
              value={cityState}
              onChange={(e) => setCityState(e.target.value)}
              placeholder={isHi ? 'शहर, राज्य (जैसे Patna, Bihar)' : 'City, State (e.g. Patna, Bihar)'}
              className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs"
            />
          ) : null}
          {data.missingItems.some((m) => m.key === 'phone') ? (
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={isHi ? '10-अंकीय मोबाइल नंबर' : '10-digit Mobile Number'}
              className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs font-mono"
            />
          ) : null}
          {data.primaryPurpose === 'student' && !data.targetExam ? (
            <input
              type="text"
              value={targetExam}
              onChange={(e) => setTargetExam(e.target.value)}
              placeholder={isHi ? 'लक्ष्य परीक्षा (जैसे JNVST, SSC CGL)' : 'Target Exam (e.g. JNVST, SSC CGL)'}
              className="rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-xs"
            />
          ) : null}
          <div className="flex items-center gap-2">
            <button type="submit" disabled={saving} className="btn btn-primary btn-sm text-xs flex-1">
              {saving ? (isHi ? 'सहेज रहे हैं...' : 'Saving...') : isHi ? 'सहेजें' : 'Save Details'}
            </button>
            <button type="button" onClick={() => setQuickOpen(false)} className="btn btn-ghost btn-sm text-xs">
              {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {hasQuickItems ? (
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              className="btn btn-primary btn-sm text-xs"
            >
              {isHi ? 'यहीं पूरा करें' : 'Quick Complete'}
            </button>
          ) : (
            <Link href={primaryHref} onClick={snoozeFor24h} className="btn btn-primary btn-sm text-xs">
              {isHi ? 'प्रोफाइल खोलें' : 'Complete Now'}
            </Link>
          )}
          <button
            type="button"
            onClick={snoozeFor24h}
            className="btn btn-ghost btn-sm text-[11px] inline-flex items-center gap-1"
          >
            <Clock size={12} /> {isHi ? 'बाद में याद दिलाएं' : 'Remind Later'}
          </button>
        </div>
      )}
    </aside>
  );
}
