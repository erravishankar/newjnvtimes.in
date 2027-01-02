// File: /data/jnv-faq.ts
export type JnvFaqCategory =
  | 'Admission'
  | 'Eligibility'
  | 'Campus Life'
  | 'Academics'
  | 'Courses & Payments'
  | 'Portal & Tools';

export interface JnvFaqItem {
  id: string;
  category: JnvFaqCategory;
  categoryHi: string;
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
}

export const JNV_FAQS: JnvFaqItem[] = [
  // =========================================================================
  // 1. ADMISSION & JNVST
  // =========================================================================
  {
    id: 'jnvst-classes',
    category: 'Admission',
    categoryHi: 'प्रवेश',
    questionEn: 'In which classes can students take admission to a Jawahar Navodaya Vidyalaya?',
    questionHi: 'छात्र जवाहर नवोदय विद्यालय में किन कक्षाओं में प्रवेश ले सकते हैं?',
    answerEn:
      'Primary entry is through the Jawahar Navodaya Vidyalaya Selection Test (JNVST) for Class 6. Lateral Entry Selection Tests (LEST) are also conducted against vacant seats in Class 9 and Class 11.',
    answerHi:
      'मुख्य प्रवेश कक्षा 6 के लिए JNVST परीक्षा द्वारा होता है। इसके अलावा कक्षा 9 और कक्षा 11 में रिक्त सीटों के लिए लेटरल एंट्री चयन परीक्षा (LEST) आयोजित की जाती है।'
  },
  {
    id: 'jnvst-class6-pattern',
    category: 'Admission',
    categoryHi: 'प्रवेश',
    questionEn: 'What is the exam pattern and marking scheme for JNVST Class 6?',
    questionHi: 'JNVST कक्षा 6 की परीक्षा का पैटर्न और अंकन योजना क्या है?',
    answerEn:
      'JNVST Class 6 is a 2-hour (120-minute) offline OMR exam with 80 objective questions for 100 marks: Mental Ability Test (40 Qs, 50 marks), Arithmetic Test (20 Qs, 25 marks), and Language Test (20 Qs, 25 marks). There is NO negative marking.',
    answerHi:
      'JNVST कक्षा 6 की परीक्षा 2 घंटे (120 मिनट) की ऑफलाइन OMR परीक्षा होती है, जिसमें 100 अंकों के 80 प्रश्न होते हैं: मानसिक योग्यता (40 प्रश्न, 50 अंक), अंकगणित (20 प्रश्न, 25 अंक) और भाषा (20 प्रश्न, 25 अंक)। इसमें कोई नेगेटिव मार्किंग नहीं होती।'
  },
  {
    id: 'jnvst-class9-pattern',
    category: 'Admission',
    categoryHi: 'प्रवेश',
    questionEn: 'What is the syllabus and pattern for JNVST Class 9 Lateral Entry?',
    questionHi: 'JNVST कक्षा 9 लेटरल एंट्री का सिलेबस और पैटर्न क्या है?',
    answerEn:
      'Class 9 LEST is a 2.5-hour (150-minute) exam of 100 objective questions for 100 marks based on Class 8 NCERT: Mathematics (35 marks), General Science (35 marks), English (15 marks), and Hindi (15 marks), with zero negative marking.',
    answerHi:
      'कक्षा 9 LEST 2.5 घंटे (150 मिनट) की परीक्षा है जिसमें कक्षा 8 NCERT स्तर के 100 प्रश्न (100 अंक) होते हैं: गणित (35 अंक), विज्ञान (35 अंक), अंग्रेजी (15 अंक) और हिंदी (15 अंक)। इसमें नेगेटिव मार्किंग नहीं है।'
  },
  {
    id: 'jnvst-class11-admission',
    category: 'Admission',
    categoryHi: 'प्रवेश',
    questionEn: 'How does admission to Class 11 in JNV work?',
    questionHi: 'नवोदय विद्यालय में कक्षा 11 में प्रवेश कैसे होता है?',
    answerEn:
      'Admission to vacant Class 11 seats is conducted through the NVS Class 11 Lateral Entry Selection Test covering Mental Ability, English, Science, Social Science, and Mathematics from Class 10 NCERT. Stream allocation (Science/Commerce/Humanities) depends on merit and district seat availability.',
    answerHi:
      'कक्षा 11 की रिक्त सीटों पर प्रवेश NVS लेटरल एंट्री परीक्षा द्वारा होता है, जिसमें कक्षा 10 NCERT स्तर के प्रश्न पूछे जाते हैं। संकाय (Science/Commerce/Humanities) मेरिट और उपलब्ध सीटों के आधार पर मिलता है।'
  },
  {
    id: 'jnvst-negative-marking',
    category: 'Admission',
    categoryHi: 'प्रवेश',
    questionEn: 'Is there any negative marking in JNVST?',
    questionHi: 'क्या JNVST परीक्षा में कोई नेगेटिव मार्किंग होती है?',
    answerEn:
      'No. There is zero negative marking in JNVST Class 6, Class 9, and Class 11 exams. Candidates should attempt all questions carefully on the OMR sheet.',
    answerHi:
      'नहीं। JNVST कक्षा 6, कक्षा 9 और कक्षा 11 की परीक्षा में कोई नेगेटिव मार्किंग नहीं होती। छात्रों को OMR शीट पर सभी प्रश्न हल करने चाहिए।'
  },
  {
    id: 'jnvst-documents-required',
    category: 'Admission',
    categoryHi: 'प्रवेश',
    questionEn: 'Which documents are required during JNV admission after selection?',
    questionHi: 'चयन के बाद नवोदय प्रवेश के समय कौन-से दस्तावेज़ आवश्यक होते हैं?',
    answerEn:
      'Key documents include: Date of Birth Certificate, Class 3–5 Study Certificate (counter-signed by BEO/DEO for rural quota), District Residence/Domicile Proof, Transfer Certificate (TC) from previous school, Caste/EWS/PwD certificate (if applicable), and passport-size photographs.',
    answerHi:
      'प्रमुख दस्तावेज़: जन्म तिथि प्रमाण पत्र, कक्षा 3–5 अध्ययन प्रमाण पत्र (ग्रामीण कोटा हेतु BEO/DEO द्वारा प्रतिहस्ताक्षरित), निवास प्रमाण पत्र, पिछली स्कूल का TC, जाति/EWS/दिव्यांग प्रमाण पत्र (यदि लागू हो) और पासपोर्ट साइज फोटो।'
  },
  {
    id: 'jnvst-official-portal',
    category: 'Admission',
    categoryHi: 'प्रवेश',
    questionEn: 'Where should I check official JNVST forms, admit cards, and results?',
    questionHi: 'आधिकारिक JNVST फॉर्म, एडमिट कार्ड और रिजल्ट कहाँ देखें?',
    answerEn:
      'All official JNVST notifications, registration portals, admit cards, and selection lists are published by Navodaya Vidyalaya Samiti on navodaya.gov.in and cbseitms.rcil.gov.in/nvs. You can also track updates on jnvtimes.in/updates.',
    answerHi:
      'सभी आधिकारिक सूचनाएं, आवेदन, एडमिट कार्ड और रिजल्ट नवोदय विद्यालय समिति की वेबसाइट navodaya.gov.in पर जारी होते हैं। आप jnvtimes.in/updates पर भी त्वरित अपडेट देख सकते हैं।'
  },

  // =========================================================================
  // 2. ELIGIBILITY & RESERVATION
  // =========================================================================
  {
    id: 'jnv-rural-reservation',
    category: 'Eligibility',
    categoryHi: 'पात्रता',
    questionEn: 'What is the rural-to-urban reservation rule in JNV Class 6 admission?',
    questionHi: 'कक्षा 6 के प्रवेश में ग्रामीण और शहरी आरक्षण नियम क्या है?',
    answerEn:
      'At least 75% of seats in a district are reserved for students from rural areas, while up to 25% are open to urban area candidates. To qualify as rural, a student must have studied Classes 3, 4, and 5 in a government or recognized school located in a rural area.',
    answerHi:
      'जिले की कम से कम 75% सीटें ग्रामीण क्षेत्र के छात्रों के लिए आरक्षित हैं, और शेष 25% शहरी छात्रों के लिए। ग्रामीण श्रेणी के लिए कक्षा 3, 4 और 5 की पढ़ाई ग्रामीण क्षेत्र के मान्यता प्राप्त स्कूल से होनी चाहिए।'
  },
  {
    id: 'jnvst-district-domicile',
    category: 'Eligibility',
    categoryHi: 'पात्रता',
    questionEn: 'Can a student apply for JNVST in a different district from where they study?',
    questionHi: 'क्या छात्र किसी दूसरे जिले के नवोदय विद्यालय के लिए आवेदन कर सकता है?',
    answerEn:
      'No. For Class 6 JNVST, the candidate must be studying Class 5 in the same district where they are seeking admission, and parents/guardians must hold valid residence proof of that district.',
    answerHi:
      'नहीं। कक्षा 6 JNVST के लिए छात्र को उसी जिले के स्कूल में कक्षा 5 में अध्ययनरत होना चाहिए जहाँ वह प्रवेश चाहता है, और अभिभावक का उस जिले का निवास प्रमाण होना आवश्यक है।'
  },
  {
    id: 'jnvst-age-limit',
    category: 'Eligibility',
    categoryHi: 'पात्रता',
    questionEn: 'What is the age limit for JNVST Class 6 and Class 9?',
    questionHi: 'JNVST कक्षा 6 और कक्षा 9 के लिए आयु सीमा क्या है?',
    answerEn:
      'NVS specifies an exact birth-date window every admission cycle (typically 10–12 years for Class 6 and 13–15 years for Class 9 as of May 1 of the admission year). Use the free Eligibility Checker at jnvtimes.in/jnvst-prep/eligibility to verify instantly.',
    answerHi:
      'NVS हर सत्र के लिए सटीक जन्मतिथि सीमा जारी करता है (सामान्यतः कक्षा 6 के लिए 10–12 वर्ष और कक्षा 9 के लिए 13–15 वर्ष)। तुरंत जांच के लिए jnvtimes.in/jnvst-prep/eligibility का उपयोग करें।'
  },
  {
    id: 'jnvst-category-quota',
    category: 'Eligibility',
    categoryHi: 'पात्रता',
    questionEn: 'What are the SC, ST, OBC, Girls, and PwD reservation quotas in JNV?',
    questionHi: 'नवोदय विद्यालय में SC, ST, OBC, छात्राओं और दिव्यांगों का आरक्षण क्या है?',
    answerEn:
      'Seats are reserved for SC (minimum 15%) and ST (minimum 7.5%) in proportion to district population (capped at 50% combined), plus 27% for OBC (Central List), 1/3rd (33%) horizontal reservation for girls, and PwD reservation as per Government of India norms.',
    answerHi:
      'जिले की जनसंख्या के अनुपात में SC (न्यूनतम 15%) और ST (न्यूनतम 7.5%), केंद्र सूची के अनुसार OBC (27%), छात्राओं के लिए 1/3 (33%) और दिव्यांग छात्रों के लिए सरकारी नियमों के तहत आरक्षण लागू होता है।'
  },
  {
    id: 'jnvst-second-attempt',
    category: 'Eligibility',
    categoryHi: 'पात्रता',
    questionEn: 'Can a student appear for JNVST Class 6 more than once?',
    questionHi: 'क्या कोई छात्र JNVST कक्षा 6 की परीक्षा एक से अधिक बार दे सकता है?',
    answerEn:
      'No. Under NVS rules, a candidate is allowed to appear for the JNVST Class 6 selection test only once. Repeaters are disqualified during document verification.',
    answerHi:
      'नहीं। NVS नियमों के अनुसार कोई भी छात्र JNVST कक्षा 6 की परीक्षा में केवल एक बार ही शामिल हो सकता है।'
  },
  {
    id: 'jnvst-private-school',
    category: 'Eligibility',
    categoryHi: 'पात्रता',
    questionEn: 'Are private school students eligible for JNVST?',
    questionHi: 'क्या प्राइवेट स्कूल के छात्र JNVST के लिए पात्र हैं?',
    answerEn:
      'Yes, provided the private school is government-recognized and the student meets the district, age, and Class 3–5 continuous study criteria. Even one day in an urban school places the candidate in the Urban (25%) category.',
    answerHi:
      'हाँ, बशर्ते प्राइवेट स्कूल सरकारी मान्यता प्राप्त हो और छात्र आयु व जिले की शर्तें पूरी करता हो। यदि कक्षा 3–5 में एक दिन भी शहरी स्कूल में पढ़ाई हुई हो, तो छात्र शहरी (25%) श्रेणी में माना जाएगा।'
  },

  // =========================================================================
  // 3. CAMPUS & HOSTEL LIFE
  // =========================================================================
  {
    id: 'jnv-free-education',
    category: 'Campus Life',
    categoryHi: 'कैंपस जीवन',
    questionEn: 'Is education and hostel accommodation free at Jawahar Navodaya Vidyalaya?',
    questionHi: 'क्या जवाहर नवोदय विद्यालय में शिक्षा और छात्रावास निःशुल्क है?',
    answerEn:
      'Yes. Education, hostel lodging, meals, uniforms, textbooks, and stationery are provided free of cost. In Classes 9–12, a nominal Vidyalaya Vikas Nidhi (VVN ₹600/month; ₹1,500/month for wards of Govt employees) applies only to non-exempt categories—SC/ST, all girls, and BPL students are 100% exempt.',
    answerHi:
      'हाँ। शिक्षा, छात्रावास, भोजन, यूनिफॉर्म और किताबें निःशुल्क दी जाती हैं। कक्षा 9–12 में केवल गैर-छूट श्रेणी के छात्रों पर न्यूनतम VVN शुल्क (₹600/माह) लागू होता है; SC/ST, सभी छात्राएं और BPL छात्र पूर्णतः मुक्त हैं।'
  },
  {
    id: 'jnv-migration-scheme',
    category: 'Campus Life',
    categoryHi: 'कैंपस जीवन',
    questionEn: 'What is the JNV Migration Scheme in Class 9?',
    questionHi: 'कक्षा 9 में नवोदय की माइग्रेशन योजना क्या है?',
    answerEn:
      'Under NVS’s national integration Migration Scheme, up to 30% of Class 9 students from one linguistic region spend one academic year in a linked JNV in a different linguistic region (for example, Hindi-belt students visiting South/North-East India and vice versa).',
    answerHi:
      'राष्ट्रीय एकीकरण के लिए कक्षा 9 के लगभग 30% छात्रों को एक शैक्षणिक वर्ष के लिए दूसरे भाषी क्षेत्र के संबद्ध नवोदय विद्यालय में पढ़ने भेजा जाता है।'
  },
  {
    id: 'jnv-house-system',
    category: 'Campus Life',
    categoryHi: 'कैंपस जीवन',
    questionEn: 'What are the four houses in a JNV hostel?',
    questionHi: 'नवोदय विद्यालय के छात्रावास में चार सदन कौन से होते हैं?',
    answerEn:
      'Every JNV follows a four-house system: Aravalli (Blue), Nilgiri (Green), Shivalik (Red), and Udaigiri (Yellow), divided into Junior and Senior hostels. Students participate in sports, debates, and cultural events for their house.',
    answerHi:
      'हर नवोदय विद्यालय में चार सदन होते हैं: अरावली (नीला), नीलगिरि (हरा), शिवालिक (लाल), और उदयगिरि (पीला)। छात्र अपने सदन के लिए खेल, वाद-विवाद और सांस्कृतिक प्रतियोगिताओं में भाग लेते हैं।'
  },
  {
    id: 'jnv-daily-routine',
    category: 'Campus Life',
    categoryHi: 'कैंपस जीवन',
    questionEn: 'What is the daily routine and mess schedule at a JNV?',
    questionHi: 'नवोदय विद्यालय में दैनिक दिनचर्या और मेस का समय क्या होता है?',
    answerEn:
      'A typical JNV day starts around 5:30 AM with morning PT/yoga, breakfast, morning assembly & classes (8:00 AM–1:40 PM), lunch & rest, evening games (4:00–5:30 PM), supervised evening study (6:30–8:30 PM), dinner, and lights out by 10:00 PM.',
    answerHi:
      'नवोदय में दिन की शुरुआत सुबह 5:30 बजे PT/योग से होती है, फिर नाश्ता, कक्षाएं (8:00–1:40), दोपहर का भोजन, शाम के खेल (4:00–5:30), शाम की सुपरवाइज्ड स्टडी (6:30–8:30) और रात 10 बजे विश्राम होता है।'
  },
  {
    id: 'jnv-parents-visit-phones',
    category: 'Campus Life',
    categoryHi: 'कैंपस जीवन',
    questionEn: 'When can parents visit students, and are mobile phones allowed in hostels?',
    questionHi: 'माता-पिता बच्चों से कब मिल सकते हैं और क्या छात्रावास में मोबाइल फोन की अनुमति है?',
    answerEn:
      'Parents can visit on designated Sundays/second Saturdays as per the school calendar, and students go home during Summer, Autumn/Winter vacations. Personal mobile phones are generally not permitted inside junior/senior hostels to keep focus on academics.',
    answerHi:
      'अभिभावक विद्यालय कैलेंडर के अनुसार निर्धारित रविवार/द्वितीय शनिवार को मिल सकते हैं, और छात्र ग्रीष्म व शीतकालीन अवकाश में घर जाते हैं। छात्रावास में व्यक्तिगत मोबाइल फोन की अनुमति नहीं होती।'
  },
  {
    id: 'jnv-safety-medical',
    category: 'Campus Life',
    categoryHi: 'कैंपस जीवन',
    questionEn: 'What medical and safety facilities exist on JNV campuses?',
    questionHi: 'नवोदय कैंपस में चिकित्सा और सुरक्षा की क्या व्यवस्था होती है?',
    answerEn:
      'Every JNV has a dedicated resident Staff Nurse, MI Room (sick bay), regular doctor visits, separate boys’ and girls’ hostel complexes with 24×7 Housemasters/Matrons, and gated campus security.',
    answerHi:
      'प्रत्येक नवोदय में स्टाफ नर्स, मेडिकल रूम (MI Room), नियमित डॉक्टर विजिट, लड़कों व लड़कियों के लिए अलग सुरक्षित छात्रावास और 24×7 हाउसमास्टर/मैट्रन की निगरानी होती है।'
  },

  // =========================================================================
  // 4. ACADEMICS & COMPETITIVE PREP
  // =========================================================================
  {
    id: 'jnv-cbse-board',
    category: 'Academics',
    categoryHi: 'शिक्षा',
    questionEn: 'Which board are Jawahar Navodaya Vidyalayas affiliated with?',
    questionHi: 'जवाहर नवोदय विद्यालय किस बोर्ड से संबद्ध होते हैं?',
    answerEn:
      'All JNVs across India are co-educational, fully residential schools affiliated with the Central Board of Secondary Education (CBSE).',
    answerHi:
      'भारत के सभी जवाहर नवोदय विद्यालय केंद्रीय माध्यमिक शिक्षा बोर्ड (CBSE) से संबद्ध सह-शिक्षा आवासीय विद्यालय हैं।'
  },
  {
    id: 'jnv-medium-instruction',
    category: 'Academics',
    categoryHi: 'शिक्षा',
    questionEn: 'What is the medium of instruction in JNV?',
    questionHi: 'नवोदय विद्यालय में पढ़ाई का माध्यम क्या होता है?',
    answerEn:
      'Up to Class 8, instruction is in the regional language/mother tongue or Hindi/English under the Three-Language Formula. From Class 9 onwards, Science and Mathematics are taught in English, while Social Science is taught in Hindi/English.',
    answerHi:
      'कक्षा 8 तक पढ़ाई मातृभाषा/क्षेत्रीय भाषा या हिंदी/अंग्रेजी में होती है। कक्षा 9 से गणित और विज्ञान की पढ़ाई मुख्यतः अंग्रेजी माध्यम में होती है।'
  },
  {
    id: 'jnv-streams-class11',
    category: 'Academics',
    categoryHi: 'शिक्षा',
    questionEn: 'Which streams are offered in Classes 11 and 12?',
    questionHi: 'कक्षा 11 और 12 में कौन-कौन से संकाय (Streams) उपलब्ध हैं?',
    answerEn:
      'Most JNVs offer Science (PCM & PCB), and many also offer Commerce and Humanities depending on the school’s sanctioned streams.',
    answerHi:
      'अधिकांश नवोदय विद्यालयों में विज्ञान (PCM व PCB) उपलब्ध है, तथा कई विद्यालयों में वाणिज्य (Commerce) और कला (Humanities) संकाय भी संचालित होते हैं।'
  },
  {
    id: 'jnv-dakshana-coaching',
    category: 'Academics',
    categoryHi: 'शिक्षा',
    questionEn: 'How do JNV students get free JEE / NEET coaching via Dakshana or NVS CoE?',
    questionHi: 'नवोदय छात्रों को दक्षणा (Dakshana) या NVS CoE से मुफ्त JEE/NEET कोचिंग कैसे मिलती है?',
    answerEn:
      'Meritorious JNV students in Class 10 and Class 12 can appear for Dakshana’s selection tests (JDST / NCST) or NVS Centre of Excellence (CoE) exams for 100% free residential JEE & NEET coaching. Read our full guide at jnvtimes.in/partners/dakshana.',
    answerHi:
      'कक्षा 10 और 12 के मेधावी छात्र दक्षणा चयन परीक्षा (JDST / NCST) या NVS CoE परीक्षा के माध्यम से 100% निःशुल्क आवासीय JEE व NEET कोचिंग प्राप्त कर सकते हैं। विस्तृत जानकारी jnvtimes.in/partners/dakshana पर देखें।'
  },
  {
    id: 'jnv-transfer-tc',
    category: 'Academics',
    categoryHi: 'शिक्षा',
    questionEn: 'Can a student transfer from one JNV to another JNV?',
    questionHi: 'क्या छात्र एक नवोदय विद्यालय से दूसरे नवोदय विद्यालय में स्थानांतरण (Transfer) ले सकता है?',
    answerEn:
      'Inter-JNV transfers are generally restricted except in special cases such as Class 9 Migration, medical emergencies, or parental transfer of central/state government employees, subject to NVS Regional Office approval and seat availability.',
    answerHi:
      'सामान्यतः अंतर-नवोदय स्थानांतरण सीमित है, केवल कक्षा 9 माइग्रेशन, गंभीर चिकित्सा कारण या सरकारी कर्मचारी अभिभावक के ट्रांसफर जैसी विशेष परिस्थितियों में NVS क्षेत्रीय कार्यालय की स्वीकृति से संभव है।'
  },

  // =========================================================================
  // 5. COURSES, PAYMENTS, ORDERS & REFUNDS
  // =========================================================================
  {
    id: 'course-how-to-buy',
    category: 'Courses & Payments',
    categoryHi: 'कोर्स व भुगतान',
    questionEn: 'How do I purchase a course on jnvtimes.in and access lessons?',
    questionHi: 'jnvtimes.in पर कोर्स कैसे खरीदें और पाठ कैसे देखें?',
    answerEn:
      'Browse courses at jnvtimes.in/courses, click "Buy Now" (or "Add to Cart" → "Proceed to Checkout"), sign in at /login, enter your name, email, and 10-digit phone number, and pay securely via PayU. Once paid, your course unlocks immediately under /my-courses.',
    answerHi:
      'jnvtimes.in/courses पर जाएं, "Buy Now" या "Add to Cart" चुनें, /login पर साइन इन करें, विवरण भरें और PayU से भुगतान करें। सफल भुगतान के तुरंत बाद कोर्स /my-courses में खुल जाता है।'
  },
  {
    id: 'payment-methods-payu',
    category: 'Courses & Payments',
    categoryHi: 'कोर्स व भुगतान',
    questionEn: 'Which payment methods are accepted on jnvtimes.in?',
    questionHi: 'jnvtimes.in पर कौन-कौन से भुगतान माध्यम स्वीकार किए जाते हैं?',
    answerEn:
      'All payments are processed via PayU with SHA-512 server verification, supporting UPI (GPay, PhonePe, Paytm, BHIM), Debit/Credit Cards, NetBanking, and Wallets.',
    answerHi:
      'सभी भुगतान PayU के माध्यम से SHA-512 सुरक्षा के साथ प्रोसेस होते हैं। आप UPI (GPay, PhonePe, Paytm), डेबिट/क्रेडिट कार्ड और नेटबैंकिंग से भुगतान कर सकते हैं।'
  },
  {
    id: 'coupon-apply-help',
    category: 'Courses & Payments',
    categoryHi: 'कोर्स व भुगतान',
    questionEn: 'How do I apply a promo or coupon code at checkout?',
    questionHi: 'चेकआउट पर कूपन कोड कैसे लागू करें?',
    answerEn:
      'On the checkout page, enter your coupon code in the Promo/Coupon field and click "Apply". The discount and final payable amount are verified live on our server before you redirect to PayU.',
    answerHi:
      'चेकआउट पेज पर कूपन कोड दर्ज करके "Apply" बटन दबाएं। PayU पर जाने से पहले ही सर्वर पर छूट और अंतिम राशि की पुष्टि हो जाती है।'
  },
  {
    id: 'free-courses-enroll',
    category: 'Courses & Payments',
    categoryHi: 'कोर्स व भुगतान',
    questionEn: 'Are there free courses available without payment?',
    questionHi: 'क्या बिना भुगतान के मुफ्त कोर्स भी उपलब्ध हैं?',
    answerEn:
      'Yes! Courses priced at ₹0 (such as the NEET UG & JEE Main Roadmap Starter) have an "Enroll Free" button. Sign in and click "Enroll Free" to unlock instant access in /my-courses with zero payment.',
    answerHi:
      'हाँ! ₹0 वाले कोर्स (जैसे NEET UG & JEE Main Roadmap Starter) पर "Enroll Free" क्लिक करके आप बिना किसी भुगतान के तुरंत /my-courses में पढ़ाई शुरू कर सकते हैं।'
  },
  {
    id: 'orders-receipts-download',
    category: 'Courses & Payments',
    categoryHi: 'कोर्स व भुगतान',
    questionEn: 'Where can I view my order history and download payment receipts?',
    questionHi: 'मैं अपने ऑर्डर का इतिहास और भुगतान रसीद कहाँ से डाउनलोड कर सकता हूँ?',
    answerEn:
      'Sign in and visit jnvtimes.in/orders to view every transaction, payment status (Paid, Pending, Failed, Refunded), PayU Reference ID, and print or download your receipt.',
    answerHi:
      'साइन इन करने के बाद jnvtimes.in/orders पर जाकर आप अपने सभी ऑर्डर, स्टेटस, PayU रेफरेंस ID देख सकते हैं और रसीद प्रिंट या डाउनलोड कर सकते हैं।'
  },
  {
    id: 'refund-failed-payment',
    category: 'Courses & Payments',
    categoryHi: 'कोर्स व भुगतान',
    questionEn: 'What happens if my money is debited but the payment shows Failed or Pending?',
    questionHi: 'यदि खाते से पैसे कट जाएं लेकिन पेमेंट Failed या Pending दिखे तो क्या करें?',
    answerEn:
      'Do not worry—failed/unconfirmed debits are automatically reconciled via PayU webhooks or refunded by your bank within 5–7 working days. Note your Transaction ID (JNV...) from /orders and reach out via jnvtimes.in/contact if it remains pending after 24 hours.',
    answerHi:
      'चिंता न करें—असफल या अधूरे ट्रांजेक्शन की राशि 5–7 कार्यदिवसों में आपके बैंक खाते में स्वतः वापस आ जाती है। 24 घंटे बाद भी समस्या रहे तो /orders से अपनी Transaction ID लेकर jnvtimes.in/contact पर संपर्क करें।'
  },

  // =========================================================================
  // 6. PORTAL, TOOLS & COMMUNITY
  // =========================================================================
  {
    id: 'portal-free-tools',
    category: 'Portal & Tools',
    categoryHi: 'पोर्टल व टूल्स',
    questionEn: 'What free JNVST preparation tools does jnvtimes.in provide?',
    questionHi: 'jnvtimes.in पर कौन-कौन से मुफ्त तैयारी टूल्स उपलब्ध हैं?',
    answerEn:
      'We provide a free JNVST Eligibility Checker, Interactive OMR Practice Simulator, Cutoff Checker, 652+ JNV School Directory, Daily Quiz, Study Progress Tracker, and Navo AI study assistant.',
    answerHi:
      'हम मुफ्त JNVST पात्रता जांच टूल, OMR प्रैक्टिस सिम्युलेटर, कटऑफ चेकर, 652+ नवोदय स्कूल डायरेक्टरी, डेली क्विज़, स्टडी प्रोग्रेस ट्रैकर और Navo AI सहायक प्रदान करते हैं।'
  },
  {
    id: 'portal-community-hubs',
    category: 'Portal & Tools',
    categoryHi: 'पोर्टल व टूल्स',
    questionEn: 'How do the Student, Teacher, and Alumni portals work?',
    questionHi: 'स्टूडेंट, टीचर और एलुमनाई पोर्टल कैसे काम करते हैं?',
    answerEn:
      'Students (/student) can track exam roadmap milestones and daily targets; Teachers (/teacher) can submit and browse lesson plans & PYQs; Alumni (/alumni) can register for the verified batch directory and mentor juniors.',
    answerHi:
      'छात्र (/student) अपनी तैयारी व लक्ष्य ट्रैक कर सकते हैं; शिक्षक (/teacher) नोट्स व लेसन प्लान साझा कर सकते हैं; और पूर्व छात्र (/alumni) मेंटरशिप व बैच डायरेक्टरी से जुड़ सकते हैं।'
  },
  {
    id: 'portal-alerts-subscribe',
    category: 'Portal & Tools',
    categoryHi: 'पोर्टल व टूल्स',
    questionEn: 'How can I get instant alerts for JNVST forms, admit cards, and results?',
    questionHi: 'JNVST फॉर्म, एडमिट कार्ड और रिजल्ट के तुरंत अलर्ट कैसे पाएं?',
    answerEn:
      'Visit jnvtimes.in/alerts to enable free browser push notifications, join our official WhatsApp Channel, or subscribe to the weekly digest—no paid subscription required.',
    answerHi:
      'jnvtimes.in/alerts पर जाकर आप मुफ्त वेब पुश नोटिफिकेशन, आधिकारिक व्हाट्सएप चैनल या साप्ताहिक ईमेल अपडेट से जुड़ सकते हैं।'
  },
  {
    id: 'portal-affiliate-program',
    category: 'Portal & Tools',
    categoryHi: 'पोर्टल व टूल्स',
    questionEn: 'How does the JNV Times Affiliate Program work?',
    questionHi: 'JNV Times एफिलिएट प्रोग्राम कैसे काम करता है?',
    answerEn:
      'Educators, YouTubers, and Navodayans can apply at jnvtimes.in/affiliate to get a unique ?ref=CODE link with a 30-day attribution window and earn 15%–25% commission on verified course enrollments via UPI payouts.',
    answerHi:
      'शिक्षक, कंटेंट क्रिएटर और नवोदयन jnvtimes.in/affiliate पर आवेदन करके अपना ?ref=CODE लिंक प्राप्त कर सकते हैं और सत्यापित कोर्स बिक्री पर 15%–25% कमीशन UPI द्वारा कमा सकते हैं।'
  },
  {
    id: 'portal-official-disclaimer',
    category: 'Portal & Tools',
    categoryHi: 'पोर्टल व टूल्स',
    questionEn: 'Is jnvtimes.in an official website of Navodaya Vidyalaya Samiti (NVS)?',
    questionHi: 'क्या jnvtimes.in नवोदय विद्यालय समिति (NVS) की आधिकारिक वेबसाइट है?',
    answerEn:
      'No. JNV Times (jnvtimes.in) is an independent EdTech and community portal built for Navodayans and JNVST aspirants. Always verify official circulars and forms on navodaya.gov.in.',
    answerHi:
      'नहीं। JNV Times (jnvtimes.in) नवोदय छात्रों और अभ्यर्थियों के लिए एक स्वतंत्र शैक्षिक व सामुदायिक पोर्टल है। आधिकारिक सूचनाओं की पुष्टि हमेशा navodaya.gov.in पर करें।'
  }
];
