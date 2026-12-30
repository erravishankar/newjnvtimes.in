/* ==========================================================================
   Dakshana Foundation — Independent Informational Ecosystem Guide
   - NOT an official or commercial partnership claim with jnvtimes.in.
   - Zero fabricated dates, cutoffs, phone numbers, or personal addresses.
   - Official Dakshana / NVS notifications always govern exact dates & rules.
   ========================================================================== */

export interface PartnerOverviewCard {
  id: 'what' | 'why' | 'who' | 'where' | 'when' | 'how';
  labelEn: string;
  labelHi: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
}

export interface PartnerBenefit {
  id: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

export interface PartnerFaq {
  id: string;
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
}

export const DAKSHANA_OFFICIAL_URL = 'https://www.dakshana.org/';

export const DAKSHANA_OVERVIEW: PartnerOverviewCard[] = [
  {
    id: 'what',
    labelEn: 'WHAT',
    labelHi: 'क्या है',
    titleEn: 'What is Dakshana Foundation?',
    titleHi: 'दक्षिणा फाउंडेशन क्या है?',
    bodyEn:
      'Dakshana Foundation is a philanthropic organization that supports meritorious students from economically disadvantaged backgrounds—especially Jawahar Navodaya Vidyalaya (JNV) scholars—with free residential coaching for competitive exams such as IIT-JEE and NEET.',
    bodyHi:
      'दक्षिणा फाउंडेशन एक परोपकारी संस्थान है जो आर्थिक रूप से कमजोर लेकिन मेधावी विद्यार्थियों—विशेषकर जवाहर नवोदय विद्यालय (JNV) के छात्रों—को IIT-JEE व NEET जैसी प्रतियोगी परीक्षाओं की निःशुल्क आवासीय कोचिंग उपलब्ध कराता है।'
  },
  {
    id: 'why',
    labelEn: 'WHY',
    labelHi: 'क्यों महत्वपूर्ण',
    titleEn: 'Why do Navodayans aspire to it?',
    titleHi: 'नवोदयन छात्र इसे क्यों चुनते हैं?',
    bodyEn:
      'It bridges the gap between rural schooling and premier engineering/medical institutes by offering structured mentorship, curated test series, and a focused peer environment without charging tuition or hostel fees.',
    bodyHi:
      'यह ग्रामीण विद्यालयी शिक्षा और देश के शीर्ष इंजीनियरिंग/मेडिकल संस्थानों के बीच की दूरी को पाटता है—बिना किसी ट्यूशन या छात्रावास शुल्क के समर्पित मार्गदर्शन, टेस्ट सीरीज़ और अध्ययन वातावरण प्रदान करके।'
  },
  {
    id: 'who',
    labelEn: 'WHO',
    labelHi: 'कौन पात्र है',
    titleEn: 'Who can apply / appear?',
    titleHi: 'कौन आवेदन या परीक्षा दे सकता है?',
    bodyEn:
      'Traditionally, meritorious students studying in JNV Class 10 (for the 2-year program) and JNV Class 12 / droppers (for the 1-year program) who meet academic and family income guidelines specified in the official notification.',
    bodyHi:
      'आमतौर पर JNV कक्षा 10 के मेधावी छात्र (2-वर्षीय कार्यक्रम) और कक्षा 12 / ड्रॉपर छात्र (1-वर्षीय कार्यक्रम), जो आधिकारिक सूचना में निर्धारित शैक्षणिक और पारिवारिक आय मानदंड पूरा करते हैं।'
  },
  {
    id: 'where',
    labelEn: 'WHERE',
    labelHi: 'कहाँ संचालित',
    titleEn: 'Where are programs hosted?',
    titleHi: 'कार्यक्रम कहाँ आयोजित होते हैं?',
    bodyEn:
      'Coaching programs are hosted at Dakshana Valley (Pune) and designated JNV / Centre of Excellence (CoE) campuses across India as announced by Dakshana and NVS each academic cycle.',
    bodyHi:
      'ये कार्यक्रम दक्षिणा वैली (पुणे) और NVS व दक्षिणा द्वारा प्रत्येक सत्र में निर्धारित देशभर के चुनिंदा JNV / सेंटर ऑफ एक्सीलेंस (CoE) परिसरों में संचालित होते हैं।'
  },
  {
    id: 'when',
    labelEn: 'WHEN',
    labelHi: 'कब होता है',
    titleEn: 'When is selection conducted?',
    titleHi: 'चयन परीक्षा कब होती है?',
    bodyEn:
      'Selection timelines vary every year. Exact JDST (Jawahar Navodaya Vidyalaya Dakshana Selection Test) dates, admit cards, and result schedules are published solely in official Dakshana and NVS circulars—never rely on unofficial rumors.',
    bodyHi:
      'चयन की तिथियाँ हर वर्ष बदलती रहती हैं। JDST (दक्षिणा चयन परीक्षा) की सटीक तिथि, एडमिट कार्ड व परिणाम केवल आधिकारिक दक्षिणा व NVS सूचनाओं में प्रकाशित होते हैं।'
  },
  {
    id: 'how',
    labelEn: 'HOW',
    labelHi: 'कैसे चयन होता है',
    titleEn: 'How does selection work?',
    titleHi: 'चयन प्रक्रिया कैसे कार्य करती है?',
    bodyEn:
      'Eligible students are shortlisted based on official criteria (such as Class 10 board performance / school nomination) and invited to appear for JDST (typically testing Mathematics/Science/Aptitude), followed by document verification.',
    bodyHi:
      'पात्र छात्रों को आधिकारिक मानदंडों (जैसे कक्षा 10 के परिणाम / विद्यालय नामांकन) के आधार पर JDST (गणित/विज्ञान/अभिरुचि) परीक्षा हेतु बुलाया जाता है, जिसके बाद दस्तावेज़ सत्यापन होता है।'
  }
];

export const DAKSHANA_BENEFITS: PartnerBenefit[] = [
  {
    id: 'zero-fee',
    titleEn: '100% Free Coaching & Boarding',
    titleHi: 'पूर्णतः निःशुल्क कोचिंग व आवास',
    descEn:
      'Selected scholars typically receive tuition, study materials, test series, hostel accommodation, and meals free of cost under the scholarship program.',
    descHi:
      'चयनित छात्रों को छात्रवृत्ति के अंतर्गत कोचिंग, अध्ययन सामग्री, टेस्ट सीरीज़, छात्रावास और भोजन बिना शुल्क के प्रदान किए जाते हैं।'
  },
  {
    id: 'mentorship',
    titleEn: 'Structured JEE / NEET Mentorship',
    titleHi: 'व्यवस्थित JEE / NEET मार्गदर्शन',
    descEn:
      'Dedicated faculty, doubt-solving sessions, and regular full-syllabus mock exams build exam temperament and conceptual clarity.',
    descHi:
      'अनुभवी शिक्षक, डाउट-सॉल्विंग सत्र और नियमित मॉक टेस्ट अवधारणा स्पष्टता व परीक्षा आत्मविश्वास बढ़ाते हैं।'
  },
  {
    id: 'peer-community',
    titleEn: 'All-India Navodayan Peer Network',
    titleHi: 'अखिल भारतीय नवोदयन सहपाठी नेटवर्क',
    descEn:
      'Studying alongside top-performing peers from across India creates healthy academic momentum and lifelong alumni connections.',
    descHi:
      'देशभर के मेधावी साथियों के साथ पढ़ने से मजबूत शैक्षणिक प्रतिस्पर्धा और आजीवन पूर्व छात्र नेटवर्क बनता है।'
  },
  {
    id: 'official-transparency',
    titleEn: 'Verify Rules Directly at Source',
    titleHi: 'सटीक जानकारी सीधे आधिकारिक पोर्टल से',
    descEn:
      'Always cross-check income caps, eligibility windows, and application steps directly on dakshana.org and your JNV principal/school circular.',
    descHi:
      'आय सीमा, पात्रता और आवेदन चरणों की पुष्टि सदैव dakshana.org और अपने विद्यालय की आधिकारिक सूचना से करें।'
  }
];

export const DAKSHANA_FAQS: PartnerFaq[] = [
  {
    id: 'dakshana-affiliation',
    questionEn: 'Is jnvtimes.in officially partnered with Dakshana Foundation?',
    questionHi: 'क्या jnvtimes.in दक्षिणा फाउंडेशन का आधिकारिक साझेदार है?',
    answerEn:
      'No. This page is an independent informational ecosystem guide published by JNV Times to help Navodayans understand Dakshana opportunities. There is no official or commercial tie-up between jnvtimes.in and Dakshana Foundation.',
    answerHi:
      'नहीं। यह पेज JNV Times द्वारा नवोदय छात्रों की जानकारी के लिए तैयार एक स्वतंत्र मार्गदर्शिका है। jnvtimes.in और दक्षिणा फाउंडेशन के बीच कोई आधिकारिक या व्यावसायिक समझौता नहीं है।'
  },
  {
    id: 'dakshana-cutoffs',
    questionEn: 'Where can I check exact JDST dates, syllabus, and cutoffs?',
    questionHi: 'JDST की सटीक तिथियाँ, पाठ्यक्रम और कटऑफ कहाँ देखें?',
    answerEn:
      'Exact dates, eligibility rules, and cutoff marks change each cycle and are governed solely by official announcements on dakshana.org and Navodaya Vidyalaya Samiti (NVS) circulars.',
    answerHi:
      'सटीक तिथियाँ, पात्रता और कटऑफ हर सत्र में बदलते हैं और केवल dakshana.org व NVS के आधिकारिक परिपत्रों द्वारा निर्धारित होते हैं।'
  },
  {
    id: 'dakshana-fee',
    questionEn: 'Do selected scholars need to pay coaching fees?',
    questionHi: 'क्या चयनित छात्रों को कोचिंग शुल्क देना होता है?',
    answerEn:
      'Dakshana scholarships are designed to remove financial barriers for meritorious scholars from economically disadvantaged backgrounds. Review current terms directly on dakshana.org.',
    answerHi:
      'दक्षिणा छात्रवृत्ति का उद्देश्य आर्थिक रूप से कमजोर मेधावी छात्रों की वित्तीय बाधा दूर करना है। वर्तमान शर्तें सीधे dakshana.org पर देखें।'
  },
  {
    id: 'dakshana-non-jnv',
    questionEn: 'How can students start preparing early while in JNV?',
    questionHi: 'JNV में रहते हुए छात्र जल्दी तैयारी कैसे शुरू करें?',
    answerEn:
      'Build strong NCERT fundamentals in Mathematics and Science, practice timed objective problems regularly, maintain a mistake notebook, and use our free /jnvst-prep and /e-jnv tools.',
    answerHi:
      'गणित और विज्ञान में NCERT की मजबूत नींव बनाएँ, नियमित समयबद्ध अभ्यास करें, गलती नोटबुक रखें और हमारे निःशुल्क /jnvst-prep व /e-jnv साधनों का उपयोग करें।'
  }
];
