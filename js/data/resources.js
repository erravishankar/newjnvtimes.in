/* Resource Hub: Dynamic Exam Countdowns + PYQs, Study Notes & Syllabus Packs */

export const EXAM_COUNTDOWNS = [
  {
    id: 'cd-jnvst6-p1',
    title: 'JNVST Class 6 (Phase-I)',
    subtitle: 'Winter-session OMR exam window',
    targetISO: '2027-01-16T11:30:00+05:30',
    accent: 'cyan'
  },
  {
    id: 'cd-lest-9',
    title: 'Class 9 & 11 Lateral Entry',
    subtitle: 'LEST Selection Test window',
    targetISO: '2027-02-06T11:15:00+05:30',
    accent: 'amber'
  },
  {
    id: 'cd-cbse-boards',
    title: 'CBSE Class 10 & 12 Boards',
    subtitle: 'Main theory exam kickoff',
    targetISO: '2027-02-15T10:30:00+05:30',
    accent: 'cyan'
  },
  {
    id: 'cd-jnvst6-p2',
    title: 'JNVST Class 6 (Phase-II)',
    subtitle: 'Summer-bound hills window',
    targetISO: '2027-04-10T11:30:00+05:30',
    accent: 'amber'
  }
];

export const RESOURCE_CATEGORIES = [
  { id: 'all', label: 'All Resources' },
  { id: 'pyq', label: 'PYQ Papers' },
  { id: 'notes', label: 'Study Notes' },
  { id: 'syllabus', label: 'Syllabus PDFs' }
];

export const RESOURCES = [
  {
    id: 'res-pyq-6',
    type: 'pyq',
    typeLabel: 'PYQ Paper Pack',
    classTag: 'Class 6',
    title: 'JNVST Class 6 Past 5-Year Paper Set (2022–2026)',
    description: 'Bilingual Mental Ability, Arithmetic & Language practice blueprint with answer-key structure and timing tips.',
    format: 'PDF · Offline Kit',
    size: '2.4 MB',
    accent: 'cyan',
    sections: [
      'Section I — Mental Ability Test (40 Qs · 50 Marks · 60 min target)',
      'Section II — Arithmetic Test (20 Qs · 25 Marks · 30 min target)',
      'Section III — Language Passage Test (20 Qs · 25 Marks · 20 min target)',
      'Bonus: 10-minute OMR bubble verification & final sweep checklist'
    ]
  },
  {
    id: 'res-pyq-9',
    type: 'pyq',
    typeLabel: 'PYQ Paper Pack',
    classTag: 'Class 9',
    title: 'Class 9 Lateral Entry (LEST) Solved Archive',
    description: 'Topic-tagged Maths & Science questions from recent selections plus English/Hindi grammar drills.',
    format: 'PDF · Compact',
    size: '1.8 MB',
    accent: 'amber',
    sections: [
      'Mathematics (35 Marks): Rational numbers, Mensuration, Exponents, Factorisation',
      'General Science (35 Marks): Force & Pressure, Sound, Light, Chemical Effects',
      'English (15 Marks): Comprehension, Prepositions, Active/Passive, Reported Speech',
      'Hindi (15 Marks): Varn-vichar, Muhavare, Vakya-shuddhi, Reading passage'
    ]
  },
  {
    id: 'res-pyq-11',
    type: 'pyq',
    typeLabel: 'PYQ Paper Pack',
    classTag: 'Class 11',
    title: 'Class 11 LEST Model Sets (All 3 Streams)',
    description: 'Balanced 100-question mock sheets spanning MAT, English, Maths, Science & Social Science.',
    format: 'PDF · Practice',
    size: '2.1 MB',
    accent: 'cyan',
    sections: [
      'Mental Ability (20 Marks): Pattern recognition, analogies, coding-decoding',
      'Science (20 Marks): Class X Physics, Chemistry & Life Processes core',
      'Mathematics (20 Marks): Quadratic equations, Trigonometry, Statistics',
      'Social Science & English (40 Marks): Rapid NCERT revision flashcards'
    ]
  },
  {
    id: 'res-notes-mat',
    type: 'notes',
    typeLabel: 'Study Notes',
    classTag: 'Class 6',
    title: 'Mental Ability 10-Topic Visual Shortcut Handbook',
    description: 'Quick visual tricks for Mirror Image, Paper Folding, Figure Series, Embedded Figure & Space Visualization.',
    format: 'Notes · Mobile-Ready',
    size: '940 KB',
    accent: 'amber',
    sections: [
      'Rule 1: Odd-Man-Out — check rotation, symmetry, line count, then shading',
      'Rule 2: Mirror Image — flip horizontally first, inspect corner markers',
      'Rule 3: Paper Folding — unfold step-by-step mirroring across each crease',
      'Daily Habit: Solve 20 mixed MAT items in 18 minutes for speed mastery'
    ]
  },
  {
    id: 'res-notes-cbse10',
    type: 'notes',
    typeLabel: 'Study Notes',
    classTag: 'CBSE 10/12',
    title: 'Board Exam Formula & Revision Sprint Sheets',
    description: 'One-page chapter summaries for Physics, Chemistry, Maths & Science ideal for evening hostel prep.',
    format: 'Notes · Summary',
    size: '1.2 MB',
    accent: 'cyan',
    sections: [
      'Mathematics: Trigonometry identities, Coordinate Geometry & Surface Area formulas',
      'Physics: Ray optics sign conventions, Ohm’s law & Electromagnetism rules',
      'Chemistry: Balanced reactions, Functional groups & Electrochemistry equations',
      'Revision Cycle: Active recall → PYQ writing → Mistake notebook audit'
    ]
  },
  {
    id: 'res-syl-all',
    type: 'syllabus',
    typeLabel: 'Syllabus PDF',
    classTag: 'Class 6 / 9 / 11',
    title: 'Official NVS Selection Syllabus & Weightage Matrix',
    description: 'Consolidated exam pattern comparison for JNVST Class 6, Class 9 LEST, and Class 11 Lateral Entry.',
    format: 'Syllabus · Checklist',
    size: '780 KB',
    accent: 'amber',
    sections: [
      'Class 6 JNVST: 80 Objective Questions · 100 Marks · 2 Hours · No Negative Marking',
      'Class 9 LEST: 100 Objective Questions · 100 Marks · 2.5 Hours · Bilingual Booklet',
      'Class 11 LEST: 100 Objective Questions · 100 Marks · 2.5 Hours · Stream Allocation',
      'Tip: Cross-check updated prospectus PDF on navodaya.gov.in each season'
    ]
  }
];
