/* ==========================================================================
   JNV Supaul Flagship Profile & Reusable Schema (/data/jnv-supaul.ts)
   - Spark ($0/month) static grounding; zero unverified personal phones,
     staff names, or emails.
   - Verify exact affiliation, UDISE & circular dates on official portals.
   ========================================================================== */

export interface JnvProfileHighlight {
  titleEn: string;
  titleHi: string;
  detailEn: string;
  detailHi: string;
}

export interface JnvProfileNotice {
  id: string;
  tagEn: string;
  tagHi: string;
  titleEn: string;
  titleHi: string;
  date: string;
  url: string;
}

export interface JnvProfileFaq {
  qEn: string;
  qHi: string;
  aEn: string;
  aHi: string;
}

export interface JnvSchoolProfile {
  id: string;
  stateSlug: string;
  districtSlug: string;
  region: string;
  regionHi: string;
  affiliationNo: string;
  establishedYear: number;
  mediumEn: string;
  mediumHi: string;
  pinCode: string;
  addressDisplay: string;
  addressDisplayHi: string;
  mapsQuery: string;
  officialWebsiteUrl: string;
  verificationStatus: 'verified' | 'needs-review';
  lastVerifiedAt: string;
  udiseNote: string;
  sourceNote: string;
  highlights: JnvProfileHighlight[];
  academics: JnvProfileHighlight[];
  notices: JnvProfileNotice[];
  alumniBatches: string[];
  faqs: JnvProfileFaq[];
}

export const JNV_SUPAUL_PROFILE: JnvSchoolProfile = {
  id: 'bihar-supaul',
  stateSlug: 'bihar',
  districtSlug: 'supaul',
  region: 'Patna Region',
  regionHi: 'पटना रीजन',
  affiliationNo: '~340016 (reported — verify on CBSE SARAS)',
  establishedYear: 1987,
  mediumEn: 'Bilingual (Hindi & English, CBSE)',
  mediumHi: 'द्विभाषी (हिन्दी व अंग्रेज़ी, CBSE)',
  pinCode: '852131',
  addressDisplay: 'Pathra / Ward No. 05 / Kariho reference area, Supaul, Bihar — 852131',
  addressDisplayHi: 'पथरा / वार्ड सं. 05 / करिहो संदर्भ क्षेत्र, सुपौल, बिहार — 852131',
  mapsQuery: 'Jawahar Navodaya Vidyalaya Supaul Pathra Bihar 852131',
  officialWebsiteUrl: 'https://navodaya.gov.in',
  verificationStatus: 'needs-review',
  lastVerifiedAt: '2026-12-30',
  udiseNote: '10061014301 (reference — verify against official UDISE+ / NVS record)',
  sourceNote:
    'Community-verified baseline snapshot referencing public NVS Patna Region, CBSE (~340016), and UDISE (10061014301) records. No personal phone numbers, staff names, or unverified emails are published.',
  highlights: [
    {
      titleEn: 'Residential Co-Ed Campus (Classes 6–12)',
      titleHi: 'सह-शिक्षा आवासीय परिसर (कक्षा 6–12)',
      detailEn: 'Separate boys’ and girls’ hostels under the NVS 4-house residential framework supporting free quality school education.',
      detailHi: 'मुफ़्त गुणवत्तापूर्ण शिक्षा के लिए NVS के 4-हाउस आवासीय ढाँचे के अंतर्गत अलग-अलग छात्र व छात्रा छात्रावास।'
    },
    {
      titleEn: 'Class 9 Migration Exchange',
      titleHi: 'कक्षा 9 माइग्रेशन योजना',
      detailEn: 'Follows NVS national integration policy where a cohort of Class 9 students migrates across linguistic regions for one academic year.',
      detailHi: 'राष्ट्रीय एकीकरण नीति के तहत कक्षा 9 के चुनिंदा विद्यार्थियों का एक वर्ष हेतु अन्य भाषी राज्य के JNV में प्रवास।'
    },
    {
      titleEn: 'Sports, NCC & Holistic Calendar',
      titleHi: 'खेल, NCC व वार्षिक गतिविधियाँ',
      detailEn: 'Annual participation across NVS cluster/regional sports meets, cultural programs, Scouts & Guides, and exam prep.',
      detailHi: 'वार्षिक NVS क्लस्टर/क्षेत्रीय खेल प्रतियोगिताओं, सांस्कृतिक कार्यक्रमों व स्काउट्स एवं गाइड्स में सहभागिता।'
    }
  ],
  academics: [
    {
      titleEn: 'Secondary & Senior Secondary Streams',
      titleHi: 'माध्यमिक व उच्च माध्यमिक संकाय',
      detailEn: 'CBSE curriculum for Classes 6–10 with three-language formula; verify exact active Class 11–12 streams (Science / Humanities / Commerce) in the latest school notice.',
      detailHi: 'कक्षा 6–10 हेतु त्रिभाषा सूत्र सहित CBSE पाठ्यक्रम; कक्षा 11–12 के सक्रिय संकायों की पुष्टि नवीनतम विद्यालय सूचना से करें।'
    },
    {
      titleEn: 'Labs, Library & ICT Reference',
      titleHi: 'प्रयोगशाला, पुस्तकालय व ICT संदर्भ',
      detailEn: 'Core residential JNVs maintain science laboratories, computer/ICT rooms, and reading libraries supporting CBSE board preparation.',
      detailHi: 'आवासीय JNV परिसर में CBSE बोर्ड तैयारी हेतु विज्ञान प्रयोगशालाएँ, कंप्यूटर/ICT कक्ष और पुस्तकालय उपलब्ध रहते हैं।'
    }
  ],
  notices: [
    {
      id: 'supaul-admission-window',
      tagEn: 'Admission',
      tagHi: 'प्रवेश',
      titleEn: 'JNVST Class 6 & Class 9 Lateral Entry — Verify Supaul District Application Window',
      titleHi: 'JNVST कक्षा 6 व 9 लेटरल एंट्री — सुपौल जिला आवेदन तिथि सत्यापित करें',
      date: '2026-12-30',
      url: 'https://navodaya.gov.in'
    },
    {
      id: 'supaul-tc-migration',
      tagEn: 'TC / Migration',
      tagHi: 'TC / माइग्रेशन',
      titleEn: 'Transfer Certificate (TC) & Class 9 Migration Guidelines — Contact Office via Official NVS Notice',
      titleHi: 'स्थानांतरण प्रमाणपत्र (TC) व कक्षा 9 माइग्रेशन नियम — आधिकारिक NVS सूचना देखें',
      date: '2026-12-28',
      url: 'https://navodaya.gov.in'
    },
    {
      id: 'supaul-parent-advisory',
      tagEn: 'Parent Advisory',
      tagHi: 'अभिभावक सूचना',
      titleEn: 'Document Verification Advisory: Keep Original Domicile, Rural Certificate & DOB Proof Ready',
      titleHi: 'दस्तावेज़ सत्यापन सूचना: मूल निवास, ग्रामीण अध्ययन प्रमाणपत्र व DOB प्रमाण तैयार रखें',
      date: '2026-12-25',
      url: 'https://navodaya.gov.in'
    }
  ],
  alumniBatches: ['All', '2000–2009', '2010–2015', '2016–2020', '2021–2025'],
  faqs: [
    {
      qEn: 'Where is Jawahar Navodaya Vidyalaya Supaul located and what is its PIN code?',
      qHi: 'जवाहर नवोदय विद्यालय सुपौल कहाँ स्थित है और इसका पिन कोड क्या है?',
      aEn: 'JNV Supaul is referenced in the Pathra / Ward No. 05 / Kariho area of Supaul district, Bihar with PIN code 852131 under NVS Patna Region. Use the Google Maps link on this page or official NVS notices for exact directions.',
      aHi: 'JNV सुपौल, NVS पटना रीजन के अंतर्गत बिहार के सुपौल जिले (पथरा / वार्ड सं. 05 / करिहो संदर्भ क्षेत्र, पिन 852131) में स्थित है। सटीक मार्ग हेतु इस पेज पर दिए गए Google Maps लिंक को देखें।'
    },
    {
      qEn: 'What are the reported CBSE affiliation and UDISE reference codes for JNV Supaul?',
      qHi: 'JNV सुपौल का संदर्भ CBSE संबद्धता व UDISE कोड क्या है?',
      aEn: 'Public records cite CBSE affiliation ~340016 and UDISE 10061014301 (established ~1987). Because codes may update, always confirm officially via https://navodaya.gov.in or CBSE SARAS before submitting official forms.',
      aHi: 'सार्वजनिक अभिलेखों में CBSE संबद्धता ~340016 व UDISE 10061014301 (स्थापना ~1987) दर्ज हैं। किसी भी आधिकारिक फ़ॉर्म से पहले https://navodaya.gov.in या CBSE SARAS पर पुष्टि अवश्य करें।'
    },
    {
      qEn: 'How do students from Supaul district apply for Class 6, 9, or 11 admission?',
      qHi: 'सुपौल जिले के विद्यार्थी कक्षा 6, 9 या 11 में प्रवेश के लिए कैसे आवेदन करें?',
      aEn: 'Apply strictly through official NVS entrance notifications (JNVST Class 6 and Lateral Entry Selection Tests for Class 9/11) on https://navodaya.gov.in. At least 75% of seats are generally reserved for eligible rural-area candidates.',
      aHi: 'केवल https://navodaya.gov.in पर आधिकारिक NVS परीक्षा अधिसूचनाओं (कक्षा 6 JNVST व कक्षा 9/11 LEST) के माध्यम से आवेदन करें। सामान्यतः ≥75% सीटें पात्र ग्रामीण उम्मीदवारों हेतु आरक्षित रहती हैं।'
    },
    {
      qEn: 'Are district cutoffs on JNVTimes official results?',
      qHi: 'क्या JNVTimes पर दिखाए गए कटऑफ आधिकारिक परिणाम हैं?',
      aEn: 'No. Cutoff bands and eligibility helpers are indicative guidance only — final selection is strictly subject to the official NVS merit list.',
      aHi: 'नहीं। कटऑफ बैंड व पात्रता टूल केवल संदर्भ हेतु हैं — अंतिम चयन आधिकारिक NVS मेरिट सूची के अधीन है।'
    }
  ]
};

const PROFILE_REGISTRY = new Map<string, JnvSchoolProfile>([
  [`${JNV_SUPAUL_PROFILE.stateSlug}/${JNV_SUPAUL_PROFILE.districtSlug}`, JNV_SUPAUL_PROFILE]
]);

export function getSchoolProfileOverride(
  stateSlug: string,
  districtSlug: string
): JnvSchoolProfile | null {
  return PROFILE_REGISTRY.get(`${stateSlug}/${districtSlug}`) ?? null;
}
