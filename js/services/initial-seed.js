/* ==========================================================================
   Idempotent Initial Seed Dataset for live SPA /admin/seed
   Synced with /lib/seedData.ts:
   - 5 sample Notices
   - 8 sample JNV Schools (1 from each of 8 NVS regions)
   - 6 sample Study Resources
   Every record carries a deterministic `slug` so repeated runs never duplicate.
   ========================================================================== */

import { SEED_SCHOOLS } from './seed-data.js';

export const INITIAL_SEED_NOTICES = [
  {
    slug: 'jnvst-class-6-admission-2027-admit-card',
    title: 'JNVST Class 6 Admission 2027: Admit Card & Exam Guidelines',
    category: 'Admissions',
    priority: 'Urgent',
    summary: 'Hall ticket verification steps, OMR black/blue ballpoint rules, rural quota check, and 10:30 AM IST reporting timings.',
    content: 'Parents and Class 6 aspirants should verify Candidate Name, Date of Birth, Category, Gender, Rural/Urban block status, and Exam Medium on the admit card immediately.\n\nReporting begins at 10:30 AM IST; the OMR selection test runs from 11:30 AM to 01:30 PM IST.',
    pdfUrl: 'https://drive.google.com/file/d/1JNVST6AdmitGuide2027Sample/view?usp=sharing',
    publishedAt: '2026-12-30T09:00:00+05:30',
    isPinned: true
  },
  {
    slug: 'jnv-class-9-lateral-entry-2027-blueprint',
    title: 'Class 9 Lateral Entry (LEST) 2027: Syllabus & Seat Weightage',
    category: 'Admissions',
    priority: 'New',
    summary: 'Section-wise mark split across Maths (35), Science (35), English (15), and Hindi (15) with bilingual booklet rules.',
    content: 'Total 100 objective questions carry 100 marks over 2 hours 30 minutes with no negative marking. Focus on Class VIII NCERT Maths & Science exemplars (70% weightage).',
    pdfUrl: 'https://drive.google.com/file/d/1LEST9Syllabus2027SampleId/view?usp=sharing',
    publishedAt: '2026-12-28T11:00:00+05:30',
    isPinned: true
  },
  {
    slug: 'jnv-class-11-selection-list-stream-guide-2027',
    title: 'Class 11 Selection List & Stream Allocation Guide 2027',
    category: 'Results',
    priority: 'Verified',
    summary: 'Provisional merit list rules, tie-breaker criteria, and document checklist for Science, Commerce, and Humanities seats.',
    content: 'Provisional select lists for Class XI Lateral Entry are released district-by-district based on subject-specific merit weightages.',
    pdfUrl: 'https://drive.google.com/file/d/1Class11SelectListSampleId/view?usp=sharing',
    publishedAt: '2026-12-26T14:30:00+05:30',
    isPinned: false
  },
  {
    slug: 'cbse-board-exam-date-sheet-2027-jnv-tracker',
    title: 'CBSE Board Exam Date Sheet 2027: Class X & XII JNV Tracker',
    category: 'Results',
    priority: 'Verified',
    summary: 'Key theory kickoff dates, practical assessment reminders, and winter-bound JNV scheduling guidance.',
    content: 'CBSE Class X and XII main theory exams commence in mid-February 2027. Keep Roll Number and School Code safe for results.cbse.nic.in and DigiLocker.',
    pdfUrl: 'https://drive.google.com/file/d/1CBSEDateSheet2027SampleId/view?usp=sharing',
    publishedAt: '2026-12-24T10:15:00+05:30',
    isPinned: false
  },
  {
    slug: 'nvs-national-campus-sports-meet-highlights-2027',
    title: 'Campus Sports Meet 2027: Cluster & National Athletics Highlights',
    category: 'Campus News',
    priority: 'New',
    summary: 'Track, kabaddi, kho-kho, volleyball, and yoga qualifiers from evening 5 PM ground training sessions across 8 regions.',
    content: 'Inter-House and Cluster sports meets are underway across all 8 NVS Regional Offices ahead of SGFI national selections.',
    pdfUrl: 'https://drive.google.com/file/d/1NVSSportsMeet2027SampleId/view?usp=sharing',
    publishedAt: '2026-12-20T16:45:00+05:30',
    isPinned: false
  }
];

const ONE_PER_REGION_SLUGS = [
  'jnv-patna',
  'jnv-lucknow',
  'jnv-bhopal',
  'jnv-chandigarh',
  'jnv-ranga-reddy',
  'jnv-jaipur',
  'jnv-pune',
  'jnv-east-khasi-hills'
];

export const INITIAL_SEED_SCHOOLS = ONE_PER_REGION_SLUGS.map((slug) =>
  SEED_SCHOOLS.find((s) => s.slug === slug)
).filter(Boolean);

export const INITIAL_SEED_RESOURCES = [
  {
    slug: 'jnvst-class-6-mental-ability-pyq-2026',
    title: 'JNVST Class 6 Mental Ability PYQ Set',
    classLevel: '6th',
    subject: 'Mental Ability',
    examType: 'JNVST',
    year: 2026,
    fileUrl: 'https://drive.google.com/file/d/1JNVST6MATPyq2026SampleId/view?usp=sharing',
    downloadsCount: 1842,
    createdAt: '2026-12-20T10:00:00+05:30'
  },
  {
    slug: 'jnvst-class-6-arithmetic-test-pyq-2026',
    title: 'JNVST Class 6 Arithmetic Test PYQ Bank',
    classLevel: '6th',
    subject: 'Mathematics',
    examType: 'JNVST',
    year: 2026,
    fileUrl: 'https://drive.google.com/file/d/1JNVST6ArithPyq2026Sample/view?usp=sharing',
    downloadsCount: 1620,
    createdAt: '2026-12-18T10:00:00+05:30'
  },
  {
    slug: 'jnvst-class-6-language-test-pyq-2025',
    title: 'JNVST Class 6 Language Test PYQ & Passages',
    classLevel: '6th',
    subject: 'Language',
    examType: 'JNVST',
    year: 2025,
    fileUrl: 'https://drive.google.com/file/d/1JNVST6LangPyq2025Sample/view?usp=sharing',
    downloadsCount: 984,
    createdAt: '2026-12-15T10:00:00+05:30'
  },
  {
    slug: 'jnv-class-9-science-practice-set-2026',
    title: 'Class 9 Lateral Entry Science Practice Set',
    classLevel: '9th',
    subject: 'Science',
    examType: 'JNVST',
    year: 2026,
    fileUrl: 'https://drive.google.com/file/d/1Class9SciSet2026SampleId/view?usp=sharing',
    downloadsCount: 1126,
    createdAt: '2026-12-12T10:00:00+05:30'
  },
  {
    slug: 'cbse-class-10-maths-notes-2026',
    title: 'Class 10 CBSE Mathematics Revision Notes',
    classLevel: '10th',
    subject: 'Mathematics',
    examType: 'CBSE',
    year: 2026,
    fileUrl: 'https://drive.google.com/file/d/1CBSE10MathsNotesSampleId/view?usp=sharing',
    downloadsCount: 2105,
    createdAt: '2026-12-10T10:00:00+05:30'
  },
  {
    slug: 'cbse-class-12-physics-formula-sheet-2026',
    title: 'Class 12 CBSE Physics Formula Sheet & PYQs',
    classLevel: '12th',
    subject: 'Physics',
    examType: 'CBSE',
    year: 2026,
    fileUrl: 'https://drive.google.com/file/d/1CBSE12PhysFormSampleId/view?usp=sharing',
    downloadsCount: 1930,
    createdAt: '2026-12-08T10:00:00+05:30'
  }
];

export const INITIAL_SEED_QUIZZES = [
  {
    slug: 'seed-quiz-mat-odd-one-out',
    section: 'Mental Ability',
    question: 'Find the odd one out: 16, 25, 36, 48, 64',
    questionHi: 'विषम संख्या चुनिए: 16, 25, 36, 48, 64',
    options: ['16', '25', '48', '64'],
    correctIndex: 2,
    explanation: '16, 25, 36, and 64 are perfect squares; 48 is not a perfect square.',
    explanationHi: '16, 25, 36 और 64 पूर्ण वर्ग हैं; 48 पूर्ण वर्ग नहीं है।'
  },
  {
    slug: 'seed-quiz-arith-percentage',
    section: 'Arithmetic',
    question: 'A student scores 75% in an 80-mark test. How many marks did the student get?',
    questionHi: 'एक छात्र ने 80 अंकों की परीक्षा में 75% अंक प्राप्त किए। उसे कितने अंक मिले?',
    options: ['55', '60', '64', '65'],
    correctIndex: 1,
    explanation: '75% of 80 = (3 / 4) × 80 = 60 marks.',
    explanationHi: '80 का 75% = (3/4) × 80 = 60 अंक।'
  },
  {
    slug: 'seed-quiz-lang-antonym',
    section: 'Language',
    question: 'Choose the antonym (opposite word) of "Diligent":',
    questionHi: '"Diligent" (परिश्रमी) का विलोम शब्द चुनिए:',
    options: ['Careful', 'Lazy', 'Honest', 'Active'],
    correctIndex: 1,
    explanation: '"Diligent" means hardworking; its opposite is "Lazy".',
    explanationHi: '"Diligent" का अर्थ परिश्रमी है; इसका विलोम "Lazy" (आलसी) है।'
  },
  {
    slug: 'seed-quiz-mat-series',
    section: 'Mental Ability',
    question: 'Complete the series: 3, 6, 12, 24, ?',
    questionHi: 'श्रृंखला पूरी कीजिए: 3, 6, 12, 24, ?',
    options: ['36', '42', '48', '54'],
    correctIndex: 2,
    explanation: 'Each term doubles the previous one (×2): 24 × 2 = 48.',
    explanationHi: 'प्रत्येक पद पिछले पद का दोगुना है: 24 × 2 = 48।'
  },
  {
    slug: 'seed-quiz-arith-perimeter',
    section: 'Arithmetic',
    question: 'What is the perimeter of a square whose area is 49 cm²?',
    questionHi: 'उस वर्ग का परिमाप क्या है जिसका क्षेत्रफल 49 सेमी² है?',
    options: ['14 cm', '21 cm', '28 cm', '49 cm'],
    correctIndex: 2,
    explanation: 'Side = √49 = 7 cm. Perimeter = 4 × 7 = 28 cm.',
    explanationHi: 'भुजा = √49 = 7 सेमी। परिमाप = 4 × 7 = 28 सेमी।'
  }
];

export const INITIAL_SEED_ALUMNI = [
  {
    slug: 'alumni-ananya-sharma-jaipur',
    name: 'Ananya Sharma',
    batchYear: 2016,
    homeJnv: 'JNV Jaipur',
    region: 'Jaipur',
    field: 'Civil Services',
    role: 'IAS Officer (Allied)',
    bio: 'Mentors rural JNV students preparing for UPSC & state civil services every weekend.'
  },
  {
    slug: 'alumni-karthik-nair-ernakulam',
    name: 'Karthik Nair',
    batchYear: 2017,
    homeJnv: 'JNV Ernakulam',
    region: 'Hyderabad',
    field: 'Tech',
    role: 'Senior Software Engineer',
    bio: 'Built open-source learning tools after migrating from Kerala to Rajasthan during Class IX.'
  },
  {
    slug: 'alumni-dr-kavita-deshmukh-pune',
    name: 'Dr. Kavita Deshmukh',
    batchYear: 2014,
    homeJnv: 'JNV Pune',
    region: 'Pune',
    field: 'Medicine',
    role: 'Resident Physician, AIIMS',
    bio: 'Coordinates free NEET guidance & wellness sessions for senior Navodayans.'
  },
  {
    slug: 'alumni-rohan-verma-lucknow',
    name: 'Rohan Verma',
    batchYear: 2015,
    homeJnv: 'JNV Lucknow',
    region: 'Lucknow',
    field: 'Tech',
    role: 'Space Systems Engineer',
    bio: 'Works on satellite telemetry systems; active supporter of ATL robotics clubs in UP.'
  }
];
