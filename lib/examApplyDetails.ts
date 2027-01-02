import type { ExamRoadmapItem } from '../data/examRoadmaps';

export interface ExamApplyDetails {
  applyUrl: string;
  notificationUrl: string;
  officialBody: string;
  modeEn: string;
  modeHi: string;
  ageToolHref: string;
  importantDates: Array<{ labelEn: string; labelHi: string; value: string }>;
  applicationFee: Array<{ category: string; fee: string }>;
  ageLimitEn: string;
  ageLimitHi: string;
  selectionProcessEn: string[];
  selectionProcessHi: string[];
  documentsRequiredEn: string[];
  documentsRequiredHi: string[];
}

function resolveOfficialPortal(slug: string, category: string): { body: string; url: string } {
  if (slug.includes('jnvst')) return { body: 'Navodaya Vidyalaya Samiti (NVS)', url: 'https://navodaya.gov.in' };
  if (slug.includes('sainik')) return { body: 'NTA AISSEE', url: 'https://exams.nta.ac.in/AISSEE/' };
  if (slug.includes('rms')) return { body: 'Rashtriya Military Schools', url: 'https://www.rashtriyamilitaryschools.edu.in' };
  if (slug.includes('chs')) return { body: 'Banaras Hindu University (BHU)', url: 'https://bhuonline.in' };
  if (slug.includes('ssc')) return { body: 'Staff Selection Commission (SSC)', url: 'https://ssc.gov.in' };
  if (slug.includes('rrb')) return { body: 'Railway Recruitment Board (RRB)', url: 'https://indianrailways.gov.in' };
  if (slug.includes('ibps')) return { body: 'IBPS', url: 'https://www.ibps.in' };
  if (slug.includes('sbi')) return { body: 'State Bank of India (SBI)', url: 'https://sbi.co.in/web/careers' };
  if (slug.includes('rbi')) return { body: 'Reserve Bank of India (RBI)', url: 'https://opportunities.rbi.org.in' };
  if (slug.includes('lic')) return { body: 'LIC of India', url: 'https://licindia.in' };
  if (slug.includes('ctet')) return { body: 'CBSE CTET', url: 'https://ctet.nic.in' };
  if (slug.includes('uppsc')) return { body: 'UPPSC Prayagraj', url: 'https://uppsc.up.nic.in' };
  if (slug.includes('bpsc') || slug.includes('stet')) return { body: 'BPSC / BSEB', url: 'https://www.bpsc.bih.nic.in' };
  if (slug.includes('afcat')) return { body: 'Indian Air Force (CDAC)', url: 'https://afcat.cdac.in' };
  if (slug.includes('agniveer')) return { body: 'Join Indian Army', url: 'https://joinindianarmy.nic.in' };
  if (slug.includes('neet')) return { body: 'NTA NEET UG', url: 'https://exams.nta.ac.in/NEET/' };
  if (slug.includes('cuet')) return { body: 'NTA CUET UG', url: 'https://exams.nta.ac.in/CUET-UG/' };
  if (slug.includes('jee')) return { body: 'NTA JEE Main', url: 'https://jeemain.nta.ac.in' };
  if (category === 'UPSC & Defence') return { body: 'UPSC New Delhi', url: 'https://upsc.gov.in' };
  return { body: 'Official Examination Authority', url: 'https://jnvtimes.in/updates' };
}

export function getExamApplyDetails(exam: ExamRoadmapItem): ExamApplyDetails {
  const slug = exam.slug.toLowerCase();
  const portal = resolveOfficialPortal(slug, exam.category);
  const isJnv = slug.includes('jnvst');
  const isSchool = exam.category === 'School Entrance';
  const isNeetJee = exam.category === 'Engineering / Medical';
  const isBanking = exam.category === 'Banking & Insurance';
  const isUpsc = exam.category === 'UPSC & Defence';

  const applicationFee = isJnv
    ? [
        { category: 'All Categories (Gen / OBC / SC / ST)', fee: '₹0 (Completely Free)' },
        { category: 'Payment Mode', fee: 'No Fee Required' }
      ]
    : isSchool
      ? [
          { category: 'General / OBC-NCL / EWS', fee: '₹650 – ₹800 (approx.)' },
          { category: 'SC / ST', fee: '₹500 – ₹600 (approx.)' }
        ]
      : isNeetJee
        ? [
            { category: 'General / UR', fee: '₹1,000 – ₹1,700 (as per paper)' },
            { category: 'OBC-NCL / EWS', fee: '₹800 – ₹1,600' },
            { category: 'SC / ST / PwBD', fee: '₹500 – ₹1,000' }
          ]
        : isBanking
          ? [
              { category: 'General / OBC / EWS', fee: '₹750 – ₹850' },
              { category: 'SC / ST / PwBD', fee: '₹100 – ₹175' }
            ]
          : [
              { category: 'General / OBC / EWS', fee: '₹100 – ₹600 (per notification)' },
              { category: 'SC / ST / Female / PwBD', fee: '₹0 – ₹150 (as applicable)' }
            ];

  const importantDates = [
    { labelEn: 'Application Window', labelHi: 'ऑनलाइन आवेदन अवधि', value: 'Check Official Cycle / Updates' },
    { labelEn: 'Admit Card Release', labelHi: 'एडमिट कार्ड जारी', value: '7–14 Days Before Exam' },
    { labelEn: 'Exam Schedule', labelHi: 'परीक्षा तिथि', value: 'As per Annual Calendar' },
    { labelEn: 'Result & Merit List', labelHi: 'परिणाम / मेरिट लिस्ट', value: 'Published on Official Portal' }
  ];

  const ageLimitEn = isJnv
    ? 'Strict NVS Date of Birth window (No category relaxation). Use JNVST Age Calculator below.'
    : isSchool
      ? 'Fixed age window as per official prospectus for the target session.'
      : isUpsc
        ? 'Typically 16.5–19.5 yrs (NDA), 19–25 yrs (CDS/AFCAT), 21–32 yrs (UPSC CSE) + relaxation.'
        : isNeetJee
          ? 'Minimum 17 years for NEET UG (No upper age limit). Check official bulletin for JEE/CUET.'
          : '18–30/37 years depending on post & exam cycle. OBC +3 yrs, SC/ST +5 yrs relaxation.';

  const ageLimitHi = isJnv
    ? 'NVS द्वारा निर्धारित सख्त जन्म तिथि सीमा (कोई आयु छूट नहीं)। नीचे JNVST आयु कैलकुलेटर देखें।'
    : isSchool
      ? 'आधिकारिक प्रॉस्पेक्टस के अनुसार निश्चित आयु सीमा।'
      : isUpsc
        ? 'NDA: 16.5–19.5 वर्ष, CDS/AFCAT: 19–25 वर्ष, UPSC CSE: 21–32 वर्ष (+ नियम अनुसार छूट)।'
        : isNeetJee
          ? 'NEET UG हेतु न्यूनतम 17 वर्ष (अधिकतम आयु सीमा नहीं)।'
          : 'पद के अनुसार 18–30/37 वर्ष (OBC +3 वर्ष, SC/ST +5 वर्ष छूट)।';

  const selectionProcessEn = isJnv
    ? ['Online Registration & School Verification', 'Written OMR Test (Mental Ability, Maths, Language)', 'District Merit List & Document Verification']
    : isUpsc
      ? ['Preliminary / Written Exam', 'Mains / SSB Interview', 'Medical Fitness & Final Merit']
      : ['Preliminary / Tier-1 CBT or OMR Exam', 'Mains / Tier-2 / Skill Test', 'Document Verification & Final Selection'];

  const selectionProcessHi = isJnv
    ? ['ऑनलाइन पंजीकरण व विद्यालय सत्यापन', 'OMR लिखित परीक्षा (मानसिक योग्यता, गणित, भाषा)', 'जिला मेरिट लिस्ट व दस्तावेज़ सत्यापन']
    : isUpsc
      ? ['प्रारंभिक / लिखित परीक्षा', 'मुख्य परीक्षा / SSB इंटरव्यू', 'मेडिकल जांच व अंतिम मेरिट']
      : ['प्रारंभिक / टियर-1 परीक्षा', 'मुख्य / टियर-2 / स्किल टेस्ट', 'दस्तावेज़ सत्यापन व अंतिम चयन'];

  const documentsRequiredEn = [
    'Recent Passport Size Photo (20–50 KB JPG)',
    'Candidate Signature Scan (10–20 KB JPG)',
    'Aadhaar Card / Valid Photo ID Proof',
    'Educational Marksheets / Passing Certificate',
    'Category / EWS / Domicile Certificate (if applicable)'
  ];

  const documentsRequiredHi = [
    'नवीनतम पासपोर्ट साइज फोटो (20–50 KB JPG)',
    'हस्ताक्षर की स्कैन कॉपी (10–20 KB JPG)',
    'आधार कार्ड / मान्य पहचान पत्र',
    'शैक्षणिक अंकपत्र / उत्तीर्ण प्रमाणपत्र',
    'जाति / EWS / निवास प्रमाणपत्र (यदि लागू हो)'
  ];

  return {
    applyUrl: portal.url,
    notificationUrl: portal.url,
    officialBody: portal.body,
    modeEn: isJnv || slug.includes('ctet') ? 'Offline OMR / CBT (As notified)' : 'Online Application via Official Portal',
    modeHi: isJnv || slug.includes('ctet') ? 'ऑनलाइन आवेदन · OMR / CBT परीक्षा' : 'आधिकारिक पोर्टल से ऑनलाइन आवेदन',
    ageToolHref: isJnv ? '/tools/jnvst-age-calculator' : '/tools/exam-age-calculator',
    importantDates,
    applicationFee,
    ageLimitEn,
    ageLimitHi,
    selectionProcessEn,
    selectionProcessHi,
    documentsRequiredEn,
    documentsRequiredHi
  };
}
