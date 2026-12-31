/* ==========================================================================
   Alerts & Notifications Config & Static Fallback (/data/jnv-alerts.ts)
   - Zero Firestore reads (Spark $0/month safe).
   - Always verify exact dates/deadlines at https://navodaya.gov.in.
   ========================================================================== */

export interface LiveAlertTickerItem {
  id: string;
  badgeEn: string;
  badgeHi: string;
  textEn: string;
  textHi: string;
  href: string;
}

export type AlertCategory = 'admission' | 'admit-card' | 'result' | 'recruitment';
export type AlertExam = 'class-6' | 'class-9' | 'class-11' | 'nvs';

export interface AlertDoc {
  id: string;
  titleEn: string;
  titleHi: string;
  category: AlertCategory;
  exam: AlertExam;
  stateSlug?: string;
  officialUrl: string;
  publishedAt: string;
  isPinned: boolean;
}

export interface AlertSubscriptionDoc {
  topics: string[];
  fcmToken: string | null;
  locale: 'en' | 'hi';
  updatedAt: string;
}

export const ALERT_TOPIC_OPTIONS = [
  { id: 'jnvst-6', labelEn: 'Class 6 JNVST', labelHi: 'कक्षा 6 JNVST' },
  { id: 'jnvst-9', labelEn: 'Class 9 Lateral Entry', labelHi: 'कक्षा 9 लेटरल एंट्री' },
  { id: 'jnvst-11', labelEn: 'Class 11 Lateral Entry', labelHi: 'कक्षा 11 लेटरल एंट्री' },
  { id: 'nvs-jobs', labelEn: 'NVS Recruitment (TGT/PGT/Staff)', labelHi: 'NVS भर्ती (TGT/PGT/स्टाफ)' },
  { id: 'state-bihar', labelEn: 'Bihar Region Updates', labelHi: 'बिहार राज्य अपडेट' },
  { id: 'state-uttar-pradesh', labelEn: 'Uttar Pradesh Updates', labelHi: 'उत्तर प्रदेश अपडेट' }
] as const;

export const STATIC_PUBLIC_ALERTS: AlertDoc[] = [
  {
    id: 'alert-jnvst-c6-2026',
    titleEn: 'JNVST Class 6 Registration & Prospectus Guide — Verify Official Dates at navodaya.gov.in',
    titleHi: 'JNVST कक्षा 6 आवेदन व प्रॉस्पेक्टस मार्गदर्शिका — navodaya.gov.in पर आधिकारिक तिथि सत्यापित करें',
    category: 'admission',
    exam: 'class-6',
    officialUrl: 'https://navodaya.gov.in',
    publishedAt: '2026-12-30',
    isPinned: true
  },
  {
    id: 'alert-jnvst-c9-2026',
    titleEn: 'Class 9 Lateral Entry (LEST) Eligibility & Document Checklist Updated',
    titleHi: 'कक्षा 9 लेटरल एंट्री (LEST) पात्रता व दस्तावेज़ चेकलिस्ट अपडेट की गई',
    category: 'admission',
    exam: 'class-9',
    officialUrl: 'https://navodaya.gov.in',
    publishedAt: '2026-12-28',
    isPinned: false
  },
  {
    id: 'alert-jnvst-admit-card',
    titleEn: 'Admit Card Watch: Check Official Candidate Portal Before Exam Day',
    titleHi: 'एडमिट कार्ड सूचना: परीक्षा दिवस से पहले आधिकारिक पोर्टल जाँचें',
    category: 'admit-card',
    exam: 'class-6',
    officialUrl: 'https://navodaya.gov.in',
    publishedAt: '2026-12-26',
    isPinned: false
  },
  {
    id: 'alert-jnvst-result-watch',
    titleEn: 'Result & Selection List Guide — Official Merit Lists Published Only on NVS Portal',
    titleHi: 'परिणाम व चयन सूची मार्गदर्शिका — आधिकारिक मेरिट सूची केवल NVS पोर्टल पर जारी होती है',
    category: 'result',
    exam: 'class-6',
    officialUrl: 'https://navodaya.gov.in',
    publishedAt: '2026-12-24',
    isPinned: false
  },
  {
    id: 'alert-nvs-recruitment',
    titleEn: 'NVS Recruitment Tracker — TGT, PGT & Non-Teaching Official Circular Watch',
    titleHi: 'NVS भर्ती ट्रैकर — TGT, PGT व गैर-शिक्षण आधिकारिक परिपत्र',
    category: 'recruitment',
    exam: 'nvs',
    officialUrl: 'https://navodaya.gov.in',
    publishedAt: '2026-12-22',
    isPinned: false
  }
];

export const JNV_LIVE_ALERTS: LiveAlertTickerItem[] = [
  {
    id: 'alert-c6-forms',
    badgeEn: 'Forms',
    badgeHi: 'आवेदन',
    textEn: 'JNVST Class 6 & 9 lateral entry cycle — check tentative windows & verify officially at navodaya.gov.in',
    textHi: 'JNVST कक्षा 6 व 9 सत्र — संभावित तिथियाँ देखें व navodaya.gov.in पर आधिकारिक पुष्टि करें',
    href: '/jnvst-prep/alerts'
  },
  {
    id: 'alert-eligibility',
    badgeEn: 'Tool',
    badgeHi: 'टूल',
    textEn: 'Check Class 6 / 9 / 11 DOB eligibility instantly with our free calculator',
    textHi: 'कक्षा 6 / 9 / 11 के लिए अपनी आयु पात्रता तुरंत जाँचें',
    href: '/jnvst-prep/eligibility'
  },
  {
    id: 'alert-omr',
    badgeEn: 'Practice',
    badgeHi: 'अभ्यास',
    textEn: 'Try Timed OMR Practice + Mistake Notebook (opens hints directly in Navo)',
    textHi: 'टाइम्ड OMR अभ्यास + गलती नोटबुक आज़माएँ (नवो हिंट सहित)',
    href: '/jnvst-prep/omr'
  },
  {
    id: 'alert-cutoff',
    badgeEn: 'Estimate',
    badgeHi: 'अनुमान',
    textEn: 'Compare your mock score against indicative Rural/Urban cutoff bands',
    textHi: 'अपने स्कोर की तुलना अनुमानित ग्रामीण/शहरी कटऑफ बैंड से करें',
    href: '/jnvst-prep/cutoff-checker'
  }
];
