/* ==========================================================================
   Canonical Firestore Seed Data for jnvtimes.in
   Matches exact schemas:
   - notices:     { title, slug, category, priority, summary, content, pdfUrl, publishedAt, isPinned }
   - schools:     { name, slug, state, district, region, establishedYear, website, summary, imageUrl }
   - resources:   { title, classLevel, subject, examType, year, fileUrl, downloadsCount, createdAt }
   - submissions: { name, role, schoolName, title, message, status, createdAt }
   ========================================================================== */

import { FEATURED_JNVS } from '../data/jnvs.js';

export function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const SEED_NOTICES = [
  {
    title: 'JNVST Class 6 Phase-I Admit Card Checklist & Reporting Protocol',
    slug: 'jnvst-class-6-phase-1-admit-card-checklist',
    category: 'Admissions',
    priority: 'Urgent',
    summary: 'Hall-ticket verification steps, OMR blue/black ballpoint rules, rural/urban block quota confirmation, and exam gate timings for Phase-I aspirants.',
    content: [
      'Navodaya Vidyalaya Samiti (NVS) releases Phase-I admit cards ahead of the January selection test window. Aspirants and parents should immediately verify Candidate Name, Date of Birth, Category (GEN / OBC-NCL / SC / ST), Gender, Rural/Urban block classification, and Exam Medium.',
      'Reporting begins at 10:30 AM IST on exam day and the 2-hour OMR selection test runs from 11:30 AM to 01:30 PM IST (with standard additional reading window where applicable). Late entries after gate closure are strictly prohibited.',
      'Carry a printed copy of the admit card signed by the parent/guardian, one valid photo ID proof, and only Blue or Black ballpoint pens. Avoid calculators, smartwatches, or stray pencil marks on the OMR sheet.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-30T09:00:00+05:30',
    isPinned: true
  },
  {
    title: 'Class 9 & 11 Lateral Entry Selection Test (LEST): Updated Exam Blueprint',
    slug: 'class-9-and-11-lateral-entry-exam-blueprint',
    category: 'Admissions',
    priority: 'New',
    summary: 'Complete section-wise weightage for Class IX (English, Hindi, Maths, Science) and Class XI (MAT, English, Maths, Science, Social Science).',
    content: [
      'Lateral Entry Selection Tests fill vacant hostel seats in Classes IX and XI across operational Jawahar Navodaya Vidyalayas based on district-level openings.',
      'For Class IX LEST: 100 objective questions for 100 marks (2 hours 30 minutes, bilingual booklet). Mathematics (35) and General Science (35) contribute 70% of the score, alongside English (15) and Hindi (15).',
      'For Class XI LEST: 5 balanced sections of 20 marks each—Mental Ability, English, Science, Social Science, and Mathematics. Stream allocation prioritizes relevant subject weightages.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-29T11:30:00+05:30',
    isPinned: true
  },
  {
    title: 'CBSE Class X & XII Pre-Board & Practical Assessment Tracker 2027',
    slug: 'cbse-class-10-and-12-practical-assessment-tracker-2027',
    category: 'Results',
    priority: 'Verified',
    summary: 'Lab journal checklists, internal assessment timelines, winter-bound adjustments, and result-day roll-number verification tips for JNVs.',
    content: [
      'Senior secondary and Class X students across residential JNVs should finalize Physics, Chemistry, Biology, Computer Science, and Geography practical journals ahead of external examiner schedules.',
      'Winter-bound Vidyalayas in Himalayan clusters follow slightly adjusted assessment windows—always confirm exact viva dates with your subject PGT and Vice-Principal notice board.',
      'Retain your CBSE Admit Card Roll Number, School Code, and Admit Card ID safely to access official marksheets promptly on results.cbse.nic.in and DigiLocker when results are declared.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-28T08:15:00+05:30',
    isPinned: false
  },
  {
    title: 'NVS Direct & Regional Walk-In Recruitment: PGT, TGT & Miscellaneous Cadres',
    slug: 'nvs-regional-recruitment-pgt-tgt-2027',
    category: 'Vacancies/Jobs',
    priority: 'New',
    summary: 'Overview of upcoming contract/walk-in teacher engagement alerts across Patna, Lucknow, Bhopal, Chandigarh, Hyderabad, Jaipur, Pune, and Shillong ROs.',
    content: [
      'NVS Regional Offices periodically publish contractual faculty engagement notices for PGT (Maths, Physics, Chemistry, CS, English, Economics), TGT, PET (Male/Female), Art, Music, Librarian, and FCSA roles.',
      'Applicants should keep consolidated graduation/post-graduation marksheets, B.Ed. certificates, CTET qualification proof (where applicable), and teaching experience letters scanned as compact PDFs.',
      'Always verify official vacancy PDFs and application deadlines directly on navodaya.gov.in and the respective Regional Office website.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-26T15:00:00+05:30',
    isPinned: false
  },
  {
    title: 'NVS Non-Teaching Cadre Exam & Result Update: Document Verification Checklist',
    slug: 'nvs-non-teaching-cadre-dv-checklist',
    category: 'Vacancies/Jobs',
    priority: 'Verified',
    summary: 'Key verification steps for Junior Secretariat Assistant, Staff Nurse, Mess Helper, Lab Attendant, and Audit Assistant shortlisted candidates.',
    content: [
      'Shortlisted candidates for NVS non-teaching posts must carry original educational certificates, category/EWS certificates in the prescribed central format, and multiple passport photographs during Document Verification.',
      'Check email and SMS alerts regularly and monitor regional office portals for revised DV venues or medical examination instructions.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-23T10:20:00+05:30',
    isPinned: false
  },
  {
    title: 'Navodaya CBSE Merit Snapshot: Rural Residential Excellence Continues',
    slug: 'navodaya-cbse-merit-snapshot-rural-excellence',
    category: 'Results',
    priority: 'Verified',
    summary: 'How evening supervised prep, NCERT-first teaching, and peer mentoring keep JNV Class X and XII pass benchmarks leading nationally.',
    content: [
      'Year after year, Jawahar Navodaya Vidyalayas outperform national averages across both Class X and Class XII CBSE board examinations—despite serving primarily rural first-generation learners.',
      'Structured evening self-study, immediate faculty access on residential campuses, and senior-junior mentorship create consistent revision rhythm without heavy coaching reliance.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-21T12:00:00+05:30',
    isPinned: false
  },
  {
    title: 'Class IX Migration Exchange 2027: Packing & Cultural Orientation Brief',
    slug: 'class-9-migration-exchange-orientation-brief',
    category: 'Campus News',
    priority: 'New',
    summary: 'Community-curated essentials for students transitioning between paired Hindi and Non-Hindi belt Vidyalayas for one transformative academic year.',
    content: [
      'Roughly 30% of Class IX students participate in the iconic NVS Migration Scheme, bridging cultures between northern plains, Himalayan hills, western coasts, southern states, and the Northeast.',
      'Bring climate-appropriate bedding/uniform extras, a brief medical summary, and an open mindset toward regional food, scripts, and festivals. Escorted travel is arranged jointly by sending and host Vidyalayas.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-19T14:40:00+05:30',
    isPinned: false
  },
  {
    title: 'ATL Robotics, AI & Coding Labs Expanding Across 8 Regional Clusters',
    slug: 'atl-robotics-ai-labs-expanding-across-regions',
    category: 'Campus News',
    priority: 'Verified',
    summary: 'Hands-on Atal Tinkering Labs, Python literacy modules, and alumni-led hackathon prep empowering Classes VI to XII.',
    content: [
      'Students across JNVs are increasingly prototyping IoT sensors, solar models, and Python scripts through Atal Tinkering Labs and upgraded smart computer rooms.',
      'Regional science congresses and weekend alumni engineering clinics are helping rural students build real portfolios ahead of JEE, IISER, CUET, and design entrance exams.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-17T09:30:00+05:30',
    isPinned: false
  },
  {
    title: 'JNVST Class 6 Phase-II (Winter-Bound Hills): 12-Week Prep Strategy',
    slug: 'jnvst-class-6-phase-2-prep-strategy',
    category: 'Admissions',
    priority: 'Urgent',
    summary: 'Structured Mental Ability, Arithmetic, and Language sprint for aspirants in snow-bound districts of J&K, Ladakh, HP, UK, and the Northeast.',
    content: [
      'With Mental Ability carrying 50% weightage (40 questions, 50 marks), daily 20-minute visual pattern practice builds massive score confidence.',
      'Pair it with speed drills on fractions, percentages, LCM/HCF, and mensuration plus careful reading of four unseen language passages each week.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-15T16:10:00+05:30',
    isPinned: false
  },
  {
    title: 'National Alumni Mentorship Drive: Free Sunday Mock Clinics Open',
    slug: 'national-alumni-mentorship-sunday-mock-clinics',
    category: 'Campus News',
    priority: 'New',
    summary: 'Volunteer alumni across IITs, AIIMS, civil services, and startups launch weekly guidance circles for Class XI & XII students.',
    content: [
      'Verified regional alumni chapters are coordinating free online mentorship clinics covering JEE, NEET, CUET, NDA, CLAT, and career exploration.',
      'Submit your campus alumni initiative via the /contribute page so we can feature it for students across India.'
    ].join('\n\n'),
    pdfUrl: '#generated-pdf',
    publishedAt: '2026-12-12T18:00:00+05:30',
    isPinned: false
  }
];

function makeSchoolBannerDataUri(name, region, state) {
  const palettes = {
    Bhopal: ['#00F0FF', '#FFB020'],
    Lucknow: ['#38BDF8', '#00F0FF'],
    Patna: ['#FFB020', '#F97316'],
    Chandigarh: ['#60A5FA', '#00F0FF'],
    Hyderabad: ['#22C55E', '#00F0FF'],
    Jaipur: ['#F59E0B', '#FB7185'],
    Pune: ['#A78BFA', '#00F0FF'],
    Shillong: ['#34D399', '#FFB020']
  };
  const [c1, c2] = palettes[region] || ['#00F0FF', '#FFB020'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320"><defs><linearGradient id="g" x1="0" y1="0" x2="800" y2="320" gradientUnits="userSpaceOnUse"><stop stop-color="${c1}" stop-opacity="0.28"/><stop offset="1" stop-color="${c2}" stop-opacity="0.22"/></linearGradient></defs><rect width="800" height="320" fill="#0B1120"/><rect width="800" height="320" fill="url(#g)"/><g opacity="0.18" stroke="${c1}"><path d="M0 80H800M0 160H800M0 240H800"/><path d="M160 0V320M320 0V320M480 0V320M640 0V320"/></g><circle cx="670" cy="110" r="95" fill="${c1}" fill-opacity="0.12"/><circle cx="140" cy="250" r="75" fill="${c2}" fill-opacity="0.12"/><text x="48" y="132" fill="${c1}" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="700" letter-spacing="2">${region.toUpperCase()} REGION</text><text x="48" y="192" fill="#F8FAFC" font-family="Plus Jakarta Sans,Inter,Arial,sans-serif" font-size="42" font-weight="800">${name.replace(/&/g, '&amp;')}</text><text x="48" y="236" fill="#CBD5E1" font-family="Inter,Arial,sans-serif" font-size="22">${state.replace(/&/g, '&amp;')} · Jawahar Navodaya Vidyalaya</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SEED_SCHOOLS = FEATURED_JNVS.map((s) => ({
  name: s.name,
  slug: slugify(s.name),
  state: s.state,
  district: s.district,
  region: s.region,
  establishedYear: s.est,
  website: `https://navodaya.gov.in/nvs/nvs-school/${slugify(s.district)}/${slugify(s.state)}/`,
  summary: `${s.name} is a residential CBSE-affiliated Jawahar Navodaya Vidyalaya in ${s.district}, ${s.state} under the ${s.region} Regional Office. Established in ${s.est}, the campus hosts approximately ${s.students} students across the four houses (Aravali, Nilgiri, Shivalik, Udaigiri) offering ${s.streams} streams and participating in NVS's ${s.migration} program.`,
  imageUrl: makeSchoolBannerDataUri(s.name, s.region, s.state)
}));

export const SEED_RESOURCES = [
  {
    title: 'JNVST Class 6 Official Pattern PYQ Set (2026)',
    classLevel: '6th',
    subject: 'Mixed',
    examType: 'JNVST',
    year: 2026,
    fileUrl: '#generated-pdf',
    downloadsCount: 1842,
    createdAt: '2026-12-10T10:00:00+05:30'
  },
  {
    title: 'Mental Ability 10-Topic Shortcut Handbook',
    classLevel: '6th',
    subject: 'Mental Ability',
    examType: 'JNVST',
    year: 2026,
    fileUrl: '#generated-pdf',
    downloadsCount: 2490,
    createdAt: '2026-12-08T12:00:00+05:30'
  },
  {
    title: 'JNVST Class 6 Arithmetic Mastery Question Bank',
    classLevel: '6th',
    subject: 'Mathematics',
    examType: 'JNVST',
    year: 2025,
    fileUrl: '#generated-pdf',
    downloadsCount: 1620,
    createdAt: '2026-11-28T09:00:00+05:30'
  },
  {
    title: 'JNVST Class 6 Hindi & English Passage Practice',
    classLevel: '6th',
    subject: 'Language',
    examType: 'JNVST',
    year: 2024,
    fileUrl: '#generated-pdf',
    downloadsCount: 984,
    createdAt: '2026-10-15T14:00:00+05:30'
  },
  {
    title: 'CBSE Class 7 Science Chapter-Wise Revision Pack',
    classLevel: '7th',
    subject: 'Science',
    examType: 'CBSE',
    year: 2026,
    fileUrl: '#generated-pdf',
    downloadsCount: 512,
    createdAt: '2026-11-12T10:00:00+05:30'
  },
  {
    title: 'CBSE Class 8 Mathematics NCERT Exemplar Digest',
    classLevel: '8th',
    subject: 'Mathematics',
    examType: 'CBSE',
    year: 2026,
    fileUrl: '#generated-pdf',
    downloadsCount: 735,
    createdAt: '2026-11-19T11:30:00+05:30'
  },
  {
    title: 'Class 9 LEST Solved Previous Year Paper (2026)',
    classLevel: '9th',
    subject: 'Mixed',
    examType: 'JNVST',
    year: 2026,
    fileUrl: '#generated-pdf',
    downloadsCount: 1548,
    createdAt: '2026-12-05T08:45:00+05:30'
  },
  {
    title: 'Class 9 LEST Science & Maths High-Yield Notes',
    classLevel: '9th',
    subject: 'Science',
    examType: 'JNVST',
    year: 2025,
    fileUrl: '#generated-pdf',
    downloadsCount: 1126,
    createdAt: '2026-10-22T15:00:00+05:30'
  },
  {
    title: 'CBSE Class 10 Mathematics Board PYQ Archive',
    classLevel: '10th',
    subject: 'Mathematics',
    examType: 'CBSE',
    year: 2026,
    fileUrl: '#generated-pdf',
    downloadsCount: 2105,
    createdAt: '2026-12-01T10:00:00+05:30'
  },
  {
    title: 'CBSE Class 10 Science Competency Question Bank',
    classLevel: '10th',
    subject: 'Science',
    examType: 'CBSE',
    year: 2025,
    fileUrl: '#generated-pdf',
    downloadsCount: 1689,
    createdAt: '2026-11-05T13:15:00+05:30'
  },
  {
    title: 'Class 11 Lateral Entry (LEST) Full Mock Series',
    classLevel: '11th',
    subject: 'Mixed',
    examType: 'JNVST',
    year: 2026,
    fileUrl: '#generated-pdf',
    downloadsCount: 1372,
    createdAt: '2026-12-03T16:00:00+05:30'
  },
  {
    title: 'CBSE Class 11 Physics Formula & Derivation Sheet',
    classLevel: '11th',
    subject: 'Physics',
    examType: 'CBSE',
    year: 2025,
    fileUrl: '#generated-pdf',
    downloadsCount: 845,
    createdAt: '2026-09-25T11:00:00+05:30'
  },
  {
    title: 'CBSE Class 12 Physics Board PYQ + Blueprint',
    classLevel: '12th',
    subject: 'Physics',
    examType: 'CBSE',
    year: 2026,
    fileUrl: '#generated-pdf',
    downloadsCount: 1930,
    createdAt: '2026-12-02T14:20:00+05:30'
  },
  {
    title: 'CBSE Class 12 Chemistry Named Reactions & PYQs',
    classLevel: '12th',
    subject: 'Chemistry',
    examType: 'CBSE',
    year: 2025,
    fileUrl: '#generated-pdf',
    downloadsCount: 1492,
    createdAt: '2026-11-18T17:00:00+05:30'
  },
  {
    title: 'CBSE Class 12 English Core Unseen & Writing Guide',
    classLevel: '12th',
    subject: 'English',
    examType: 'CBSE',
    year: 2024,
    fileUrl: '#generated-pdf',
    downloadsCount: 798,
    createdAt: '2026-10-10T10:30:00+05:30'
  }
];

export const SEED_SUBMISSIONS = [
  {
    name: 'Priyanshu Verma',
    role: 'Alumni',
    schoolName: 'JNV Lucknow',
    title: 'Batch 2019 Alumni Mentorship Weekend Announced',
    message: 'Our alumni chapter is hosting a free online JEE/NEET/CUET doubt-clearing session this Sunday from 6 PM to 8 PM IST for current Class XI and XII students.',
    status: 'approved',
    createdAt: '2026-12-27T11:15:00+05:30'
  },
  {
    name: 'Meera Nair',
    role: 'Student',
    schoolName: 'JNV Ernakulam',
    title: 'Inter-House Science Exhibition Highlights',
    message: 'Nilgiri and Aravali houses unveiled solar rainwater monitoring prototypes developed inside our Atal Tinkering Lab during the annual regional fest.',
    status: 'approved',
    createdAt: '2026-12-24T16:40:00+05:30'
  },
  {
    name: 'Suresh Kumar',
    role: 'Teacher',
    schoolName: 'JNV Gaya',
    title: 'SGFI Regional Athletics Qualifiers List',
    message: 'Twelve students from the Patna cluster qualified in 400m relay, long jump, and kabaddi trials following evening ground training sessions.',
    status: 'approved',
    createdAt: '2026-12-20T09:20:00+05:30'
  }
];
