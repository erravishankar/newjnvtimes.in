/* ==========================================================================
   Centralized Bilingual Content & Translation Dictionary (/data/translations.ts)
   - Instant EN | HI switching with zero page reloads and zero Firestore reads.
   - Powers Navigation, Footer, Home, FAQ Hub, Campus Life, and core UI labels.
   ========================================================================== */

export type Locale = 'en' | 'hi';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface FaqEntry {
  id: string;
  category: 'admissions' | 'quota' | 'campus' | 'records';
  categoryLabel: BilingualText;
  q: BilingualText;
  a: BilingualText;
}

export interface HouseEntry {
  name: BilingualText;
  color: string;
  accent: string;
  tagline: BilingualText;
  desc: BilingualText;
}

export const UI_STRINGS: Record<Locale, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.updates': 'Updates',
    'nav.resources': 'Resources',
    'nav.directory': 'Directory',
    'nav.tracker': 'Tracker',
    'nav.quiz': 'Quiz',
    'nav.alumni': 'Alumni',
    'nav.campus': 'Campus Life',
    'nav.faq': 'FAQ',
    'nav.contribute': 'Contribute',
    'footer.tagline':
      'Independent digital hub for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants across all 8 NVS regions.',
    'footer.explore': 'Explore',
    'footer.community': 'Community',
    'footer.trust': 'Trust & Feeds',
    'footer.about': 'About Us',
    'footer.contact': 'Contact',
    'footer.privacy': 'Privacy Policy',
    'footer.disclaimer': 'Disclaimer',
    'footer.terms': 'Terms of Use',
    'footer.copy':
      '© 2026 JNV Times (jnvtimes.in) · Independent platform, not officially affiliated with NVS, CBSE, or MoE.',
    'hero.badge': 'Independent Navodaya Hub · 8 NVS Regions · 650 JNVs',
    'hero.title.prefix': 'The Pulse of Every',
    'hero.title.accent': 'Navodayan',
    'hero.subtitle':
      'Fast JNVST updates, Class 6/9/11 syllabi, official PYQ portals, 650-school directory, daily quiz streaks, and alumni mentorship—built for Indian mobile networks.',
    'hero.search.placeholder': 'Search JNVs, notices, JNVST syllabus, or press ⌘K…',
    'hero.search.btn': 'Search',
    'hero.cta.tracker': 'Exam Tracker',
    'hero.cta.quiz': 'Daily Quiz',
    'hero.cta.resources': 'Syllabus & PYQs',
    'offline.title': 'You are offline',
    'offline.desc': 'Check your connection and retry to sync live JNVST notices and PYQ downloads.',
    'wa.title': 'Instant JNVST Alerts',
    'wa.subtitle': 'Join JNV Times WhatsApp Channel',
    'wa.join': 'Join',
    'drawer.title': 'Reading List',
    'drawer.empty': 'Save important notices, exam dates, and PYQs to access them quickly on your phone.',
    'drawer.clear': 'Clear Reading List',
    'error.badge': 'Something Went Wrong',
    'error.title': 'Unable to load this page',
    'error.desc': 'A temporary error occurred while fetching data. Please retry or return to the homepage.',
    'error.retry': 'Try Again',
    'error.home': 'Back to Home',
    'notfound.badge': '404 · Not Found',
    'notfound.title': 'Page not found',
    'notfound.desc': 'The JNV Times page you are looking for may have moved or the URL slug may be misspelled.'
  },
  hi: {
    'nav.home': 'होम',
    'nav.updates': 'अपडेट्स',
    'nav.resources': 'रिसोर्स',
    'nav.directory': 'डायरेक्टरी',
    'nav.tracker': 'ट्रैकर',
    'nav.quiz': 'क्विज़',
    'nav.alumni': 'पूर्व छात्र',
    'nav.campus': 'कैंपस जीवन',
    'nav.faq': 'सवाल-जवाब',
    'nav.contribute': 'योगदान',
    'footer.tagline':
      'सभी 8 NVS रीजन के जवाहर नवोदय विद्यालय छात्रों, पूर्व छात्रों, शिक्षकों और अभ्यर्थियों के लिए स्वतंत्र डिजिटल मंच।',
    'footer.explore': 'एक्सप्लोर करें',
    'footer.community': 'समुदाय',
    'footer.trust': 'विश्वास व फ़ीड्स',
    'footer.about': 'हमारे बारे में',
    'footer.contact': 'संपर्क करें',
    'footer.privacy': 'गोपनीयता नीति',
    'footer.disclaimer': 'अस्वीकरण',
    'footer.terms': 'उपयोग की शर्तें',
    'footer.copy':
      '© 2026 JNV Times (jnvtimes.in) · स्वतंत्र मंच, NVS, CBSE या शिक्षा मंत्रालय से आधिकारिक रूप से संबद्ध नहीं।',
    'hero.badge': 'स्वतंत्र नवोदय मंच · 8 NVS रीजन · 650 JNV विद्यालय',
    'hero.title.prefix': 'हर नवोदयन की',
    'hero.title.accent': 'धड़कन',
    'hero.subtitle':
      'तेज़ JNVST अपडेट्स, कक्षा 6/9/11 पाठ्यक्रम, आधिकारिक PYQ पोर्टल, 650 स्कूलों की डायरेक्टरी, दैनिक क्विज़ और पूर्व छात्र मार्गदर्शन।',
    'hero.search.placeholder': 'JNV स्कूल, नोटिस, JNVST सिलेबस खोजें या ⌘K दबाएँ…',
    'hero.search.btn': 'खोजें',
    'hero.cta.tracker': 'एग्ज़ाम ट्रैकर',
    'hero.cta.quiz': 'दैनिक क्विज़',
    'hero.cta.resources': 'सिलेबस व PYQ',
    'offline.title': 'आप ऑफ़लाइन हैं',
    'offline.desc': 'लाइव JNVST नोटिस और PYQ डाउनलोड के लिए इंटरनेट कनेक्शन जांचकर पुनः प्रयास करें।',
    'wa.title': 'तुरंत JNVST अलर्ट',
    'wa.subtitle': 'JNV Times WhatsApp चैनल से जुड़ें',
    'wa.join': 'जुड़ें',
    'drawer.title': 'रीडिंग लिस्ट',
    'drawer.empty': 'अपने फ़ोन पर तुरंत देखने के लिए महत्वपूर्ण नोटिस, परीक्षा तिथियाँ और PYQ सेव करें।',
    'drawer.clear': 'रीडिंग लिस्ट साफ़ करें',
    'error.badge': 'कुछ त्रुटि हुई',
    'error.title': 'यह पेज लोड नहीं हो सका',
    'error.desc': 'डेटा प्राप्त करते समय अस्थायी समस्या आई। कृपया पुनः प्रयास करें या होमपेज पर लौटें।',
    'error.retry': 'पुनः प्रयास करें',
    'error.home': 'होम पर वापस जाएँ',
    'notfound.badge': '404 · पेज नहीं मिला',
    'notfound.title': 'पेज उपलब्ध नहीं है',
    'notfound.desc': 'आप जिस JNV Times पेज को खोज रहे हैं वह शायद हटाया या बदला जा चुका है।'
  }
};

export const JNV_FAQS: FaqEntry[] = [
  {
    id: 'faq-jnvst-class6',
    category: 'admissions',
    categoryLabel: { en: 'Admissions', hi: 'प्रवेश' },
    q: {
      en: 'Who is eligible to apply for JNVST Class 6 admission?',
      hi: 'JNVST कक्षा 6 प्रवेश के लिए कौन आवेदन कर सकता है?'
    },
    a: {
      en: 'A candidate must be studying in Class V in a government or recognized school in the same district where admission is sought, and must fall within the Date of Birth window specified in the annual NVS prospectus on navodaya.gov.in. Use our /tracker tool for an instant check.',
      hi: 'अभ्यर्थी उसी जिले के सरकारी या मान्यता प्राप्त विद्यालय में कक्षा 5 में अध्ययनरत होना चाहिए जहाँ प्रवेश लेना है, और उसे navodaya.gov.in के वार्षिक प्रॉस्पेक्टस में निर्धारित जन्मतिथि विंडो के भीतर होना चाहिए।'
    }
  },
  {
    id: 'faq-jnvst-lateral',
    category: 'admissions',
    categoryLabel: { en: 'Admissions', hi: 'प्रवेश' },
    q: {
      en: 'How do Class 9 and Class 11 Lateral Entry admissions work?',
      hi: 'कक्षा 9 और कक्षा 11 लेटरल एंट्री प्रवेश कैसे होता है?'
    },
    a: {
      en: 'Lateral Entry fills vacant hostel seats district-by-district. Class 9 (LEST) is a 100-mark OMR test (Maths 35, Science 35, English 15, Hindi 15), while Class 11 selection evaluates vacant stream seats (Science, Commerce, Humanities) based on annual NVS notices.',
      hi: 'लेटरल एंट्री जिलेवार रिक्त आवासीय सीटों को भरती है। कक्षा 9 (LEST) 100 अंकों की OMR परीक्षा है (गणित 35, विज्ञान 35, अंग्रेज़ी 15, हिन्दी 15), जबकि कक्षा 11 चयन वार्षिक NVS सूचना के अनुसार रिक्त स्ट्रीम सीटों पर होता है।'
    }
  },
  {
    id: 'faq-rural-quota',
    category: 'quota',
    categoryLabel: { en: 'Reservation & Quota', hi: 'आरक्षण व कोटा' },
    q: {
      en: 'What is the 75% rural reservation rule in Jawahar Navodaya Vidyalayas?',
      hi: 'जवाहर नवोदय विद्यालयों में 75% ग्रामीण आरक्षण नियम क्या है?'
    },
    a: {
      en: 'At least 75% of seats in a district are reserved for students who have studied Classes III, IV, and V in recognized schools located in rural areas. Up to 25% of seats are open to urban area candidates, alongside SC, ST, OBC (NCL), and Divyang reservations per central norms.',
      hi: 'जिले की न्यूनतम 75% सीटें उन छात्रों के लिए आरक्षित हैं जिन्होंने कक्षा 3, 4 और 5 ग्रामीण क्षेत्र के मान्यता प्राप्त विद्यालयों से उत्तीर्ण की हों। शेष अधिकतम 25% सीटें शहरी अभ्यर्थियों के लिए हैं, साथ ही SC, ST, OBC (NCL) व दिव्यांग आरक्षण लागू होता है।'
    }
  },
  {
    id: 'faq-negative-marking',
    category: 'admissions',
    categoryLabel: { en: 'Admissions', hi: 'प्रवेश' },
    q: {
      en: 'Is there negative marking in the JNVST Class 6 or Class 9 exam?',
      hi: 'क्या JNVST कक्षा 6 या कक्षा 9 परीक्षा में नेगेटिव मार्किंग होती है?'
    },
    a: {
      en: 'No. Both JNVST Class 6 (80 questions, 100 marks) and Class 9 LEST (100 questions, 100 marks) have no negative marking, so students should attempt every question carefully.',
      hi: 'नहीं। JNVST कक्षा 6 (80 प्रश्न, 100 अंक) और कक्षा 9 LEST (100 प्रश्न, 100 अंक) दोनों में कोई नेगेटिव मार्किंग नहीं होती, इसलिए छात्रों को सभी प्रश्न हल करने चाहिए।'
    }
  },
  {
    id: 'faq-fees-hostel',
    category: 'campus',
    categoryLabel: { en: 'Hostel & Fees', hi: 'हॉस्टल व शुल्क' },
    q: {
      en: 'Are education, hostel stay, and meals free at JNVs?',
      hi: 'क्या JNV में शिक्षा, हॉस्टल और भोजन निःशुल्क है?'
    },
    a: {
      en: 'Yes, education including boarding, lodging, uniforms, and textbooks is provided free of cost up to Class VIII. From Classes IX to XII, a nominal Vidyalaya Vikas Nidhi (VVN) fee applies only to non-exempt categories, while SC, ST, girls, and BPL families remain exempted per NVS rules.',
      hi: 'हाँ, कक्षा 8 तक शिक्षा, आवास, भोजन, यूनिफ़ॉर्म और पाठ्यपुस्तकें पूरी तरह निःशुल्क हैं। कक्षा 9 से 12 तक केवल गैर-छूट वाली श्रेणियों के लिए मामूली VVN शुल्क लागू होता है; SC, ST, बालिकाओं व BPL परिवारों को पूर्ण छूट मिलती है।'
    }
  },
  {
    id: 'faq-migration',
    category: 'campus',
    categoryLabel: { en: 'Campus Life', hi: 'कैंपस जीवन' },
    q: {
      en: 'What is the Class IX Migration Scheme in Navodaya Vidyalayas?',
      hi: 'नवोदय विद्यालयों में कक्षा 9 माइग्रेशन योजना क्या है?'
    },
    a: {
      en: 'Under the National Integration Migration Scheme, roughly 30% of Class IX students migrate for one academic year between a Hindi-speaking district JNV and a paired non-Hindi-speaking JNV across India, promoting linguistic harmony and cultural exchange.',
      hi: 'राष्ट्रीय एकता माइग्रेशन योजना के अंतर्गत लगभग 30% कक्षा 9 के छात्र एक शैक्षणिक वर्ष के लिए हिन्दी भाषी और अहिन्दी भाषी राज्य के पेयर JNV में स्थानांतरित होते हैं, जिससे भाषाई और सांस्कृतिक आदान-प्रदान बढ़ता है।'
    }
  },
  {
    id: 'faq-tc-docs',
    category: 'records',
    categoryLabel: { en: 'Documents & TC', hi: 'दस्तावेज़ व TC' },
    q: {
      en: 'When should we request a Transfer Certificate (TC) from the previous school?',
      hi: 'पिछले विद्यालय से स्थानांतरण प्रमाण पत्र (TC) कब लेना चाहिए?'
    },
    a: {
      en: 'Never withdraw your child or collect a TC before receiving provisional selection confirmation and completing original document verification at the allotted JNV. Check the printable checklist in /tracker before your appointment.',
      hi: 'अस्थायी चयन पुष्टि और आवंटित JNV में मूल दस्तावेज़ सत्यापन पूरा होने से पहले पिछले स्कूल से TC कभी न लें। सत्यापन से पहले /tracker की चेकलिस्ट देख लें।'
    }
  },
  {
    id: 'faq-official-portal',
    category: 'records',
    categoryLabel: { en: 'Verification', hi: 'सत्यापन' },
    q: {
      en: 'Is jnvtimes.in an official website of Navodaya Vidyalaya Samiti (NVS)?',
      hi: 'क्या jnvtimes.in नवोदय विद्यालय समिति (NVS) की आधिकारिक वेबसाइट है?'
    },
    a: {
      en: 'No. JNV Times (jnvtimes.in) is an independent educational portal created for students, parents, teachers, and alumni. Always verify final registration forms, admit cards, and result PDFs directly on https://navodaya.gov.in and https://www.cbse.gov.in.',
      hi: 'नहीं। JNV Times (jnvtimes.in) एक स्वतंत्र शैक्षणिक पोर्टल है। अंतिम आवेदन, प्रवेश पत्र और परिणाम की पुष्टि सदैव https://navodaya.gov.in और https://www.cbse.gov.in पर करें।'
    }
  }
];

export const JNV_HOUSES: HouseEntry[] = [
  {
    name: { en: 'Aravalli House', hi: 'अरावली हाउस' },
    color: '#00F0FF',
    accent: 'badge-new',
    tagline: { en: 'Resilience & Discipline', hi: 'दृढ़ता और अनुशासन' },
    desc: {
      en: 'Named after India’s oldest mountain range, known for steady morning PT spirit, quizzes, and inter-house athletics.',
      hi: 'भारत की सबसे प्राचीन पर्वत श्रृंखला के नाम पर — प्रातः पीटी, क्विज़ और एथलेटिक्स भावना के लिए प्रसिद्ध।'
    }
  },
  {
    name: { en: 'Nilgiri House', hi: 'नीलगिरि हाउस' },
    color: '#22C55E',
    accent: 'badge-verified',
    tagline: { en: 'Balance & Innovation', hi: 'संतुलन और नवाचार' },
    desc: {
      en: 'Inspired by the Blue Mountains, combining eco-club leadership, science exhibitions, and team sports camaraderie.',
      hi: 'नीलगिरि पर्वत से प्रेरित — इको-क्लब, विज्ञान प्रदर्शनी और खेल टीम भावना का संगम।'
    }
  },
  {
    name: { en: 'Shivalik House', hi: 'शिवालिक हाउस' },
    color: '#FFB020',
    accent: 'badge-amber',
    tagline: { en: 'Energy & Courage', hi: 'ऊर्जा और साहस' },
    desc: {
      en: 'Drawing strength from the Himalayan foothills, celebrating music, debates, NCC parades, and evening sports.',
      hi: 'हिमालय की तलहटी से प्रेरित — संगीत, वाद-विवाद, NCC परेड और खेल उत्साह का प्रतीक।'
    }
  },
  {
    name: { en: 'Udaigiri House', hi: 'उदयगिरि हाउस' },
    color: '#FF4D6D',
    accent: 'badge-urgent',
    tagline: { en: 'Rising Leadership', hi: 'उदयमान नेतृत्व' },
    desc: {
      en: 'Symbolizing the sunrise hills, nurturing cultural heritage, scouting values, and academic mentorship across junior and senior wings.',
      hi: 'सूर्योदय की पहाड़ियों का प्रतीक — सांस्कृतिक विरासत, स्काउटिंग और वरिष्ठ-कनिष्ठ मार्गदर्शन।'
    }
  }
];
