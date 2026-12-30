/* ==========================================================================
   Canonical Sample Seed Data for jnvtimes.in (/lib/seedData.ts)
   - sampleNotices:   5 notices
   - sampleSchools:   8 representative JNVs (1 from each of 8 NVS regions)
   - sampleResources: 6 study resources (PYQs, notes, formula sheets)
   All items carry unique, deterministic `slug` values for idempotent setDoc().
   ========================================================================== */

export interface SeedNotice {
  slug: string;
  title: string;
  titleHi?: string;
  category:
    | 'Admissions'
    | 'Results'
    | 'Vacancies/Jobs'
    | 'Campus News'
    | 'JNVST'
    | 'Resources'
    | 'Directory'
    | 'Alumni';
  categoryHi?: string;
  priority: 'Urgent' | 'New' | 'Verified';
  summary: string;
  summaryHi?: string;
  content: string;
  contentHi?: string;
  pdfUrl: string;
  publishedAt: string;
  isPinned: boolean;
}

export interface SeedSchool {
  slug: string;
  name: string;
  district: string;
  state: string;
  region: 'Patna' | 'Lucknow' | 'Bhopal' | 'Chandigarh' | 'Hyderabad' | 'Jaipur' | 'Pune' | 'Shillong';
  establishedYear: number;
  website: string;
  summary: string;
  highlights: string[];
  imageUrl: string;
}

export interface SeedResource {
  slug: string;
  title: string;
  classLevel: '6th' | '7th' | '8th' | '9th' | '10th' | '11th' | '12th';
  subject: string;
  examType: 'JNVST' | 'CBSE';
  year: number;
  fileUrl: string;
  downloadsCount: number;
  createdAt: string;
}

export const sampleNotices: SeedNotice[] = [
  {
    slug: 'jnvst-class-6-admission-2027-admit-card',
    title: 'JNVST Class 6 Admission 2027: Admit Card & Exam Guidelines',
    titleHi: 'JNVST कक्षा 6 प्रवेश 2027: प्रवेश पत्र और परीक्षा दिशानिर्देश',
    category: 'Admissions',
    priority: 'Urgent',
    summary: 'Hall ticket verification steps, OMR black/blue ballpoint rules, rural quota check, and 10:30 AM IST reporting timings.',
    summaryHi: 'प्रवेश पत्र सत्यापन चरण, OMR नीले/काले बॉलपॉइंट पेन नियम, ग्रामीण कोटा जाँच और प्रातः 10:30 बजे रिपोर्टिंग समय।',
    content:
      'Parents and Class 6 aspirants should verify Candidate Name, Date of Birth, Category, Gender, Rural/Urban block status, and Exam Medium on the admit card immediately.\n\nReporting begins at 10:30 AM IST; the OMR selection test runs from 11:30 AM to 01:30 PM IST. Carry a signed printout and Blue/Black ballpoint pens only.',
    contentHi:
      'अभिभावकों और कक्षा 6 के अभ्यर्थियों को प्रवेश पत्र पर नाम, जन्मतिथि, श्रेणी, लिंग, ग्रामीण/शहरी स्थिति और परीक्षा माध्यम तुरंत जांचना चाहिए।\n\nरिपोर्टिंग प्रातः 10:30 बजे से शुरू होती है; OMR परीक्षा प्रातः 11:30 से दोपहर 01:30 बजे तक चलती है। केवल हस्ताक्षरित प्रिंटआउट और नीला/काला बॉलपॉइंट पेन साथ रखें।',
    pdfUrl: 'https://drive.google.com/file/d/1JNVST6AdmitGuide2027Sample/view?usp=sharing',
    publishedAt: '2026-12-30T09:00:00+05:30',
    isPinned: true
  },
  {
    slug: 'jnv-class-9-lateral-entry-2027-blueprint',
    title: 'Class 9 Lateral Entry (LEST) 2027: Syllabus & Seat Weightage',
    titleHi: 'कक्षा 9 लेटरल एंट्री (LEST) 2027: पाठ्यक्रम और अंक भार',
    category: 'Admissions',
    priority: 'New',
    summary: 'Section-wise mark split across Maths (35), Science (35), English (15), and Hindi (15) with bilingual booklet rules.',
    summaryHi: 'गणित (35), विज्ञान (35), अंग्रेज़ी (15) और हिन्दी (15) में विषयवार अंक विभाजन व द्विभाषी प्रश्न पुस्तिका नियम।',
    content:
      'The Class IX Lateral Entry Selection Test fills vacant residential hostel seats district-wise. Total 100 objective questions carry 100 marks over 2 hours 30 minutes with no negative marking.\n\nFocus strongly on Class VIII NCERT Mathematics and Science exemplars, which together contribute 70% of the total score.',
    contentHi:
      'कक्षा 9 लेटरल एंट्री चयन परीक्षा जिलेवार रिक्त आवासीय सीटों को भरती है। कुल 100 वस्तुनिष्ठ प्रश्न 100 अंकों के लिए 2 घंटे 30 मिनट में हल करने होते हैं और कोई नेगेटिव मार्किंग नहीं होती।\n\nकक्षा 8 NCERT गणित और विज्ञान पर विशेष ध्यान दें, जो कुल स्कोर का 70% हिस्सा बनाते हैं।',
    pdfUrl: 'https://drive.google.com/file/d/1LEST9Syllabus2027SampleId/view?usp=sharing',
    publishedAt: '2026-12-28T11:00:00+05:30',
    isPinned: true
  },
  {
    slug: 'jnv-class-11-selection-list-stream-guide-2027',
    title: 'Class 11 Selection List & Stream Allocation Guide 2027',
    titleHi: 'कक्षा 11 चयन सूची और स्ट्रीम आवंटन मार्गदर्शिका 2027',
    category: 'Results',
    priority: 'Verified',
    summary: 'Provisional merit list rules, tie-breaker criteria, and document checklist for Science, Commerce, and Humanities seats.',
    summaryHi: 'विज्ञान, वाणिज्य और मानविकी सीटों के लिए अस्थायी मेरिट सूची नियम, टाई-ब्रेकर मानदंड और दस्तावेज़ चेकलिस्ट।',
    content:
      'Provisional select lists for Class XI Lateral Entry are released district-by-district based on subject-specific merit weightages.\n\nShortlisted candidates should keep Class X marksheet, birth certificate, district residence proof, and valid category/EWS certificates ready for verification.',
    contentHi:
      'कक्षा 11 लेटरल एंट्री की अस्थायी चयन सूचियाँ विषयवार मेरिट आधार पर जिलेवार जारी की जाती हैं।\n\nचयनित अभ्यर्थी सत्यापन के लिए कक्षा 10 अंकतालिका, जन्म प्रमाण पत्र, निवास प्रमाण पत्र और मान्य श्रेणी/EWS प्रमाण पत्र तैयार रखें।',
    pdfUrl: 'https://drive.google.com/file/d/1Class11SelectListSampleId/view?usp=sharing',
    publishedAt: '2026-12-26T14:30:00+05:30',
    isPinned: false
  },
  {
    slug: 'cbse-board-exam-date-sheet-2027-jnv-tracker',
    title: 'CBSE Board Exam Date Sheet 2027: Class X & XII JNV Tracker',
    titleHi: 'CBSE बोर्ड परीक्षा डेटशीट 2027: कक्षा 10 व 12 JNV ट्रैकर',
    category: 'Results',
    priority: 'Verified',
    summary: 'Key theory kickoff dates, practical assessment reminders, and winter-bound JNV scheduling guidance.',
    summaryHi: 'मुख्य लिखित परीक्षा तिथियाँ, प्रायोगिक मूल्यांकन अनुस्मारक और विंटर-बाउंड JNV शेड्यूलिंग मार्गदर्शन।',
    content:
      'CBSE Class X and XII main theory exams commence in mid-February 2027. Complete practical files, project reports, and viva preparation ahead of external examiner schedules.\n\nKeep your CBSE Roll Number and School Code safely recorded for results declaration on results.cbse.nic.in and DigiLocker.',
    contentHi:
      'CBSE कक्षा 10 और 12 की मुख्य परीक्षाएँ मध्य फरवरी 2027 में प्रारंभ होती हैं। बाह्य परीक्षक शेड्यूल से पहले प्रायोगिक फ़ाइलें और प्रोजेक्ट पूर्ण रखें।\n\nपरिणाम देखने हेतु अपना CBSE रोल नंबर और स्कूल कोड results.cbse.nic.in एवं DigiLocker के लिए सुरक्षित रखें।',
    pdfUrl: 'https://drive.google.com/file/d/1CBSEDateSheet2027SampleId/view?usp=sharing',
    publishedAt: '2026-12-24T10:15:00+05:30',
    isPinned: false
  },
  {
    slug: 'nvs-national-campus-sports-meet-highlights-2027',
    title: 'Campus Sports Meet 2027: Cluster & National Athletics Highlights',
    titleHi: 'कैंपस खेल प्रतियोगिता 2027: क्लस्टर एवं राष्ट्रीय एथलेटिक्स झलकियाँ',
    category: 'Campus News',
    priority: 'New',
    summary: 'Track, kabaddi, kho-kho, volleyball, and yoga qualifiers from evening 5 PM ground training sessions across 8 regions.',
    summaryHi: 'सभी 8 रीजन के सांयकालीन 5 बजे अभ्यास सत्रों से ट्रैक, कबड्डी, खो-खो, वॉलीबॉल और योग क्वालिफ़ायर्स।',
    content:
      'Inter-House and Cluster sports meets are underway across all 8 NVS Regional Offices ahead of SGFI national selections.\n\nCongratulations to student athletes representing Aravali, Nilgiri, Shivalik, and Udaigiri houses with sportsmanship and discipline.',
    contentHi:
      'SGFI राष्ट्रीय चयन से पूर्व सभी 8 NVS रीजन में इंटर-हाउस और क्लस्टर खेल प्रतियोगिताएँ चल रही हैं।\n\nअरावली, नीलगिरि, शिवालिक और उदयगिरि हाउस का खेल भावना व अनुशासन के साथ प्रतिनिधित्व करने वाले सभी खिलाड़ियों को बधाई।',
    pdfUrl: 'https://drive.google.com/file/d/1NVSSportsMeet2027SampleId/view?usp=sharing',
    publishedAt: '2026-12-20T16:45:00+05:30',
    isPinned: false
  }
];

export const sampleSchools: SeedSchool[] = [
  {
    slug: 'jnv-patna',
    name: 'JNV Patna',
    district: 'Patna',
    state: 'Bihar',
    region: 'Patna',
    establishedYear: 1986,
    website: 'https://navodaya.gov.in/nvs/nvs-school/patna/bihar/',
    summary: 'Flagship residential JNV in Bihar under the Patna Regional Office known for strong UPSC, IIT, and medical alumni representation.',
    highlights: ['Four-house residential system', 'Atal Tinkering Lab', 'Science & Humanities streams'],
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/jnv-patna-banner.jpg'
  },
  {
    slug: 'jnv-lucknow',
    name: 'JNV Lucknow',
    district: 'Lucknow',
    state: 'Uttar Pradesh',
    region: 'Lucknow',
    establishedYear: 1986,
    website: 'https://navodaya.gov.in/nvs/nvs-school/lucknow/uttar-pradesh/',
    summary: 'Premier Vidyalaya in Uttar Pradesh under Lucknow RO offering Science, Commerce, and Humanities with active alumni mentorship.',
    highlights: ['Regional hub cluster', 'Active alumni Sunday clinics', 'Strong CBSE board merit'],
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/jnv-lucknow-banner.jpg'
  },
  {
    slug: 'jnv-bhopal',
    name: 'JNV Bhopal',
    district: 'Bhopal',
    state: 'Madhya Pradesh',
    region: 'Bhopal',
    establishedYear: 1986,
    website: 'https://navodaya.gov.in/nvs/nvs-school/bhopal/madhya-pradesh/',
    summary: 'Central India campus in Madhya Pradesh under Bhopal RO balancing academics, NSS leadership, and regional sports excellence.',
    highlights: ['Science, Commerce & Humanities', 'National sports participation', 'Class IX migration exchange'],
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/jnv-bhopal-banner.jpg'
  },
  {
    slug: 'jnv-chandigarh',
    name: 'JNV Chandigarh',
    district: 'Chandigarh',
    state: 'Chandigarh',
    region: 'Chandigarh',
    establishedYear: 1986,
    website: 'https://navodaya.gov.in/nvs/nvs-school/chandigarh/chandigarh/',
    summary: 'Northern regional flagship in Chandigarh UT recognized for debate culture, Olympiad performance, and modern computer labs.',
    highlights: ['Digital coding lab', 'Inter-regional cultural fest host', 'Strong STEM mentoring'],
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/jnv-chandigarh-banner.jpg'
  },
  {
    slug: 'jnv-ranga-reddy',
    name: 'JNV Ranga Reddy',
    district: 'Ranga Reddy',
    state: 'Telangana',
    region: 'Hyderabad',
    establishedYear: 1986,
    website: 'https://navodaya.gov.in/nvs/nvs-school/rangareddy/telangana/',
    summary: 'Vibrant campus near Hyderabad serving Telangana under Hyderabad RO with strong science congress and engineering alumni ties.',
    highlights: ['Robotics & science labs', 'Hindi ↔ Non-Hindi migration hub', '98%+ CBSE pass benchmark'],
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/jnv-ranga-reddy-banner.jpg'
  },
  {
    slug: 'jnv-jaipur',
    name: 'JNV Jaipur',
    district: 'Jaipur',
    state: 'Rajasthan',
    region: 'Jaipur',
    establishedYear: 1986,
    website: 'https://navodaya.gov.in/nvs/nvs-school/jaipur/rajasthan/',
    summary: 'Established residential campus in Rajasthan under Jaipur RO excelling in civil services prep, athletics, and music clubs.',
    highlights: ['All 3 senior secondary streams', 'Lush residential hostels', 'Active alumni network'],
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/jnv-jaipur-banner.jpg'
  },
  {
    slug: 'jnv-pune',
    name: 'JNV Pune',
    district: 'Pune',
    state: 'Maharashtra',
    region: 'Pune',
    establishedYear: 1987,
    website: 'https://navodaya.gov.in/nvs/nvs-school/pune/maharashtra/',
    summary: 'Western region hub in Maharashtra under Pune RO combining academic rigor, innovation clubs, and active alumni reunions.',
    highlights: ['Western belt flagship', 'Weekend career workshops', 'Eco-club & solar campus'],
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/jnv-pune-banner.jpg'
  },
  {
    slug: 'jnv-east-khasi-hills',
    name: 'JNV East Khasi Hills',
    district: 'East Khasi Hills',
    state: 'Meghalaya',
    region: 'Shillong',
    establishedYear: 1986,
    website: 'https://navodaya.gov.in/nvs/nvs-school/east-khasi-hills/meghalaya/',
    summary: 'Scenic Northeast flagship in Meghalaya under Shillong RO celebrating music, football, national integration, and academic excellence.',
    highlights: ['Northeast regional hub', 'Cultural & music heritage', 'National integration exchange'],
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/jnv-shillong-banner.jpg'
  }
];

export const sampleResources: SeedResource[] = [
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

export interface SeedQuiz {
  slug: string;
  section: 'Mental Ability' | 'Arithmetic' | 'Language';
  question: string;
  questionHi: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  explanationHi: string;
}

export interface SeedAlumni {
  slug: string;
  name: string;
  batchYear: number;
  homeJnv: string;
  region: 'Patna' | 'Lucknow' | 'Bhopal' | 'Chandigarh' | 'Hyderabad' | 'Jaipur' | 'Pune' | 'Shillong';
  field: 'Civil Services' | 'Tech' | 'Medicine' | 'Academia' | 'Entrepreneurship';
  role: string;
  bio: string;
}

export const sampleQuizzes: SeedQuiz[] = [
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

export const sampleAlumni: SeedAlumni[] = [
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
