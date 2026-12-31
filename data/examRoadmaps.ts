/* ==========================================================================
   Competitive Exams Preparation Roadmaps (/data/examRoadmaps.ts)
   - Strongly typed static dataset for zero-cost SSG on Spark ($0/month) plan.
   - Covers 27 Indian competitive exams across 6 categories.
   ========================================================================== */

export const EXAM_ROADMAP_CATEGORIES = [
  'School Entrance',
  'SSC & Railways',
  'Banking & Insurance',
  'Teaching & State',
  'UPSC & Defence',
  'Engineering / Medical'
] as const;

export type ExamRoadmapCategory = (typeof EXAM_ROADMAP_CATEGORIES)[number];

export interface ExamRoadmapPhase {
  stage: 'Foundation' | 'Syllabus Mastery' | 'PYQs & Mock Tests' | 'Revision & Interview';
  title: string;
  duration: string;
  summary: string;
  actionItems: string[];
}

export interface ExamRoadmapItem {
  slug: string;
  name: string;
  category: ExamRoadmapCategory;
  shortDesc: string;
  eligibility: string;
  examPattern: string;
  phases: ExamRoadmapPhase[];
  keySubjects: string[];
  recommendedResources: string[];
  courseHref: string;
}

function makePhases(
  focus: string,
  mockNote: string,
  finalStageLabel: string
): ExamRoadmapPhase[] {
  return [
    {
      stage: 'Foundation',
      title: 'NCERT & Core Concept Building',
      duration: 'Weeks 1–4',
      summary: `Build strong fundamentals in ${focus} using standard NCERT / state board textbooks and formula notebooks.`,
      actionItems: [
        'Map the official syllabus topic-by-topic and print a weekly tracker',
        'Complete foundational chapters before attempting timed mocks',
        'Maintain a concise formula & error notebook from day one'
      ]
    },
    {
      stage: 'Syllabus Mastery',
      title: 'Deep Topic Practice & Speed Drills',
      duration: 'Weeks 5–12',
      summary: `Master high-weightage chapters in ${focus} with daily sectional drills and accuracy targets above 85%.`,
      actionItems: [
        'Solve 40–60 graded practice questions per topic daily',
        'Track weak sub-topics weekly and revise short notes',
        'Practice time-boxed sectional sets to eliminate silly errors'
      ]
    },
    {
      stage: 'PYQs & Mock Tests',
      title: 'Previous Year Papers & OMR / CBT Simulation',
      duration: 'Weeks 13–18',
      summary: `${mockNote}`,
      actionItems: [
        'Attempt last 5–10 years of official Previous Year Question papers under exam timing',
        'Analyze every wrong or skipped question in a Mistake Notebook',
        'Simulate exact exam-day slot timing 2–3 times per week'
      ]
    },
    {
      stage: 'Revision & Interview',
      title: 'Final Consolidation & Verification Stage',
      duration: 'Final 2–3 Weeks',
      summary: `Rapidly revise high-yield formulas, current affairs/rules, and prepare for ${finalStageLabel}.`,
      actionItems: [
        'Revise only pinned short notes and high-frequency PYQ patterns',
        'Stop heavy new topics 7 days before exam day',
        'Verify admit card, photo ID, and document checklist early'
      ]
    }
  ];
}

export const EXAM_ROADMAPS: ExamRoadmapItem[] = [
  // 1. School Entrance
  {
    slug: 'jnvst-class-6-9',
    name: 'JNVST (Class 6 & 9)',
    category: 'School Entrance',
    shortDesc: 'Jawahar Navodaya Vidyalaya Selection Test for free residential CBSE education (Class 6 & Class 9 lateral entry).',
    eligibility: 'Class 5 (for Class 6) or Class 8 (for Class 9) bonafide student in the same district; 75% rural quota.',
    examPattern: 'Class 6: 80 Qs (100 Marks, 2 hrs) — MAT, Arithmetic, Language | Class 9: 100 Qs (100 Marks, 2.5 hrs) — Maths, Science, English, Hindi.',
    phases: makePhases('Mental Ability, Arithmetic & Language', 'Practice OMR bubbling and Class 6/9 JNVST PYQs with strict 2-hour pacing.', 'Document Verification & District Merit List'),
    keySubjects: ['Mental Ability (MAT)', 'Arithmetic / Mathematics', 'Language Comprehension', 'General Science (Class 9)'],
    recommendedResources: ['NVS Official Prospectus & PYQs', 'JNVTimes Class 6 & 9 Mock Hub (/jnvst-prep)', 'OMR Practice Sheet (/jnvst-prep/omr)'],
    courseHref: '/jnvst-prep'
  },
  {
    slug: 'sainik-school-aissee',
    name: 'Sainik School (AISSEE)',
    category: 'School Entrance',
    shortDesc: 'All India Sainik Schools Entrance Examination conducted by NTA for Class 6 and Class 9 admission.',
    eligibility: 'Age 10–12 years (Class 6) or 13–15 years (Class 9) as on 31 March of admission year.',
    examPattern: 'Class 6: 125 Qs (300 Marks, 150 min) | Class 9: 150 Qs (400 Marks, 180 min), OMR-based.',
    phases: makePhases('Mathematics, Intelligence & GK', 'Solve NTA AISSEE previous papers with OMR speed targets.', 'E-Counselling & Medical Fitness'),
    keySubjects: ['Mathematics', 'Intelligence / Reasoning', 'English / Language', 'General Knowledge / Social Studies'],
    recommendedResources: ['NTA AISSEE Information Bulletin', 'NCERT Class 5–8 Textbooks', 'JNVTimes School Entrance Prep (/courses?track=jnvst-olympiad)'],
    courseHref: '/courses?track=jnvst-olympiad'
  },
  {
    slug: 'rms',
    name: 'RMS (Rashtriya Military Schools)',
    category: 'School Entrance',
    shortDesc: 'Common Entrance Test (CET) for admission to 5 Rashtriya Military Schools across India (Class 6 & Class 9).',
    eligibility: 'Age 10–12 years (Class 6) or 13–15 years (Class 9) as per annual RMS notification.',
    examPattern: 'Class 6: English (qualifying), Intelligence, Maths, GK | Class 9: Paper 1 & Paper 2 (200 Marks total).',
    phases: makePhases('Mathematics, English & Intelligence', 'Practice CET OMR sets and interview communication drills.', 'Interview & Medical Examination'),
    keySubjects: ['Intelligence Test', 'Mathematics', 'General Knowledge & Current Affairs', 'English'],
    recommendedResources: ['RMS Official CET Sample Papers', 'NCERT Class 5–8 Core Books', 'JNVTimes School Entrance Courses'],
    courseHref: '/courses?track=jnvst-olympiad'
  },
  {
    slug: 'chs-bhu',
    name: 'CHS (BHU)',
    category: 'School Entrance',
    shortDesc: 'Banaras Hindu University Central Hindu School Entrance Test (SET) for Class 6, 9, and 11 admission.',
    eligibility: 'Age and previous class passing criteria as per BHU SET annual bulletin.',
    examPattern: '100–150 Objective MCQs (no negative marking), OMR-based across school subjects.',
    phases: makePhases('NCERT Maths, Science, Social & Languages', 'Solve 10 years of BHU CHS SET papers for speed and accuracy.', 'Counselling & Merit Allotment'),
    keySubjects: ['Hindi & English Grammar', 'Mathematics', 'Science', 'Social Science & GK'],
    recommendedResources: ['BHU SET Official Portal', 'NCERT Class 5–10 Books', 'JNVTimes School Courses'],
    courseHref: '/courses?track=jnvst-olympiad'
  },

  // 2. SSC & Railways
  {
    slug: 'ssc-cgl',
    name: 'SSC CGL',
    category: 'SSC & Railways',
    shortDesc: 'Combined Graduate Level exam for Group B & C central government posts (Income Tax, ASO, CBI, AAO).',
    eligibility: 'Bachelor’s Degree in any discipline from a recognized university; age limits vary by post (18–32 yrs).',
    examPattern: 'Tier-I (Qualifying, 100 Qs / 200 Marks) + Tier-II (Maths, Reasoning, English, GA, Computer + DEST).',
    phases: makePhases('Quantitative Aptitude, Reasoning, English & GA', 'Attempt full Tier-I & Tier-II TCS-pattern CBT mocks with sectional pacing.', 'Typing/DEST & Document Verification'),
    keySubjects: ['Quantitative Aptitude', 'General Intelligence & Reasoning', 'English Comprehension', 'General Awareness & Computer'],
    recommendedResources: ['SSC Official Calendar & PYQs', 'Lucent GK + NCERT 6–10', 'JNVTimes Govt Prep (/courses?track=skills-govt)'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'ssc-chsl',
    name: 'SSC CHSL',
    category: 'SSC & Railways',
    shortDesc: 'Combined Higher Secondary Level (10+2) recruitment for LDC, JSA, and Data Entry Operator posts.',
    eligibility: '12th Standard (10+2) pass from a recognized board; age 18–27 years.',
    examPattern: 'Tier-I (100 Qs / 200 Marks, 60 min) + Tier-II CBT + Typing/Skill Test.',
    phases: makePhases('Arithmetic, Reasoning, English & Static GK', 'Practice 60-minute Tier-I speed mocks and daily typing drills.', 'Skill / Typing Test & DV'),
    keySubjects: ['English Language', 'General Intelligence', 'Quantitative Aptitude', 'General Awareness'],
    recommendedResources: ['SSC CHSL PYQ Compendium', 'Daily Typing Practice', 'JNVTimes Govt Prep'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'ssc-mts',
    name: 'SSC MTS',
    category: 'SSC & Railways',
    shortDesc: 'Multi-Tasking (Non-Technical) Staff & Havaldar recruitment across central government ministries.',
    eligibility: 'Matriculation (Class 10 pass) from a recognized board; age 18–25 / 18–27 yrs.',
    examPattern: 'Session-I (Maths & Reasoning, qualifying) + Session-II (General Awareness & English, merit-deciding).',
    phases: makePhases('General Awareness & English Comprehension', 'Prioritize Session-II accuracy (negative marking applies) and GA revision.', 'PET/PST (Havaldar) & Document Check'),
    keySubjects: ['General Awareness', 'English Language & Comprehension', 'Numerical Ability', 'Reasoning'],
    recommendedResources: ['NCERT Class 6–10 Social & Science', 'SSC MTS PYQs', 'JNVTimes Govt Prep'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'ssc-gd',
    name: 'SSC GD',
    category: 'SSC & Railways',
    shortDesc: 'Constable (GD) recruitment in CAPFs (BSF, CISF, CRPF, SSB, ITBP, AR, SSF).',
    eligibility: 'Class 10 pass; age 18–23 years (plus category relaxations) + physical standards.',
    examPattern: 'CBT (80 Qs, 160 Marks, 60 min) across Reasoning, GK, Elementary Maths, English/Hindi.',
    phases: makePhases('Elementary Maths, Reasoning, Hindi/English & GK', 'Train for 60-minute CBT speed alongside daily running/physical endurance.', 'PET/PST & Medical Examination'),
    keySubjects: ['General Intelligence & Reasoning', 'Elementary Mathematics', 'Hindi / English', 'General Knowledge'],
    recommendedResources: ['SSC GD Official Syllabus & PYQs', 'Physical Endurance Schedule', 'JNVTimes Govt Prep'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'rrb-ntpc',
    name: 'RRB NTPC',
    category: 'SSC & Railways',
    shortDesc: 'Railway Recruitment Board Non-Technical Popular Categories (Station Master, Goods Train Manager, Clerks).',
    eligibility: '12th pass (Under Graduate posts) or Bachelor’s Degree (Graduate posts); age 18–33/36 yrs per notice.',
    examPattern: 'CBT-1 (100 Qs, 90 min) + CBT-2 (120 Qs, 90 min) + CBAT/Typing where applicable.',
    phases: makePhases('Maths, General Intelligence & General Awareness', 'Solve RRB TCS-pattern PYQs focusing on Railways static GK & Science.', 'CBAT / Typing & Document Verification'),
    keySubjects: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness & Science'],
    recommendedResources: ['NCERT Class 6–10 Science', 'RRB NTPC Previous Papers', 'JNVTimes Govt Prep'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'rrb-group-d',
    name: 'RRB Group D',
    category: 'SSC & Railways',
    shortDesc: 'Railway Level-1 recruitment for Track Maintainer, Helper, and Assistant posts across Indian Railways.',
    eligibility: 'Class 10 pass or ITI equivalent from NCVT/SCVT.',
    examPattern: 'CBT (100 Qs, 90 min): General Science (25), Maths (25), Reasoning (30), GA/CA (20).',
    phases: makePhases('NCERT Class 9–10 Science, Maths & Reasoning', 'Complete NCERT Science diagrams/numericals + full-length railway CBT mocks.', 'Physical Efficiency Test (PET) & Medical'),
    keySubjects: ['General Science (Physics/Chem/Bio)', 'Mathematics', 'General Intelligence & Reasoning', 'Current Affairs'],
    recommendedResources: ['NCERT Class 9–10 Science', 'RRB Level-1 PYQs', 'JNVTimes Govt Prep'],
    courseHref: '/courses?track=skills-govt'
  },

  // 3. Banking & Insurance
  {
    slug: 'ibps-po-clerk',
    name: 'IBPS PO/Clerk',
    category: 'Banking & Insurance',
    shortDesc: 'Common Recruitment Process for Probationary Officers & Clerks in Public Sector Banks.',
    eligibility: 'Graduation in any discipline; proficiency in computer & local language (for Clerk).',
    examPattern: 'Prelims (100 Qs, 60 min sectional timing) + Mains (Objective + Descriptive for PO) + Interview (PO).',
    phases: makePhases('Puzzles, Data Interpretation & Banking Awareness', 'Drill 20-minute sectional speed tests for Prelims, then high-level Mains DI/Puzzles.', 'PO Personal Interview & Language Test'),
    keySubjects: ['Quantitative Aptitude & DI', 'Reasoning & Puzzles', 'English Language', 'Banking & Financial Awareness'],
    recommendedResources: ['IBPS Official Handouts', 'Daily Editorial & Current Affairs', 'JNVTimes Career & Aptitude (/courses?track=skills-govt)'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'sbi-po-clerk',
    name: 'SBI PO/Clerk',
    category: 'Banking & Insurance',
    shortDesc: 'State Bank of India recruitment for Probationary Officers and Junior Associates (Customer Support & Sales).',
    eligibility: 'Graduate in any discipline (final-year eligible provisionally per notification).',
    examPattern: 'Prelims (100 Marks) + Mains (Objective + Descriptive for PO) + Psychometric/Group Exercise/Interview.',
    phases: makePhases('High-Level DI, Seating Puzzles & Reading Comprehension', 'Practice SBI-level Mains mocks and descriptive essay/letter writing.', 'Group Exercise, Interview & LPT'),
    keySubjects: ['Data Analysis & Interpretation', 'Reasoning & Computer Aptitude', 'English Language', 'General/Economy Awareness'],
    recommendedResources: ['SBI Careers Notifications', 'RBI/Economic News Summaries', 'JNVTimes Aptitude Courses'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'rbi-assistant',
    name: 'RBI Assistant',
    category: 'Banking & Insurance',
    shortDesc: 'Reserve Bank of India Assistant recruitment for clerical cadre across regional RBI offices.',
    eligibility: 'Bachelor’s Degree with minimum 50% marks (relaxation for reserved categories) + local language proficiency.',
    examPattern: 'Prelims (100 Marks, high-speed cutoff) + Mains (200 Marks: Reasoning, English, Numerical, GA, Computer) + LPT.',
    phases: makePhases('Ultra-High Accuracy Speed Maths & Reasoning', 'Aim for 95%+ accuracy in Prelims mocks to clear tight regional cutoffs.', 'Language Proficiency Test (LPT)'),
    keySubjects: ['Numerical Ability', 'Reasoning Ability', 'English Language', 'General Awareness & Computer Knowledge'],
    recommendedResources: ['RBI Opportunities Portal', 'Computer & Banking Capsule', 'JNVTimes Govt Prep'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'lic-aao',
    name: 'LIC AAO',
    category: 'Banking & Insurance',
    shortDesc: 'Life Insurance Corporation Assistant Administrative Officer (Generalist & Specialist) recruitment.',
    eligibility: 'Bachelor’s Degree (or specialist qualification for IT/CA/Actuarial/Rajbhasha streams).',
    examPattern: 'Prelims (English qualifying) + Mains (Reasoning, GK/CA, Data Analysis, Insurance & Financial Market Awareness + Descriptive) + Interview.',
    phases: makePhases('Insurance Awareness, DI & Reasoning', 'Master Insurance & Financial Market Awareness alongside Mains puzzles.', 'Interview & Medical Verification'),
    keySubjects: ['Insurance & Financial Market Awareness', 'Reasoning Ability', 'Data Analysis & Interpretation', 'Current Affairs & English'],
    recommendedResources: ['LIC Careers Official PDFs', 'IRDAI / Insurance Basics', 'JNVTimes Commerce & Banking'],
    courseHref: '/courses?track=skills-govt'
  },

  // 4. Teaching & State
  {
    slug: 'ctet',
    name: 'CTET',
    category: 'Teaching & State',
    shortDesc: 'Central Teacher Eligibility Test conducted by CBSE for Class 1–5 (Paper-I) and Class 6–8 (Paper-II) teachers (valid for NVS/KVS).',
    eligibility: 'D.El.Ed / B.Ed / Senior Secondary or Graduation as per NCTE norms.',
    examPattern: '150 MCQs (150 Marks, 2.5 hrs, no negative marking) — Child Development & Pedagogy, Language I & II, Maths/EVS or Science/Social.',
    phases: makePhases('Child Development, Pedagogy & NCERT Content', 'Solve official CBSE CTET previous papers focusing on pedagogy case questions.', 'Eligibility Certificate & NVS/KVS Applications'),
    keySubjects: ['Child Development & Pedagogy (CDP)', 'Language I & II Pedagogy', 'NCERT Class 1–8 Maths/EVS/Science/Social'],
    recommendedResources: ['NCERT Textbooks & NCF 2005/2023', 'CBSE CTET PYQs', 'JNVTimes Teaching Prep (/careers/nvs-jobs)'],
    courseHref: '/careers/nvs-jobs'
  },
  {
    slug: 'bihar-stet-bpsc-tre',
    name: 'Bihar STET / BPSC TRE',
    category: 'Teaching & State',
    shortDesc: 'Bihar Secondary Teacher Eligibility Test & BPSC Teacher Recruitment Exam for PRT, TGT, and PGT posts.',
    eligibility: 'CTET/BTET/STET qualified with D.El.Ed/B.Ed/Post-Graduation per post level.',
    examPattern: 'BPSC TRE: Language (Qualifying) + General Studies + Subject Concerned (SCERT/NCERT level).',
    phases: makePhases('Bihar SCERT/NCERT Textbooks & Subject Mastery', 'Cover SCERT Class 6–12 thoroughly and solve BPSC GS + Subject PYQs.', 'Counselling, Document Verification & School Allotment'),
    keySubjects: ['General Studies & Bihar GK', 'SCERT/NCERT Subject Core', 'Language Comprehension', 'Teaching Aptitude (STET)'],
    recommendedResources: ['Bihar SCERT & NCERT Books', 'BPSC TRE Previous Papers', 'JNVTimes Bihar Hub (/jnv/bihar)'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'bpsc-cce',
    name: 'BPSC CCE',
    category: 'Teaching & State',
    shortDesc: 'Bihar Public Service Commission Combined Competitive Examination for SDM, DSP, and state administrative services.',
    eligibility: 'Bachelor’s Degree in any discipline; age 20/21/22–37+ yrs depending on post and category.',
    examPattern: 'Prelims (150 Qs, negative marking) + Mains (GS-I, GS-II, Essay, Qualifying Hindi & Optional) + Interview.',
    phases: makePhases('History, Polity, Economy, Science & Bihar Special', 'Integrate Prelims MCQs with daily Mains answer writing and Essay practice.', 'Mains Answer Polish & Interview Board'),
    keySubjects: ['Modern History & Bihar Special', 'Indian Polity & Economy', 'General Science & Geography', 'Current Affairs & Essay'],
    recommendedResources: ['NCERT 6–12 + Standard Reference Books', 'BPSC Mains PYQs', 'JNVTimes Govt Prep'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'uppsc',
    name: 'UPPSC (PCS)',
    category: 'Teaching & State',
    shortDesc: 'Uttar Pradesh Public Service Commission Combined State / Upper Subordinate Services exam.',
    eligibility: 'Bachelor’s Degree from a recognized university; age 21–40 years.',
    examPattern: 'Prelims (GS-I + CSAT qualifying) + Mains (Hindi, Essay, GS I–VI including UP Special) + Personality Test.',
    phases: makePhases('GS I–VI, UP Special & CSAT', 'Master NCERT + UP Special papers (GS V & VI) with timed answer writing.', 'Interview & Post Preference'),
    keySubjects: ['GS I–IV Core', 'GS V & VI (UP Special)', 'General Hindi & Essay', 'CSAT & Current Affairs'],
    recommendedResources: ['UPPSC Official Syllabus', 'NCERT 6–12 + UP Budget/Survey', 'JNVTimes Govt Prep'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'police-daroga',
    name: 'Police / Daroga (SI)',
    category: 'Teaching & State',
    shortDesc: 'State Police Sub-Inspector (BPSSC Bihar SI, UP SI) and Constable recruitment.',
    eligibility: 'Graduation (for Sub-Inspector) or 10+2 (for Constable) plus state physical eligibility standards.',
    examPattern: 'Prelims + Mains (General Hindi + GS/Maths/Reasoning/Law depending on state) + PET/PST.',
    phases: makePhases('GS, Indian Constitution, Maths & Hindi', 'Balance daily written mock tests with morning PET/running preparation.', 'PET/PST, Medical & Merit List'),
    keySubjects: ['General Studies & Current Affairs', 'Indian Polity & Basic Law', 'General Hindi', 'Maths & Reasoning'],
    recommendedResources: ['Lucent GS + NCERT Polity', 'State SI Previous Papers', 'JNVTimes Govt Prep'],
    courseHref: '/courses?track=skills-govt'
  },

  // 5. UPSC & Defence
  {
    slug: 'upsc-cse',
    name: 'UPSC CSE (IAS/IPS)',
    category: 'UPSC & Defence',
    shortDesc: 'India’s premier Civil Services Examination for IAS, IPS, IFS, and Group A Central Services.',
    eligibility: 'Bachelor’s Degree in any discipline; age 21–32 years (general), 6 attempts.',
    examPattern: 'Prelims (GS + CSAT) + Mains (Essay, GS I–IV, Optional I–II, 2 Qualifying Languages) + Personality Test (275 Marks).',
    phases: makePhases('NCERTs, Core GS I–IV & Optional Subject', 'Practice 10+ years of UPSC Prelims/Mains PYQs and full-length answer writing.', 'DAF Analysis & Personality Test'),
    keySubjects: ['Polity, Economy & Geography', 'History, Culture & Environment', 'Ethics (GS-IV) & Essay', 'Optional Subject & CSAT'],
    recommendedResources: ['NCERT Class 6–12 Complete Set', 'UPSC Official PYQ Archive', 'JNVTimes Alumni IAS Mentorship (/alumni)'],
    courseHref: '/alumni'
  },
  {
    slug: 'nda',
    name: 'NDA',
    category: 'UPSC & Defence',
    shortDesc: 'UPSC National Defence Academy & Naval Academy exam for entry into Army, Navy, and Air Force after Class 12.',
    eligibility: 'Class 12 pass/appearing (PCM required for Air Force & Navy); unmarried candidates aged 16.5–19.5 yrs.',
    examPattern: 'Written (900 Marks): Mathematics (300) + GAT (600) followed by 5-day SSB Interview (900 Marks).',
    phases: makePhases('Class 11–12 Mathematics, Physics & English GAT', 'Solve UPSC NDA Maths & GAT PYQs while building Officer-Like Qualities.', '5-Day SSB Interview & Medicals'),
    keySubjects: ['Class 11–12 Mathematics', 'English Grammar & Vocabulary', 'Physics, Chemistry & General Science', 'History, Geography & Current Affairs'],
    recommendedResources: ['NCERT Class 11–12 Maths & Science', 'UPSC NDA PYQs', 'JNVTimes Class 11–12 Courses (/courses?track=kg-12)'],
    courseHref: '/courses?track=kg-12'
  },
  {
    slug: 'cds',
    name: 'CDS',
    category: 'UPSC & Defence',
    shortDesc: 'UPSC Combined Defence Services exam for graduate entry into IMA, INA, AFA, and OTA.',
    eligibility: 'Graduate (Engineering/B.Sc PCM for INA/AFA); unmarried, age 19–25 yrs per academy.',
    examPattern: 'English (100), GK (100), Elementary Maths (100 — except OTA) + SSB Interview.',
    phases: makePhases('Elementary Maths, English & Defence GK', 'Practice UPSC CDS objective PYQs and OIR/PPDT/Psychology SSB tasks.', 'SSB Interview & Merit List'),
    keySubjects: ['Elementary Mathematics (Arithmetic/Adv)', 'English Language', 'NCERT Science & Polity/Geography GK'],
    recommendedResources: ['NCERT Class 6–10 Science & Social', 'UPSC CDS PYQs', 'JNVTimes Govt & Defence Prep'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'afcat',
    name: 'AFCAT',
    category: 'UPSC & Defence',
    shortDesc: 'Air Force Common Admission Test for Flying and Ground Duty (Technical & Non-Technical) branches.',
    eligibility: 'Graduation with minimum 60% marks (10+2 Physics & Maths for Flying/Tech); age 20–26 yrs.',
    examPattern: '100 Qs (300 Marks, 2 hrs): Verbal Ability, Numerical Ability, Reasoning/Military Aptitude, GK + AFSB.',
    phases: makePhases('Numerical Ability, Reasoning & Verbal Speed', 'Target high scores in AFCAT 2-hour CBT and prepare AFSB testing.', 'AFSB Interview & CPSS/Medical'),
    keySubjects: ['Verbal Ability in English', 'Numerical Ability', 'Reasoning & Military Aptitude', 'General Awareness'],
    recommendedResources: ['IAF AFCAT Official Model Papers', 'Daily Defence Current Affairs', 'JNVTimes Aptitude Prep'],
    courseHref: '/courses?track=skills-govt'
  },
  {
    slug: 'agniveer',
    name: 'Agniveer (Army / Navy / Air Force)',
    category: 'UPSC & Defence',
    shortDesc: 'Agnipath Scheme recruitment for Agniveer Vayu, SSR/MR, and Army General Duty / Technical / Clerk.',
    eligibility: 'Class 10 / 10+2 (with PCM/English per trade); age 17.5–21 years + physical/medical norms.',
    examPattern: 'Online Common Entrance Exam (CEE) followed by Physical Fitness Test (PFT) & Medicals.',
    phases: makePhases('Physics, Maths, English & General Knowledge', 'Combine timed CEE mock tests with 1600m run and physical standards.', 'PFT, Adaptability & Medical Check'),
    keySubjects: ['Mathematics (10th/12th)', 'Physics & General Science', 'English', 'Reasoning & GK'],
    recommendedResources: ['Join Indian Army/Navy/AirForce Official Samples', 'NCERT Textbooks', 'JNVTimes School & Defence Prep'],
    courseHref: '/courses?track=kg-12'
  },

  // 6. Engineering / Medical
  {
    slug: 'jee-main-advanced',
    name: 'JEE Main & Advanced',
    category: 'Engineering / Medical',
    shortDesc: 'National engineering entrance tests for NITs, IIITs, CFTIs (NTA JEE Main) and IITs (JEE Advanced).',
    eligibility: 'Class 12 pass/appearing with Physics, Chemistry, and Mathematics (75% or top-20 percentile for NIT/IIT admission).',
    examPattern: 'JEE Main: 75 Qs (300 Marks, 3 hrs) CBT | JEE Advanced: Paper-1 & Paper-2 (3 hrs each, multi-concept).',
    phases: makePhases('Class 11–12 Physics, Chemistry & Mathematics', 'Master NCERT + JEE Main 2019–2026 PYQs, then transition to JEE Advanced multi-concept mocks.', 'JoSAA / CSAB Counselling'),
    keySubjects: ['Physics (Mechanics, Electrodynamics, Modern)', 'Chemistry (Physical, Organic, Inorganic)', 'Mathematics (Calculus, Algebra, Coordinate)'],
    recommendedResources: ['NCERT Class 11–12 PCM + Exemplar', 'Dakshana Foundation Guide (/partners/dakshana)', 'JNVTimes PCM Courses (/courses?track=kg-12)'],
    courseHref: '/partners/dakshana'
  },
  {
    slug: 'neet-ug',
    name: 'NEET UG',
    category: 'Engineering / Medical',
    shortDesc: 'Single national medical entrance examination conducted by NTA for MBBS, BDS, AYUSH, and B.Sc Nursing.',
    eligibility: 'Class 12 pass/appearing with Physics, Chemistry, Biology/Biotechnology & English; min age 17 yrs.',
    examPattern: '180–200 Qs (720 Marks, +4/-1): Biology (360), Physics (180), Chemistry (180), OMR-based.',
    phases: makePhases('Line-by-Line NCERT Biology, Chemistry & Physics', 'Read NCERT Biology 10+ times and practice timed OMR bubbling with 720-mark mocks.', 'MCC / State Medical Counselling'),
    keySubjects: ['Botany & Zoology (NCERT Class 11–12)', 'Organic, Inorganic & Physical Chemistry', 'Physics Numericals & Concepts'],
    recommendedResources: ['NCERT Class 11–12 PCB', 'Dakshana NEET COE Guide (/partners/dakshana)', 'JNVTimes PCB Courses (/courses?track=kg-12)'],
    courseHref: '/partners/dakshana'
  },
  {
    slug: 'cuet-ug',
    name: 'CUET UG',
    category: 'Engineering / Medical',
    shortDesc: 'Common University Entrance Test by NTA for undergraduate admission to Central Universities (DU, BHU, JNU, AMU, etc.).',
    eligibility: 'Class 12 pass/appearing; subject combinations depend on target university & degree program.',
    examPattern: 'Section IA/IB (Languages) + Section II (Class 12 NCERT Domain Subjects) + Section III (General Test).',
    phases: makePhases('Class 12 NCERT Domains, Language & General Test', 'Align domain subjects with target university eligibility and drill 45/60-min NTA CBT mocks.', 'CSAS / University Portal Counselling'),
    keySubjects: ['Class 12 NCERT Domain Subjects', 'English / Language Comprehension', 'General Test (Quant, Reasoning, GK)'],
    recommendedResources: ['NTA CUET UG Syllabus & Samarth Portal', 'NCERT Class 12 Textbooks', 'JNVTimes UG Prep (/courses?track=ug-pg)'],
    courseHref: '/courses?track=ug-pg'
  }
];

export function getRoadmapBySlug(slug: string): ExamRoadmapItem | undefined {
  return EXAM_ROADMAPS.find((item) => item.slug === slug);
}
