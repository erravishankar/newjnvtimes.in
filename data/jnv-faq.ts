// File: /data/jnv-faq.ts
export interface JnvFaqItem {
  id: string;
  category: 'Admission' | 'Eligibility' | 'Campus Life' | 'Academics';
  categoryHi: string;
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
}

export const JNV_FAQS: JnvFaqItem[] = [
  {
    id: 'jnv-free-education',
    category: 'Campus Life',
    categoryHi: 'कैंपस जीवन',
    questionEn: 'Is education and hostel accommodation free at Jawahar Navodaya Vidyalaya?',
    questionHi: 'क्या जवाहर नवोदय विद्यालय में शिक्षा और छात्रावास निःशुल्क है?',
    answerEn: 'Yes. Education, boarding (hostel), lodging, uniforms, textbooks, and meals are provided free of cost. A nominal monthly fee (VVN) may apply only for certain categories in Classes 9–12 as per official NVS norms; SC/ST, girls, and BPL students are exempted.',
    answerHi: 'हाँ। शिक्षा, छात्रावास, भोजन, यूनिफॉर्म और किताबें निःशुल्क दी जाती हैं। कक्षा 9–12 के लिए NVS नियमों के अनुसार केवल कुछ श्रेणियों में न्यूनतम शुल्क लागू होता है; SC/ST, छात्राएं और BPL छात्र मुक्त हैं।'
  },
  {
    id: 'jnvst-classes',
    category: 'Admission',
    categoryHi: 'प्रवेश',
    questionEn: 'In which classes can students take admission to a JNV?',
    questionHi: 'छात्र नवोदय विद्यालय में किन कक्षाओं में प्रवेश ले सकते हैं?',
    answerEn: 'Primary entry is through the Jawahar Navodaya Vidyalaya Selection Test (JNVST) for Class 6. Lateral Entry Selection Tests (LEST) are also conducted for vacant seats in Class 9 and Class 11.',
    answerHi: 'मुख्य प्रवेश कक्षा 6 के लिए JNVST परीक्षा द्वारा होता है। इसके अलावा कक्षा 9 और कक्षा 11 में रिक्त सीटों के लिए लेटरल एंट्री परीक्षा आयोजित की जाती है।'
  },
  {
    id: 'jnv-rural-reservation',
    category: 'Eligibility',
    categoryHi: 'पात्रता',
    questionEn: 'What is the rural-to-urban reservation rule in JNV Class 6 admission?',
    questionHi: 'कक्षा 6 के प्रवेश में ग्रामीण और शहरी आरक्षण नियम क्या है?',
    answerEn: 'At least 75% of seats in a district are reserved for students from rural areas, while the remaining up to 25% are open to urban area candidates. To qualify as rural, a student must study in a rural-recognized school in Classes 3, 4, and 5.',
    answerHi: 'जिले की कम से कम 75% सीटें ग्रामीण क्षेत्र के छात्रों के लिए आरक्षित हैं, और शेष 25% शहरी छात्रों के लिए। ग्रामीण श्रेणी के लिए कक्षा 3, 4 और 5 की पढ़ाई ग्रामीण स्कूल से होनी चाहिए।'
  },
  {
    id: 'jnv-migration-scheme',
    category: 'Campus Life',
    categoryHi: 'कैंपस जीवन',
    questionEn: 'What is the JNV Migration Scheme in Class 9?',
    questionHi: 'कक्षा 9 में नवोदय की माइग्रेशन योजना क्या है?',
    answerEn: 'Under the national integration Migration Scheme, up to 30% of Class 9 students from one linguistic region spend one academic year in a linked JNV in a different linguistic region (for example, Hindi belt to non-Hindi belt and vice versa).',
    answerHi: 'राष्ट्रीय एकीकरण के लिए कक्षा 9 के लगभग 30% छात्रों को एक शैक्षणिक वर्ष के लिए दूसरे भाषी क्षेत्र के नवोदय विद्यालय में पढ़ने भेजा जाता है।'
  },
  {
    id: 'jnv-cbse-board',
    category: 'Academics',
    categoryHi: 'शिक्षा',
    questionEn: 'Which board are Jawahar Navodaya Vidyalayas affiliated with?',
    questionHi: 'जवाहर नवोदय विद्यालय किस बोर्ड से संबद्ध होते हैं?',
    answerEn: 'All JNVs across India are co-educational, fully residential schools affiliated with the Central Board of Secondary Education (CBSE).',
    answerHi: 'भारत के सभी जवाहर नवोदय विद्यालय केंद्रीय माध्यमिक शिक्षा बोर्ड (CBSE) से संबद्ध सह-शिक्षा आवासीय विद्यालय हैं।'
  },
  {
    id: 'jnv-house-system',
    category: 'Campus Life',
    categoryHi: 'कैंपस जीवन',
    questionEn: 'What are the four houses in a JNV hostel?',
    questionHi: 'नवोदय विद्यालय के छात्रावास में चार सदन कौन से होते हैं?',
    answerEn: 'Every JNV follows a four-house system: Aravalli (Blue), Nilgiri (Green), Shivalik (Red), and Udaigiri (Yellow). Students compete in academics, sports, debates, and cultural activities as part of their house.',
    answerHi: 'हर नवोदय विद्यालय में चार सदन होते हैं: अरावली (नीला), नीलगिरि (हरा), शिवालिक (लाल), और उदयगिरि (पीला)।'
  }
];
