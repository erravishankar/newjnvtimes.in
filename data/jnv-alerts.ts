/* ==========================================================================
   Static Top-of-Home Live Alert Ticker Config (/data/jnv-alerts.ts)
   - Zero Firestore reads (Spark $0/month safe).
   - Always label exact dates as tentative / verify at navodaya.gov.in.
   ========================================================================== */

export interface LiveAlertTickerItem {
  id: string;
  badgeEn: string;
  badgeHi: string;
  textEn: string;
  textHi: string;
  href: string;
}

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
