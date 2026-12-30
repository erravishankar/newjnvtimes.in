/* ==========================================================================
   Curated Official JNVST / NVS / NCERT / CBSE Resource Index
   (/data/jnv-resources.ts)
   - Every URL points strictly to a real official government education portal.
   - Zero fake Drive IDs, zero unverified third-party mirrors.
   - Zero Firestore read cost on /resources.
   ========================================================================== */

export interface CuratedResourceEntry {
  id: string;
  titleEn: string;
  titleHi: string;
  classLevel: '6th' | '9th' | '10th' | '11th' | '12th';
  subject: string;
  examType: 'JNVST' | 'CBSE' | 'NCERT';
  year: number;
  sourceLabel: string;
  url: string;
  isOfficial: true;
  descriptionEn: string;
  descriptionHi: string;
}

export const CURATED_RESOURCES: CuratedResourceEntry[] = [
  {
    id: 'official-nvs-class6-prospectus',
    titleEn: 'JNVST Class 6 Official Admission & Prospectus Portal',
    titleHi: 'JNVST कक्षा 6 आधिकारिक प्रवेश एवं प्रॉस्पेक्टस पोर्टल',
    classLevel: '6th',
    subject: 'Mental Ability',
    examType: 'JNVST',
    year: 2027,
    sourceLabel: 'Official NVS Portal',
    url: 'https://navodaya.gov.in/nvs/en/Admission-JNVST/JNVST-class/',
    isOfficial: true,
    descriptionEn: 'Official circulars, Class VI exam guidelines, prospectus PDFs, and registration links directly from NVS.',
    descriptionHi: 'NVS द्वारा जारी आधिकारिक सूचनाएँ, कक्षा 6 परीक्षा दिशानिर्देश, प्रॉस्पेक्टस PDF और आवेदन लिंक।'
  },
  {
    id: 'official-nvs-previous-papers-portal',
    titleEn: 'NVS Admission Notifications (Class 6, 9 & 11 Lateral Entry)',
    titleHi: 'NVS प्रवेश अधिसूचनाएँ (कक्षा 6, 9 और 11 लेटरल एंट्री)',
    classLevel: '9th',
    subject: 'General',
    examType: 'JNVST',
    year: 2027,
    sourceLabel: 'Official NVS Portal',
    url: 'https://navodaya.gov.in/nvs/en/Admission-JNVST/Admission-Notifications/',
    isOfficial: true,
    descriptionEn: 'Official portal for Class IX and Class XI lateral entry notifications, exam dates, and merit lists.',
    descriptionHi: 'कक्षा 9 और कक्षा 11 लेटरल एंट्री अधिसूचनाओं, परीक्षा तिथियों और मेरिट सूची का आधिकारिक पोर्टल।'
  },
  {
    id: 'official-ncert-class5-maths',
    titleEn: 'NCERT Class 5 Textbooks (Arithmetic & Language Base for JNVST)',
    titleHi: 'NCERT कक्षा 5 पाठ्यपुस्तकें (JNVST अंकगणित व भाषा आधार)',
    classLevel: '6th',
    subject: 'Mathematics',
    examType: 'NCERT',
    year: 2026,
    sourceLabel: 'NCERT Official',
    url: 'https://ncert.nic.in/textbook.php',
    isOfficial: true,
    descriptionEn: 'Download official NCERT Class V Maths, Hindi, and English textbooks free in PDF format.',
    descriptionHi: 'NCERT कक्षा 5 गणित, हिन्दी और अंग्रेज़ी पाठ्यपुस्तकें निःशुल्क PDF में डाउनलोड करें।'
  },
  {
    id: 'official-ncert-class8-maths-science',
    titleEn: 'NCERT Class 8 Maths & Science Textbooks (LEST Class 9 Base)',
    titleHi: 'NCERT कक्षा 8 गणित व विज्ञान पुस्तकें (LEST कक्षा 9 आधार)',
    classLevel: '9th',
    subject: 'Science',
    examType: 'NCERT',
    year: 2026,
    sourceLabel: 'NCERT Official',
    url: 'https://ncert.nic.in/textbook.php',
    isOfficial: true,
    descriptionEn: 'Official NCERT Class VIII books — covers the 70% Maths & Science core of the Class 9 Lateral Entry test.',
    descriptionHi: 'आधिकारिक NCERT कक्षा 8 पुस्तकें — कक्षा 9 लेटरल एंट्री के 70% गणित व विज्ञान पाठ्यक्रम का आधार।'
  },
  {
    id: 'official-ncert-exemplar',
    titleEn: 'NCERT Exemplar Problems (Class 6–12 Maths & Science)',
    titleHi: 'NCERT एक्ज़ेम्पलर प्रश्न (कक्षा 6–12 गणित व विज्ञान)',
    classLevel: '9th',
    subject: 'Mathematics',
    examType: 'NCERT',
    year: 2026,
    sourceLabel: 'NCERT Official',
    url: 'https://ncert.nic.in/exemplar-problems.php',
    isOfficial: true,
    descriptionEn: 'High-quality official objective and analytical practice sets for LEST and CBSE board excellence.',
    descriptionHi: 'LEST और CBSE बोर्ड तैयारी हेतु आधिकारिक वस्तुनिष्ठ व विश्लेषणात्मक अभ्यास प्रश्न।'
  },
  {
    id: 'official-cbse-class10-sqp',
    titleEn: 'CBSE Class 10 Official Sample Question Papers & Marking Scheme',
    titleHi: 'CBSE कक्षा 10 आधिकारिक सैंपल पेपर और मार्किंग स्कीम',
    classLevel: '10th',
    subject: 'Mathematics',
    examType: 'CBSE',
    year: 2027,
    sourceLabel: 'CBSE Academic',
    url: 'https://cbseacademic.nic.in/SQP_CLASSX_2024-25.html',
    isOfficial: true,
    descriptionEn: 'Official CBSE board sample papers and step-by-step marking schemes published by CBSE Academic.',
    descriptionHi: 'CBSE अकादमिक द्वारा प्रकाशित आधिकारिक बोर्ड सैंपल पेपर और चरणबद्ध मार्किंग स्कीम।'
  },
  {
    id: 'official-cbse-class12-sqp',
    titleEn: 'CBSE Class 12 Official Sample Question Papers & Marking Scheme',
    titleHi: 'CBSE कक्षा 12 आधिकारिक सैंपल पेपर और मार्किंग स्कीम',
    classLevel: '12th',
    subject: 'Physics',
    examType: 'CBSE',
    year: 2027,
    sourceLabel: 'CBSE Academic',
    url: 'https://cbseacademic.nic.in/SQP_CLASSXII_2024-25.html',
    isOfficial: true,
    descriptionEn: 'Official Class XII Physics, Chemistry, Maths, Biology, Commerce & Humanities board sample sets.',
    descriptionHi: 'कक्षा 12 भौतिकी, रसायन, गणित, जीवविज्ञान, वाणिज्य और मानविकी के आधिकारिक सैंपल पेपर।'
  },
  {
    id: 'official-cbse-question-bank',
    titleEn: 'CBSE Official Question Bank (Class 10 & 12 Competency Practice)',
    titleHi: 'CBSE आधिकारिक प्रश्न बैंक (कक्षा 10 व 12 दक्षता अभ्यास)',
    classLevel: '11th',
    subject: 'Science',
    examType: 'CBSE',
    year: 2026,
    sourceLabel: 'CBSE Academic',
    url: 'https://cbseacademic.nic.in/qbclass12.html',
    isOfficial: true,
    descriptionEn: 'Case-study and competency-based official question bank useful for Class XI–XII board prep.',
    descriptionHi: 'कक्षा 11–12 बोर्ड तैयारी के लिए केस-स्टडी और दक्षता आधारित आधिकारिक प्रश्न बैंक।'
  },
  {
    id: 'official-diksha-portal',
    titleEn: 'DIKSHA National Digital Learning Portal (Video Lessons & E-Content)',
    titleHi: 'दीक्षा (DIKSHA) राष्ट्रीय डिजिटल पोर्टल (वीडियो पाठ व ई-सामग्री)',
    classLevel: '6th',
    subject: 'Language',
    examType: 'NCERT',
    year: 2026,
    sourceLabel: 'DIKSHA (Govt. of India)',
    url: 'https://diksha.gov.in/',
    isOfficial: true,
    descriptionEn: 'Free Ministry of Education portal with interactive chapter-wise videos, worksheets, and multilingual content.',
    descriptionHi: 'शिक्षा मंत्रालय का निःशुल्क पोर्टल — अध्यायवार वीडियो, वर्कशीट और बहुभाषी अध्ययन सामग्री।'
  },
  {
    id: 'official-cbse-results-portal',
    titleEn: 'CBSE Official Results & Board Archive Portal',
    titleHi: 'CBSE आधिकारिक परिणाम एवं बोर्ड आर्काइव पोर्टल',
    classLevel: '12th',
    subject: 'General',
    examType: 'CBSE',
    year: 2026,
    sourceLabel: 'CBSE Official',
    url: 'https://www.cbse.gov.in/cbsenew/cbse.html',
    isOfficial: true,
    descriptionEn: 'Direct link to CBSE board announcements, circulars, date sheets, and official result links.',
    descriptionHi: 'CBSE बोर्ड घोषणाओं, परिपत्रों, डेटशीट और आधिकारिक परिणाम लिंक हेतु सीधा पोर्टल।'
  }
];
