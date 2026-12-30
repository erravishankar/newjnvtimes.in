/* Live Updates Feed & Ticker Data (Sample frontend editorial feed aligned to NVS cycles) */

export const UPDATE_CATEGORIES = [
  { id: 'all', label: 'All Updates' },
  { id: 'jnvst', label: 'JNVST Admissions' },
  { id: 'lateral', label: 'Class 6/9/11 Lateral Entry' },
  { id: 'cbse', label: 'CBSE Board Results' },
  { id: 'circulars', label: 'Official Circulars' }
];

export const TICKER_ITEMS = [
  {
    id: 'upd-jnvst-admit',
    tag: 'JNVST VI',
    text: 'Phase-I Admit Card download checklist & exam-day bell timings live'
  },
  {
    id: 'upd-lateral-9',
    tag: 'CLASS IX',
    text: 'Lateral Entry Selection Test (LEST) seat-matrix & district vacancy window'
  },
  {
    id: 'upd-cbse-prac',
    tag: 'CBSE 2027',
    text: 'Class X & XII internal practical schedule and lab assessment guidelines'
  },
  {
    id: 'upd-lateral-11',
    tag: 'CLASS XI',
    text: 'Class XI Stream Allocation (Science, Commerce, Humanities) dossier prep'
  },
  {
    id: 'upd-migration',
    tag: 'MIGRATION',
    text: 'Annual Class IX Hindi ↔ Non-Hindi belt student exchange orientation brief'
  },
  {
    id: 'upd-circular-nep',
    tag: 'CIRCULAR',
    text: 'Digital Coding & AI Lab expansion roadmap across regional clusters'
  }
];

export const LIVE_UPDATES = [
  {
    id: 'upd-jnvst-admit',
    category: 'jnvst',
    categoryLabel: 'JNVST Admissions',
    priority: 'urgent',
    priorityLabel: 'Urgent',
    title: 'JNVST Class 6 Phase-I Admit Card: Verification Checklist & Reporting Rules',
    summary: 'Key hall-ticket verification steps, OMR black/blue ballpoint rules, rural/urban block quota confirmation, and gate closing timings for aspirants.',
    date: 'Dec 30, 2026',
    readTime: '3 min read',
    source: 'NVS Admission Desk (Brief)',
    refCode: 'JNVST/VI/2027-P1',
    highlights: [
      'Carry printed admit card signed by the parent/guardian along with valid photo ID of the candidate.',
      'Reporting begins at 10:30 AM IST; exam runs 11:30 AM to 01:30 PM (15 min extra reading window where applicable).',
      'Cross-check Name, Date of Birth, Category (GEN/OBC-NCL/SC/ST), Rural/Urban area status, and Medium of test immediately.',
      'Use only Blue or Black ballpoint pen on the OMR sheet; avoid folding, stapling, or stray marks.'
    ],
    officialPortal: 'https://navodaya.gov.in',
    note: 'Editorial summary curated by JNV Times. Always confirm final exam centre details on your downloaded NVS portal hall ticket.'
  },
  {
    id: 'upd-lateral-9',
    category: 'lateral',
    categoryLabel: 'Class 6/9/11 Lateral Entry',
    priority: 'new',
    priorityLabel: 'New',
    title: 'Class 9 Lateral Entry Selection Test (LEST): Updated Syllabus & Weightage Breakdown',
    summary: 'Section-wise weightage across English (15), Hindi (15), Mathematics (35), and General Science (35) with negative-marking clarity.',
    date: 'Dec 29, 2026',
    readTime: '4 min read',
    source: 'JNV Times Academics',
    refCode: 'LEST/IX/SYL-2027',
    highlights: [
      'Total 100 objective questions for 100 marks; duration 2 hours 30 minutes (no negative marking).',
      'Mathematics & Science account for 70% of total marks—prioritize Class VIII NCERT exemplars.',
      'Vacant seats vary district-by-district based on migration & TC openings at each Vidyalaya.',
      'Bilingual question booklet provided in English and Hindi.'
    ],
    officialPortal: 'https://navodaya.gov.in',
    note: 'Ideal study blueprint for aspirants targeting vacant Class IX hostel seats across participating districts.'
  },
  {
    id: 'upd-cbse-prac',
    category: 'cbse',
    categoryLabel: 'CBSE Board Results',
    priority: 'verified',
    priorityLabel: 'Verified',
    title: 'CBSE Class X & XII Practical Assessment & Pre-Board Tracker for JNVs',
    summary: 'Standardized internal assessment window, Physics/Chemistry/Biology record checklist, and winter-bound school schedule adjustments.',
    date: 'Dec 28, 2026',
    readTime: '3 min read',
    source: 'CBSE / Regional Desk',
    refCode: 'CBSE/PRAC/2027-04',
    highlights: [
      'Ensure practical journals, investigatory projects, and viva-voce files are countersigned before external examiner dates.',
      'Winter-bound JNVs (Himalayan clusters) follow separate adjusted practical timelines—verify notice board circulars.',
      'Track subject-wise pre-board diagnostics to strengthen 3–5 mark competency-based questions.',
      'Keep Admit Card roll number & School Code safe for post-exam result checking on results.cbse.nic.in.'
    ],
    officialPortal: 'https://www.cbse.gov.in',
    note: 'Verified against standard CBSE academic calendar guidance for residential JNVs.'
  },
  {
    id: 'upd-lateral-11',
    category: 'lateral',
    categoryLabel: 'Class 6/9/11 Lateral Entry',
    priority: 'new',
    priorityLabel: 'New',
    title: 'Class 11 Lateral Entry Guide: Stream Eligibility, Merit Formula & District Seats',
    summary: 'Complete walkthrough of Mental Ability, English, Science, Social Science, and Maths sections plus stream-wise tie-breaker rules.',
    date: 'Dec 27, 2026',
    readTime: '5 min read',
    source: 'JNV Times Editorial',
    refCode: 'LEST/XI/2027-G1',
    highlights: [
      '5 sections of 20 marks each (100 marks total, 2.5 hours duration) aligned to Class X board fundamentals.',
      'Science stream preference prioritizes Maths & Science score; Commerce & Humanities apply respective section weightage.',
      'Applicants must pass Class X from a recognized board within the same district where the JNV is located.',
      'Keep Class X provisional marksheet, birth certificate, and residence proof ready for document verification.'
    ],
    officialPortal: 'https://navodaya.gov.in',
    note: 'Structured guide to help Class X students transition into Navodaya senior secondary streams.'
  },
  {
    id: 'upd-cbse-analysis',
    category: 'cbse',
    categoryLabel: 'CBSE Board Results',
    priority: 'verified',
    priorityLabel: 'Verified',
    title: 'Navodaya CBSE Performance Snapshot: Why JNV Rural Merit Consistently Leads',
    summary: 'How residential evening prep, peer mentorship, and NCERT-first teaching help JNVs sustain 98%+ pass benchmarks nationally.',
    date: 'Dec 25, 2026',
    readTime: '4 min read',
    source: 'JNV Times Data Desk',
    refCode: 'DATA/CBSE/2026-R',
    highlights: [
      'Structured Supervised Study hours in hostels create consistent daily revision habits before board exams.',
      'Strong student-teacher residential ratios enable rapid doubt clearing after evening sports.',
      'Use our Resource Hub to download past 5-year CBSE Class X & XII blueprint checklists.',
      'District topper stories from Lucknow, Patna, Pune, and Hyderabad regions are featured in Spotlight.'
    ],
    officialPortal: 'https://www.cbse.gov.in',
    note: 'Historical trend summary compiled for students, parents, and alumni readers.'
  },
  {
    id: 'upd-migration',
    category: 'circulars',
    categoryLabel: 'Official Circulars',
    priority: 'verified',
    priorityLabel: 'Verified',
    title: 'Class IX Migration Scheme Orientation: Cultural Exchange & Hostel Packing List',
    summary: 'Essential tips for students & parents preparing for the iconic one-year Hindi ↔ Non-Hindi belt Vidyalaya migration.',
    date: 'Dec 24, 2026',
    readTime: '4 min read',
    source: 'Campus Life Desk',
    refCode: 'NVS/MIG/IX-GUIDE',
    highlights: [
      'Approx. 30% of Class IX students migrate between paired JNVs to build national integration and multilingual fluency.',
      'Pack climate-appropriate uniform extras, medical fitness summary, and emergency family contact cards.',
      'Travel escorts are coordinated directly by both sending and receiving Vidyalaya administrations.',
      'Many alumni cite migration year as the single most transformative chapter of their JNV journey.'
    ],
    officialPortal: 'https://navodaya.gov.in',
    note: 'Community-tested checklist curated by former migrated students and house masters.'
  },
  {
    id: 'upd-circular-nep',
    category: 'circulars',
    categoryLabel: 'Official Circulars',
    priority: 'new',
    priorityLabel: 'New',
    title: 'ATL, Coding & Digital Literacy Expansion Across 8 NVS Regional Clusters',
    summary: 'Focus on Atal Tinkering Labs, Python/AI literacy modules, and inter-regional science exhibition readiness for Classes VI–XII.',
    date: 'Dec 22, 2026',
    readTime: '3 min read',
    source: 'EdTech & Labs Desk',
    refCode: 'NEP/ATL/2026-19',
    highlights: [
      'Emphasis on hands-on robotics, sensor prototyping, and foundational computational thinking.',
      'Students can participate in regional science congresses & national innovation challenges.',
      'Alumni mentors from IITs/NITs and startups regularly host weekend career clinics.'
    ],
    officialPortal: 'https://navodaya.gov.in',
    note: 'Independent coverage tracking STEM and digital modernization across JNV campuses.'
  },
  {
    id: 'upd-jnvst-phase2',
    category: 'jnvst',
    categoryLabel: 'JNVST Admissions',
    priority: 'urgent',
    priorityLabel: 'Urgent',
    title: 'JNVST Class 6 Phase-II (Winter-Bound Hills): Key Preparation Roadmap',
    summary: 'Focused 12-week countdown strategy for aspirants in snow-bound districts across J&K, Ladakh, Himachal, Uttarakhand, and Northeast.',
    date: 'Dec 20, 2026',
    readTime: '4 min read',
    source: 'JNVST Mentor Desk',
    refCode: 'JNVST/VI/2027-P2',
    highlights: [
      'Mental Ability carries 50% weightage (40 questions, 50 marks)—practice mirror, embedded, and paper-folding sets daily.',
      'Arithmetic Test (20 questions, 25 marks) focuses on speed & accuracy in fractions, percentages, and mensuration.',
      'Language Test (20 questions, 25 marks) rewards careful reading of 4 short unseen passages.'
    ],
    officialPortal: 'https://navodaya.gov.in',
    note: 'Tailored study plan for Phase-II summer-schedule districts.'
  },
  {
    id: 'upd-circular-alumni',
    category: 'circulars',
    categoryLabel: 'Official Circulars',
    priority: 'verified',
    priorityLabel: 'Verified',
    title: 'Alumni Connect Directory 2027: Campus Mentorship & Scholarship Drives',
    summary: 'How verified Navodaya alumni chapters are funding competitive exam kits, laptops, and mock interviews for current senior students.',
    date: 'Dec 18, 2026',
    readTime: '3 min read',
    source: 'JNV Times Community',
    refCode: 'ALUM/MENTOR/27',
    highlights: [
      'Structured JEE/NEET/CUET/UPSC mentorship circles run online every Sunday evening.',
      'Region-wise alumni associations coordinate annual campus reunions and career fairs.',
      'Submit your Vidyalaya alumni chapter note via the Community section below.'
    ],
    officialPortal: 'https://navodaya.gov.in',
    note: 'Independent community initiative spotlighting alumni giving back to alma maters.'
  }
];
