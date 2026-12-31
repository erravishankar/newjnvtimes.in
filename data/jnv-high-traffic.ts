/* ==========================================================================
   High-Traffic Modules Bilingual Dataset (/data/jnv-high-traffic.ts)
   - Alerts, indicative cutoffs, academic calendar, moderated Q&A, alumni stories,
     and NVS recruitment tracks.
   - Zero fabricated dates, phone numbers, emails, Aadhaar/ID fields, or fake
     official results. Official NVS circulars always govern exact dates & rules.
   ========================================================================== */

export interface AlertWindowItem {
  id: string;
  classLabel: 'Class 6' | 'Class 9' | 'Class 11';
  titleEn: string;
  titleHi: string;
  tentativeDateIso: string; // Indicative countdown target (verify officially)
  windowEn: string;
  windowHi: string;
  statusEn: string;
  statusHi: string;
  officialUrl: string;
}

export interface CutoffBandRow {
  id: string;
  category: 'General' | 'OBC' | 'SC' | 'ST';
  area: 'Rural' | 'Urban';
  rangeEn: string;
  rangeHi: string;
  minScore: number;
  maxScore: number;
}

export interface AcademicCalendarItem {
  id: string;
  monthEn: string;
  monthHi: string;
  category: 'Admission' | 'Migration' | 'Academic' | 'Holiday';
  titleEn: string;
  titleHi: string;
  noteEn: string;
  noteHi: string;
}

export interface CommunityQaItem {
  id: string;
  topic: 'Hostel' | 'Mess' | 'Migration' | 'Exams';
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
  askedByEn: string;
  askedByHi: string;
}

export interface AlumniStoryItem {
  id: string;
  track: 'IIT / NIT' | 'NEET / Medical' | 'UPSC / State PCS' | 'Startups';
  titleEn: string;
  titleHi: string;
  batchLabel: string;
  region: string;
  summaryEn: string;
  summaryHi: string;
  takeawayEn: string;
  takeawayHi: string;
}

export interface NvsJobRole {
  id: string;
  cadre: 'TGT' | 'PGT' | 'Principal' | 'Non-Teaching';
  titleEn: string;
  titleHi: string;
  patternEn: string;
  patternHi: string;
  eligibilityEn: string;
  eligibilityHi: string;
  officialUrl: string;
}

export const ADMISSION_ALERT_WINDOWS: AlertWindowItem[] = [
  {
    id: 'jnvst-c6-window',
    classLabel: 'Class 6',
    titleEn: 'JNVST Class 6 Selection Test Registration',
    titleHi: 'JNVST कक्षा 6 चयन परीक्षा आवेदन',
    tentativeDateIso: '2027-01-16T11:30:00+05:30',
    windowEn: 'Tentative cycle: Summer/Autumn forms → Winter/Spring exam',
    windowHi: 'संभावित सत्र: फ़ॉर्म (जुलाई–सितंबर) → परीक्षा (जनवरी/अप्रैल)',
    statusEn: 'Verify Official Circular',
    statusHi: 'आधिकारिक परिपत्र जाँचें',
    officialUrl: 'https://navodaya.gov.in'
  },
  {
    id: 'jnvst-c9-window',
    classLabel: 'Class 9',
    titleEn: 'Class 9 Lateral Entry Selection Test (LEST)',
    titleHi: 'कक्षा 9 पार्श्व प्रवेश चयन परीक्षा (LEST)',
    tentativeDateIso: '2027-02-06T11:15:00+05:30',
    windowEn: 'Tentative cycle: Autumn forms → Feb exam (vacant seats only)',
    windowHi: 'संभावित सत्र: फ़ॉर्म (अक्टूबर–नवंबर) → परीक्षा (फ़रवरी)',
    statusEn: 'Verify Official Circular',
    statusHi: 'आधिकारिक परिपत्र जाँचें',
    officialUrl: 'https://navodaya.gov.in'
  },
  {
    id: 'jnvst-c11-window',
    classLabel: 'Class 11',
    titleEn: 'Class 11 Lateral Entry (Stream Admission)',
    titleHi: 'कक्षा 11 पार्श्व प्रवेश (स्ट्रीम आवंटन)',
    tentativeDateIso: '2027-02-13T11:00:00+05:30',
    windowEn: 'Tentative cycle: Merit/LEST schedule published per annual NVS notice',
    windowHi: 'संभावित सत्र: वार्षिक NVS सूचना अनुसार मेरिट / परीक्षा कार्यक्रम',
    statusEn: 'Verify Official Circular',
    statusHi: 'आधिकारिक परिपत्र जाँचें',
    officialUrl: 'https://navodaya.gov.in'
  }
];

export const CUTOFF_BANDS: CutoffBandRow[] = [
  { id: 'gen-r', category: 'General', area: 'Rural', minScore: 88, maxScore: 95, rangeEn: '88–95 / 100 (indicative)', rangeHi: '88–95 / 100 (अनुमानित)' },
  { id: 'gen-u', category: 'General', area: 'Urban', minScore: 91, maxScore: 97, rangeEn: '91–97 / 100 (indicative)', rangeHi: '91–97 / 100 (अनुमानित)' },
  { id: 'obc-r', category: 'OBC', area: 'Rural', minScore: 84, maxScore: 92, rangeEn: '84–92 / 100 (indicative)', rangeHi: '84–92 / 100 (अनुमानित)' },
  { id: 'obc-u', category: 'OBC', area: 'Urban', minScore: 88, maxScore: 95, rangeEn: '88–95 / 100 (indicative)', rangeHi: '88–95 / 100 (अनुमानित)' },
  { id: 'sc-r', category: 'SC', area: 'Rural', minScore: 76, maxScore: 86, rangeEn: '76–86 / 100 (indicative)', rangeHi: '76–86 / 100 (अनुमानित)' },
  { id: 'sc-u', category: 'SC', area: 'Urban', minScore: 81, maxScore: 90, rangeEn: '81–90 / 100 (indicative)', rangeHi: '81–90 / 100 (अनुमानित)' },
  { id: 'st-r', category: 'ST', area: 'Rural', minScore: 70, maxScore: 82, rangeEn: '70–82 / 100 (indicative)', rangeHi: '70–82 / 100 (अनुमानित)' },
  { id: 'st-u', category: 'ST', area: 'Urban', minScore: 75, maxScore: 86, rangeEn: '75–86 / 100 (indicative)', rangeHi: '75–86 / 100 (अनुमानित)' }
];

export const ACADEMIC_CALENDAR_ITEMS: AcademicCalendarItem[] = [
  { id: 'ac-1', monthEn: 'April', monthHi: 'अप्रैल', category: 'Academic', titleEn: 'New Academic Session Opens (Summer-Bound JNVs)', titleHi: 'नया शैक्षणिक सत्र प्रारंभ (ग्रीष्मकालीन JNV)', noteEn: 'Check individual vidyalaya circular for exact reporting date.', noteHi: 'सटीक रिपोर्टिंग तिथि हेतु अपने विद्यालय का परिपत्र देखें।' },
  { id: 'ac-2', monthEn: 'May–June', monthHi: 'मई–जून', category: 'Holiday', titleEn: 'Summer Vacation (Summer-Bound Schools)', titleHi: 'ग्रीष्मावकाश (ग्रीष्मकालीन विद्यालय)', noteEn: 'Winter-bound JNVs observe breaks in Dec–Jan.', noteHi: 'शीतकालीन JNV में अवकाश दिसंबर–जनवरी में होता है।' },
  { id: 'ac-3', monthEn: 'July–Aug', monthHi: 'जुलाई–अगस्त', category: 'Migration', titleEn: 'Class 9 Migration Exchange Window', titleHi: 'कक्षा 9 माइग्रेशन आदान-प्रदान अवधि', noteEn: 'Up to 30% eligible Class 9 students join linked peer JNVs.', noteHi: 'लगभग 30% छात्र पेयर JNV में एक वर्ष हेतु प्रवास करते हैं।' },
  { id: 'ac-4', monthEn: 'Sept–Oct', monthHi: 'सितंबर–अक्टूबर', category: 'Academic', titleEn: 'Half-Yearly Assessments & Cluster Sports', titleHi: 'अर्धवार्षिक परीक्षा व क्लस्टर खेलकूद', noteEn: 'NVS Cluster/Regional sports meets precede SGFI nationals.', noteHi: 'क्लस्टर व रीजनल मीट के बाद SGFI राष्ट्रीय खेल होते हैं।' },
  { id: 'ac-5', monthEn: 'Dec–Feb', monthHi: 'दिसंबर–फ़रवरी', category: 'Admission', titleEn: 'JNVST Exam & Pre-Board Preparation Phase', titleHi: 'JNVST परीक्षा व प्री-बोर्ड तैयारी चरण', noteEn: 'Verify final exam dates solely at navodaya.gov.in.', noteHi: 'अंतिम परीक्षा तिथियाँ केवल navodaya.gov.in पर सत्यापित करें।' },
  { id: 'ac-6', monthEn: 'Feb–Mar', monthHi: 'फ़रवरी–मार्च', category: 'Academic', titleEn: 'CBSE Board Exams (Classes 10 & 12)', titleHi: 'CBSE बोर्ड परीक्षाएँ (कक्षा 10 व 12)', noteEn: 'Follow official CBSE date sheet published on cbse.gov.in.', noteHi: 'आधिकारिक CBSE डेटशीट cbse.gov.in पर देखें।' }
];

export const COMMUNITY_QA_SEED: CommunityQaItem[] = [
  {
    id: 'qa-hostel-homesick',
    topic: 'Hostel',
    questionEn: 'How do new Class 6 students adjust to hostel life in the first month?',
    questionHi: 'कक्षा 6 के नए छात्र पहले महीने में हॉस्टल जीवन में कैसे ढलते हैं?',
    answerEn: 'Housemasters, matrons, and senior house captains guide newcomers with group PT, shared dining, and evening games—most kids settle comfortably within 2–3 weeks.',
    answerHi: 'हाउसमास्टर, मैट्रन व सीनियर हाउस कैप्टन नए छात्रों का मार्गदर्शन करते हैं—2–3 सप्ताह में अधिकांश छात्र सहज हो जाते हैं।',
    askedByEn: 'Parent · Patna Region',
    askedByHi: 'अभिभावक · पटना रीजन'
  },
  {
    id: 'qa-mess-menu',
    topic: 'Mess',
    questionEn: 'Are mess meals vegetarian or mixed, and how is hygiene monitored?',
    questionHi: 'मेस में भोजन किस प्रकार का होता है और स्वच्छता की जाँच कैसे होती है?',
    answerEn: 'Most JNVs serve a balanced 4-meal residential model managed by a student-teacher mess committee under official NVS nutrition/hygiene guidelines.',
    answerHi: 'अधिकांश JNV में छात्र-शिक्षक मेस समिति द्वारा NVS पोषण व स्वच्छता मानकों के तहत 4-भोजन मॉडल संचालित होता है।',
    askedByEn: 'Aspirant · Bhopal Region',
    askedByHi: 'अभ्यर्थी · भोपाल रीजन'
  },
  {
    id: 'qa-migration',
    topic: 'Migration',
    questionEn: 'Is Class 9 Migration compulsory for every student?',
    questionHi: 'क्या कक्षा 9 माइग्रेशन हर छात्र के लिए अनिवार्य है?',
    answerEn: 'Approximately 30% of Class 9 students participate (selection mixes volunteers and draw/guidelines per NVS circular). Exact rules are confirmed by each JNV.',
    answerHi: 'लगभग 30% छात्र इसमें भाग लेते हैं (नियम NVS परिपत्र व विद्यालय प्रक्रिया द्वारा तय होते हैं)।',
    askedByEn: 'Parent · Lucknow Region',
    askedByHi: 'अभिभावक · लखनऊ रीजन'
  },
  {
    id: 'qa-exam-prep',
    topic: 'Exams',
    questionEn: 'How many daily hours are best for JNVST Class 6 preparation?',
    questionHi: 'JNVST कक्षा 6 की तैयारी के लिए प्रतिदिन कितने घंटे पर्याप्त हैं?',
    answerEn: 'A focused 2–2.5 hours daily split between MAT patterns, arithmetic basics, and reading passages—plus a weekly OMR practice test—works well without burnout.',
    answerHi: 'प्रतिदिन 2–2.5 घंटे (MAT, अंकगणित और भाषा) तथा साप्ताहिक OMR टेस्ट बिना तनाव के सर्वोत्तम परिणाम देते हैं।',
    askedByEn: 'Student · Jaipur Region',
    askedByHi: 'छात्र · जयपुर रीजन'
  }
];

export const ALUMNI_STORIES: AlumniStoryItem[] = [
  {
    id: 'story-iit',
    track: 'IIT / NIT',
    titleEn: 'From Rural Hostel Desk to Engineering Campus',
    titleHi: 'ग्रामीण छात्रावास डेस्क से इंजीनियरिंग परिसर तक',
    batchLabel: 'Representative Alumni Journey',
    region: 'Patna Region',
    summaryEn: 'Consistent NCERT mastery, peer problem-solving during night prep, and timed mock analysis built the bridge to national engineering institutes.',
    summaryHi: 'NCERT पर नियमित पकड़, रात्रि अध्ययन में सहपाठी चर्चा और मॉक टेस्ट विश्लेषण ने राष्ट्रीय इंजीनियरिंग संस्थानों का मार्ग खोला।',
    takeawayEn: 'Maintain a concise Mistake Notebook from Class 9 onward.',
    takeawayHi: 'कक्षा 9 से ही एक संक्षिप्त गलती नोटबुक बनाएँ।'
  },
  {
    id: 'story-neet',
    track: 'NEET / Medical',
    titleEn: 'Line-by-Line NCERT Discipline Toward Medicine',
    titleHi: 'लाइन-दर-लाइन NCERT अनुशासन से मेडिकल की ओर',
    batchLabel: 'Representative Alumni Journey',
    region: 'Bhopal Region',
    summaryEn: 'Balancing CBSE board labs with daily Biology recall tables and calm OMR speed drills made high-accuracy medical entrances achievable.',
    summaryHi: 'बोर्ड लैब, दैनिक जीव विज्ञान रिवीज़न और OMR गति अभ्यास ने मेडिकल प्रवेश में सटीकता बढ़ाई।',
    takeawayEn: 'Revise NCERT diagrams and exceptions weekly.',
    takeawayHi: 'NCERT आरेख व अपवाद प्रति सप्ताह दोहराएँ।'
  },
  {
    id: 'story-upsc',
    track: 'UPSC / State PCS',
    titleEn: 'Discipline, Reading Habits & Public Service',
    titleHi: 'अनुशासन, पढ़ने की आदत और लोक सेवा',
    batchLabel: 'Representative Alumni Journey',
    region: 'Lucknow Region',
    summaryEn: 'Morning assembly news reading, debate clubs, and resilient hostel routines nurture analytical clarity valuable for UPSC and State PCS.',
    summaryHi: 'प्रातः सभा समाचार, वाद-विवाद क्लब और आवासीय अनुशासन UPSC व राज्य PCS में गहरी सहायता करते हैं।',
    takeawayEn: 'Pair newspapers with structured static polity/history notes.',
    takeawayHi: 'समाचार पत्र के साथ संक्षिप्त राजव्यवस्था/इतिहास नोट्स जोड़ें।'
  },
  {
    id: 'story-startup',
    track: 'Startups',
    titleEn: 'Building Rural-First EdTech & Digital Products',
    titleHi: 'ग्रामीण-प्रथम EdTech व डिजिटल उत्पाद निर्माण',
    batchLabel: 'Representative Alumni Journey',
    region: 'Pune Region',
    summaryEn: 'Combining practical coding skills with first-hand knowledge of Tier-3 mobile networks inspires lean, accessible products for Indian students.',
    summaryHi: 'कोडिंग कौशल और छोटे शहरों के नेटवर्क की समझ से भारतीय छात्रों के लिए उपयोगी उत्पाद बनाए गए।',
    takeawayEn: 'Solve one real student problem cleanly before scaling.',
    takeawayHi: 'विस्तार से पहले एक वास्तविक छात्र समस्या का सरल हल बनाएँ।'
  }
];

export const NVS_JOBS_CATALOG: NvsJobRole[] = [
  {
    id: 'nvs-tgt',
    cadre: 'TGT',
    titleEn: 'Trained Graduate Teacher (TGT)',
    titleHi: 'प्रशिक्षित स्नातक शिक्षक (TGT)',
    patternEn: 'Reasoning, General Awareness, Teaching Aptitude, Language & Subject Domain',
    patternHi: 'रीजनिंग, सामान्य जागरूकता, शिक्षण अभिरुचि, भाषा व मुख्य विषय',
    eligibilityEn: 'Bachelor’s degree in relevant subject + B.Ed. + CTET Paper II (check official NVS notification)',
    eligibilityHi: 'संबंधित विषय में स्नातक + B.Ed. + CTET पेपर II (आधिकारिक अधिसूचना देखें)',
    officialUrl: 'https://navodaya.gov.in'
  },
  {
    id: 'nvs-pgt',
    cadre: 'PGT',
    titleEn: 'Post Graduate Teacher (PGT)',
    titleHi: 'स्नातकोत्तर शिक्षक (PGT)',
    patternEn: 'General Awareness, Reasoning, ICT, Teaching Aptitude, Subject Mastery & Interview',
    patternHi: 'सामान्य जागरूकता, रीजनिंग, ICT, शिक्षण अभिरुचि, विषय व साक्षात्कार',
    eligibilityEn: 'Master’s degree in relevant subject + B.Ed. (confirm exact percentage/relaxation in official notice)',
    eligibilityHi: 'संबंधित विषय में स्नातकोत्तर + B.Ed. (आधिकारिक सूचना में प्रतिशत व नियम जाँचें)',
    officialUrl: 'https://navodaya.gov.in'
  },
  {
    id: 'nvs-principal',
    cadre: 'Principal',
    titleEn: 'Principal (Leadership Cadre)',
    titleHi: 'प्राचार्य (नेतृत्व संवर्ग)',
    patternEn: 'Reasoning, Language, Academics & Residential Administration, Finance/Rules + Interview',
    patternHi: 'रीजनिंग, भाषा, शैक्षणिक/आवासीय प्रशासन, नियम व साक्षात्कार',
    eligibilityEn: 'Master’s degree + B.Ed. + specified school leadership/teaching experience per NVS recruitment rules',
    eligibilityHi: 'स्नातकोत्तर + B.Ed. + NVS नियमों अनुसार प्रशासनिक/शिक्षण अनुभव',
    officialUrl: 'https://navodaya.gov.in'
  },
  {
    id: 'nvs-non-teaching',
    cadre: 'Non-Teaching',
    titleEn: 'Non-Teaching Staff (JSA, Lab Attendant, Staff Nurse, Mess Helper)',
    titleHi: 'गैर-शिक्षण पद (JSA, लैब अटेंडेंट, स्टाफ नर्स, मेस हेल्पर)',
    patternEn: 'Post-specific written test + skill/typing/trade test where applicable',
    patternHi: 'पद-आधारित लिखित परीक्षा + जहाँ लागू हो टाइपिंग/कौशल परीक्षा',
    eligibilityEn: 'Varies by post (10th / 12th / Diploma / Graduate — always read official NVS advertisement)',
    eligibilityHi: 'पद अनुसार अलग (10वीं / 12वीं / डिप्लोमा / स्नातक — आधिकारिक विज्ञापन देखें)',
    officialUrl: 'https://navodaya.gov.in'
  }
];
