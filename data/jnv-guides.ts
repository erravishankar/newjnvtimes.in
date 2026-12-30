/* ==========================================================================
   Structured JNVST & NVS Syllabus Guides (/data/jnv-guides.ts)
   - Zero Firestore reads (static TypeScript dataset)
   - Covers Class 6 JNVST, Class 9 LEST, Class 11 Lateral Entry,
     and Exam Day / Document Readiness checklists (bilingual EN | HI).
   - Always verify final notification dates at https://navodaya.gov.in.
   ========================================================================== */

export interface PatternSection {
  sectionEn: string;
  sectionHi: string;
  questions: number;
  marks: number;
  durationMinutes: number | null;
  topicsEn: string[];
  topicsHi: string[];
}

export interface ExamGuide {
  id: 'class-6' | 'class-9' | 'class-11';
  titleEn: string;
  titleHi: string;
  badgeEn: string;
  badgeHi: string;
  totalQuestions: number | null;
  totalMarks: number | null;
  durationLabelEn: string;
  durationLabelHi: string;
  negativeMarkingEn: string;
  negativeMarkingHi: string;
  sourceLabel: string;
  sourceUrl: string;
  sections: PatternSection[];
  eligibilityNotesEn: string[];
  eligibilityNotesHi: string[];
}

export interface ChecklistItem {
  id: string;
  category: 'exam-day' | 'documents';
  labelEn: string;
  labelHi: string;
  noteEn: string;
  noteHi: string;
  requiredFor: string;
}

export const JNV_EXAM_GUIDES: ExamGuide[] = [
  {
    id: 'class-6',
    titleEn: 'JNVST Class 6 Exam Pattern & Syllabus',
    titleHi: 'JNVST कक्षा 6 परीक्षा पैटर्न और पाठ्यक्रम',
    badgeEn: 'OMR Objective · Bilingual',
    badgeHi: 'OMR वस्तुनिष्ठ · द्विभाषी',
    totalQuestions: 80,
    totalMarks: 100,
    durationLabelEn: '2 Hours (11:30 AM – 01:30 PM IST)',
    durationLabelHi: '2 घंटे (प्रातः 11:30 – दोपहर 01:30 बजे)',
    negativeMarkingEn: 'No negative marking',
    negativeMarkingHi: 'कोई नेगेटिव मार्किंग नहीं',
    sourceLabel: 'Official NVS Prospectus Portal',
    sourceUrl: 'https://navodaya.gov.in/nvs/en/Admission-JNVST/JNVST-class/',
    sections: [
      {
        sectionEn: 'Mental Ability Test (MAT)',
        sectionHi: 'मानसिक योग्यता परीक्षण (MAT)',
        questions: 40,
        marks: 50,
        durationMinutes: 60,
        topicsEn: [
          'Odd-Man Out & Figure Matching',
          'Pattern Completion & Figure Series Completion',
          'Analogy & Geometrical Figure Completion',
          'Mirror Imaging & Punched Hold Pattern',
          'Space Visualization & Embedded Figures'
        ],
        topicsHi: [
          'असंगत को अलग करना और आकृति मिलान',
          'पैटर्न पूर्ति और आकृति श्रृंखला पूर्ति',
          'सादृश्यता और ज्यामितीय आकृति पूर्ति',
          'दर्पण प्रतिबिंब और पंच होल पैटर्न',
          'स्थान दृश्य और सन्निहित आकृतियाँ'
        ]
      },
      {
        sectionEn: 'Arithmetic Test',
        sectionHi: 'अंकगणित परीक्षण',
        questions: 20,
        marks: 25,
        durationMinutes: 30,
        topicsEn: [
          'Number & Numeric System, Four Fundamental Operations',
          'Factors, Multiples, LCM & HCF',
          'Decimals & Fractional Numbers',
          'Conversion of Fractions to Decimals, Simplification',
          'Measurement, Distance/Time/Speed, Profit & Loss, Perimeter & Area, Simple Interest & Data Interpretation'
        ],
        topicsHi: [
          'संख्या प्रणाली और चार मूलभूत संक्रियाएँ',
          'गुणनखंड, गुणज, ल.स.प. और म.स.प.',
          'दशमलव और भिन्न संख्याएँ',
          'भिन्नों का दशमलव में रूपांतरण व सरलीकरण',
          'मापन, चाल-दूरी-समय, लाभ-हानि, परिमाप-क्षेत्रफल, साधारण ब्याज व आँकड़ों का विश्लेषण'
        ]
      },
      {
        sectionEn: 'Language Test',
        sectionHi: 'भाषा परीक्षण',
        questions: 20,
        marks: 25,
        durationMinutes: 30,
        topicsEn: [
          '4 Comprehension Passages (5 questions each)',
          'Vocabulary, Synonyms & Antonyms in context',
          'Main idea, factual recall & inference'
        ],
        topicsHi: [
          '4 अपठित गद्यांश (प्रत्येक से 5 प्रश्न)',
          'संदर्भ आधारित शब्दावली, पर्यायवाची और विलोम',
          'मुख्य विचार, तथ्यात्मक समझ और निष्कर्ष'
        ]
      }
    ],
    eligibilityNotesEn: [
      'Candidate must be studying in Class V in a recognized school in the same district where admission is sought.',
      'Minimum 75% seats are reserved for rural area candidates as per NVS norms.',
      'Single-chance rule applies per official NVS prospectus; always check exact DOB cutoffs on navodaya.gov.in.'
    ],
    eligibilityNotesHi: [
      'अभ्यर्थी उसी जिले के मान्यता प्राप्त विद्यालय में कक्षा 5 में अध्ययनरत होना चाहिए।',
      'NVS नियमों के अनुसार न्यूनतम 75% सीटें ग्रामीण क्षेत्र के अभ्यर्थियों के लिए आरक्षित हैं।',
      'आधिकारिक प्रॉस्पेक्टस के अनुसार एकल अवसर नियम लागू होता है; अंतिम जन्मतिथि मानदंड navodaya.gov.in पर जांचें।'
    ]
  },
  {
    id: 'class-9',
    titleEn: 'Class 9 Lateral Entry (LEST) Pattern & Syllabus',
    titleHi: 'कक्षा 9 लेटरल एंट्री (LEST) पैटर्न और पाठ्यक्रम',
    badgeEn: 'Vacant Seats · Class VIII NCERT Base',
    badgeHi: 'रिक्त सीटें · कक्षा 8 NCERT आधार',
    totalQuestions: 100,
    totalMarks: 100,
    durationLabelEn: '2 Hours 30 Minutes',
    durationLabelHi: '2 घंटे 30 मिनट',
    negativeMarkingEn: 'No negative marking',
    negativeMarkingHi: 'कोई नेगेटिव मार्किंग नहीं',
    sourceLabel: 'Official NVS Class IX Portal',
    sourceUrl: 'https://navodaya.gov.in/nvs/en/Admission-JNVST/Admission-Notifications/',
    sections: [
      {
        sectionEn: 'Mathematics',
        sectionHi: 'गणित',
        questions: 35,
        marks: 35,
        durationMinutes: null,
        topicsEn: [
          'Rational Numbers, Squares & Cubes, Exponents & Powers',
          'Direct & Inverse Proportions, Comparing Quantities (Profit/Loss, Compound Interest)',
          'Algebraic Expressions, Linear Equations in One Variable',
          'Understanding Quadrilaterals, Mensuration, Data Handling'
        ],
        topicsHi: [
          'परिमेय संख्याएँ, वर्ग-घन और घातांक',
          'सीधा व प्रतिलोम समानुपात, राशियों की तुलना (लाभ-हानि, चक्रवृद्धि ब्याज)',
          'बीजीय व्यंजक एवं एक चर वाले रैखिक समीकरण',
          'चतुर्भुज की समझ, क्षेत्रमिति और आँकड़ों का प्रबंधन'
        ]
      },
      {
        sectionEn: 'Science',
        sectionHi: 'विज्ञान',
        questions: 35,
        marks: 35,
        durationMinutes: null,
        topicsEn: [
          'Crop Production, Microorganisms, Synthetic Fibres/Plastics (per current NCERT)',
          'Coal & Petroleum, Combustion & Flame, Conservation',
          'Reproduction in Animals, Force & Pressure, Friction, Sound',
          'Chemical Effects of Electric Current, Light & Natural Phenomena'
        ],
        topicsHi: [
          'फसल उत्पादन, सूक्ष्मजीव, कोयला व पेट्रोलियम',
          'दहन और ज्वाला, पौधों एवं जंतुओं का संरक्षण',
          'जंतुओं में जनन, बल व दाब, घर्षण और ध्वनि',
          'विद्युत धारा के रासायनिक प्रभाव, प्रकाश एवं प्राकृतिक परिघटनाएँ'
        ]
      },
      {
        sectionEn: 'English',
        sectionHi: 'अंग्रेज़ी',
        questions: 15,
        marks: 15,
        durationMinutes: null,
        topicsEn: [
          'Unseen Comprehension, Word & Sentence Structure',
          'Tenses, Modals, Active/Passive Voice, Reported Speech',
          'Synonyms, Antonyms, Prepositions & Spelling'
        ],
        topicsHi: [
          'अपठित गद्यांश, शब्द और वाक्य संरचना',
          'Tenses, Modals, Active/Passive Voice, Reported Speech',
          'पर्यायवाची, विलोम, Prepositions और वर्तनी'
        ]
      },
      {
        sectionEn: 'Hindi',
        sectionHi: 'हिन्दी',
        questions: 15,
        marks: 15,
        durationMinutes: null,
        topicsEn: [
          'वर्ण विचार, वर्तनी विवेक, शब्द भेद व पर्याय/विलोम',
          'तत्सम-तद्भव, संधि, समास, मुहावरे व लोकोक्तियाँ',
          'वाक्य शुद्धिकरण एवं अपठित गद्यांश'
        ],
        topicsHi: [
          'वर्ण विचार, वर्तनी विवेक, शब्द भेद व पर्याय/विलोम',
          'तत्सम-तद्भव, संधि, समास, मुहावरे व लोकोक्तियाँ',
          'वाक्य शुद्धिकरण एवं अपठित गद्यांश'
        ]
      }
    ],
    eligibilityNotesEn: [
      'Applicant must be studying in Class VIII during the academic session in a recognized school of the same district.',
      'Admission is subject to district-wise vacant seats in the respective JNV.',
      'Test booklet is bilingual (English and Hindi) with OMR answer sheet.'
    ],
    eligibilityNotesHi: [
      'अभ्यर्थी को उसी जिले के मान्यता प्राप्त विद्यालय में कक्षा 8 में अध्ययनरत होना चाहिए।',
      'प्रवेश संबंधित JNV में जिलेवार रिक्त सीटों की उपलब्धता के अधीन होता है।',
      'प्रश्न पुस्तिका द्विभाषी (अंग्रेज़ी व हिन्दी) और उत्तर पत्रक OMR आधारित होता है।'
    ]
  },
  {
    id: 'class-11',
    titleEn: 'Class 11 Lateral Entry Eligibility & Document Guide',
    titleHi: 'कक्षा 11 लेटरल एंट्री पात्रता एवं दस्तावेज़ मार्गदर्शिका',
    badgeEn: 'Science / Commerce / Humanities',
    badgeHi: 'विज्ञान / वाणिज्य / मानविकी',
    totalQuestions: null,
    totalMarks: null,
    durationLabelEn: 'Per Official Annual NVS Lateral Entry Notice',
    durationLabelHi: 'वार्षिक आधिकारिक NVS लेटरल एंट्री सूचना के अनुसार',
    negativeMarkingEn: 'Check current year notification',
    negativeMarkingHi: 'वर्तमान वर्ष की अधिसूचना देखें',
    sourceLabel: 'Official NVS Admissions Page',
    sourceUrl: 'https://navodaya.gov.in/nvs/en/Admission-JNVST/Admission-Notifications/',
    sections: [
      {
        sectionEn: 'Stream Allocation & Merit Criteria',
        sectionHi: 'स्ट्रीम आवंटन और मेरिट मानदंड',
        questions: 0,
        marks: 0,
        durationMinutes: null,
        topicsEn: [
          'Selection is offered strictly against vacant hostel seats district-by-district.',
          'Stream eligibility (PCM/PCB, Commerce, Humanities) depends on subject-wise marks in the Class X board exam / lateral entry test.',
          'Always consult the latest NVS Class XI prospectus for tie-breaker and reservation rules.'
        ],
        topicsHi: [
          'चयन केवल जिलेवार रिक्त आवासीय सीटों के विरुद्ध किया जाता है।',
          'स्ट्रीम आवंटन (विज्ञान, वाणिज्य, मानविकी) कक्षा 10 के विषयवार अंकों / चयन परीक्षा मेरिट पर निर्भर करता है।',
          'टाई-ब्रेकर और आरक्षण नियमों के लिए नवीनतम NVS कक्षा 11 प्रॉस्पेक्टस अवश्य देखें।'
        ]
      }
    ],
    eligibilityNotesEn: [
      'Must have passed Class X from a recognized school (CBSE / State Board) in the same district where the JNV is located.',
      'Required verification set: Class X Marksheet, DOB proof, Residence Certificate, Category/EWS/Divyang certificate (if applicable).',
      'Students from NVS-affiliated districts should keep migration/transfer certificate ready only after provisional selection.'
    ],
    eligibilityNotesHi: [
      'अभ्यर्थी ने उसी जिले के मान्यता प्राप्त बोर्ड (CBSE/राज्य बोर्ड) से कक्षा 10 उत्तीर्ण की हो।',
      'आवश्यक सत्यापन दस्तावेज़: कक्षा 10 अंकतालिका, जन्म प्रमाण पत्र, निवास प्रमाण पत्र, श्रेणी/EWS/दिव्यांग प्रमाण पत्र (यदि लागू)।',
      'अस्थायी चयन के पश्चात ही स्थानांतरण प्रमाण पत्र (TC) तैयार रखें।'
    ]
  }
];

export const READINESS_CHECKLIST: ChecklistItem[] = [
  {
    id: 'exam-admit',
    category: 'exam-day',
    labelEn: 'Signed Printed Admit Card (2 copies recommended)',
    labelHi: 'हस्ताक्षरित मुद्रित प्रवेश पत्र (2 प्रतियाँ रखें)',
    noteEn: 'Verify name, DOB, category, rural/urban status & exam medium.',
    noteHi: 'नाम, जन्मतिथि, श्रेणी, ग्रामीण/शहरी स्थिति और माध्यम जांचें।',
    requiredFor: 'Class 6 / 9 / 11'
  },
  {
    id: 'exam-pens',
    category: 'exam-day',
    labelEn: 'Blue / Black Ballpoint Pens (2–3 working pens)',
    labelHi: 'नीला / काला बॉलपॉइंट पेन (2–3 पेन)',
    noteEn: 'No gel pens, pencils, or whitener allowed on OMR sheet.',
    noteHi: 'OMR शीट पर जेल पेन, पेंसिल या व्हाइटनर की अनुमति नहीं है।',
    requiredFor: 'OMR Exam'
  },
  {
    id: 'exam-timing',
    category: 'exam-day',
    labelEn: 'Reach Exam Centre 60 Minutes Early (10:30 AM IST)',
    labelHi: 'परीक्षा केंद्र पर 60 मिनट पहले पहुँचें (प्रातः 10:30 बजे)',
    noteEn: 'Check travel time to the allotted block school a day before.',
    noteHi: 'एक दिन पहले आवंटित केंद्र की दूरी और यात्रा समय जांच लें।',
    requiredFor: 'All Aspirants'
  },
  {
    id: 'exam-no-gadgets',
    category: 'exam-day',
    labelEn: 'No Smartwatches, Calculators, or Electronic Gadgets',
    labelHi: 'स्मार्टवॉच, कैलकुलेटर या इलेक्ट्रॉनिक गैजेट न ले जाएँ',
    noteEn: 'Simple analog wristwatch only if permitted at centre.',
    noteHi: 'केंद्र द्वारा अनुमति होने पर ही साधारण एनालॉग घड़ी रखें।',
    requiredFor: 'Exam Hall Rule'
  },
  {
    id: 'doc-dob',
    category: 'documents',
    labelEn: 'Date of Birth Certificate / School DOB Record',
    labelHi: 'जन्म तिथि प्रमाण पत्र / विद्यालय जन्म अभिलेख',
    noteEn: 'Must match the online application form exactly.',
    noteHi: 'ऑनलाइन आवेदन पत्र के विवरण से बिल्कुल मेल खाना चाहिए।',
    requiredFor: 'Admission Verification'
  },
  {
    id: 'doc-study',
    category: 'documents',
    labelEn: 'Headmaster Certified Study Certificate',
    labelHi: 'प्रधानाध्यापक द्वारा सत्यापित अध्ययन प्रमाण पत्र',
    noteEn: 'Confirms continuous study in Class III, IV & V (for Class 6) or VIII (for Class 9).',
    noteHi: 'कक्षा 3, 4 व 5 (कक्षा 6 हेतु) या कक्षा 8 (कक्षा 9 हेतु) अध्ययन पुष्टि।',
    requiredFor: 'Class 6 / 9'
  },
  {
    id: 'doc-residence',
    category: 'documents',
    labelEn: 'Valid District Residence Proof of Parent',
    labelHi: 'अभिभावक का वैध जिला निवास प्रमाण पत्र',
    noteEn: 'Aadhaar / Domicile / Government-issued address proof.',
    noteHi: 'आधार / मूल निवास / सरकारी पता प्रमाण पत्र।',
    requiredFor: 'All Admissions'
  },
  {
    id: 'doc-rural',
    category: 'documents',
    labelEn: 'Rural Area Study Certificate (if claiming 75% rural quota)',
    labelHi: 'ग्रामीण क्षेत्र अध्ययन प्रमाण पत्र (यदि 75% ग्रामीण कोटा लागू)',
    noteEn: 'Issued by competent revenue/block authority as required by NVS.',
    noteHi: 'NVS नियमों के अनुसार सक्षम प्राधिकारी द्वारा जारी।',
    requiredFor: 'Rural Quota'
  },
  {
    id: 'doc-category',
    category: 'documents',
    labelEn: 'Category / OBC-NCL / SC / ST / EWS / Divyang Certificate',
    labelHi: 'श्रेणी / OBC-NCL / SC / ST / EWS / दिव्यांग प्रमाण पत्र',
    noteEn: 'Only required if claiming reserved category benefit.',
    noteHi: 'केवल आरक्षित श्रेणी का लाभ लेने की स्थिति में आवश्यक।',
    requiredFor: 'If Applicable'
  },
  {
    id: 'doc-marksheet',
    category: 'documents',
    labelEn: 'Previous Class Marksheet / Transfer Certificate (after selection)',
    labelHi: 'पिछली कक्षा की अंकतालिका / TC (चयन के पश्चात)',
    noteEn: 'Class X marksheet mandatory for Class XI Lateral Entry verification.',
    noteHi: 'कक्षा 11 लेटरल एंट्री सत्यापन हेतु कक्षा 10 अंकतालिका अनिवार्य।',
    requiredFor: 'Post-Selection'
  }
];
