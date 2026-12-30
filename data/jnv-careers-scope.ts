/* ==========================================================================
   Careers & Post-JNV Scope Hub Taxonomy (/data/jnv-careers-scope.ts)
   - Realistic pathways achievable after studying at a JNV.
   - Zero fabricated salaries, guaranteed selections, or personal contacts.
   - Dakshana explicitly marked as independent informational ecosystem reference.
   ========================================================================== */

export type CareerStage = 'After Class 10' | 'After Class 12' | 'After UG/PG';

export interface PostJnvCareerGoal {
  slug: string;
  domainEn: string;
  domainHi: string;
  titleEn: string;
  titleHi: string;
  stage: CareerStage;
  exams: string[];
  summaryEn: string;
  summaryHi: string;
  caveatEn: string;
  caveatHi: string;
  externalUrl?: string;
}

export const POST_JNV_CAREER_GOALS: PostJnvCareerGoal[] = [
  {
    slug: 'engineering-core-tech',
    domainEn: 'Engineering & Core Tech',
    domainHi: 'इंजीनियरिंग व कोर टेक',
    titleEn: 'IITs, NITs, Software, AI/ML, Cloud & Electronics',
    titleHi: 'IIT, NIT, सॉफ्टवेयर, AI/ML, क्लाउड व इलेक्ट्रॉनिक्स',
    stage: 'After Class 12',
    exams: ['JEE Main', 'JEE Advanced', 'BITSAT', 'GATE', 'State CETs'],
    summaryEn:
      'Pathways into IITs/NITs/IIITs/GFTIs and state engineering colleges leading to Software Engineering, AI/ML, Data Science, DevOps/Cloud, QA/Automation, ECE, and Product Management.',
    summaryHi:
      'IIT/NIT/IIIT/GFTI व राज्य इंजीनियरिंग कॉलेजों से सॉफ्टवेयर इंजीनियरिंग, AI/ML, डेटा साइंस, क्लाउड, QA व प्रोडक्ट मैनेजमेंट।',
    caveatEn: 'Outcomes depend on individual preparation, college tier, and hands-on skills—never guaranteed.',
    caveatHi: 'परिणाम व्यक्तिगत तैयारी, कौशल और निरंतर अभ्यास पर निर्भर करते हैं।'
  },
  {
    slug: 'medical-healthcare-life-sciences',
    domainEn: 'Medical & Healthcare',
    domainHi: 'मेडिकल व स्वास्थ्य विज्ञान',
    titleEn: 'AIIMS, GMCs, MBBS, BDS, Nursing, Pharmacy & Research',
    titleHi: 'AIIMS, GMC, MBBS, BDS, नर्सिंग, फार्मेसी व रिसर्च',
    stage: 'After Class 12',
    exams: ['NEET UG', 'NEET PG', 'INI-CET', 'AIIMS Nursing', 'CUET UG'],
    summaryEn:
      'Clinical and allied health careers including MBBS, BDS, BAMS, BHMS, Nursing, Pharmacy, Biotechnology, Public Health, and medical research.',
    summaryHi:
      'MBBS, BDS, BAMS, BHMS, नर्सिंग, फार्मेसी, बायोटेक्नोलॉजी, पब्लिक हेल्थ और चिकित्सा अनुसंधान के अवसर।',
    caveatEn: 'Verify official counselling rules and seat matrices solely via MCC / NMC / state boards.',
    caveatHi: 'काउंसलिंग व सीट नियम सदैव MCC / NMC / राज्य बोर्ड से सत्यापित करें।'
  },
  {
    slug: 'civil-services-defence',
    domainEn: 'Civil Services & Defence',
    domainHi: 'सिविल सेवा व रक्षा बल',
    titleEn: 'UPSC CSE (IAS/IFS/IPS), State PCS, NDA, CDS, AFCAT & CAPF',
    titleHi: 'UPSC CSE, राज्य PCS, NDA, CDS, AFCAT व CAPF',
    stage: 'After UG/PG',
    exams: ['UPSC CSE', 'BPSC/UPPSC/MPPSC/RAS', 'NDA/NA', 'CDS', 'AFCAT', 'CAPF'],
    summaryEn:
      'Public administration, foreign service, uniformed forces, and state police/SI officer roles built on disciplined residential schooling foundations.',
    summaryHi:
      'प्रशासनिक सेवाएँ, विदेश सेवा, भारतीय सशस्त्र बल और राज्य पुलिस अधिकारी बनने के प्रतिष्ठित मार्ग।',
    caveatEn: 'NDA opens after Class 12; UPSC/PCS/CDS/CAPF generally require graduation.',
    caveatHi: 'NDA कक्षा 12 के बाद; UPSC/PCS/CDS/CAPF हेतु सामान्यतः स्नातक आवश्यक है।'
  },
  {
    slug: 'govt-banking-railways-psu',
    domainEn: 'Govt, Banking & Railways',
    domainHi: 'सरकारी, बैंकिंग व रेलवे',
    titleEn: 'SSC, IBPS/SBI/RRB, RBI Grade B, Railways & GATE PSUs',
    titleHi: 'SSC, IBPS/SBI, RBI ग्रेड B, रेलवे व GATE PSU',
    stage: 'After UG/PG',
    exams: ['SSC CGL/CHSL/MTS', 'IBPS/SBI PO & Clerk', 'RBI Grade B', 'NABARD', 'RRB NTPC/ALP/JE'],
    summaryEn:
      'High-volume central government, banking, insurance (LIC AAO), railway engineering/non-technical, and PSU careers via GATE.',
    summaryHi:
      'केंद्र सरकार, बैंकिंग, बीमा, रेलवे तकनीकी/गैर-तकनीकी और GATE आधारित सार्वजनिक उपक्रम (PSU) पद।',
    caveatEn: 'Always verify age limits, exam patterns, and vacancies on official commission portals.',
    caveatHi: 'आयु सीमा व रिक्तियाँ सदैव आधिकारिक आयोग पोर्टल पर जाँचें।'
  },
  {
    slug: 'management-commerce-law-finance',
    domainEn: 'Management, Law & Finance',
    domainHi: 'प्रबंधन, कानून व वित्त',
    titleEn: 'IPMAT/IIMs, CAT/MBA, CA, CS, CMA, Finance & CLAT/Law',
    titleHi: 'IPMAT/IIM, CAT/MBA, CA, CS, CMA व CLAT/विधि',
    stage: 'After Class 12',
    exams: ['IPMAT', 'CAT/XAT/CMAT', 'CA/CS/CMA', 'CLAT', 'AILET'],
    summaryEn:
      'Business leadership, chartered accountancy, corporate/litigation law, economics, and financial analytics tracks accessible from Commerce, Science, or Arts.',
    summaryHi:
      'व्यवसाय नेतृत्व, चार्टर्ड अकाउंटेंसी, कॉर्पोरेट/न्यायिक कानून, अर्थशास्त्र और फाइनेंशियल एनालिटिक्स।',
    caveatEn: 'Check eligibility per degree track; IPMAT & CLAT start right after Class 12.',
    caveatHi: 'IPMAT व CLAT कक्षा 12 के बाद; CAT सामान्यतः स्नातक के दौरान/बाद दिया जाता है।'
  },
  {
    slug: 'teaching-academia-research',
    domainEn: 'Teaching & Research',
    domainHi: 'शिक्षण व अनुसंधान',
    titleEn: 'CTET/STET, KVS/NVS/EMRS Teachers, NET & PhD Fellowships',
    titleHi: 'CTET/STET, KVS/NVS/EMRS शिक्षक, NET व PhD',
    stage: 'After UG/PG',
    exams: ['CTET', 'STET', 'KVS/NVS/EMRS', 'CSIR/UGC NET', 'INSPIRE'],
    summaryEn:
      'Many Navodayans return as educators, PGT/TGT/PRT teachers, university assistant professors, and scientific researchers across India.',
    summaryHi:
      'अनेक नवोदयन शिक्षक, PGT/TGT/PRT, सहायक प्राध्यापक और वैज्ञानिक शोधकर्ता के रूप में देश की सेवा करते हैं।',
    caveatEn: 'Requires B.Ed./D.El.Ed. or PG/PhD qualifications as specified by NCTE/UGC.',
    caveatHi: 'NCTE/UGC मानदंड अनुसार B.Ed./D.El.Ed. अथवा PG/PhD योग्यता आवश्यक।'
  },
  {
    slug: 'design-media-arts-policy',
    domainEn: 'Design, Media & Policy',
    domainHi: 'डिज़ाइन, मीडिया व नीति',
    titleEn: 'NID/NIFT/UCEED, Journalism, Public Policy & Bilingual Content',
    titleHi: 'NID/NIFT/UCEED, पत्रकारिता, सार्वजनिक नीति व कंटेंट',
    stage: 'After Class 12',
    exams: ['UCEED', 'CEED', 'NID DAT', 'NIFT', 'CUET'],
    summaryEn:
      'Creative and civic careers spanning UX/Product Design, Fashion/Communication, Journalism, Public Policy, Social Impact, and EN/HI translation.',
    summaryHi:
      'UX/प्रोडक्ट डिज़ाइन, पत्रकारिता, सार्वजनिक नीति, सामाजिक प्रभाव और द्विभाषी अनुवाद/कंटेंट लेखन।',
    caveatEn: 'Strong portfolios and communication projects weigh heavily alongside entrance tests.',
    caveatHi: 'प्रवेश परीक्षा के साथ मजबूत पोर्टफोलियो व लेखन नमूने अत्यंत महत्वपूर्ण होते हैं।'
  },
  {
    slug: 'entrepreneurship-startups-creator',
    domainEn: 'Startups & Creators',
    domainHi: 'स्टार्टअप व क्रिएटर इकोनॉमी',
    titleEn: 'Founders, E-Commerce Ops, EdTech Creators & Rural Ventures',
    titleHi: 'स्टार्टअप संस्थापक, ई-कॉमर्स ऑप्स, EdTech व ग्रामीण उद्यम',
    stage: 'After Class 10',
    exams: ['Skill-Based', 'Portfolio-Driven'],
    summaryEn:
      'Practical digital self-reliance: marketplace/catalog operations, freelance engineering/design, regional EdTech education channels, and local rural businesses.',
    summaryHi:
      'डिजिटल आत्मनिर्भरता: ई-कॉमर्स ऑप्स, फ्रीलांस इंजीनियरिंग/डिज़ाइन, क्षेत्रीय EdTech और ग्रामीण उद्यम।',
    caveatEn: 'Build skills alongside formal education; income varies based on execution and market demand.',
    caveatHi: 'औपचारिक शिक्षा के साथ कौशल विकसित करें; कोई निश्चित आय गारंटी नहीं।'
  },
  {
    slug: 'scholarships-dakshana-bridge',
    domainEn: 'Scholarship Bridges',
    domainHi: 'छात्रवृत्ति व मेंटरशिप सेतु',
    titleEn: 'Dakshana Foundation (Reference), NSP & Alumni Mentorship',
    titleHi: 'दक्षिणा फाउंडेशन (संदर्भ), NSP व पूर्व छात्र मेंटरशिप',
    stage: 'After Class 10',
    exams: ['JDST', 'NDST/NCST', 'NSP Scholarships'],
    summaryEn:
      'Independent informational bridge covering scholarship coaching ecosystems such as Dakshana Foundation (free JEE/NEET prep for eligible scholars), NSP/state scholarships, and JNV alumni guidance.',
    summaryHi:
      'दक्षिणा फाउंडेशन (पात्र छात्रों हेतु निःशुल्क JEE/NEET कोचिंग संदर्भ), NSP/राज्य छात्रवृत्ति व पूर्व छात्र मार्गदर्शन।',
    caveatEn:
      'No official or commercial tie-up is claimed between jnvtimes.in and Dakshana Foundation. Verify rules strictly at dakshana.org.',
    caveatHi:
      'jnvtimes.in और दक्षिणा फाउंडेशन के बीच कोई आधिकारिक/व्यावसायिक समझौता नहीं है। नियम केवल dakshana.org पर जाँचें।',
    externalUrl: 'https://www.dakshana.org/'
  }
];
