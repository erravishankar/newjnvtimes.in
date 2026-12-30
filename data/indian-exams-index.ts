/* ==========================================================================
   Comprehensive Indian Competitive Exams Index (/data/indian-exams-index.ts)
   - All 11 major Indian competitive exam categories in EN | HI.
   - Zero fabricated dates, cutoffs, or contact details.
   - Zero Firestore read cost (Spark $0/month safe).
   ========================================================================== */

export type ExamCategoryId =
  | 'school-scholarship'
  | 'engineering-arch'
  | 'medical-allied'
  | 'management-commerce'
  | 'law-design'
  | 'civil-state-pcs'
  | 'ssc-central'
  | 'banking-insurance-rbi'
  | 'railways'
  | 'teaching-eligibility'
  | 'defence-police-tech';

export interface IndianExamGroup {
  id: ExamCategoryId;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  exams: string[];
}

export const INDIAN_EXAM_GROUPS: IndianExamGroup[] = [
  {
    id: 'school-scholarship',
    titleEn: 'School & Scholarship',
    titleHi: 'स्कूल व छात्रवृत्ति',
    descEn: 'Residential school entrances and national/state merit scholarships.',
    descHi: 'आवासीय विद्यालय प्रवेश एवं राष्ट्रीय/राज्य स्तरीय छात्रवृत्ति परीक्षाएँ।',
    exams: ['JNVST (Class 6 & 9)', 'AISSEE (Sainik School)', 'RMS', 'RIMC', 'Vidyagyan', 'NTSE / Olympiads', 'NMMS']
  },
  {
    id: 'engineering-arch',
    titleEn: 'Engineering & Architecture',
    titleHi: 'इंजीनियरिंग व आर्किटेक्चर',
    descEn: 'National and state undergraduate engineering & architecture entrance tests.',
    descHi: 'राष्ट्रीय एवं राज्य स्तरीय इंजीनियरिंग व आर्किटेक्चर प्रवेश परीक्षाएँ।',
    exams: ['JEE Main', 'JEE Advanced', 'BITSAT', 'VITEEE', 'MET', 'WBJEE', 'MHT CET', 'KCET', 'COMEDK', 'NATA']
  },
  {
    id: 'medical-allied',
    titleEn: 'Medical & Allied',
    titleHi: 'मेडिकल व पैरामेडिकल',
    descEn: 'MBBS, PG medical, nursing, paramedical, and CUET science entrance exams.',
    descHi: 'MBBS, PG मेडिकल, नर्सिंग, पैरामेडिकल एवं CUET विज्ञान प्रवेश परीक्षाएँ।',
    exams: ['NEET UG', 'NEET PG', 'INI-CET', 'AIIMS Nursing/Paramedical', 'CUET UG (Science)']
  },
  {
    id: 'management-commerce',
    titleEn: 'Management & Commerce',
    titleHi: 'प्रबंधन व कॉमर्स (MBA)',
    descEn: 'Top IIM/B-school aptitude tests and integrated management entrances.',
    descHi: 'प्रमुख IIM/MBA संस्थानों व इंटीग्रेटेड प्रबंधन कार्यक्रमों की प्रवेश परीक्षाएँ।',
    exams: ['CAT', 'XAT', 'CMAT', 'SNAP', 'NMAT', 'MAT', 'IIFT', 'IPMAT', 'CUET PG (MBA)']
  },
  {
    id: 'law-design',
    titleEn: 'Law & Design',
    titleHi: 'कानून व डिज़ाइन',
    descEn: 'National Law University (NLU) and premier design/architecture entrance exams.',
    descHi: 'राष्ट्रीय विधि विश्वविद्यालय (NLU) व शीर्ष डिज़ाइन संस्थान प्रवेश परीक्षाएँ।',
    exams: ['CLAT (UG/PG)', 'AILET', 'MH CET Law', 'UCEED', 'CEED', 'NID DAT', 'NIFT']
  },
  {
    id: 'civil-state-pcs',
    titleEn: 'Civil Services & State PCS',
    titleHi: 'सिविल सेवा व राज्य PCS',
    descEn: 'Union and state public service commissions plus officer-entry exams.',
    descHi: 'संघ व राज्य लोक सेवा आयोग एवं अधिकारी प्रवेश परीक्षाएँ।',
    exams: ['UPSC CSE (IAS/IFS/IPS)', 'CDS', 'NDA', 'CAPF', 'BPSC', 'UPPSC', 'MPPSC', 'RAS', 'JPSC', 'WBCS', 'MPSC', 'KPSC']
  },
  {
    id: 'ssc-central',
    titleEn: 'SSC & Central Govt',
    titleHi: 'SSC व केंद्र सरकार',
    descEn: 'Staff Selection Commission graduate, higher-secondary, technical & GD exams.',
    descHi: 'स्टाफ सिलेक्शन कमीशन (SSC) की स्नातक, 12वीं, तकनीकी व GD परीक्षाएँ।',
    exams: ['SSC CGL', 'CHSL', 'MTS', 'GD Constable', 'CPO', 'JE', 'Selection Post']
  },
  {
    id: 'banking-insurance-rbi',
    titleEn: 'Banking, Insurance & RBI',
    titleHi: 'बैंकिंग, बीमा व RBI',
    descEn: 'Public-sector bank, regulatory body, rural development & insurance recruitment.',
    descHi: 'बैंक, RBI, नाबार्ड एवं बीमा क्षेत्र की भर्ती परीक्षाएँ।',
    exams: ['IBPS PO/Clerk/SO', 'SBI PO/Clerk', 'RRB Clerk/PO', 'RBI Grade B/Assistant', 'NABARD', 'LIC AAO']
  },
  {
    id: 'railways',
    titleEn: 'Railways',
    titleHi: 'रेलवे (RRB)',
    descEn: 'Indian Railways Recruitment Board non-technical, technical & engineering posts.',
    descHi: 'भारतीय रेलवे भर्ती बोर्ड के गैर-तकनीकी, तकनीकी एवं इंजीनियरिंग पद।',
    exams: ['RRB NTPC', 'ALP', 'Group D', 'JE']
  },
  {
    id: 'teaching-eligibility',
    titleEn: 'Teaching & Eligibility',
    titleHi: 'शिक्षण, NET व GATE',
    descEn: 'School teacher recruitment, national eligibility tests, and postgraduate engineering gate.',
    descHi: 'शिक्षक भर्ती, राष्ट्रीय पात्रता परीक्षाएँ (NET) एवं GATE परीक्षा।',
    exams: ['CTET', 'STET', 'KVS', 'NVS Recruitment', 'EMRS', 'UGC NET', 'CSIR NET', 'GATE']
  },
  {
    id: 'defence-police-tech',
    titleEn: 'Defence, Police & Tech',
    titleHi: 'रक्षा, पुलिस व टेक PG',
    descEn: 'Armed forces, state police cadres, and MCA/CS postgraduate entrance tests.',
    descHi: 'सशस्त्र बल, राज्य पुलिस भर्ती और MCA/CS स्नातकोत्तर प्रवेश परीक्षाएँ।',
    exams: ['Agniveer', 'AFCAT', 'Territorial Army', 'State SI/Constable', 'NIMCET', 'CUET PG (MCA/CS)']
  }
];
