/* ==========================================================================
   JNV Supaul Static Notices Baseline (/data/jnv-supaul-notices.ts)
   - Spark ($0/month) safe static-first fallback for /jnv/bihar/supaul/notices.
   - Zero fabricated dates/deadlines; external links strictly https:// only.
   ========================================================================== */

export type SupaulNoticeCategory = 'admission' | 'admit-card' | 'result' | 'recruitment';

export interface NoticeItem {
  id: string;
  titleEn: string;
  titleHi: string;
  category: SupaulNoticeCategory;
  publishedAt: string; // YYYY-MM-DD
  isPinned?: boolean;
  summaryEn: string;
  summaryHi: string;
  officialUrl?: string;
}

export const JNV_SUPAUL_STATIC_NOTICES: NoticeItem[] = [
  {
    id: 'supaul-jnvst-c6-watch',
    titleEn: 'JNVST Class 6 Registration & Prospectus Watch — Supaul District',
    titleHi: 'JNVST कक्षा 6 आवेदन व प्रॉस्पेक्टस सूचना — सुपौल जिला',
    category: 'admission',
    publishedAt: '2026-12-30',
    isPinned: true,
    summaryEn:
      'Keep birth certificate, Supaul domicile proof, and BEO/DEO counter-signed Class 3–5 rural study certificate ready. Verify exact deadlines on navodaya.gov.in.',
    summaryHi:
      'जन्म प्रमाणपत्र, सुपौल निवास प्रमाण व BEO/DEO सत्यापित कक्षा 3–5 ग्रामीण अध्ययन प्रमाणपत्र तैयार रखें। सटीक अंतिम तिथि navodaya.gov.in पर सत्यापित करें।',
    officialUrl: 'https://navodaya.gov.in/'
  },
  {
    id: 'supaul-lest-c9-c11',
    titleEn: 'Class 9 & 11 Lateral Entry (LEST) Circular Reference',
    titleHi: 'कक्षा 9 व 11 लेटरल एंट्री (LEST) परिपत्र संदर्भ',
    category: 'admission',
    publishedAt: '2026-12-26',
    summaryEn:
      'Vacant-seat lateral entry admissions depend on annual NVS notifications for Bihar / Patna Region. Check official prospectus before applying.',
    summaryHi:
      'रिक्त सीटों पर लेटरल एंट्री प्रवेश बिहार / पटना रीजन हेतु वार्षिक NVS अधिसूचना पर निर्भर करता है। आवेदन से पहले आधिकारिक प्रॉस्पेक्टस देखें।',
    officialUrl: 'https://navodaya.gov.in/'
  },
  {
    id: 'supaul-admit-card-watch',
    titleEn: 'Admit Card Download Advisory — Check Candidate Portal Only',
    titleHi: 'एडमिट कार्ड डाउनलोड सलाह — केवल आधिकारिक पोर्टल जाँचें',
    category: 'admit-card',
    publishedAt: '2026-12-22',
    summaryEn:
      'Never rely on unofficial forwarded PDFs. Download admit cards exclusively from the official Navodaya Vidyalaya Samiti portal.',
    summaryHi:
      'अनौपचारिक फॉरवर्ड PDF पर भरोसा न करें। एडमिट कार्ड केवल आधिकारिक नवोदय विद्यालय समिति पोर्टल से डाउनलोड करें।',
    officialUrl: 'https://navodaya.gov.in/'
  },
  {
    id: 'supaul-result-merit-guide',
    titleEn: 'Selection List & Waiting List Verification Guide',
    titleHi: 'चयन सूची व प्रतीक्षा सूची सत्यापन मार्गदर्शिका',
    category: 'result',
    publishedAt: '2026-12-18',
    summaryEn:
      'Final selection for JNV Supaul is strictly subject to the official NVS merit list published on navodaya.gov.in and Patna Regional Office notices.',
    summaryHi:
      'JNV सुपौल में अंतिम चयन केवल navodaya.gov.in व पटना क्षेत्रीय कार्यालय द्वारा जारी आधिकारिक NVS मेरिट सूची के अधीन है।',
    officialUrl: 'https://navodaya.gov.in/'
  },
  {
    id: 'supaul-nvs-recruitment-2026',
    titleEn: 'NVS Recruitment Watch (TGT / PGT / Non-Teaching Staff)',
    titleHi: 'NVS भर्ती सूचना (TGT / PGT / गैर-शिक्षण स्टाफ)',
    category: 'recruitment',
    publishedAt: '2026-12-10',
    summaryEn:
      'All contractual or regular recruitment circulars for Patna Region / JNV campuses are released strictly through official NVS notifications.',
    summaryHi:
      'पटना रीजन / JNV परिसरों हेतु सभी नियमित व संविदा भर्ती परिपत्र केवल आधिकारिक NVS अधिसूचनाओं से जारी होते हैं।',
    officialUrl: 'https://navodaya.gov.in/'
  },
  {
    id: 'supaul-archive-tc-note',
    titleEn: 'Archive: Transfer Certificate (TC) & Class 9 Migration Advisory',
    titleHi: 'पुरालेख: स्थानांतरण प्रमाणपत्र (TC) व कक्षा 9 माइग्रेशन सूचना',
    category: 'admission',
    publishedAt: '2026-09-15',
    summaryEn:
      'Earlier circular note reminding parents to verify TC/migration paperwork directly through the official school office notice board.',
    summaryHi:
      'अभिभावकों को TC व माइग्रेशन दस्तावेज़ सीधे विद्यालय कार्यालय सूचना पट्ट से सत्यापित करने की पूर्व सूचना।',
    officialUrl: 'https://navodaya.gov.in/'
  }
];
