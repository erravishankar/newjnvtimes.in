/* ==========================================================================
   Bihar JNV State Hub-and-Spoke Registry (/data/bihar-jnv-districts.ts)
   - All 39 real Bihar JNV entries under NVS Patna Region.
   - Zero fabricated personal contacts; Supaul (`bihar-supaul`) is the featured spoke.
   ========================================================================== */

export type BiharDivision =
  | 'Kosi'
  | 'Mithilanchal'
  | 'Magadh'
  | 'Tirhut'
  | 'Bhojpur'
  | 'Seemanchal'
  | 'Patna';

export interface BiharDistrictSummary {
  districtSlug: string;
  districtName: string;
  districtNameHi: string;
  division: BiharDivision;
  verificationStatus: 'verified' | 'needs-review' | 'pending-verification';
  lastVerifiedAt: string;
  nearbySlugs: string[];
  featured?: boolean;
}

export const BIHAR_DIVISIONS: readonly BiharDivision[] = [
  'Kosi',
  'Mithilanchal',
  'Magadh',
  'Tirhut',
  'Bhojpur',
  'Seemanchal',
  'Patna'
];

export const BIHAR_JNV_DISTRICTS: readonly BiharDistrictSummary[] = [
  { districtSlug: 'supaul', districtName: 'Supaul', districtNameHi: 'सुपौल', division: 'Kosi', verificationStatus: 'needs-review', lastVerifiedAt: '2026-12-31', nearbySlugs: ['madhepura', 'saharsa', 'araria', 'purnia'], featured: true },
  { districtSlug: 'madhepura', districtName: 'Madhepura', districtNameHi: 'मधेपुरा', division: 'Kosi', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['supaul', 'saharsa', 'purnia', 'khagaria'] },
  { districtSlug: 'saharsa', districtName: 'Saharsa', districtNameHi: 'सहरसा', division: 'Kosi', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['supaul', 'madhepura', 'khagaria', 'darbhanga'] },
  { districtSlug: 'khagaria', districtName: 'Khagaria', districtNameHi: 'खगड़िया', division: 'Kosi', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['saharsa', 'begusarai', 'bhagalpur', 'madhepura'] },

  { districtSlug: 'araria', districtName: 'Araria', districtNameHi: 'अररिया', division: 'Seemanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['supaul', 'purnia', 'kishanganj', 'katihar'] },
  { districtSlug: 'purnea', districtName: 'Purnea', districtNameHi: 'पूर्णिया', division: 'Seemanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['araria', 'katihar', 'madhepura', 'kishanganj'] },
  { districtSlug: 'katihar', districtName: 'Katihar', districtNameHi: 'कटिहार', division: 'Seemanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['purnea', 'bhagalpur', 'kishanganj', 'araria'] },
  { districtSlug: 'kishanganj', districtName: 'Kishanganj', districtNameHi: 'किशनगंज', division: 'Seemanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['araria', 'purnea', 'katihar', 'supaul'] },

  { districtSlug: 'darbhanga', districtName: 'Darbhanga', districtNameHi: 'दरभंगा', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['madhubani', 'samastipur', 'saharsa', 'muzaffarpur'] },
  { districtSlug: 'madhubani', districtName: 'Madhubani', districtNameHi: 'मधुबनी', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['darbhanga', 'supaul', 'sitamarhi', 'samastipur'] },
  { districtSlug: 'samastipur', districtName: 'Samastipur', districtNameHi: 'समस्तीपुर', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['darbhanga', 'begusarai', 'muzaffarpur', 'vaishali'] },
  { districtSlug: 'begusarai', districtName: 'Begusarai', districtNameHi: 'बेगूसराय', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['samastipur', 'khagaria', 'lakhisarai', 'patna'] },
  { districtSlug: 'bhagalpur', districtName: 'Bhagalpur', districtNameHi: 'भागलपुर', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['banka', 'munger', 'khagaria', 'katihar'] },
  { districtSlug: 'banka', districtName: 'Banka', districtNameHi: 'बांका', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['bhagalpur', 'jamui', 'munger', 'katihar'] },
  { districtSlug: 'munger', districtName: 'Munger', districtNameHi: 'मुंगेर', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['bhagalpur', 'lakhisarai', 'jamui', 'khagaria'] },
  { districtSlug: 'lakhisarai', districtName: 'Lakhisarai', districtNameHi: 'लखीसराय', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['munger', 'shekhpura', 'begusarai', 'jamui'] },
  { districtSlug: 'jamui', districtName: 'Jamui', districtNameHi: 'जमुई', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['banka', 'munger', 'lakhisarai', 'nawada'] },
  { districtSlug: 'shekhpura', districtName: 'Sheikhpura', districtNameHi: 'शेखपुरा', division: 'Mithilanchal', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['lakhisarai', 'nalanda', 'nawada', 'jamui'] },

  { districtSlug: 'muzaffarpur', districtName: 'Muzaffarpur', districtNameHi: 'मुज़फ़्फ़रपुर', division: 'Tirhut', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['vaishali', 'sitamarhi', 'east-champaran', 'darbhanga'] },
  { districtSlug: 'sitamarhi', districtName: 'Sitamarhi', districtNameHi: 'सीतामढ़ी', division: 'Tirhut', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['sheohar', 'madhubani', 'muzaffarpur', 'east-champaran'] },
  { districtSlug: 'sheohar', districtName: 'Sheohar', districtNameHi: 'शिवहर', division: 'Tirhut', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['sitamarhi', 'east-champaran', 'muzaffarpur', 'madhubani'] },
  { districtSlug: 'east-champaran', districtName: 'East Champaran', districtNameHi: 'पूर्वी चंपारण', division: 'Tirhut', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['west-champaran', 'sheohar', 'muzaffarpur', 'gopalganj'] },
  { districtSlug: 'west-champaran', districtName: 'West Champaran', districtNameHi: 'पश्चिमी चंपारण', division: 'Tirhut', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['east-champaran', 'gopalganj', 'siwan', 'muzaffarpur'] },
  { districtSlug: 'vaishali', districtName: 'Vaishali', districtNameHi: 'वैशाली', division: 'Tirhut', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['patna', 'muzaffarpur', 'saran', 'samastipur'] },

  { districtSlug: 'patna', districtName: 'Patna', districtNameHi: 'पटना', division: 'Patna', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['nalanda', 'vaishali', 'bhojpur', 'jehanabad'] },
  { districtSlug: 'nalanda', districtName: 'Nalanda', districtNameHi: 'नालंदा', division: 'Patna', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['patna', 'nawada', 'shekhpura', 'jehanabad'] },
  { districtSlug: 'saran', districtName: 'Saran', districtNameHi: 'सारण', division: 'Patna', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['siwan', 'vaishali', 'bhojpur', 'gopalganj'] },
  { districtSlug: 'siwan', districtName: 'Siwan', districtNameHi: 'सीवान', division: 'Patna', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['gopalganj', 'saran', 'east-champaran', 'bhojpur'] },
  { districtSlug: 'gopalganj', districtName: 'Gopalganj', districtNameHi: 'गोपालगंज', division: 'Patna', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['siwan', 'east-champaran', 'west-champaran', 'saran'] },

  { districtSlug: 'bhojpur', districtName: 'Bhojpur', districtNameHi: 'भोजपुर', division: 'Bhojpur', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['buxar', 'rohtas', 'patna', 'arwal'] },
  { districtSlug: 'buxar', districtName: 'Buxar', districtNameHi: 'बक्सर', division: 'Bhojpur', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['bhojpur', 'kaimur', 'rohtas', 'saran'] },
  { districtSlug: 'rohtas', districtName: 'Rohtas', districtNameHi: 'रोहतास', division: 'Bhojpur', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['kaimur', 'aurangabad', 'bhojpur', 'buxar'] },
  { districtSlug: 'kaimur', districtName: 'Kaimur', districtNameHi: 'कैमूर', division: 'Bhojpur', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['rohtas', 'buxar', 'aurangabad', 'bhojpur'] },

  { districtSlug: 'gaya-i', districtName: 'Gaya I', districtNameHi: 'गया I', division: 'Magadh', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['gaya-ii', 'jehanabad', 'aurangabad', 'nawada'] },
  { districtSlug: 'gaya-ii', districtName: 'Gaya II', districtNameHi: 'गया II', division: 'Magadh', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['gaya-i', 'jehanabad', 'aurangabad', 'nawada'] },
  { districtSlug: 'aurangabad', districtName: 'Aurangabad', districtNameHi: 'औरंगाबाद', division: 'Magadh', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['rohtas', 'gaya-i', 'arwal', 'jehanabad'] },
  { districtSlug: 'nawada', districtName: 'Nawada', districtNameHi: 'नवादा', division: 'Magadh', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['nalanda', 'gaya-i', 'jamui', 'shekhpura'] },
  { districtSlug: 'jehanabad', districtName: 'Jehanabad', districtNameHi: 'जहानाबाद', division: 'Magadh', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['arwal', 'patna', 'nalanda', 'gaya-i'] },
  { districtSlug: 'arwal', districtName: 'Arwal', districtNameHi: 'अरवल', division: 'Magadh', verificationStatus: 'pending-verification', lastVerifiedAt: '2026-12-30', nearbySlugs: ['jehanabad', 'bhojpur', 'aurangabad', 'patna'] }
];

export function getBiharDistrictMeta(slug: string): BiharDistrictSummary | null {
  return BIHAR_JNV_DISTRICTS.find((d) => d.districtSlug === slug) ?? null;
}

export const BIHAR_HUB_FAQS = [
  {
    qEn: 'Which NVS Regional Office oversees Jawahar Navodaya Vidyalayas in Bihar?',
    qHi: 'बिहार के जवाहर नवोदय विद्यालय किस NVS क्षेत्रीय कार्यालय के अधीन आते हैं?',
    aEn: 'All Bihar JNVs (39 campuses across 38 districts, including Gaya I & Gaya II) operate under the NVS Patna Regional Office (CBSE co-educational residential schools).',
    aHi: 'बिहार के सभी JNV (38 जिलों में 39 परिसर, गया I व गया II सहित) NVS पटना क्षेत्रीय कार्यालय के अंतर्गत CBSE सह-शिक्षा आवासीय विद्यालय हैं।'
  },
  {
    qEn: 'How can Bihar students apply for JNVST Class 6, 9, and 11 admissions?',
    qHi: 'बिहार के छात्र कक्षा 6, 9 व 11 प्रवेश के लिए आवेदन कैसे करें?',
    aEn: 'Admissions are conducted strictly through official NVS notifications on https://navodaya.gov.in. Always verify district domicile, rural quota certificates, and DOB windows in the current prospectus.',
    aHi: 'प्रवेश केवल https://navodaya.gov.in पर आधिकारिक NVS अधिसूचनाओं से होते हैं। जिला निवास, ग्रामीण प्रमाणपत्र व DOB सीमा हमेशा वर्तमान प्रॉस्पेक्टस से सत्यापित करें।'
  },
  {
    qEn: 'Are JNVTimes district cutoffs or schedules official?',
    qHi: 'क्या JNVTimes पर दिखाए गए कटऑफ या तिथियाँ आधिकारिक हैं?',
    aEn: 'No. Official NVS notifications, prospectus guidelines, and merit lists on https://navodaya.gov.in are always the final authority.',
    aHi: 'नहीं। https://navodaya.gov.in पर जारी आधिकारिक NVS अधिसूचनाएँ, प्रॉस्पेक्टस और मेरिट सूची ही अंतिम मान्य हैं।'
  }
];
