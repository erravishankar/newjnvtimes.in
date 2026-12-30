/* ==========================================================================
   Handwritten Complete Notes & Short Notes Catalog (/data/handwritten-notes-catalog.ts)
   - Digital PDF & printable-ready study notes storefront metadata.
   - Zero client-side payment secrets; zero fake download URLs.
   - Indicative INR pricing & license notices for demo/inquiry flow.
   ========================================================================== */

import type { ExamCategoryId } from './indian-exams-index';

export type NoteType = 'complete' | 'short-notes' | 'bundle';

export interface HandwrittenNoteItem {
  id: string;
  slug: string;
  type: NoteType;
  examCategory: ExamCategoryId;
  examTags: string[];
  titleEn: string;
  titleHi: string;
  subjectEn: string;
  subjectHi: string;
  editionEn: string;
  editionHi: string;
  pages: number;
  priceInr: number;
  mrpInr: number;
  currency: 'INR';
  samplePreviewEn: string;
  samplePreviewHi: string;
  licenseNoteEn: string;
  licenseNoteHi: string;
}

const DEFAULT_LICENSE_EN =
  'Personal single-learner digital study license (watermarked PDF upon official release; redistribution prohibited).';
const DEFAULT_LICENSE_HI =
  'एकल छात्र व्यक्तिगत अध्ययन लाइसेंस (आधिकारिक डिलीवरी पर वॉटरमार्कयुक्त PDF; पुनः वितरण वर्जित)।';

export const HANDWRITTEN_NOTES_CATALOG: HandwrittenNoteItem[] = [
  {
    id: 'note-jnvst-c6-complete',
    slug: 'jnvst-class-6-handwritten-complete-notes',
    type: 'complete',
    examCategory: 'school-scholarship',
    examTags: ['JNVST (Class 6 & 9)', 'AISSEE (Sainik School)', 'RMS'],
    titleEn: 'JNVST Class 6 Complete Handwritten Notes',
    titleHi: 'JNVST कक्षा 6 संपूर्ण हस्तलिखित नोट्स',
    subjectEn: 'MAT + Arithmetic + Language',
    subjectHi: 'मानसिक योग्यता + अंकगणित + भाषा',
    editionEn: '2026–27 Edition',
    editionHi: '2026–27 संस्करण',
    pages: 148,
    priceInr: 149,
    mrpInr: 399,
    currency: 'INR',
    samplePreviewEn:
      'Sample Ch. 3 (Number Series): Step differences (+2, +4, +6...), square patterns (n² ± 1), mirror-image flip rules, and 5 shortcut arithmetic tricks for fractions & unitary method.',
    samplePreviewHi:
      'नमूना अध्याय 3 (संख्या श्रृंखला): अंतर पैटर्न (+2, +4, +6...), वर्ग सूत्र (n² ± 1), दर्पण प्रतिबिंब नियम और भिन्न/ऐकिक नियम के 5 त्वरित शॉर्टकट।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-jnvst-c9-short',
    slug: 'jnvst-class-9-lest-short-notes',
    type: 'short-notes',
    examCategory: 'school-scholarship',
    examTags: ['JNVST (Class 6 & 9)', 'Vidyagyan', 'NTSE / Olympiads', 'NMMS'],
    titleEn: 'Class 9 LEST Quick Revision Short Notes',
    titleHi: 'कक्षा 9 LEST त्वरित रिवीज़न शॉर्ट नोट्स',
    subjectEn: 'Maths + Science + English + Hindi',
    subjectHi: 'गणित + विज्ञान + अंग्रेज़ी + हिंदी',
    editionEn: '2026–27 Edition',
    editionHi: '2026–27 संस्करण',
    pages: 64,
    priceInr: 79,
    mrpInr: 199,
    currency: 'INR',
    samplePreviewEn:
      'Sample Sheet: Linear equations in one variable, laws of exponents, Force & Pressure table, Cell organelles comparison, and Hindi समास/संधि crisp mind-map.',
    samplePreviewHi:
      'नमूना शीट: एक चर वाले रैखिक समीकरण, घातांक नियम, बल व दाब तालिका, कोशिकांग तुलना और हिंदी समास/संधि माइंड-मैप।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-jee-physics-formula',
    slug: 'jee-main-adv-physics-handwritten-short-notes',
    type: 'short-notes',
    examCategory: 'engineering-arch',
    examTags: ['JEE Main', 'JEE Advanced', 'BITSAT', 'VITEEE', 'WBJEE', 'MHT CET'],
    titleEn: 'JEE Physics Handwritten Formula & Concept Sheets',
    titleHi: 'JEE भौतिकी हस्तलिखित सूत्र व अवधारणा शीट',
    subjectEn: 'Mechanics, EM, Optics & Modern Physics',
    subjectHi: 'यांत्रिकी, विद्युत चुंबकत्व, प्रकाशिकी व आधुनिक भौतिकी',
    editionEn: '2026–27 Edition',
    editionHi: '2026–27 संस्करण',
    pages: 96,
    priceInr: 199,
    mrpInr: 499,
    currency: 'INR',
    samplePreviewEn:
      'Sample Page (Electrostatics): Gauss law symmetry cases, dipole torque/potential formulas, capacitor series/parallel energy loss, and tricky sign conventions.',
    samplePreviewHi:
      'नमूना पृष्ठ (स्थिरवैद्युतिकी): गॉस नियम के सममित केस, द्विध्रुव सूत्र, संधारित्र ऊर्जा हानि और महत्वपूर्ण चिन्ह परिपाटी।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-neet-bio-complete',
    slug: 'neet-ug-biology-ncert-handwritten-notes',
    type: 'complete',
    examCategory: 'medical-allied',
    examTags: ['NEET UG', 'AIIMS Nursing/Paramedical', 'CUET UG (Science)'],
    titleEn: 'NEET UG Biology NCERT-Line Handwritten Notes',
    titleHi: 'NEET UG जीव विज्ञान NCERT हस्तलिखित नोट्स',
    subjectEn: 'Botany + Zoology Diagrams & Tables',
    subjectHi: 'वनस्पति विज्ञान + प्राणी विज्ञान आरेख व तालिकाएँ',
    editionEn: '2026–27 Edition',
    editionHi: '2026–27 संस्करण',
    pages: 210,
    priceInr: 249,
    mrpInr: 599,
    currency: 'INR',
    samplePreviewEn:
      'Sample Page (Human Physiology): Cardiac cycle timing chart (0.8s), ECG waves (P, QRS, T), oxygen dissociation curve shifts, and NCERT exception highlights.',
    samplePreviewHi:
      'नमूना पृष्ठ (मानव शरीरक्रिया): हृदय चक्र (0.8s) चार्ट, ECG तरंगें (P, QRS, T), ऑक्सीजन वियोजन वक्र और मुख्य NCERT अपवाद।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-cat-quant-dilr',
    slug: 'cat-xat-ipmat-quant-short-notes',
    type: 'short-notes',
    examCategory: 'management-commerce',
    examTags: ['CAT', 'XAT', 'CMAT', 'SNAP', 'NMAT', 'MAT', 'IPMAT'],
    titleEn: 'CAT / XAT / IPMAT Quant & DILR Formula Book',
    titleHi: 'CAT / XAT / IPMAT क्वांट व DILR सूत्र पुस्तिका',
    subjectEn: 'Arithmetic, Algebra, Geometry & Number System',
    subjectHi: 'अंकगणित, बीजगणित, ज्यामिति व संख्या पद्धति',
    editionEn: '2026 Edition',
    editionHi: '2026 संस्करण',
    pages: 82,
    priceInr: 179,
    mrpInr: 449,
    currency: 'INR',
    samplePreviewEn:
      'Sample Page: Remainder theorems (Fermat/Euler/Chinese), alligation cross rule, successive percentage shortcuts, and Venn diagram 3-set quick templates.',
    samplePreviewHi:
      'नमूना पृष्ठ: शेषफल प्रमेय, मिश्रण नियम, क्रमिक प्रतिशत शॉर्टकट और 3-सेट वेन आरेख टेम्पलेट।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-clat-legal-design',
    slug: 'clat-ailet-legal-reasoning-notes',
    type: 'complete',
    examCategory: 'law-design',
    examTags: ['CLAT (UG/PG)', 'AILET', 'MH CET Law', 'UCEED', 'NID DAT', 'NIFT'],
    titleEn: 'CLAT / AILET Legal Principles & Reasoning Notes',
    titleHi: 'CLAT / AILET विधिक सिद्धांत व रीजनिंग नोट्स',
    subjectEn: 'Constitutional Law, Torts, Contracts & GK',
    subjectHi: 'संवैधानिक विधि, टॉर्ट्स, अनुबंध व सामान्य ज्ञान',
    editionEn: '2026 Edition',
    editionHi: '2026 संस्करण',
    pages: 118,
    priceInr: 199,
    mrpInr: 499,
    currency: 'INR',
    samplePreviewEn:
      'Sample Page: Fundamental Rights quick matrix (Articles 12–35), Strict vs Absolute Liability cases, and passage-elimination tactics for CLAT.',
    samplePreviewHi:
      'नमूना पृष्ठ: मौलिक अधिकार तालिका (अनुच्छेद 12–35), कठोर बनाम पूर्ण दायित्व और CLAT गद्यांश उन्मूलन रणनीति।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-upsc-polity-pcs',
    slug: 'upsc-state-pcs-indian-polity-handwritten',
    type: 'complete',
    examCategory: 'civil-state-pcs',
    examTags: ['UPSC CSE (IAS/IFS/IPS)', 'BPSC', 'UPPSC', 'MPPSC', 'RAS', 'JPSC', 'WBCS', 'MPSC', 'KPSC'],
    titleEn: 'UPSC & State PCS Polity + Modern History Notes',
    titleHi: 'UPSC व राज्य PCS राजव्यवस्था + आधुनिक इतिहास नोट्स',
    subjectEn: 'Constitution, Amendments, 1857–1947 Timelines',
    subjectHi: 'संविधान, संशोधन, 1857–1947 समय-रेखा',
    editionEn: '2026 Edition',
    editionHi: '2026 संस्करण',
    pages: 192,
    priceInr: 299,
    mrpInr: 699,
    currency: 'INR',
    samplePreviewEn:
      'Sample Flow: Constitutional vs Statutory bodies comparison table, 42nd/44th/73rd/74th Amendment highlights, and crisp chronological freedom-movement chart.',
    samplePreviewHi:
      'नमूना चार्ट: संवैधानिक बनाम वैधानिक निकाय तालिका, प्रमुख संशोधन (42वाँ/44वाँ/73वाँ/74वाँ) और स्वतंत्रता आंदोलन समय-रेखा।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-ssc-quant-bundle',
    slug: 'ssc-railways-banking-complete-bundle',
    type: 'bundle',
    examCategory: 'ssc-central',
    examTags: ['SSC CGL', 'CHSL', 'MTS', 'GD Constable', 'CPO', 'RRB NTPC', 'ALP', 'Group D', 'IBPS PO/Clerk/SO', 'SBI PO/Clerk'],
    titleEn: 'SSC + Banking + Railways Complete Notes Bundle',
    titleHi: 'SSC + बैंकिंग + रेलवे संपूर्ण नोट्स बंडल',
    subjectEn: 'Quant + Reasoning + English + Static GK',
    subjectHi: 'गणित + रीजनिंग + अंग्रेज़ी + स्टैटिक GK',
    editionEn: '2026–27 Combo Pack',
    editionHi: '2026–27 कॉम्बो पैक',
    pages: 340,
    priceInr: 349,
    mrpInr: 899,
    currency: 'INR',
    samplePreviewEn:
      'Bundle Preview: Percentage-to-fraction conversion tables, Trigonometry/Geometry identities, Seating Arrangement rules, and Static GK rapid-revision cards.',
    samplePreviewHi:
      'बंडल झलक: प्रतिशत-भिन्न तालिका, त्रिकोणमिति/ज्यामिति सूत्र, सिटिंग अरेंजमेंट नियम और स्टैटिक GK कार्ड।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-banking-rbi-short',
    slug: 'ibps-sbi-rbi-banking-awareness-short-notes',
    type: 'short-notes',
    examCategory: 'banking-insurance-rbi',
    examTags: ['IBPS PO/Clerk/SO', 'SBI PO/Clerk', 'RRB Clerk/PO', 'RBI Grade B/Assistant', 'NABARD', 'LIC AAO'],
    titleEn: 'Banking, RBI & Insurance Awareness Short Notes',
    titleHi: 'बैंकिंग, RBI व बीमा जागरूकता शॉर्ट नोट्स',
    subjectEn: 'Monetary Policy, Basel Norms & Financial Ratios',
    subjectHi: 'मौद्रिक नीति, बेसल मानक व वित्तीय शब्दावली',
    editionEn: '2026 Edition',
    editionHi: '2026 संस्करण',
    pages: 58,
    priceInr: 99,
    mrpInr: 249,
    currency: 'INR',
    samplePreviewEn:
      'Sample Sheet: Repo/Reverse Repo/CRR/SLR visual matrix, Priority Sector Lending categories, and key RBI/NABARD/SEBI functions.',
    samplePreviewHi:
      'नमूना शीट: रेपो/रिवर्स रेपो/CRR/SLR चार्ट, प्राथमिकता क्षेत्र ऋण और RBI/नाबार्ड/SEBI के मुख्य कार्य।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-railways-science-gk',
    slug: 'rrb-ntpc-alp-group-d-science-notes',
    type: 'complete',
    examCategory: 'railways',
    examTags: ['RRB NTPC', 'ALP', 'Group D', 'JE'],
    titleEn: 'RRB NTPC / ALP / Group D Science & Static GK Notes',
    titleHi: 'RRB NTPC / ALP / ग्रुप D विज्ञान व GK नोट्स',
    subjectEn: 'NCERT Class 9–10 Science + Railway PYQ Facts',
    subjectHi: 'NCERT कक्षा 9–10 विज्ञान + रेलवे PYQ तथ्य',
    editionEn: '2026 Edition',
    editionHi: '2026 संस्करण',
    pages: 132,
    priceInr: 149,
    mrpInr: 349,
    currency: 'INR',
    samplePreviewEn:
      'Sample Page: SI units cheat table, Periodic table trends, mirror/lens ray formulas, and high-frequency human disease/vitamin recall notes.',
    samplePreviewHi:
      'नमूना पृष्ठ: SI मात्रक तालिका, आवर्त सारणी प्रवृत्तियाँ, दर्पण/लेंस सूत्र और विटामिन/रोग त्वरित नोट्स।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-ctet-gate-teaching',
    slug: 'ctet-nvs-kvs-gate-cs-short-notes',
    type: 'bundle',
    examCategory: 'teaching-eligibility',
    examTags: ['CTET', 'STET', 'KVS', 'NVS Recruitment', 'EMRS', 'UGC NET', 'CSIR NET', 'GATE'],
    titleEn: 'CTET / NVS / KVS Pedagogy & GATE CS Short Notes',
    titleHi: 'CTET / NVS / KVS शिक्षणशास्त्र व GATE CS शॉर्ट नोट्स',
    subjectEn: 'CDP Theories + DSA/OS/DBMS/CN Sheets',
    subjectHi: 'बाल विकास सिद्धांत + DSA/OS/DBMS/CN शीट',
    editionEn: '2026 Edition',
    editionHi: '2026 संस्करण',
    pages: 164,
    priceInr: 229,
    mrpInr: 549,
    currency: 'INR',
    samplePreviewEn:
      'Sample Sheet: Piaget/Vygotsky/Kohlberg comparison matrix alongside GATE time-complexity chart, normal forms (1NF–BCNF), and OS page-replacement summaries.',
    samplePreviewHi:
      'नमूना शीट: पियाजे/वाइगोत्स्की/कोहलबर्ग तुलना तालिका तथा GATE टाइम-कॉम्प्लेक्सिटी, DBMS नॉर्मल फॉर्म व OS सारांश।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  },
  {
    id: 'note-defence-nimcet-pack',
    slug: 'nda-afcat-nimcet-complete-notes',
    type: 'complete',
    examCategory: 'defence-police-tech',
    examTags: ['NDA', 'CDS', 'AFCAT', 'Agniveer', 'State SI/Constable', 'NIMCET', 'CUET PG (MCA/CS)'],
    titleEn: 'Defence (NDA/AFCAT) & NIMCET Maths Notes',
    titleHi: 'रक्षा (NDA/AFCAT) व NIMCET गणित नोट्स',
    subjectEn: 'Vectors, Matrices, Probability & Reasoning',
    subjectHi: 'वेक्टर, मैट्रिक्स, प्रायिकता व रीजनिंग',
    editionEn: '2026 Edition',
    editionHi: '2026 संस्करण',
    pages: 124,
    priceInr: 179,
    mrpInr: 449,
    currency: 'INR',
    samplePreviewEn:
      'Sample Page: Determinant properties shortcuts, Bayes theorem decision tree, Boolean algebra laws, and verbal analogy recall tips.',
    samplePreviewHi:
      'नमूना पृष्ठ: सारणिक गुणधर्म शॉर्टकट, बेज़ प्रमेय चार्ट, बूलियन बीजगणित नियम व रीजनिंग टिप्स।',
    licenseNoteEn: DEFAULT_LICENSE_EN,
    licenseNoteHi: DEFAULT_LICENSE_HI
  }
];
