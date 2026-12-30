'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Locale = 'en' | 'hi';

type Dict = Record<string, string>;

const DICTIONARIES: Record<Locale, Dict> = {
  en: {
    'nav.home': 'Home',
    'nav.tracker': 'Tracker',
    'nav.resources': 'Resources',
    'nav.directory': 'Directory',
    'nav.updates': 'Updates',
    'nav.contribute': 'Contribute',
    'hero.title': 'The Pulse of Every Navodayan',
    'hero.cta.updates': 'Live Updates',
    'hero.cta.tracker': 'Exam Tracker',
    'offline.title': 'You are offline',
    'offline.desc': 'Check your connection and retry to sync live JNVST notices and PYQ downloads.'
  },
  hi: {
    'nav.home': 'होम',
    'nav.tracker': 'ट्रैकर',
    'nav.resources': 'रिसोर्स',
    'nav.directory': 'डायरेक्टरी',
    'nav.updates': 'अपडेट्स',
    'nav.contribute': 'योगदान',
    'hero.title': 'हर नवोदयन की धड़कन',
    'hero.cta.updates': 'लाइव अपडेट्स',
    'hero.cta.tracker': 'एग्ज़ाम ट्रैकर',
    'offline.title': 'आप ऑफ़लाइन हैं',
    'offline.desc': 'लाइव JNVST नोटिस और PYQ डाउनलोड के लिए इंटरनेट कनेक्शन जांचकर पुनः प्रयास करें।'
  }
};

interface LanguageContextValue {
  lang: Locale;
  setLang: (next: Locale) => void;
  toggleLang: () => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = 'jnvtimes-lang';

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Default to 'en' on SSR and first client render to prevent hydration mismatches
  const [lang, setLangState] = useState<Locale>('en');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'hi' || saved === 'en') {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const setLang = (next: Locale) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      document.documentElement.lang = next;
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage restrictions
      }
    }
  };

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang: () => setLang(lang === 'en' ? 'hi' : 'en'),
      t: (key: string, fallback?: string) => DICTIONARIES[lang][key] ?? fallback ?? key
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within <LanguageProvider>');
  }
  return ctx;
}
