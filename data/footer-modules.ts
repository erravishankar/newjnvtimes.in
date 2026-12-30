/* ==========================================================================
   Typed Bilingual Catalogs for /products, /services, and /careers
   - Zero fabricated salaries, phone numbers, or personal emails.
   - All Dakshana mentions clearly labeled as independent informational guides.
   - Zero Firestore read cost (Spark $0/month safe).
   ========================================================================== */

export interface ProductItem {
  id: string;
  href: string;
  category: 'AI' | 'Prep' | 'Directory' | 'Tools';
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  targetEn: string;
  targetHi: string;
  offlineStatusEn: string;
  offlineStatusHi: string;
  featuresEn: string[];
  featuresHi: string[];
  askPromptEn: string;
  askPromptHi: string;
}

export interface ServiceItem {
  id: string;
  href: string;
  external?: boolean;
  category: 'Learning' | 'Ecosystem' | 'Support' | 'Ops';
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  deliveryEn: string;
  deliveryHi: string;
  sparkNoteEn: string;
  sparkNoteHi: string;
  askPromptEn: string;
  askPromptHi: string;
}

export interface CareerRole {
  id: string;
  department: 'Editorial' | 'Content' | 'Moderation' | 'Mentorship' | 'Engineering';
  titleEn: string;
  titleHi: string;
  commitmentEn: string;
  commitmentHi: string;
  compensationEn: string;
  compensationHi: string;
  summaryEn: string;
  summaryHi: string;
  requirementsEn: string[];
  requirementsHi: string[];
  askPromptEn: string;
  askPromptHi: string;
}

export const PRODUCTS_CATALOG: ProductItem[] = [
  {
    id: 'navo-ai',
    href: '/e-jnv',
    category: 'AI',
    titleEn: 'Navo (AI Study Companion)',
    titleHi: 'नवो (Navo AI अध्ययन साथी)',
    summaryEn:
      'Bilingual grounded assistant for JNVST patterns, eligibility rules, document checklists, PYQ solutions, and 7-day printable study plans.',
    summaryHi:
      'JNVST पैटर्न, पात्रता नियम, दस्तावेज़ चेकलिस्ट, PYQ हल और 7-दिन के प्रिंटेबल प्लान के लिए द्विभाषी सहायक।',
    targetEn: 'Class 6, 9, 11 & Parents',
    targetHi: 'कक्षा 6, 9, 11 व अभिभावक',
    offlineStatusEn: 'Local dataset fallback works offline',
    offlineStatusHi: 'ऑफ़लाइन लोकल डेटासेट फ़ॉलबैक उपलब्ध',
    featuresEn: ['Voice read-aloud (en-IN/hi-IN)', '7-day study plan builder', 'Pinned notes & .txt export'],
    featuresHi: ['वॉइस रीड-अलाउड (en-IN/hi-IN)', '7-दिन का प्लान निर्माता', 'सेव नोट्स व .txt एक्सपोर्ट'],
    askPromptEn: 'What can Navo help me prepare for JNVST?',
    askPromptHi: 'नवो मेरी JNVST तैयारी में कैसे मदद कर सकता है?'
  },
  {
    id: 'jnvst-prep-hub',
    href: '/jnvst-prep',
    category: 'Prep',
    titleEn: 'JNVST Prep Hub & PYQ Vault',
    titleHi: 'JNVST तैयारी हब व PYQ वॉल्ट',
    summaryEn:
      '7-tab preparation suite featuring 56 verified bilingual questions across Class 6 & 9, timed mock tests, paper archive, and solved PYQ Q&As.',
    summaryHi:
      'कक्षा 6 व 9 के 56 सत्यापित द्विभाषी प्रश्नों, टाइम्ड मॉक टेस्ट, प्रश्न-पत्र आर्काइव और हल किए गए PYQ का 7-टैब हब।',
    targetEn: 'Class 6 & Class 9 Aspirants',
    targetHi: 'कक्षा 6 व 9 के अभ्यर्थी',
    offlineStatusEn: 'Static banks cached via Service Worker',
    offlineStatusHi: 'Service Worker द्वारा ऑफ़लाइन उपलब्ध',
    featuresEn: ['Untimed topic practice + hints', 'CBT timed mock simulator', 'Saved bookmarks & attempt history'],
    featuresHi: ['विषयवार अभ्यास व हिंट', 'टाइम्ड मॉक टेस्ट सिम्युलेटर', 'बुकमार्क व प्रयास इतिहास'],
    askPromptEn: 'Explain Class 6 and Class 9 JNVST exam patterns',
    askPromptHi: 'कक्षा 6 और कक्षा 9 JNVST परीक्षा पैटर्न समझाएँ'
  },
  {
    id: 'omr-mistake-notebook',
    href: '/jnvst-prep/omr',
    category: 'Prep',
    titleEn: 'OMR Practice & Mistake Notebook',
    titleHi: 'OMR अभ्यास व गलती नोटबुक',
    summaryEn:
      'Interactive timed OMR bubble trainer that scores attempts automatically, queues up to 20 wrong answers locally, and prints crisp A4 blank OMR sheets.',
    summaryHi:
      'टाइम्ड OMR बबल ट्रेनर जो ऑटो-स्कोर देता है, 20 गलत प्रश्न लोकल नोटबुक में सेव करता है और A4 प्रिंट शीट बनाता है।',
    targetEn: 'Class 6 & Class 9 Students',
    targetHi: 'कक्षा 6 व 9 के छात्र',
    offlineStatusEn: '100% client-side localStorage (max 20 items)',
    offlineStatusHi: '100% लोकल localStorage (अधिकतम 20 प्रश्न)',
    featuresEn: ['Auto-queued mistakes into Navo', 'Instant accuracy breakdown', 'A4 printable blank OMR sheet'],
    featuresHi: ['गलत प्रश्न सीधे नवो में भेजें', 'तुरंत सटीकता विश्लेषण', 'A4 प्रिंटेबल खाली OMR शीट'],
    askPromptEn: 'Give me tips to avoid double-marking on an OMR sheet',
    askPromptHi: 'OMR शीट पर डबल-मार्किंग से बचने के सुझाव दें'
  },
  {
    id: 'jnv-directory',
    href: '/directory',
    category: 'Directory',
    titleEn: 'All-India JNV Directory (652 Schools)',
    titleHi: 'अखिल भारतीय JNV डायरेक्टरी (652 विद्यालय)',
    summaryEn:
      'Searchable catalog covering all 8 NVS Regions (Bhopal, Chandigarh, Hyderabad, Jaipur, Lucknow, Patna, Pune, Shillong) with State/District filters.',
    summaryHi:
      'सभी 8 NVS रीजन (भोपाल, चंडीगढ़, हैदराबाद, जयपुर, लखनऊ, पटना, पुणे, शिलांग) के विद्यालयों की राज्य/जिला डायरेक्टरी।',
    targetEn: 'Students, Parents & Alumni',
    targetHi: 'छात्र, अभिभावक व पूर्व छात्र',
    offlineStatusEn: 'Static JSON bundled for zero Firestore reads',
    offlineStatusHi: '0 Firestore रीड हेतु स्टैटिक JSON',
    featuresEn: ['24/page mobile pagination', 'Region deep links (?region=)', 'Approved senior tips on profiles'],
    featuresHi: ['प्रति पेज 24 स्कूल (मोबाइल तेज़)', 'रीजन डीप लिंक (?region=)', 'प्रोफ़ाइल पर सत्यापित सीनियर टिप्स'],
    askPromptEn: 'Find my JNV across all 8 NVS regions',
    askPromptHi: 'सभी 8 NVS रीजन में मेरा JNV कैसे खोजें?'
  },
  {
    id: 'exam-tracker',
    href: '/tracker',
    category: 'Tools',
    titleEn: 'JNVST Exam Tracker & Checklist',
    titleHi: 'JNVST एग्ज़ाम ट्रैकर व दस्तावेज़ सूची',
    summaryEn:
      'Interactive DOB eligibility checker, unofficial trend-based cutoff estimator, admission timeline, and printable checkable document list.',
    summaryHi:
      'आयु पात्रता कैलकुलेटर, अनौपचारिक कटऑफ अनुमान, प्रवेश समय-रेखा और प्रिंटेबल दस्तावेज़ चेकलिस्ट।',
    targetEn: 'Parents & Applicants',
    targetHi: 'अभिभावक व आवेदक',
    offlineStatusEn: 'Checklist persisted in localStorage',
    offlineStatusHi: 'चेकलिस्ट localStorage में सहेजी जाती है',
    featuresEn: ['Rural/urban quota guidance', 'Unofficial cutoff reference', 'Print / save PDF checklist'],
    featuresHi: ['ग्रामीण/शहरी आरक्षण मार्गदर्शन', 'अनौपचारिक कटऑफ संदर्भ', 'प्रिंट / PDF चेकलिस्ट'],
    askPromptEn: 'List mandatory documents for JNVST admission verification',
    askPromptHi: 'JNVST प्रवेश सत्यापन के लिए अनिवार्य दस्तावेज़ बताएँ'
  },
  {
    id: 'daily-quiz',
    href: '/quiz',
    category: 'Tools',
    titleEn: 'Daily JNVST Practice Quiz',
    titleHi: 'दैनिक JNVST अभ्यास क्विज़',
    summaryEn:
      'Fast 5-question daily drill covering Mental Ability, Arithmetic, and Language with explanations, local streak counter, and WhatsApp score share.',
    summaryHi:
      'मानसिक योग्यता, अंकगणित और भाषा के 5 दैनिक प्रश्न — व्याख्या, स्ट्रीक काउंटर व WhatsApp शेयर के साथ।',
    targetEn: 'Daily Habit Builders',
    targetHi: 'दैनिक अभ्यासकर्ता',
    offlineStatusEn: 'Local streak & fallback questions offline',
    offlineStatusHi: 'लोकल स्ट्रीक व ऑफ़लाइन प्रश्न उपलब्ध',
    featuresEn: ['Instant right/wrong feedback', '5-run local history', 'WhatsApp score card copy'],
    featuresHi: ['तुरंत सही/गलत फीडबैक', '5 प्रयासों का लोकल इतिहास', 'WhatsApp स्कोर कार्ड शेयर'],
    askPromptEn: 'Solve a MAT question step by step',
    askPromptHi: 'एक मानसिक योग्यता (MAT) प्रश्न हल करें'
  }
];

export const SERVICES_CATALOG: ServiceItem[] = [
  {
    id: 'printable-resources',
    href: '/resources',
    category: 'Learning',
    titleEn: 'Printable Study Sheets & Syllabus Guides',
    titleHi: 'प्रिंटेबल अध्ययन शीट व सिलेबस गाइड',
    summaryEn:
      'Class 6 & Class 9 exam blueprints, marking schemes, subject-wise syllabi, PYQ Q&A cards, and official government portal links with bookmarks.',
    summaryHi:
      'कक्षा 6 व 9 के परीक्षा ब्लूप्रिंट, अंक योजना, पाठ्यक्रम, PYQ प्रश्न-उत्तर व बुकमार्क सुविधा के साथ आधिकारिक लिंक।',
    deliveryEn: 'Free Web & A4 Print (@media print)',
    deliveryHi: 'निःशुल्क वेब व A4 प्रिंट',
    sparkNoteEn: 'Served statically with 0 extra Firestore reads.',
    sparkNoteHi: '0 अतिरिक्त Firestore रीड के साथ स्टैटिक डिलीवरी।',
    askPromptEn: 'Summarize the JNVST Class 6 syllabus and marking scheme',
    askPromptHi: 'JNVST कक्षा 6 सिलेबस और अंक योजना का सारांश दें'
  },
  {
    id: 'dakshana-ecosystem',
    href: '/partners/dakshana',
    category: 'Ecosystem',
    titleEn: 'Dakshana Foundation Ecosystem Guide',
    titleHi: 'दक्षिणा फाउंडेशन इकोसिस्टम गाइड',
    summaryEn:
      'Independent informational reference explaining What, Why, Who, Where, When & How of Dakshana IIT-JEE/NEET scholarships for JNV scholars.',
    summaryHi:
      'JNV छात्रों के लिए दक्षिणा IIT-JEE/NEET छात्रवृत्ति की स्वतंत्र सूचनात्मक मार्गदर्शिका (क्या, क्यों, कौन, कहाँ, कब, कैसे)।',
    deliveryEn: 'Informational only (no official tie-up claimed)',
    deliveryHi: 'केवल सूचनात्मक संदर्भ (आधिकारिक समझौता नहीं)',
    sparkNoteEn: 'Zero backend cost; always links to official dakshana.org.',
    sparkNoteHi: '0 बैकएंड लागत; सदैव आधिकारिक dakshana.org से लिंक।',
    askPromptEn: 'Explain Dakshana Foundation JDST selection and eligibility',
    askPromptHi: 'दक्षिणा फाउंडेशन चयन प्रक्रिया (JDST) और पात्रता समझाएँ'
  },
  {
    id: 'bilingual-faq',
    href: '/faq',
    category: 'Support',
    titleEn: 'Bilingual JNVST & Hostel FAQ Hub',
    titleHi: 'द्विभाषी JNVST व छात्रावास FAQ हब',
    summaryEn:
      'Searchable accordion covering admissions, 75% rural reservation, fees, Class 9 Migration Scheme, 4 Houses, and CBSE academics with FAQPage schema.',
    summaryHi:
      'प्रवेश, 75% ग्रामीण आरक्षण, शुल्क, माइग्रेशन योजना, 4 सदन और CBSE पढ़ाई से जुड़े खोजने योग्य प्रश्न-उत्तर।',
    deliveryEn: 'Instant Bilingual UI (EN | हिं)',
    deliveryHi: 'तुरंत द्विभाषी सुविधा (EN | हिं)',
    sparkNoteEn: 'Bundled dataset cached by Service Worker.',
    sparkNoteHi: 'Service Worker में कैश किया गया बंडल डेटासेट।',
    askPromptEn: 'How does the 75% rural reservation quota work in JNVST?',
    askPromptHi: 'JNVST में 75% ग्रामीण आरक्षण नियम कैसे कार्य करता है?'
  },
  {
    id: 'cache-quota-status',
    href: '/admin/status',
    category: 'Ops',
    titleEn: 'Cache, Service Worker & Quota Diagnostics',
    titleHi: 'कैश, Service Worker व कोटा स्थिति',
    summaryEn:
      'Transparent diagnostic panel showing /api/ejnv-tutor readiness, Firebase Auth domain reminders, local usage stats, and one-click Refresh Cache.',
    summaryHi:
      '/api/ejnv-tutor स्वास्थ्य, Firebase Auth डोमेन अनुस्मारक, लोकल आँकड़े और वन-क्लिक कैश रीफ़्रेश पैनल।',
    deliveryEn: 'Client-side Diagnostics & Manual Reset',
    deliveryHi: 'क्लाइंट-साइड डायग्नोस्टिक्स व मैनुअल रीसेट',
    sparkNoteEn: 'Spark $0/month guard with zero background writes.',
    sparkNoteHi: '0 बैकग्राउंड राइट के साथ Spark $0/माह सुरक्षा।',
    askPromptEn: 'How does JNV Times keep Firebase usage free on Spark plan?',
    askPromptHi: 'JNV Times Spark प्लान पर निःशुल्क कैसे चलता है?'
  },
  {
    id: 'alumni-mentorship-feed',
    href: '/alumni',
    category: 'Support',
    titleEn: 'Moderated Alumni Spotlight & Mentorship Notes',
    titleHi: 'सत्यापित पूर्व छात्र स्पॉटलाइट व मार्गदर्शन नोट्स',
    summaryEn:
      'Community stories and study advice submitted by Navodayan seniors via /contribute and moderated before publishing—never exposing private contacts.',
    summaryHi:
      '/contribute के माध्यम से भेजे गए और मॉडरेशन के बाद प्रकाशित पूर्व छात्र अनुभव व सुझाव (बिना निजी संपर्क)।',
    deliveryEn: 'Public Read + Moderated Queue',
    deliveryHi: 'सार्वजनिक रीड + मॉडरेटेड कतार',
    sparkNoteEn: 'Submissions capped in Firestore Security Rules.',
    sparkNoteHi: 'Firestore Rules में सबमिशन सीमा सुरक्षित।',
    askPromptEn: 'Share alumni mentorship guidance across all 8 NVS regions',
    askPromptHi: 'सभी 8 NVS रीजन में पूर्व छात्र मार्गदर्शन बताएँ'
  },
  {
    id: 'rss-syndication',
    href: '/feed.xml',
    external: true,
    category: 'Ops',
    titleEn: 'Live RSS & Notice Syndication Feed',
    titleHi: 'लाइव RSS व नोटिस फ़ीड',
    summaryEn:
      'Standards-compliant RSS 2.0 feed (/feed.xml) for Google News, Feedly, and automated study-group bots covering latest published notices.',
    summaryHi:
      'नवीनतम प्रकाशित सूचनाओं के लिए Google News, Feedly व स्टडी ग्रुप हेतु मानक RSS 2.0 फ़ीड (/feed.xml)।',
    deliveryEn: 'XML Feed (/feed.xml)',
    deliveryHi: 'XML फ़ीड (/feed.xml)',
    sparkNoteEn: 'Cached server response keeping read quota low.',
    sparkNoteHi: 'कम रीड कोटा हेतु कैश्ड सर्वर रिस्पॉन्स।',
    askPromptEn: 'Where can I get instant JNVST alerts?',
    askPromptHi: 'मुझे तुरंत JNVST अलर्ट कहाँ से मिल सकते हैं?'
  }
];

export const CAREERS_ROLES: CareerRole[] = [
  {
    id: 'editorial-contributor',
    department: 'Editorial',
    titleEn: 'Editorial & Campus News Contributor',
    titleHi: 'संपादकीय व कैंपस समाचार योगदानकर्ता',
    commitmentEn: 'Flexible · Remote',
    commitmentHi: 'लचीला समय · रिमोट',
    compensationEn: 'Volunteer / Community Role (Unpaid)',
    compensationHi: 'स्वैच्छिक / सामुदायिक भूमिका (अवैतनिक)',
    summaryEn:
      'Draft factual, citation-backed JNVST guides, campus life stories, and regional school updates for students and parents across India.',
    summaryHi:
      'छात्रों व अभिभावकों के लिए तथ्य-आधारित JNVST गाइड, कैंपस समाचार और क्षेत्रीय विद्यालय अपडेट लिखें।',
    requirementsEn: ['Current JNV student, alumni, or educator', 'Clear English or Hindi writing', 'Strict fact-checking against official circulars'],
    requirementsHi: ['वर्तमान/पूर्व JNV छात्र या शिक्षक', 'स्पष्ट हिंदी या अंग्रेज़ी लेखन', 'आधिकारिक सूचनाओं से तथ्य सत्यापन'],
    askPromptEn: 'How can I contribute a campus story to JNV Times?',
    askPromptHi: 'मैं JNV Times में कैंपस समाचार कैसे भेज सकता हूँ?'
  },
  {
    id: 'pyq-content-curator',
    department: 'Content',
    titleEn: 'PYQ & Practice Question Curator',
    titleHi: 'PYQ व अभ्यास प्रश्न क्यूरेटर',
    commitmentEn: 'Flexible · Part-Time Volunteer',
    commitmentHi: 'लचीला समय · स्वैच्छिक',
    compensationEn: 'Volunteer / Community Role (Unpaid)',
    compensationHi: 'स्वैच्छिक / सामुदायिक भूमिका (अवैतनिक)',
    summaryEn:
      'Help expand verified Class 6 MAT/Arithmetic/Language and Class 9 Maths/Science bilingual question banks with step-by-step explanations.',
    summaryHi:
      'कक्षा 6 व 9 के द्विभाषी प्रश्न बैंकों में व्याख्या सहित सत्यापित अभ्यास प्रश्न जोड़ने में सहायता करें।',
    requirementsEn: ['Strong hold on JNVST / NCERT syllabus', 'Accurate solution steps & hints', 'Zero copyrighted or pirated PDF uploads'],
    requirementsHi: ['JNVST / NCERT सिलेबस पर मजबूत पकड़', 'सटीक हल व हिंट लेखन', 'केवल मूल या आधिकारिक सामग्री'],
    askPromptEn: 'What subjects are covered in the JNVST question bank?',
    askPromptHi: 'JNVST प्रश्न बैंक में कौन-से विषय शामिल हैं?'
  },
  {
    id: 'bilingual-translator',
    department: 'Editorial',
    titleEn: 'Bilingual EN / HI Reviewer',
    titleHi: 'द्विभाषी (EN / हिं) समीक्षक',
    commitmentEn: 'Flexible · Remote',
    commitmentHi: 'लचीला समय · रिमोट',
    compensationEn: 'Volunteer / Community Role (Unpaid)',
    compensationHi: 'स्वैच्छिक / सामुदायिक भूमिका (अवैतनिक)',
    summaryEn:
      'Review Hindi Devanagari clarity across FAQs, guides, quizzes, and UI labels so rural students read naturally in both languages.',
    summaryHi:
      'FAQ, गाइड, क्विज़ और UI लेबल्स की हिंदी भाषा की सहजता व सटीकता की समीक्षा करें।',
    requirementsEn: ['Fluency in English and Hindi (Devanagari)', 'Attention to educational terminology', 'Consistent EN/HI key pairing'],
    requirementsHi: ['अंग्रेज़ी व हिंदी (देवनागरी) में दक्षता', 'शैक्षणिक शब्दावली की समझ', 'EN/HI संतुलन बनाए रखना'],
    askPromptEn: 'How does JNV Times support English and Hindi languages?',
    askPromptHi: 'JNV Times अंग्रेज़ी और हिंदी भाषा को कैसे सपोर्ट करता है?'
  },
  {
    id: 'content-moderator',
    department: 'Moderation',
    titleEn: 'Community & Submission Moderator',
    titleHi: 'समुदाय व सबमिशन मॉडरेटर',
    commitmentEn: '2–3 hrs/week · Volunteer',
    commitmentHi: '2–3 घंटे/सप्ताह · स्वैच्छिक',
    compensationEn: 'Volunteer / Community Role (Unpaid)',
    compensationHi: 'स्वैच्छिक / सामुदायिक भूमिका (अवैतनिक)',
    summaryEn:
      'Help keep student-submitted notices and alumni tips spam-free, accurate, and privacy-safe (no personal phone numbers or unverified rumors).',
    summaryHi:
      'छात्रों व पूर्व छात्रों द्वारा भेजे गए सबमिशन को स्पैम-मुक्त, सटीक व गोपनीयता-सुरक्षित रखने में मदद करें।',
    requirementsEn: ['Careful judgment on rumors vs official notices', 'Commitment to student privacy', 'Respectful community communication'],
    requirementsHi: ['अफवाह व आधिकारिक सूचना में अंतर की समझ', 'छात्र गोपनीयता के प्रति प्रतिबद्धता', 'सौम्य सामुदायिक संवाद'],
    askPromptEn: 'What rules apply when submitting tips on /contribute?',
    askPromptHi: '/contribute पर सुझाव भेजते समय किन नियमों का पालन करें?'
  },
  {
    id: 'alumni-mentor',
    department: 'Mentorship',
    titleEn: 'Alumni Mentor (All 8 NVS Regions)',
    titleHi: 'पूर्व छात्र मेंटर (सभी 8 NVS रीजन)',
    commitmentEn: 'Self-Paced · Remote',
    commitmentHi: 'अपनी सुविधा अनुसार · रिमोट',
    compensationEn: 'Volunteer / Community Role (Unpaid)',
    compensationHi: 'स्वैच्छिक / सामुदायिक भूमिका (अवैतनिक)',
    summaryEn:
      'Share practical hostel transition advice, Class 9 Migration stories, board exam strategies, and college/scholarship guidance (e.g., Dakshana, JEE/NEET, UPSC).',
    summaryHi:
      'छात्रावास जीवन, कक्षा 9 माइग्रेशन, बोर्ड परीक्षा और उच्च शिक्षा/छात्रवृत्ति अनुभव साझा करें।',
    requirementsEn: ['JNV alumni from any of the 8 NVS regions', 'Actionable, encouraging guidance', 'No private solicitation or spam'],
    requirementsHi: ['किसी भी 8 NVS रीजन से JNV पूर्व छात्र', 'उपयोगी व प्रेरणादायक मार्गदर्शन', 'कोई विज्ञापन या स्पैम नहीं'],
    askPromptEn: 'Share alumni mentorship guidance across all 8 NVS regions',
    askPromptHi: 'सभी 8 NVS रीजन में पूर्व छात्र मार्गदर्शन बताएँ'
  },
  {
    id: 'web-a11y-volunteer',
    department: 'Engineering',
    titleEn: 'Open-Source Web & Accessibility Contributor',
    titleHi: 'वेब व एक्सेसिबिलिटी योगदानकर्ता',
    commitmentEn: 'Flexible · Remote',
    commitmentHi: 'लचीला समय · रिमोट',
    compensationEn: 'Volunteer / Community Role (Unpaid)',
    compensationHi: 'स्वैच्छिक / सामुदायिक भूमिका (अवैतनिक)',
    summaryEn:
      'Help keep jnvtimes.in ultra-fast on Indian mobile networks, maintain CSV import scripts, improve WCAG keyboard navigation, and protect Spark $0/month quotas.',
    summaryHi:
      'भारतीय मोबाइल नेटवर्क पर तेज़ लोडिंग, CSV इम्पोर्ट स्क्रिप्ट, एक्सेसिबिलिटी और Spark $0/माह सुरक्षा सुधारने में मदद करें।',
    requirementsEn: ['Next.js / TypeScript / Tailwind familiarity', 'Respect for zero-bloat Spark limits', 'Strong accessibility & print CSS care'],
    requirementsHi: ['Next.js / TypeScript / Tailwind की समझ', 'Spark प्लान सीमाओं का ध्यान', 'एक्सेसिबिलिटी व प्रिंट CSS सुधार'],
    askPromptEn: 'How does JNV Times stay fast on Indian mobile networks?',
    askPromptHi: 'JNV Times भारतीय मोबाइल नेटवर्क पर इतना तेज़ कैसे चलता है?'
  }
];
