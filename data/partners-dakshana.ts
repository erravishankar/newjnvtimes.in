/* ==========================================================================
   Dakshana Foundation — Independent Informational Ecosystem Guide
   - NOT an official or commercial partnership claim with jnvtimes.in.
   - Zero fabricated dates, cutoffs, phone numbers, or personal addresses.
   - Official Dakshana / NVS notifications always govern exact dates & rules.
   ========================================================================== */

export interface PartnerOverviewCard {
  id: 'what' | 'why' | 'who' | 'where' | 'when' | 'how';
  labelEn: string;
  labelHi: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
}

export interface PartnerBenefit {
  id: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

export interface PartnerFaq {
  id: string;
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
}

export interface ExamComparisonRow {
  id: string;
  criterionEn: string;
  criterionHi: string;
  jdstEn: string;
  jdstHi: string;
  ncstEn: string;
  ncstHi: string;
}

export interface DakshanaCampus {
  id: string;
  nameEn: string;
  nameHi: string;
  locationEn: string;
  locationHi: string;
  typeEn: string;
  typeHi: string;
  highlightsEn: string[];
  highlightsHi: string[];
}

export interface RoadmapStep {
  id: string;
  phaseEn: string;
  phaseHi: string;
  track: '6m' | '12m';
  focusEn: string;
  focusHi: string;
}

export interface ChecklistItem {
  id: string;
  labelEn: string;
  labelHi: string;
  categoryEn: string;
  categoryHi: string;
}

export interface DakshanaFact {
  id: string;
  labelEn: string;
  labelHi: string;
  valueEn: string;
  valueHi: string;
}

export interface DakshanaProgramCard {
  id: string;
  titleEn: string;
  titleHi: string;
  durationEn: string;
  durationHi: string;
  forWhomEn: string;
  forWhomHi: string;
  locationsEn: string;
  locationsHi: string;
  examsEn: string;
  examsHi: string;
}

export const DAKSHANA_OFFICIAL_URL = 'https://www.dakshana.org/';
export const DAKSHANA_CAMPUSES_URL = 'https://www.dakshana.org/campuses/';
export const DAKSHANA_APPLY_URL = 'https://apply.scholarship.dakshana.org/';

export const DAKSHANA_KEY_FACTS: DakshanaFact[] = [
  { id: 'name', labelEn: 'Organization', labelHi: 'संस्थान', valueEn: 'Dakshana Foundation', valueHi: 'दक्षिणा फाउंडेशन' },
  { id: 'founder', labelEn: 'Founder & Timeline', labelHi: 'संस्थापक व वर्ष', valueEn: 'Mohnish Pabrai (Founded 2005; active in India since 2007)', valueHi: 'मोहनीश पाबराई (स्थापना 2005; भारत में 2007 से सक्रिय)' },
  { id: 'type', labelEn: 'Type', labelHi: 'प्रकार', valueEn: 'Non-profit / Charitable educational foundation', valueHi: 'गैर-लाभकारी / परोपकारी शैक्षणिक संस्थान' },
  { id: 'philosophy', labelEn: 'Philosophy', labelHi: 'दर्शन', valueEn: '“Giving Back” — encouraged, not legally mandatory', valueHi: '“Giving Back” — प्रेरित किया जाता है, कानूनी रूप से अनिवार्य नहीं' },
  { id: 'campus', labelEn: 'Flagship Campus', labelHi: 'प्रमुख परिसर', valueEn: 'Dakshana Valley (Kadus, Pune · ~109 acres)', valueHi: 'दक्षिणा वैली (कडूस, पुणे · ~109 एकड़)' },
  { id: 'window', labelEn: 'Tentative Annual Window', labelHi: 'संभावित वार्षिक समय', valueEn: 'Forms: Sept–Dec · Exam: Dec–Jan (verify officially)', valueHi: 'फ़ॉर्म: सितंबर–दिसंबर · परीक्षा: दिसंबर–जनवरी (आधिकारिक पुष्टि करें)' }
];

export const DAKSHANA_PROGRAMS: DakshanaProgramCard[] = [
  {
    id: 'two-year',
    titleEn: 'Two-Year Scholar Program',
    titleHi: 'दो-वर्षीय स्कॉलर कार्यक्रम (Two-Year)',
    durationEn: 'Classes 11 & 12 (2 Years)',
    durationHi: 'कक्षा 11 व 12 (2 वर्ष)',
    forWhomEn: 'Meritorious Class 10 scholars (primarily JNVs; selected state/EMRS tracks per yearly circular)',
    forWhomHi: 'मेधावी कक्षा 10 के छात्र (मुख्यतः JNV; वार्षिक नियम अनुसार चयनित राज्य/EMRS ट्रैक)',
    locationsEn: 'Designated JNV campuses & Centres of Excellence (CoEs)',
    locationsHi: 'निर्धारित JNV परिसर व सेंटर ऑफ एक्सीलेंस (CoE)',
    examsEn: 'JEE / NEET + CBSE Boards',
    examsHi: 'JEE / NEET + CBSE बोर्ड'
  },
  {
    id: 'one-year',
    titleEn: 'One-Year Scholar Program',
    titleHi: 'एक-वर्षीय स्कॉलर कार्यक्रम (One-Year)',
    durationEn: 'Post-Class 12 Drop Year (1 Year)',
    durationHi: 'कक्षा 12 के बाद (1 वर्ष)',
    forWhomEn: 'Meritorious Class 12 passed / appearing scholars meeting merit & income criteria',
    forWhomHi: 'योग्यता व आय मानदंड पूरा करने वाले मेधावी कक्षा 12 उत्तीर्ण / अध्ययनरत छात्र',
    locationsEn: 'Dakshana Valley (Kadus, Pune) & partnered residential centres',
    locationsHi: 'दक्षिणा वैली (कडूस, पुणे) व साझेदार आवासीय केंद्र',
    examsEn: 'Intensive JEE Main/Adv & NEET UG',
    examsHi: 'सघन JEE Main/Adv व NEET UG'
  }
];

export const DAKSHANA_OVERVIEW: PartnerOverviewCard[] = [
  {
    id: 'what',
    labelEn: 'WHAT',
    labelHi: 'क्या है',
    titleEn: 'What is Dakshana Foundation?',
    titleHi: 'दक्षिणा फाउंडेशन क्या है?',
    bodyEn:
      'Dakshana Foundation is a philanthropic organization that supports meritorious students from economically disadvantaged backgrounds—especially Jawahar Navodaya Vidyalaya (JNV) and government school scholars—with free residential coaching for IIT-JEE and NEET.',
    bodyHi:
      'दक्षिणा फाउंडेशन एक परोपकारी संस्थान है जो आर्थिक रूप से कमजोर लेकिन मेधावी विद्यार्थियों—विशेषकर जवाहर नवोदय विद्यालय (JNV) और सरकारी विद्यालयों के छात्रों—को IIT-JEE व NEET की निःशुल्क आवासीय कोचिंग उपलब्ध कराता है।'
  },
  {
    id: 'why',
    labelEn: 'WHY',
    labelHi: 'क्यों महत्वपूर्ण',
    titleEn: 'Why do Navodayans aspire to it?',
    titleHi: 'नवोदयन छात्र इसे क्यों चुनते हैं?',
    bodyEn:
      'It bridges the gap between rural schooling and premier engineering/medical institutes by offering structured mentorship, curated test series, and a focused peer environment without charging tuition or hostel fees.',
    bodyHi:
      'यह ग्रामीण विद्यालयी शिक्षा और देश के शीर्ष इंजीनियरिंग/मेडिकल संस्थानों के बीच की दूरी को पाटता है—बिना किसी ट्यूशन या छात्रावास शुल्क के समर्पित मार्गदर्शन, टेस्ट सीरीज़ और अध्ययन वातावरण प्रदान करके।'
  },
  {
    id: 'who',
    labelEn: 'WHO',
    labelHi: 'कौन पात्र है',
    titleEn: 'Who can apply / appear?',
    titleHi: 'कौन आवेदन या परीक्षा दे सकता है?',
    bodyEn:
      'Traditionally, meritorious students studying in JNV Class 10 (for the 2-year program) and JNV/Govt school Class 12 / passed-out scholars (for the 1-year program) meeting official academic and family income guidelines.',
    bodyHi:
      'आमतौर पर JNV कक्षा 10 के मेधावी छात्र (2-वर्षीय कार्यक्रम) और JNV/सरकारी विद्यालयों के कक्षा 12 / उत्तीर्ण छात्र (1-वर्षीय कार्यक्रम), जो आधिकारिक शैक्षणिक और आय मानदंड पूरा करते हैं।'
  },
  {
    id: 'where',
    labelEn: 'WHERE',
    labelHi: 'कहाँ संचालित',
    titleEn: 'Where are programs hosted?',
    titleHi: 'कार्यक्रम कहाँ आयोजित होते हैं?',
    bodyEn:
      'Coaching programs are hosted at Dakshana Valley (Pune) and designated JNV / Centre of Excellence (CoE) campuses across India as announced each academic cycle.',
    bodyHi:
      'ये कार्यक्रम दक्षिणा वैली (पुणे) और प्रत्येक सत्र में घोषित देशभर के चुनिंदा JNV / सेंटर ऑफ एक्सीलेंस (CoE) परिसरों में संचालित होते हैं।'
  },
  {
    id: 'when',
    labelEn: 'WHEN',
    labelHi: 'कब होता है',
    titleEn: 'When is selection conducted?',
    titleHi: 'चयन परीक्षा कब होती है?',
    bodyEn:
      'Selection timelines vary every year. Exact JDST / NCST dates, admit cards, and result schedules are published solely in official Dakshana and NVS circulars—never rely on rumors.',
    bodyHi:
      'चयन की तिथियाँ हर वर्ष बदलती रहती हैं। JDST / NCST की सटीक तिथि, एडमिट कार्ड व परिणाम केवल आधिकारिक दक्षिणा व NVS सूचनाओं में प्रकाशित होते हैं।'
  },
  {
    id: 'how',
    labelEn: 'HOW',
    labelHi: 'कैसे चयन होता है',
    titleEn: 'How does selection work?',
    titleHi: 'चयन प्रक्रिया कैसे कार्य करती है?',
    bodyEn:
      'Eligible students are shortlisted under official criteria and invited for JDST (JNV 2-year/COE route) or NCST (National/1-year route) testing core Maths/Science/Logical Aptitude, followed by document verification.',
    bodyHi:
      'पात्र छात्रों को आधिकारिक मानदंडों के तहत JDST (JNV 2-वर्षीय/COE मार्ग) या NCST (1-वर्षीय मार्ग) हेतु बुलाया जाता है, जिसमें गणित/विज्ञान/अभिरुचि परीक्षा के बाद दस्तावेज़ सत्यापन होता है।'
  }
];

export const DAKSHANA_BENEFITS: PartnerBenefit[] = [
  {
    id: 'zero-fee',
    titleEn: '100% Free Coaching & Boarding',
    titleHi: 'पूर्णतः निःशुल्क कोचिंग व आवास',
    descEn:
      'Selected scholars typically receive tuition, study materials, test series, hostel accommodation, and meals free of cost under the scholarship program.',
    descHi:
      'चयनित छात्रों को छात्रवृत्ति के अंतर्गत कोचिंग, अध्ययन सामग्री, टेस्ट सीरीज़, छात्रावास और भोजन बिना शुल्क के प्रदान किए जाते हैं।'
  },
  {
    id: 'mentorship',
    titleEn: 'Books, Modules, Test Series & Doubt-Solving',
    titleHi: 'पुस्तकें, मॉड्यूल, टेस्ट सीरीज़ व डाउट-सॉल्विंग',
    descEn:
      'Curated study modules, regular mock test series, career mentorship, doubt-solving sessions, and student wellness support.',
    descHi:
      'अध्ययन मॉड्यूल, नियमित टेस्ट सीरीज़, करियर मेंटरशिप, डाउट-सॉल्विंग सत्र और छात्र कल्याण (Wellness) सहायता।'
  },
  {
    id: 'peer-community',
    titleEn: 'All-India Navodayan Peer Network',
    titleHi: 'अखिल भारतीय नवोदयन सहपाठी नेटवर्क',
    descEn:
      'Studying alongside top-performing peers from across India creates healthy academic momentum and lifelong alumni connections.',
    descHi:
      'देशभर के मेधावी साथियों के साथ पढ़ने से मजबूत शैक्षणिक प्रतिस्पर्धा और आजीवन पूर्व छात्र नेटवर्क बनता है।'
  },
  {
    id: 'official-transparency',
    titleEn: 'Verify Rules Directly at Source',
    titleHi: 'सटीक जानकारी सीधे आधिकारिक पोर्टल से',
    descEn:
      'Always cross-check income caps, eligibility windows, and application steps directly on dakshana.org and apply.scholarship.dakshana.org.',
    descHi:
      'आय सीमा, पात्रता और आवेदन चरणों की पुष्टि सदैव dakshana.org और apply.scholarship.dakshana.org से करें।'
  }
];

export const DAKSHANA_NCST_JDST_MATRIX: ExamComparisonRow[] = [
  {
    id: 'target-group',
    criterionEn: 'Primary Target Scholars',
    criterionHi: 'मुख्य लक्षित छात्र',
    jdstEn: 'JNV Class 10 students (moving to Class 11) nominated under official NVS/Dakshana criteria.',
    jdstHi: 'आधिकारिक NVS/दक्षिणा मानदंड के अंतर्गत JNV कक्षा 10 के छात्र (कक्षा 11 हेतु)।',
    ncstEn: 'Meritorious Class 12 / passed-out students from eligible JNV & Govt school tracks (verify current cycle).',
    ncstHi: 'पात्र JNV व सरकारी विद्यालयों के कक्षा 12 / उत्तीर्ण मेधावी छात्र (वर्तमान सत्र जांचें)।'
  },
  {
    id: 'program-duration',
    criterionEn: 'Typical Program Format',
    criterionHi: 'कार्यक्रम अवधि',
    jdstEn: '2-Year residential coaching integrated with Classes 11–12 at designated JNV COEs.',
    jdstHi: 'निर्धारित JNV COE परिसरों में कक्षा 11–12 के साथ 2-वर्षीय आवासीय कोचिंग।',
    ncstEn: '1-Year intensive residential JEE/NEET preparation program (e.g., Dakshana Valley).',
    ncstHi: '1-वर्षीय सघन आवासीय JEE/NEET तैयारी कार्यक्रम (जैसे दक्षिणा वैली)।'
  },
  {
    id: 'streams',
    criterionEn: 'Exam Streams',
    criterionHi: 'परीक्षा विषय वर्ग',
    jdstEn: 'Engineering (JEE) & Medical (NEET) foundations as notified each cycle.',
    jdstHi: 'प्रत्येक सत्र की अधिसूचना के अनुसार इंजीनियरिंग (JEE) व मेडिकल (NEET)।',
    ncstEn: 'Focused IIT-JEE and NEET UG tracks for eligible aspirants.',
    ncstHi: 'पात्र अभ्यर्थियों के लिए समर्पित IIT-JEE व NEET UG ट्रैक।'
  },
  {
    id: 'application-mode',
    criterionEn: 'How to Apply / Verify',
    criterionHi: 'आवेदन / सत्यापन माध्यम',
    jdstEn: 'Coordinate through your JNV Principal/NVS circular & verify at dakshana.org.',
    jdstHi: 'अपने JNV प्राचार्य/NVS परिपत्र से संपर्क करें व dakshana.org पर जांचें।',
    ncstEn: 'Apply only via official portal: apply.scholarship.dakshana.org (never third-party agents).',
    ncstHi: 'केवल आधिकारिक पोर्टल apply.scholarship.dakshana.org से आवेदन करें।'
  },
  {
    id: 'dates-cutoffs',
    criterionEn: 'Dates, Income Cap & Cutoffs',
    criterionHi: 'तिथियाँ, आय सीमा व कटऑफ',
    jdstEn: 'Set strictly per annual official notification — not fixed across years.',
    jdstHi: 'केवल वार्षिक आधिकारिक अधिसूचना द्वारा तय — हर वर्ष बदल सकते हैं।',
    ncstEn: 'Set strictly per annual official notification — verify directly before applying.',
    ncstHi: 'केवल वार्षिक आधिकारिक अधिसूचना द्वारा तय — आवेदन से पहले जांचें।'
  }
];

export const DAKSHANA_CAMPUSES: DakshanaCampus[] = [
  {
    id: 'dakshana-valley-pune',
    nameEn: 'Dakshana Valley (Kadus, Pune)',
    nameHi: 'दक्षिणा वैली (कडूस, पुणे)',
    locationEn: 'Kadus, Pune, Maharashtra (~109 acres)',
    locationHi: 'कडूस, पुणे, महाराष्ट्र (~109 एकड़)',
    typeEn: 'Flagship Residential Campus',
    typeHi: 'प्रमुख आवासीय परिसर',
    highlightsEn: [
      'Hosts intensive 1-year JEE & NEET scholarship cohorts',
      'Dedicated academic blocks, library, dining, and residential hostels',
      'Confirm current batch allocation & reporting rules on dakshana.org/campuses/'
    ],
    highlightsHi: [
      '1-वर्षीय सघन JEE व NEET छात्रवृत्ति कोहोर्ट का संचालन',
      'समर्पित शैक्षणिक भवन, पुस्तकालय, भोजनालय व छात्रावास सुविधाएँ',
      'वर्तमान बैच आवंटन की पुष्टि dakshana.org/campuses/ पर करें'
    ]
  },
  {
    id: 'jnv-bengaluru-urban-coe',
    nameEn: 'JNV Bengaluru Urban (COE)',
    nameHi: 'JNV बेंगलुरु अर्बन (COE)',
    locationEn: 'Bengaluru Region, Karnataka',
    locationHi: 'बेंगलुरु क्षेत्र, कर्नाटक',
    typeEn: 'Engineering / JEE Centre of Excellence (CoE)',
    typeHi: 'इंजीनियरिंग / JEE सेंटर ऑफ एक्सीलेंस (CoE)',
    highlightsEn: [
      'Well-known JNV Engineering / JEE Centre of Excellence serving cohorts across India',
      'Integrates CBSE senior secondary schooling with structured competitive prep',
      'Verify latest active COE list directly on dakshana.org/campuses/'
    ],
    highlightsHi: [
      'दक्षिण/अखिल भारतीय कोहोर्ट के लिए प्रसिद्ध JNV सेंटर ऑफ एक्सीलेंस',
      'CBSE सीनियर सेकेंडरी पढ़ाई के साथ व्यवस्थित प्रतियोगी परीक्षा तैयारी',
      'नवीनतम सक्रिय COE सूची सीधे dakshana.org/campuses/ पर जांचें'
    ]
  },
  {
    id: 'jnv-pune-coe',
    nameEn: 'JNV Pune (COE)',
    nameHi: 'JNV पुणे (COE)',
    locationEn: 'Pune Region, Maharashtra',
    locationHi: 'पुणे क्षेत्र, महाराष्ट्र',
    typeEn: 'Medical / NEET Centre of Excellence (CoE)',
    typeHi: 'मेडिकल / NEET सेंटर ऑफ एक्सीलेंस (CoE)',
    highlightsEn: [
      'Collaborative residential senior-secondary hub in Western India',
      'Peer-driven study culture aligned with NCERT & competitive exam mock tests',
      'No private phone numbers listed here—follow official NVS/Dakshana notices'
    ],
    highlightsHi: [
      'पश्चिम भारत में आवासीय सीनियर सेकेंडरी उत्कृष्टता केंद्र',
      'NCERT व मॉक टेस्ट आधारित सहपाठी अध्ययन संस्कृति',
      'निजी फोन नंबर यहाँ नहीं दिए जाते—आधिकारिक NVS/दक्षिणा सूचनाएँ देखें'
    ]
  }
];

export const DAKSHANA_ROADMAP: RoadmapStep[] = [
  {
    id: 'r6-1',
    track: '6m',
    phaseEn: 'Months 1–2 · Core NCERT',
    phaseHi: 'माह 1–2 · कोर NCERT',
    focusEn: 'Master Class 11–12 NCERT fundamentals (Physics/Chem/Maths or Bio) with concise formula sheets.',
    focusHi: 'कक्षा 11–12 की NCERT अवधारणाएँ व संक्षिप्त सूत्र शीट मजबूत करें।'
  },
  {
    id: 'r6-2',
    track: '6m',
    phaseEn: 'Months 3–4 · PYQs & Speed',
    phaseHi: 'माह 3–4 · PYQ व गति',
    focusEn: 'Solve topic-wise PYQs under strict timer and log errors in a Mistake Notebook.',
    focusHi: 'समय सीमा के साथ विषयवार PYQ हल करें और गलतियाँ नोटबुक में लिखें।'
  },
  {
    id: 'r6-3',
    track: '6m',
    phaseEn: 'Months 5–6 · Full Mocks',
    phaseHi: 'माह 5–6 · पूर्ण मॉक टेस्ट',
    focusEn: 'Attempt weekly full-length JEE/NEET mocks, analyze weak chapters, and revise high-weightage notes.',
    focusHi: 'साप्ताहिक पूर्ण मॉक टेस्ट दें, कमजोर अध्याय दोहराएँ व अंतिम रिवीज़न करें।'
  },
  {
    id: 'r12-1',
    track: '12m',
    phaseEn: 'Months 1–4 · Foundation Build',
    phaseHi: 'माह 1–4 · नींव निर्माण',
    focusEn: 'Complete Class 11 NCERT chapters line by line + solve daily objective practice sets.',
    focusHi: 'कक्षा 11 के NCERT अध्याय लाइन-दर-लाइन पूरा करें व दैनिक अभ्यास करें।'
  },
  {
    id: 'r12-2',
    track: '12m',
    phaseEn: 'Months 5–8 · Class 12 & Depth',
    phaseHi: 'माह 5–8 · कक्षा 12 व गहराई',
    focusEn: 'Finish Class 12 syllabus, build handwritten short notes, and practice mixed-chapter tests.',
    focusHi: 'कक्षा 12 सिलेबस पूरा करें, हस्तलिखित शॉर्ट नोट्स बनाएँ व मिश्रित टेस्ट दें।'
  },
  {
    id: 'r12-3',
    track: '12m',
    phaseEn: 'Months 9–12 · Mocks & Revision',
    phaseHi: 'माह 9–12 · मॉक व रिवीज़न',
    focusEn: 'Cycle 10–15 full mocks, review Mistake Notebook weekly, and maintain exam-day calm.',
    focusHi: '10–15 पूर्ण मॉक टेस्ट दें, गलती नोटबुक दोहराएँ और परीक्षा आत्मविश्वास बनाए रखें।'
  }
];

export const DAKSHANA_CHECKLIST: ChecklistItem[] = [
  { id: 'ck-id', labelEn: 'Valid Government Photo ID / Aadhaar (or approved alternative)', labelHi: 'वैध सरकारी पहचान पत्र / आधार कार्ड', categoryEn: 'Identity', categoryHi: 'पहचान' },
  { id: 'ck-marksheet', labelEn: 'Latest Class 10 / Class 12 Board Marksheet & Passing Certificate', labelHi: 'नवीनतम कक्षा 10 / 12 की अंकतालिका व प्रमाण पत्र', categoryEn: 'Academics', categoryHi: 'शैक्षणिक' },
  { id: 'ck-bonafide', labelEn: 'School Bonafide / Principal Verification Certificate (JNV / Govt School)', labelHi: 'विद्यालय बोनाफाइड / प्राचार्य सत्यापन प्रमाण पत्र', categoryEn: 'School', categoryHi: 'विद्यालय' },
  { id: 'ck-income', labelEn: 'Family Income Certificate issued by competent authority', labelHi: 'सक्षम अधिकारी द्वारा जारी पारिवारिक आय प्रमाण पत्र', categoryEn: 'Eligibility', categoryHi: 'पात्रता' },
  { id: 'ck-category', labelEn: 'Category / Reservation Certificate (if applicable, valid format)', labelHi: 'जाति / आरक्षण प्रमाण पत्र (यदि लागू हो)', categoryEn: 'Eligibility', categoryHi: 'पात्रता' },
  { id: 'ck-photos', labelEn: 'Recent passport-size photographs & scanned signature', labelHi: 'हाल के पासपोर्ट आकार फ़ोटो व स्कैन किए गए हस्ताक्षर', categoryEn: 'Application', categoryHi: 'आवेदन' },
  { id: 'ck-official-pdf', labelEn: 'Downloaded copy of current-year official JDST/NCST notification', labelHi: 'वर्तमान सत्र की आधिकारिक JDST/NCST अधिसूचना प्रति', categoryEn: 'Verification', categoryHi: 'सत्यापन' }
];

export const DAKSHANA_FAQS: PartnerFaq[] = [
  {
    id: 'dakshana-affiliation',
    questionEn: 'Is jnvtimes.in officially partnered with Dakshana Foundation?',
    questionHi: 'क्या jnvtimes.in दक्षिणा फाउंडेशन का आधिकारिक साझेदार है?',
    answerEn:
      'No. This page is an independent informational ecosystem guide published by JNV Times to help Navodayans understand Dakshana opportunities. There is no official or commercial tie-up between jnvtimes.in and Dakshana Foundation.',
    answerHi:
      'नहीं। यह पृष्ठ JNV Times द्वारा नवोदय छात्रों की जानकारी के लिए तैयार एक स्वतंत्र मार्गदर्शिका है। jnvtimes.in और दक्षिणा फाउंडेशन के बीच कोई आधिकारिक या व्यावसायिक समझौता नहीं है।'
  },
  {
    id: 'dakshana-cutoffs',
    questionEn: 'Where can I check exact JDST/NCST dates, syllabus, and cutoffs?',
    questionHi: 'JDST/NCST की सटीक तिथियाँ, पाठ्यक्रम और कटऑफ कहाँ देखें?',
    answerEn:
      'Exact dates, eligibility rules, and cutoff marks change each cycle and are governed solely by official announcements on dakshana.org, apply.scholarship.dakshana.org, and NVS circulars.',
    answerHi:
      'सटीक तिथियाँ, पात्रता और कटऑफ हर सत्र में बदलते हैं और केवल dakshana.org, apply.scholarship.dakshana.org व NVS के आधिकारिक परिपत्रों द्वारा निर्धारित होते हैं।'
  },
  {
    id: 'dakshana-fee',
    questionEn: 'Do selected scholars need to pay coaching fees?',
    questionHi: 'क्या चयनित छात्रों को कोचिंग शुल्क देना होता है?',
    answerEn:
      'Dakshana scholarships are designed to remove financial barriers for meritorious scholars from economically disadvantaged backgrounds. Review current terms directly on dakshana.org.',
    answerHi:
      'दक्षिणा छात्रवृत्ति का उद्देश्य आर्थिक रूप से कमजोर मेधावी छात्रों की वित्तीय बाधा दूर करना है। वर्तमान शर्तें सीधे dakshana.org पर देखें।'
  },
  {
    id: 'dakshana-non-jnv',
    questionEn: 'How can students start preparing early while in JNV?',
    questionHi: 'JNV में रहते हुए छात्र जल्दी तैयारी कैसे शुरू करें?',
    answerEn:
      'Build strong NCERT fundamentals in Mathematics and Science, practice timed objective problems regularly, maintain a mistake notebook, and use our free /jnvst-prep and /e-jnv tools.',
    answerHi:
      'गणित और विज्ञान में NCERT की मजबूत नींव बनाएँ, नियमित समयबद्ध अभ्यास करें, गलती नोटबुक रखें और हमारे निःशुल्क /jnvst-prep व /e-jnv साधनों का उपयोग करें।'
  }
];
