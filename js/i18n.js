/* ==========================================================================
   Lightweight Bilingual Dictionary & Instant Localizer (EN | हिं)
   Zero-reload DOM translation persisted in localStorage.
   ========================================================================== */

const LANG_KEY = 'jnvtimes-lang';

export const TRANSLATIONS = {
  en: {
    'nav.home': 'Home',
    'nav.tracker': 'Tracker',
    'nav.resources': 'Resources',
    'nav.directory': 'Directory',
    'nav.updates': 'Updates',
    'nav.contribute': 'Contribute',
    'nav.search': 'Search…',
    'hero.pill': 'Independent Navodaya Hub · 8 NVS Regions · 648+ JNVs',
    'hero.title.prefix': 'The Pulse of Every',
    'hero.title.highlight': 'Navodayan',
    'hero.subtitle':
      'Built for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants across India. Fast JNVST updates, Class 6/9/11 lateral entry briefs, CBSE result trackers, interactive school directory, and mobile-light PYQ study kits.',
    'hero.live': 'Live',
    'hero.searchPlaceholder': 'Search JNV school, state, district, or exam notice (e.g. Jaipur, LEST, Admit Card)…',
    'hero.explore': 'Explore',
    'hero.quickJump': 'Quick jump:',
    'updates.eyebrow': 'Real-Time Bulletin',
    'updates.title': 'Live Updates Feed',
    'updates.openHub': 'Open Notice Hub →',
    'updates.refresh': 'Refresh Feed',
    'explorer.eyebrow': 'National Directory',
    'explorer.title': 'Interactive India JNV Explorer',
    'explorer.openDir': 'Full Directory Pages →',
    'spotlight.eyebrow': 'Stories & Heritage',
    'spotlight.title': 'Alumni & Campus Spotlight',
    'resources.eyebrow': 'Study Vault',
    'resources.title': 'Resource Hub & Exam Countdowns',
    'resources.trackerBtn': 'Eligibility & Tracker',
    'resources.vaultBtn': 'Open Study Vault →',
    'community.eyebrow': 'Stay Connected',
    'community.title': 'Never Miss a JNVST Notice, Result, or Reunion',
    'community.wa': 'Join WhatsApp Channel',
    'community.submit': 'Submit Campus News',
    'community.share': 'Share jnvtimes.in',
    'community.digest': 'Weekly Navodayan Digest',
    'community.subscribe': 'Subscribe Free',
    'footer.pages': 'Pages & Modules',
    'footer.regions': 'NVS Regions',
    'footer.official': 'Official References',
    'offline.banner': 'You are currently offline — showing cached content & saved checklists.'
  },
  hi: {
    'nav.home': 'होम',
    'nav.tracker': 'ट्रैकर',
    'nav.resources': 'रिसोर्स',
    'nav.directory': 'डायरेक्टरी',
    'nav.updates': 'अपडेट्स',
    'nav.contribute': 'योगदान',
    'nav.search': 'खोजें…',
    'hero.pill': 'स्वतंत्र नवोदय हब · 8 NVS क्षेत्र · 648+ JNV',
    'hero.title.prefix': 'हर',
    'hero.title.highlight': 'नवोदयन की धड़कन',
    'hero.subtitle':
      'भारत भर के जवाहर नवोदय विद्यालय के छात्रों, पूर्व छात्रों, शिक्षकों और अभ्यर्थियों के लिए समर्पित। तेज़ JNVST अपडेट्स, कक्षा 6/9/11 लेटरल एंट्री गाइड, CBSE रिज़ल्ट ट्रैकर, स्कूल डायरेक्टरी और मोबाइल-फ्रेंडली PYQ स्टडी किट।',
    'hero.live': 'लाइव',
    'hero.searchPlaceholder': 'JNV स्कूल, राज्य, ज़िला या परीक्षा सूचना खोजें (जैसे जयपुर, LEST, एडमिट कार्ड)…',
    'hero.explore': 'खोजें',
    'hero.quickJump': 'त्वरित खोज:',
    'updates.eyebrow': 'रियल-टाइम बुलेटिन',
    'updates.title': 'लाइव अपडेट्स फ़ीड',
    'updates.openHub': 'नोटिस हब खोलें →',
    'updates.refresh': 'फ़ीड रीफ़्रेश',
    'explorer.eyebrow': 'राष्ट्रीय डायरेक्टरी',
    'explorer.title': 'इंटरैक्टिव इंडिया JNV एक्सप्लोरर',
    'explorer.openDir': 'पूरी डायरेक्टरी देखें →',
    'spotlight.eyebrow': 'कहानियाँ और विरासत',
    'spotlight.title': 'पूर्व छात्र और कैंपस स्पॉटलाइट',
    'resources.eyebrow': 'स्टडी वॉल्ट',
    'resources.title': 'रिसोर्स हब और परीक्षा काउंटडाउन',
    'resources.trackerBtn': 'पात्रता और ट्रैकर',
    'resources.vaultBtn': 'स्टडी वॉल्ट खोलें →',
    'community.eyebrow': 'जुड़े रहें',
    'community.title': 'कोई भी JNVST नोटिस, रिज़ल्ट या रीयूनियन मिस न करें',
    'community.wa': 'WhatsApp चैनल जुड़ें',
    'community.submit': 'कैंपस न्यूज़ भेजें',
    'community.share': 'jnvtimes.in शेयर करें',
    'community.digest': 'साप्ताहिक नवोदयन डाइजेस्ट',
    'community.subscribe': 'निःशुल्क सब्सक्राइब करें',
    'footer.pages': 'पेज और मॉड्यूल',
    'footer.regions': 'NVS क्षेत्र',
    'footer.official': 'आधिकारिक लिंक',
    'offline.banner': 'आप अभी ऑफ़लाइन हैं — सेव की गई सामग्री और चेकलिस्ट दिख रही है।'
  }
};

export function getSavedLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function applyLanguage(lang) {
  const active = lang === 'hi' ? 'hi' : 'en';
  const dict = TRANSLATIONS[active];
  document.documentElement.setAttribute('lang', active);
  document.documentElement.setAttribute('data-lang', active);
  try {
    localStorage.setItem(LANG_KEY, active);
  } catch {}

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key && dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key && dict[key]) el.setAttribute('placeholder', dict[key]);
  });

  const toggleBtn = document.getElementById('lang-toggle');
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-label', active === 'en' ? 'Switch language to Hindi' : 'Switch language to English');
    const enSpan = toggleBtn.querySelector('[data-lang-opt="en"]');
    const hiSpan = toggleBtn.querySelector('[data-lang-opt="hi"]');
    if (enSpan) enSpan.classList.toggle('active', active === 'en');
    if (hiSpan) hiSpan.classList.toggle('active', active === 'hi');
  }

  return active;
}
