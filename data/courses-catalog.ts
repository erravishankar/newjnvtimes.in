/* ==========================================================================
   Typed Bilingual Course Catalog (/data/courses-catalog.ts)
   - Covers KG to Class 12, JNVST/Entrances, UG/PG, CS/AI/Cloud, MBA/Ops,
     Language/Soft Skills, Govt Exams, and Short Bootcamps/Bundles.
   - Zero hardcoded payment secrets; indicative INR pricing for demo/inquiry flow.
   - Zero Firestore read cost (Spark $0/month safe).
   ========================================================================== */

import { COURSE_SEEDS, type CourseSeed } from './courseCatalog';

export type CourseTrack =
  | 'kg-12'
  | 'jnvst-olympiad'
  | 'ug-pg'
  | 'tech-career'
  | 'skills-govt';

export type CourseCategory =
  | 'KG–Class 5'
  | 'Class 6–10'
  | 'Class 11–12'
  | 'JNVST / Entrance'
  | 'Computer Science & Coding'
  | 'MBA & Management'
  | 'English Speaking & Soft Skills'
  | 'Govt / Competitive Prep'
  | 'Short Bootcamps';

export interface CourseItem {
  slug: string;
  track: CourseTrack;
  category: CourseCategory;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  durationEn: string;
  durationHi: string;
  mode: 'Live' | 'Recorded' | 'Hybrid';
  priceInr: number;
  mrpInr: number;
  currency: 'INR';
  isFreePreview: boolean;
  syllabusEn: string[];
  syllabusHi: string[];
  outcomesEn: string[];
  outcomesHi: string[];
}

export const COURSE_TRACKS: { id: CourseTrack; labelEn: string; labelHi: string }[] = [
  { id: 'kg-12', labelEn: 'KG to Class 12 — School & Boards', labelHi: 'KG से कक्षा 12 — स्कूल व बोर्ड' },
  { id: 'jnvst-olympiad', labelEn: 'JNVST, Sainik & Olympiads', labelHi: 'JNVST, सैनिक व ओलंपियाड' },
  { id: 'ug-pg', labelEn: 'B.Tech, B.Sc, B.Com, MBA & PG', labelHi: 'UG, PG, MBA व उच्च शिक्षा' },
  { id: 'tech-career', labelEn: 'Coding, Full-Stack, AI, Data & Cloud', labelHi: 'कोडिंग, AI, डेटा व क्लाउड' },
  { id: 'skills-govt', labelEn: 'English, Hindi, Aptitude & Govt Exams', labelHi: 'अंग्रेज़ी, हिंदी, एप्टीट्यूड व सरकारी परीक्षा' }
];

export const COURSE_CATEGORIES: CourseCategory[] = [
  'KG–Class 5',
  'Class 6–10',
  'Class 11–12',
  'JNVST / Entrance',
  'Computer Science & Coding',
  'MBA & Management',
  'English Speaking & Soft Skills',
  'Govt / Competitive Prep',
  'Short Bootcamps'
];

export const COURSES_CATALOG: CourseItem[] = [
  // 1. School Foundation (KG to Class 12)
  {
    slug: 'kg-class-5-bilingual-foundation',
    track: 'kg-12',
    category: 'KG–Class 5',
    titleEn: 'KG – Class 5 Bilingual Foundation',
    titleHi: 'KG – कक्षा 5 द्विभाषी फाउंडेशन',
    subtitleEn: 'Phonics, reading fluency, basic maths, abacus, EVS, and neat handwriting in EN | HI.',
    subtitleHi: 'फोनिक्स, पढ़ना, बुनियादी गणित, अबेकस, पर्यावरण अध्ययन और सुलेख अभ्यास।',
    durationEn: 'Academic Year · Self-Paced + Live',
    durationHi: 'शैक्षणिक सत्र · लाइव व रिकॉर्डेड',
    mode: 'Hybrid',
    priceInr: 999,
    mrpInr: 2499,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Phonics & Reading Comprehension', 'Number Sense, Tables & Abacus', 'EVS Activities & Everyday Science', 'English & Hindi Handwriting'],
    syllabusHi: ['फोनिक्स व पठन अभ्यास', 'संख्या ज्ञान, पहाड़े व अबेकस', 'पर्यावरण अध्ययन व विज्ञान', 'अंग्रेज़ी व हिंदी सुलेख'],
    outcomesEn: ['Strong early reading speed', 'Confidence in Class 6 JNVST readiness'],
    outcomesHi: ['पढ़ने की बेहतर गति', 'कक्षा 6 JNVST की मजबूत नींव']
  },
  {
    slug: 'class-6-8-ncert-olympiad',
    track: 'kg-12',
    category: 'Class 6–10',
    titleEn: 'Class 6 – 8 NCERT & Olympiad Mastery',
    titleHi: 'कक्षा 6 – 8 NCERT व ओलंपियाड बैच',
    subtitleEn: 'NCERT Maths, Science, SST, English Grammar, Hindi Vyakaran, and Olympiad problem-solving.',
    subtitleHi: 'NCERT गणित, विज्ञान, सामाजिक विज्ञान, अंग्रेज़ी/हिंदी व्याकरण व ओलंपियाड तैयारी।',
    durationEn: '9 Months · Live + Notes',
    durationHi: '9 माह · लाइव व नोट्स',
    mode: 'Hybrid',
    priceInr: 1999,
    mrpInr: 4999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['NCERT Maths & Logical Puzzles', 'Physics/Chem/Bio Basics', 'SST Timeline & Maps', 'English Grammar & Hindi Vyakaran'],
    syllabusHi: ['NCERT गणित व तर्कशास्त्र', 'भौतिकी/रसायन/जीव विज्ञान आधार', 'सामाजिक विज्ञान मानचित्र', 'अंग्रेज़ी व हिंदी व्याकरण'],
    outcomesEn: ['Top-tier school exam readiness', 'Foundation for JNVST Class 9 & Olympiads'],
    outcomesHi: ['विद्यालय परीक्षाओं में उत्कृष्ट प्रदर्शन', 'कक्षा 9 प्रवेश व ओलंपियाड की तैयारी']
  },
  {
    slug: 'class-9-10-cbse-boards-crash',
    track: 'kg-12',
    category: 'Class 6–10',
    titleEn: 'Class 9 – 10 CBSE Boards & PYQ Accelerator',
    titleHi: 'कक्षा 9 – 10 CBSE बोर्ड व PYQ क्रैश कोर्स',
    subtitleEn: 'Complete Maths, Science, SST, English/Hindi literature, sample papers, and board PYQs.',
    subtitleHi: 'गणित, विज्ञान, SST, अंग्रेज़ी/हिंदी साहित्य, सैंपल पेपर और पिछले बोर्ड प्रश्न पत्र।',
    durationEn: '6 Months · Live + Mock Series',
    durationHi: '6 माह · लाइव व मॉक सीरीज़',
    mode: 'Live',
    priceInr: 2499,
    mrpInr: 5999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['NCERT Theorems & Numericals', 'Case-Based & Assertion-Reason Qs', 'Literature Answer Writing', '10 Full Board Sample Papers'],
    syllabusHi: ['NCERT प्रमेय व संख्यात्मक प्रश्न', 'केस-आधारित प्रश्न अभ्यास', 'उत्तर लेखन रणनीति', '10 पूर्ण बोर्ड सैंपल पेपर'],
    outcomesEn: ['Structured board answer presentation', 'High speed under 3-hour exam clock'],
    outcomesHi: ['बेहतर उत्तर प्रस्तुति', '3 घंटे की परीक्षा में सटीक गति']
  },
  {
    slug: 'class-11-12-science-pcm-pcb',
    track: 'kg-12',
    category: 'Class 11–12',
    titleEn: 'Class 11 – 12 Science (PCM / PCB)',
    titleHi: 'कक्षा 11 – 12 विज्ञान (PCM / PCB)',
    subtitleEn: 'Physics, Chemistry, Maths, Biology, practical viva prep, and board revision.',
    subtitleHi: 'भौतिकी, रसायन, गणित, जीव विज्ञान, प्रैक्टिकल वाइवा और बोर्ड रिवीज़न।',
    durationEn: '10 Months · Hybrid',
    durationHi: '10 माह · हाइब्रिड',
    mode: 'Hybrid',
    priceInr: 3999,
    mrpInr: 8999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Core Physics Derivations & Numericals', 'Organic, Inorganic & Physical Chemistry', 'Calculus / Vectors / Biology Diagrams', 'Lab Practical & Board PYQs'],
    syllabusHi: ['भौतिकी डेरिवेशन व न्यूमेरिकल', 'कार्बनिक/अकार्बनिक रसायन', 'कैलकुलस / जीव विज्ञान आरेख', 'प्रैक्टिकल व बोर्ड PYQ'],
    outcomesEn: ['Board + JEE/NEET/CUET conceptual readiness'],
    outcomesHi: ['बोर्ड व JEE/NEET/CUET की मजबूत नींव']
  },
  {
    slug: 'class-11-12-commerce-arts',
    track: 'kg-12',
    category: 'Class 11–12',
    titleEn: 'Class 11 – 12 Commerce & Humanities',
    titleHi: 'कक्षा 11 – 12 कॉमर्स व आर्ट्स (ह्यूमैनिटीज़)',
    subtitleEn: 'Accountancy, Business Studies, Economics, Applied Maths, History, Geography, Polity & Sociology.',
    subtitleHi: 'लेखाशास्त्र, व्यावसायिक अध्ययन, अर्थशास्त्र, इतिहास, भूगोल, राजनीति विज्ञान व समाजशास्त्र।',
    durationEn: '10 Months · Recorded + Doubt Live',
    durationHi: '10 माह · रिकॉर्डेड + डाउट लाइव',
    mode: 'Hybrid',
    priceInr: 2999,
    mrpInr: 6999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Accountancy Journal to Balance Sheet', 'Micro/Macro Economics & Case Studies', 'History, Geography & Polity Maps', 'CUET Domain Subject Prep'],
    syllabusHi: ['जर्नल से बैलेंस शीट तक लेखाशास्त्र', 'व्यष्टि व समष्टि अर्थशास्त्र', 'इतिहास, भूगोल व राजनीति विज्ञान', 'CUET डोमेन विषय तैयारी'],
    outcomesEn: ['Strong board scoring + CUET readiness'],
    outcomesHi: ['बोर्ड व CUET दोनों में उत्कृष्ट तैयारी']
  },

  // 2. Entrance & Scholarship Exams
  {
    slug: 'jnvst-class-6-9-complete-prep',
    track: 'jnvst-olympiad',
    category: 'JNVST / Entrance',
    titleEn: 'JNVST Class 6 & 9 Selection Track',
    titleHi: 'JNVST कक्षा 6 व 9 संपूर्ण चयन बैच',
    subtitleEn: 'Mental Ability, Arithmetic, Language, LEST Maths/Science, OMR speed clinics & PYQ mocks.',
    subtitleHi: 'मानसिक योग्यता, अंकगणित, भाषा, कक्षा 9 गणित/विज्ञान, OMR अभ्यास और PYQ मॉक टेस्ट।',
    durationEn: '4 Months · Hybrid',
    durationHi: '4 माह · हाइब्रिड',
    mode: 'Hybrid',
    priceInr: 0,
    mrpInr: 1499,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['MAT Figure & Pattern Series', 'Arithmetic Shortcuts & Accuracy', 'Reading Passages (EN/HI)', 'Class 9 Science/Maths + OMR Drills'],
    syllabusHi: ['MAT आकृति व श्रृंखला', 'अंकगणित शॉर्टकट व सटीकता', 'हिंदी/अंग्रेज़ी गद्यांश', 'कक्षा 9 विज्ञान/गणित व OMR ड्रिल'],
    outcomesEn: ['Free access to /jnvst-prep, /jnvst-prep/omr & Navo'],
    outcomesHi: ['/jnvst-prep, OMR शीट व नवो का निःशुल्क उपयोग']
  },
  {
    slug: 'sainik-rms-vidyagyan-olympiads',
    track: 'jnvst-olympiad',
    category: 'JNVST / Entrance',
    titleEn: 'Sainik (AISSEE), RMS, Vidyagyan & Olympiads',
    titleHi: 'सैनिक स्कूल (AISSEE), RMS, विद्याज्ञान व ओलंपियाड',
    subtitleEn: 'Unified reasoning, maths, GK, and language track covering major residential school entrances.',
    subtitleHi: 'प्रमुख आवासीय विद्यालय प्रवेश परीक्षाओं के लिए रीजनिंग, गणित, सामान्य ज्ञान व भाषा बैच।',
    durationEn: '6 Months · Live + Tests',
    durationHi: '6 माह · लाइव व टेस्ट',
    mode: 'Live',
    priceInr: 1499,
    mrpInr: 3999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['AISSEE Maths & Intelligence', 'RMS & Vidyagyan Exam Sets', 'NTSE/Olympiad Higher-Order Logic', 'Weekly Timed OMR Tests'],
    syllabusHi: ['AISSEE गणित व बुद्धिमत्ता', 'RMS व विद्याज्ञान प्रश्न-पत्र', 'NTSE व ओलंपियाड तार्किक अभ्यास', 'साप्ताहिक टाइम्ड OMR टेस्ट'],
    outcomesEn: ['Ready across multiple entrance exams in one plan'],
    outcomesHi: ['एक ही बैच से कई प्रवेश परीक्षाओं की तैयारी']
  },
  {
    slug: 'ug-entrances-jee-neet-cuet-ipmat-clat',
    track: 'ug-pg',
    category: 'JNVST / Entrance',
    titleEn: 'UG Entrances: JEE, NEET, CUET, IPMAT & CLAT',
    titleHi: 'UG प्रवेश: JEE, NEET, CUET, IPMAT व CLAT',
    subtitleEn: 'Modular tracks covering engineering, medical, central university, management, and law entrances.',
    subtitleHi: 'इंजीनियरिंग, मेडिकल, केंद्रीय विश्वविद्यालय, प्रबंधन और कानून प्रवेश परीक्षाओं के मॉड्यूलर बैच।',
    durationEn: '12 Months · Hybrid',
    durationHi: '12 माह · हाइब्रिड',
    mode: 'Hybrid',
    priceInr: 4999,
    mrpInr: 12999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['PCM / PCB Problem-Solving Tracks', 'CUET General Test & Domain Papers', 'IPMAT Quant/Verbal & CLAT Legal Reasoning', 'Mock Analytics & Dakshana JDST Guidance'],
    syllabusHi: ['PCM / PCB समस्या-समाधान', 'CUET जनरल टेस्ट व डोमेन पेपर', 'IPMAT व CLAT रीजनिंग', 'मॉक विश्लेषण व दक्षिणा JDST संदर्भ'],
    outcomesEn: ['Clear roadmap for post-Class-12 national exams'],
    outcomesHi: ['कक्षा 12 के बाद शीर्ष परीक्षाओं का स्पष्ट रोडमैप']
  },
  {
    slug: 'pg-entrances-gate-cat-cuet-nimcet',
    track: 'ug-pg',
    category: 'JNVST / Entrance',
    titleEn: 'PG Entrances: GATE, CAT/XAT/CMAT, CUET PG & NIMCET',
    titleHi: 'PG प्रवेश: GATE, CAT/XAT/CMAT, CUET PG व NIMCET',
    subtitleEn: 'Aptitude, DI/LR, core CS/engineering, and MCA/MBA entrance preparation.',
    subtitleHi: 'एप्टीट्यूड, DI/LR, कोर CS/इंजीनियरिंग और MCA/MBA प्रवेश परीक्षा की संपूर्ण तैयारी।',
    durationEn: '8 Months · Live + Recorded',
    durationHi: '8 माह · लाइव व रिकॉर्डेड',
    mode: 'Hybrid',
    priceInr: 4499,
    mrpInr: 11999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Quant, DILR & Verbal Ability', 'GATE Core CS/Maths Weightage Topics', 'NIMCET Analytical & Computer Basics', 'Sectional + Full-Length Mocks'],
    syllabusHi: ['क्वांट, DILR व वर्बल', 'GATE मुख्य विषय व PYQ', 'NIMCET गणित व कंप्यूटर', 'सेक्शनल व पूर्ण मॉक टेस्ट'],
    outcomesEn: ['Structured prep for IIT/NIT/IIM admission tests'],
    outcomesHi: ['IIT/NIT/IIM प्रवेश परीक्षाओं के लिए व्यवस्थित तैयारी']
  },

  // 3. Computer Science, Coding & Tech
  {
    slug: 'kids-scratch-typing-logic',
    track: 'tech-career',
    category: 'Computer Science & Coding',
    titleEn: 'Kids Coding: Scratch, Logic & Typing',
    titleHi: 'बच्चों के लिए कोडिंग: Scratch, लॉजिक व टाइपिंग',
    subtitleEn: 'Fun block coding, computational thinking, basic computer skills, and safe internet habits.',
    subtitleHi: 'ब्लॉक कोडिंग, तार्किक सोच, बेसिक कंप्यूटर, टाइपिंग और सुरक्षित इंटरनेट ज्ञान।',
    durationEn: '8 Weeks · Live Weekend',
    durationHi: '8 सप्ताह · वीकेंड लाइव',
    mode: 'Live',
    priceInr: 1299,
    mrpInr: 2999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Scratch Games & Animations', 'Flowcharts & Logic Loops', 'Computer Basics & Touch Typing', 'Digital Safety Fundamentals'],
    syllabusHi: ['Scratch गेम व एनीमेशन', 'फ्लोचार्ट व लॉजिक', 'कंप्यूटर परिचय व टाइपिंग', 'डिजिटल सुरक्षा नियम'],
    outcomesEn: ['Build 4 mini projects from scratch'],
    outcomesHi: ['शुरुआत से 4 मिनी प्रोजेक्ट बनाएँ']
  },
  {
    slug: 'core-cs-dsa-os-dbms-cn-oops',
    track: 'tech-career',
    category: 'Computer Science & Coding',
    titleEn: 'Core CS: DSA, OS, DBMS, CN & OOPs',
    titleHi: 'कोर CS: DSA, OS, DBMS, CN व OOPs',
    subtitleEn: 'Interview-ready computer science fundamentals for B.Tech, BCA, MCA, and GATE learners.',
    subtitleHi: 'B.Tech, BCA, MCA और GATE छात्रों के लिए इंटरव्यू-तैयार कंप्यूटर साइंस आधार।',
    durationEn: '16 Weeks · Hybrid',
    durationHi: '16 सप्ताह · हाइब्रिड',
    mode: 'Hybrid',
    priceInr: 3499,
    mrpInr: 7999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Arrays, Trees, Graphs & DP (DSA)', 'OS Scheduling & Deadlocks', 'SQL, Normalization & Indexing', 'HTTP/TCP Networking & OOPs Design'],
    syllabusHi: ['DSA: ऐरे, ट्री, ग्राफ व DP', 'OS प्रोसेस व मेमोरी', 'DBMS, SQL व नॉर्मलाइज़ेशन', 'कंप्यूटर नेटवर्क व OOPs'],
    outcomesEn: ['Placement & GATE readiness'],
    outcomesHi: ['प्लेसमेंट व GATE की मजबूत तैयारी']
  },
  {
    slug: 'fullstack-nextjs-java-python-mobile',
    track: 'tech-career',
    category: 'Computer Science & Coding',
    titleEn: 'Full-Stack Dev: React, Next.js, Node, Java & Python',
    titleHi: 'फुल-स्टैक डेवलपमेंट: React, Next.js, Java व Python',
    subtitleEn: 'Hands-on HTML/CSS/JS, TypeScript, Next.js, REST APIs, Spring Boot, Python & mobile basics.',
    subtitleHi: 'HTML/CSS/JS, TypeScript, Next.js, REST API, Spring Boot, Python और मोबाइल ऐप विकास।',
    durationEn: '20 Weeks · Live + Projects',
    durationHi: '20 सप्ताह · लाइव व प्रोजेक्ट',
    mode: 'Hybrid',
    priceInr: 4999,
    mrpInr: 12999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['HTML/CSS/JS & Modern TypeScript', 'React & Next.js App Router', 'Node.js / Java Spring Boot APIs', 'Python Automation & Deployment'],
    syllabusHi: ['HTML/CSS/JS व TypeScript', 'React व Next.js App Router', 'Node.js / Java Spring Boot API', 'Python ऑटोमेशन व डिप्लॉयमेंट'],
    outcomesEn: ['Deploy 3 portfolio web apps live'],
    outcomesHi: ['3 लाइव पोर्टफोलियो प्रोजेक्ट डिप्लॉय करें']
  },
  {
    slug: 'data-ai-sql-powerbi-ml-prompts',
    track: 'tech-career',
    category: 'Computer Science & Coding',
    titleEn: 'Data Analytics, ML & AI Workflows',
    titleHi: 'डेटा एनालिटिक्स, ML व AI वर्कफ़्लो',
    subtitleEn: 'SQL, Excel, Power BI, Pandas/NumPy, ML fundamentals, and practical prompt engineering.',
    subtitleHi: 'SQL, Excel, Power BI, Pandas/NumPy, मशीन लर्निंग व प्रॉम्प्ट इंजीनियरिंग।',
    durationEn: '12 Weeks · Hybrid',
    durationHi: '12 सप्ताह · हाइब्रिड',
    mode: 'Hybrid',
    priceInr: 3999,
    mrpInr: 9999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Excel Formulas, Pivots & Power BI', 'SQL Joins, Window Functions', 'Pandas/NumPy & ML Basics', 'Prompt Engineering & AI Workflows'],
    syllabusHi: ['Excel व Power BI डैशबोर्ड', 'SQL क्वेरी व विंडो फ़ंक्शन', 'Pandas/NumPy व ML आधार', 'प्रॉम्प्ट इंजीनियरिंग व AI वर्कफ़्लो'],
    outcomesEn: ['Job-ready BI dashboard & AI automation portfolio'],
    outcomesHi: ['जॉब-रेडी डैशबोर्ड व AI वर्कफ़्लो पोर्टफोलियो']
  },
  {
    slug: 'qa-automation-cloud-devops',
    track: 'tech-career',
    category: 'Computer Science & Coding',
    titleEn: 'QA Testing, Git, Docker & Cloud Basics',
    titleHi: 'QA टेस्टिंग, Git, Docker व क्लाउड आधार',
    subtitleEn: 'API testing (Postman/Rest Assured), automation basics, Git/GitHub, Docker, AWS & Firebase.',
    subtitleHi: 'API टेस्टिंग (Postman/Rest Assured), ऑटोमेशन, Git/GitHub, Docker, AWS व Firebase।',
    durationEn: '10 Weeks · Recorded + Labs',
    durationHi: '10 सप्ताह · रिकॉर्डेड + लैब',
    mode: 'Recorded',
    priceInr: 2999,
    mrpInr: 7499,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Manual & API Testing (Postman)', 'Rest Assured / Playwright Intro', 'Git/GitHub CI Workflows', 'Docker, AWS & Firebase Spark'],
    syllabusHi: ['मैनुअल व API टेस्टिंग (Postman)', 'Rest Assured ऑटोमेशन परिचय', 'Git/GitHub CI वर्कफ़्लो', 'Docker, AWS व Firebase आधार'],
    outcomesEn: ['End-to-end test & deploy confidence'],
    outcomesHi: ['टेस्टिंग व डिप्लॉयमेंट में व्यावहारिक दक्षता']
  },

  // 4. MBA, Business & Commerce Skills
  {
    slug: 'mba-business-ecommerce-ops',
    track: 'ug-pg',
    category: 'MBA & Management',
    titleEn: 'MBA Skills, Excel Modeling & E-Commerce Ops',
    titleHi: 'MBA कौशल, Excel मॉडलिंग व ई-कॉमर्स ऑप्स',
    subtitleEn: 'Financial accounting, marketing, business analytics, marketplace listing, inventory & pricing ops.',
    subtitleHi: 'वित्तीय लेखांकन, मार्केटिंग, बिज़नेस एनालिटिक्स, मार्केटप्लेस लिस्टिंग, इन्वेंट्री व प्राइसिंग।',
    durationEn: '10 Weeks · Hybrid',
    durationHi: '10 सप्ताह · हाइब्रिड',
    mode: 'Hybrid',
    priceInr: 2999,
    mrpInr: 6999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Financial Accounting & Case Prep', 'Marketing & Customer Funnels', 'Excel Modeling & Analytics', 'Marketplace Listing, Pricing & Support Ops'],
    syllabusHi: ['वित्तीय लेखांकन व केस स्टडी', 'मार्केटिंग व कस्टमर फ़नल', 'Excel मॉडलिंग व एनालिटिक्स', 'मार्केटप्लेस लिस्टिंग व प्राइसिंग'],
    outcomesEn: ['Practical business & e-commerce operator toolkit'],
    outcomesHi: ['व्यावहारिक प्रबंधन व ई-कॉमर्स कौशल']
  },

  // 5. Language, Communication & Soft Skills
  {
    slug: 'english-hindi-communication-career',
    track: 'skills-govt',
    category: 'English Speaking & Soft Skills',
    titleEn: 'English Speaking, Hindi Writing & Career Readiness',
    titleHi: 'अंग्रेज़ी स्पीकिंग, हिंदी लेखन व करियर तैयारी',
    subtitleEn: 'Spoken English, pronunciation, GD/interview prep, spoken Hindi drafting, resume & LinkedIn.',
    subtitleHi: 'स्पोकन इंग्लिश, उच्चारण, GD/इंटरव्यू, हिंदी लेखन/अनुवाद, रिज़्यूमे व लिंक्डइन प्रोफ़ाइल।',
    durationEn: '8 Weeks · Live Practice',
    durationHi: '8 सप्ताह · लाइव अभ्यास',
    mode: 'Live',
    priceInr: 1499,
    mrpInr: 3499,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Grammar, Fluency & Pronunciation', 'Group Discussion & HR Interviews', 'Spoken Hindi & Formal Drafting', 'Resume, LinkedIn & Aptitude'],
    syllabusHi: ['व्याकरण, प्रवाह व उच्चारण', 'GD व इंटरव्यू अभ्यास', 'औपचारिक हिंदी लेखन व अनुवाद', 'रिज़्यूमे, पोर्टफोलियो व एप्टीट्यूड'],
    outcomesEn: ['Confident communication in interviews & college'],
    outcomesHi: ['इंटरव्यू व कॉलेज में आत्मविश्वासपूर्ण संवाद']
  },

  // 6. Government & Competitive Exams
  {
    slug: 'govt-exams-ssc-railways-banking-pcs',
    track: 'skills-govt',
    category: 'Govt / Competitive Prep',
    titleEn: 'Govt Exams: SSC, Railways, Banking & State PCS',
    titleHi: 'सरकारी परीक्षाएँ: SSC, रेलवे, बैंकिंग व राज्य PCS',
    subtitleEn: 'Quantitative aptitude, reasoning, general awareness, current affairs & test-series add-ons.',
    subtitleHi: 'क्वांटिटेटिव एप्टीट्यूड, रीजनिंग, सामान्य जागरूकता, करंट अफेयर्स और टेस्ट सीरीज़।',
    durationEn: '6 Months · Hybrid',
    durationHi: '6 माह · हाइब्रिड',
    mode: 'Hybrid',
    priceInr: 1999,
    mrpInr: 4999,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Quant Aptitude & Speed Maths', 'Verbal & Non-Verbal Reasoning', 'Static GK & Current Affairs', 'SSC/RRB/IBPS/Teaching Mock Tests'],
    syllabusHi: ['त्वरित गणित व एप्टीट्यूड', 'वर्बल व नॉन-वर्बल रीजनिंग', 'स्टैटिक GK व करंट अफेयर्स', 'SSC/RRB/IBPS/टीचिंग मॉक टेस्ट'],
    outcomesEn: ['Consistent speed + accuracy for competitive tiers'],
    outcomesHi: ['प्रतियोगी परीक्षाओं में गति व सटीकता']
  },

  // 7. Short Cohorts & Bundles
  {
    slug: 'weekend-bootcamps-omr-nextjs-powerbi',
    track: 'skills-govt',
    category: 'Short Bootcamps',
    titleEn: '2-Week Bootcamps & Exam Strategy Bundles',
    titleHi: '2-सप्ताह के बूटकैंप व परीक्षा रणनीति बंडल',
    subtitleEn: 'Intensive sprints: Git/Next.js, Excel + Power BI, OMR Speed Clinics, PYQ Vault & Mentorship.',
    subtitleHi: 'त्वरित कोहोर्ट: Git/Next.js, Excel+Power BI, OMR स्पीड क्लिनिक, PYQ बंडल व मेंटरशिप।',
    durationEn: '2 Weeks · Weekend Cohort',
    durationHi: '2 सप्ताह · वीकेंड कोहोर्ट',
    mode: 'Live',
    priceInr: 499,
    mrpInr: 1499,
    currency: 'INR',
    isFreePreview: true,
    syllabusEn: ['Git + Next.js Weekend Sprint', 'Excel + Power BI Mini Dashboard', 'JNVST OMR Speed & Accuracy Clinic', 'Test Series + 1-on-1 Portfolio Review'],
    syllabusHi: ['Git + Next.js वीकेंड स्प्रिंट', 'Excel + Power BI डैशबोर्ड', 'JNVST OMR स्पीड क्लिनिक', 'टेस्ट सीरीज़ व पोर्टफोलियो समीक्षा'],
    outcomesEn: ['High-impact skill or exam jump in 14 days'],
    outcomesHi: ['14 दिनों में ठोस कौशल या परीक्षा सुधार']
  },
  {
    slug: 'jnvst-short-notes-test',
    track: 'jnvst-olympiad',
    category: 'JNVST / Entrance',
    titleEn: 'JNVST Short Notes & Formula Pack (Test)',
    titleHi: 'JNVST शॉर्ट नोट्स व फ़ॉर्मूला पैक (टेस्ट)',
    subtitleEn: 'Concise bilingual short notes, arithmetic shortcuts & mental ability tricks (₹1 PayU live test pack).',
    subtitleHi: 'संक्षिप्त द्विभाषी शॉर्ट नोट्स, गणित शॉर्टकट व मानसिक योग्यता ट्रिक्स (₹1 PayU टेस्ट पैक)।',
    durationEn: 'Instant PDF · Lifetime Access',
    durationHi: 'तुरंत PDF · लाइफटाइम एक्सेस',
    mode: 'Recorded',
    priceInr: 1,
    mrpInr: 999,
    currency: 'INR',
    isFreePreview: false,
    syllabusEn: ['Arithmetic Formula Sheet', 'Mental Ability 10-Type Patterns', 'Hindi & English Grammar Capsules'],
    syllabusHi: ['अंकगणित फ़ॉर्मूला शीट', 'मानसिक योग्यता 10-प्रकार पैटर्न', 'हिंदी व अंग्रेज़ी व्याकरण कैप्सूल'],
    outcomesEn: ['Fast last-week revision', 'Verified PayU ₹1 live checkout'],
    outcomesHi: ['अंतिम सप्ताह का तेज़ रिवीज़न', 'PayU ₹1 लाइव टेस्टिंग']
  }
];

function mapSeedToCourseItem(seed: CourseSeed): CourseItem {
  const track: CourseTrack =
    seed.category === 'jnvst' || seed.category === 'foundation'
      ? 'jnvst-olympiad'
      : 'skills-govt';
  const category: CourseCategory =
    seed.category === 'jnvst' || seed.category === 'foundation'
      ? 'JNVST / Entrance'
      : 'Govt / Competitive Prep';
  const moduleTitles = Array.from(new Set(seed.lessons.map((l) => l.moduleTitle))).slice(0, 6);
  const hours = Math.max(1, Math.round(seed.durationMinutes / 60));

  return {
    slug: seed.slug,
    track,
    category,
    titleEn: seed.title,
    titleHi: seed.title,
    subtitleEn: seed.summary,
    subtitleHi: seed.summary,
    durationEn: `${seed.lessons.length} Lessons · ~${hours} hrs (${seed.language})`,
    durationHi: `${seed.lessons.length} पाठ · ~${hours} घंटे (${seed.language})`,
    mode: 'Recorded',
    priceInr: seed.price,
    mrpInr: seed.mrp,
    currency: 'INR',
    isFreePreview: seed.lessons.some((l) => l.isPreview),
    syllabusEn: moduleTitles.length > 0 ? moduleTitles : seed.lessons.slice(0, 4).map((l) => l.title),
    syllabusHi: moduleTitles.length > 0 ? moduleTitles : seed.lessons.slice(0, 4).map((l) => l.title),
    outcomesEn: seed.outcomes,
    outcomesHi: seed.outcomes
  };
}

const SEED_ITEMS: CourseItem[] = COURSE_SEEDS.filter((s) => s.active).map(mapSeedToCourseItem);
const SEED_SLUGS = new Set(SEED_ITEMS.map((s) => s.slug));

export const ALL_COURSES_CATALOG: CourseItem[] = [
  ...SEED_ITEMS,
  ...COURSES_CATALOG.filter((c) => !SEED_SLUGS.has(c.slug))
];

export function getCourseBySlug(slug: string): CourseItem | undefined {
  return ALL_COURSES_CATALOG.find((c) => c.slug === slug);
}

export function getTrackLabel(track: CourseTrack, isHi: boolean): string {
  const hit = COURSE_TRACKS.find((t) => t.id === track);
  if (!hit) return track;
  return isHi ? hit.labelHi : hit.labelEn;
}
