// File: /data/starter-notices.ts
export interface StarterNotice {
  id: string;
  slug: string;
  category: 'JNVST' | 'Admissions' | 'Resources' | 'Directory' | 'Alumni';
  categoryHi: string;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  contentEn: string;
  contentHi: string;
  officialUrl: string;
  isPinned: boolean;
}

export const STARTER_NOTICES: StarterNotice[] = [
  {
    id: 'jnvst-class-6-overview',
    slug: 'jnvst-class-6-admission-overview',
    category: 'JNVST',
    categoryHi: 'JNVST परीक्षा',
    titleEn: 'JNVST Class 6 Admission: Exam Pattern & Eligibility Guide',
    titleHi: 'JNVST कक्षा 6 प्रवेश: परीक्षा पैटर्न और पात्रता मार्गदर्शिका',
    summaryEn: 'Complete overview of the 80-question Class 6 selection test, 75% rural reservation rule, and required documents.',
    summaryHi: 'कक्षा 6 चयन परीक्षा के 80 प्रश्नों का पैटर्न, 75% ग्रामीण आरक्षण नियम और जरूरी दस्तावेजों की पूरी जानकारी।',
    contentEn: 'Admission to Class 6 in Jawahar Navodaya Vidyalayas is conducted through the Jawahar Navodaya Vidyalaya Selection Test (JNVST). The exam consists of 80 objective questions (100 marks) across Mental Ability, Arithmetic, and Language Test with no negative marking. At least 75% of seats in each district are reserved for rural area candidates who studied Classes 3, 4, and 5 in rural-recognized schools.',
    contentHi: 'जवाहर नवोदय विद्यालयों में कक्षा 6 में प्रवेश के लिए JNVST परीक्षा आयोजित की जाती है। इसमें मानसिक योग्यता, अंकगणित और भाषा परीक्षण से कुल 80 प्रश्न (100 अंक) पूछे जाते हैं और कोई नेगेटिव मार्किंग नहीं होती। प्रत्येक जिले की कम से कम 75% सीटें ग्रामीण क्षेत्र के छात्रों के लिए आरक्षित हैं।',
    officialUrl: 'https://navodaya.gov.in',
    isPinned: true
  },
  {
    id: 'jnv-lateral-entry-9-11',
    slug: 'jnv-class-9-11-lateral-entry-guide',
    category: 'Admissions',
    categoryHi: 'प्रवेश',
    titleEn: 'JNV Class 9 & Class 11 Lateral Entry: What Students Should Know',
    titleHi: 'नवोदय कक्षा 9 और 11 लेटरल एंट्री प्रवेश: जरूरी जानकारी',
    summaryEn: 'Check vacant seat eligibility, exam subjects, and key preparation areas for Class 9 and 11 lateral entry.',
    summaryHi: 'कक्षा 9 और 11 की रिक्त सीटों पर प्रवेश के लिए पात्रता, विषय और तैयारी की मुख्य बातें जानें।',
    contentEn: 'Navodaya Vidyalaya Samiti (NVS) conducts Lateral Entry Selection Tests (LEST) to fill vacant seats in Classes 9 and 11. The Class 9 test covers English (15), Hindi (15), Mathematics (35), and General Science (35) for 100 marks in 2.5 hours. Students must check the official NVS portal for district-wise vacancy notifications each academic session.',
    contentHi: 'नवोदय विद्यालय समिति (NVS) कक्षा 9 और 11 में रिक्त सीटों को भरने के लिए लेटरल एंट्री परीक्षा आयोजित करती है। कक्षा 9 की परीक्षा में अंग्रेजी (15), हिंदी (15), गणित (35) और सामान्य विज्ञान (35) से कुल 100 अंकों के प्रश्न पूछे जाते हैं।',
    officialUrl: 'https://navodaya.gov.in',
    isPinned: false
  },
  {
    id: 'jnv-document-checklist-notice',
    slug: 'jnv-admission-document-checklist',
    category: 'Resources',
    categoryHi: 'अध्ययन सामग्री',
    titleEn: 'Mandatory Document Checklist for JNV Admission Verification',
    titleHi: 'नवोदय विद्यालय प्रवेश सत्यापन के लिए आवश्यक दस्तावेजों की सूची',
    summaryEn: 'Keep your birth certificate, residence proof, rural study certificate, and category papers ready before verification.',
    summaryHi: 'दस्तावेज सत्यापन से पहले जन्म प्रमाण पत्र, निवास प्रमाण, अध्ययन प्रमाण पत्र और जाति प्रमाण पत्र तैयार रखें।',
    contentEn: 'Selected candidates must present original documents along with photocopies at their allotted JNV during admission verification. Key documents include Date of Birth proof, valid district Residence Certificate, School Study Certificate for Classes 3–5, Category Certificate (SC/ST/OBC-NCL if applicable), Disability Certificate (if applicable), Aadhaar, and passport-size photographs.',
    contentHi: 'चयनित छात्रों को प्रवेश सत्यापन के समय मूल दस्तावेजों और फोटोकॉपी के साथ उपस्थित होना होता है। इसमें जन्म तिथि प्रमाण पत्र, निवास प्रमाण पत्र, कक्षा 3–5 का अध्ययन प्रमाण पत्र, जाति प्रमाण पत्र (यदि लागू हो), आधार कार्ड और फोटो शामिल हैं।',
    officialUrl: 'https://navodaya.gov.in',
    isPinned: false
  },
  {
    id: 'jnv-all-india-directory-launch',
    slug: 'all-india-jnv-directory-live',
    category: 'Directory',
    categoryHi: 'निर्देशिका',
    titleEn: 'All-India JNV Directory Now Live Across 8 NVS Regions',
    titleHi: 'भारत के 8 NVS संभागों के लिए नवोदय विद्यालय निर्देशिका अब लाइव',
    summaryEn: 'Browse JNVs across Patna, Bhopal, Chandigarh, Hyderabad, Jaipur, Lucknow, Pune, and Shillong regions.',
    summaryHi: 'पटना, भोपाल, चंडीगढ़, हैदराबाद, जयपुर, लखनऊ, पुणे और शिलांग संभाग के नवोदय विद्यालय खोजें।',
    contentEn: 'Our bilingual JNV Directory is now live on jnvtimes.in, organized by all 8 Navodaya Vidyalaya Samiti (NVS) regions. Filter by Region, State, or District to view school profiles, official NVS links, admission resources, and tips shared by seniors and alumni.',
    contentHi: 'jnvtimes.in पर द्विभाषी नवोदय विद्यालय निर्देशिका अब लाइव है। आप संभाग, राज्य या जिले के अनुसार विद्यालय खोज सकते हैं और आधिकारिक NVS लिंक व वरिष्ठ छात्रों के सुझाव देख सकते हैं।',
    officialUrl: 'https://jnvtimes.in/directory',
    isPinned: false
  },
  {
    id: 'jnv-alumni-spotlight-call',
    slug: 'share-your-jnv-story-alumni-call',
    category: 'Alumni',
    categoryHi: 'पूर्व छात्र',
    titleEn: 'Call for JNV Alumni & Seniors: Share Your Campus Tips & Stories',
    titleHi: 'नवोदय के पूर्व छात्रों और सीनियर्स से अपील: अपने अनुभव और टिप्स साझा करें',
    summaryEn: 'Help new Navodayans settle into hostel life, prepare for JNVST, and build their careers after Class 12.',
    summaryHi: 'नए नवोदय छात्रों को छात्रावास जीवन, JNVST तैयारी और करियर मार्गदर्शन में मदद करने के लिए अपने टिप्स भेजें।',
    contentEn: 'Are you a JNV alumnus or senior student? Use the Contribute page on jnvtimes.in to submit study tips, house memories, campus guides, or career advice. Approved submissions appear on your school\'s profile page in our All-India JNV Directory.',
    contentHi: 'क्या आप नवोदय के पूर्व छात्र या सीनियर हैं? अपने अध्ययन टिप्स, सदन की यादें या करियर मार्गदर्शन साझा करने के लिए jnvtimes.in के Contribute पेज का उपयोग करें। स्वीकृत सुझाव आपके विद्यालय के प्रोफाइल पेज पर दिखाए जाएंगे।',
    officialUrl: 'https://jnvtimes.in/contribute',
    isPinned: false
  }
];
