/* ==========================================================================
   Static Exam-Season Banner Config (/data/exam-season-banner.ts)
   - Zero Firestore reads (Spark $0/month safe).
   - Update only these static bilingual strings during new exam seasons.
   ========================================================================== */

export interface ExamSeasonBannerConfig {
  id: string;
  enabled: boolean;
  badgeEn: string;
  badgeHi: string;
  messageEn: string;
  messageHi: string;
  links: { labelEn: string; labelHi: string; href: string; external?: boolean }[];
}

export const EXAM_SEASON_BANNER: ExamSeasonBannerConfig = {
  id: 'jnvst-cycle-2027-readiness',
  enabled: true,
  badgeEn: 'Exam Season',
  badgeHi: 'परीक्षा सत्र',
  messageEn:
    'Start early for JNVST Class 6 & Class 9 (LEST): practice bilingual questions, check documents, and verify official dates directly on navodaya.gov.in.',
  messageHi:
    'JNVST कक्षा 6 व कक्षा 9 (LEST) की तैयारी समय पर शुरू करें: द्विभाषी अभ्यास करें, दस्तावेज़ जाँचें और आधिकारिक तिथियाँ navodaya.gov.in पर सत्यापित करें।',
  links: [
    { labelEn: 'JNVST Prep', labelHi: 'तैयारी हब', href: '/jnvst-prep' },
    { labelEn: 'Resources', labelHi: 'संसाधन', href: '/resources' },
    {
      labelEn: 'navodaya.gov.in',
      labelHi: 'navodaya.gov.in',
      href: 'https://navodaya.gov.in',
      external: true
    }
  ]
};
