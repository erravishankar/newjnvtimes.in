// File: /data/jnv-syllabus.ts
export interface ExamSection {
  subjectEn: string;
  subjectHi: string;
  questions: number;
  marks: number;
  topicsEn: string[];
  topicsHi: string[];
}

export interface ExamPattern {
  id: 'class6' | 'class9';
  titleEn: string;
  titleHi: string;
  totalQuestions: number;
  totalMarks: number;
  durationMinutes: number;
  negativeMarkingEn: string;
  negativeMarkingHi: string;
  sections: ExamSection[];
}

export const JNVST_EXAM_PATTERNS: ExamPattern[] = [
  {
    id: 'class6',
    titleEn: 'JNVST Class 6 Selection Test',
    titleHi: 'JNVST कक्षा 6 चयन परीक्षा',
    totalQuestions: 80,
    totalMarks: 100,
    durationMinutes: 120,
    negativeMarkingEn: 'No negative marking',
    negativeMarkingHi: 'कोई नेगेटिव मार्किंग नहीं',
    sections: [
      {
        subjectEn: 'Mental Ability Test (MAT)',
        subjectHi: 'मानसिक योग्यता परीक्षण',
        questions: 40,
        marks: 50,
        topicsEn: [
          'Odd-Man Out',
          'Figure Matching',
          'Pattern Completion',
          'Figure Series Completion',
          'Analogy',
          'Geometrical Figure Completion',
          'Mirror Imaging',
          'Punched Hold Pattern (Folding/Unfolding)',
          'Space Visualization',
          'Embedded Figure'
        ],
        topicsHi: [
          'असंगत को अलग करना',
          'आकृति मिलान',
          'पैटर्न पूरा करना',
          'आकृति श्रृंखला पूर्ति',
          'सादृश्यता (Analogy)',
          'ज्यामितीय आकृति पूर्ति',
          'दर्पण प्रतिबिंब',
          'कागज मोड़ना और खोलना (पंचेड़ होल)',
          'स्थान दृश्यता (Space Visualization)',
          'छिपी हुई आकृति पहचानना'
        ]
      },
      {
        subjectEn: 'Arithmetic Test',
        subjectHi: 'अंकगणित परीक्षण',
        questions: 20,
        marks: 25,
        topicsEn: [
          'Number & Numeric System',
          'Four Fundamental Operations on Whole Numbers',
          'Factors and Multiples',
          'Decimals and Fundamental Operations',
          'Fractions & Conversion',
          'Measurement (Length, Mass, Capacity, Time, Money)',
          'Simplification of Numerical Expressions',
          'Percentage and Applications',
          'Profit and Loss',
          'Simple Interest',
          'Perimeter, Area and Volume'
        ],
        topicsHi: [
          'संख्या और संख्या पद्धति',
          'पूर्ण संख्याओं पर चार आधारभूत संक्रियाएं',
          'गुणनखंड और गुणज',
          'दशमलव और आधारभूत संक्रियाएं',
          'भिन्न और उनका रूपांतरण',
          'मापन (लंबाई, द्रव्यमान, धारिता, समय, धन)',
          'संख्यात्मक व्यंजकों का सरलीकरण',
          'प्रतिशत और उसके अनुप्रयोग',
          'लाभ और हानि',
          'साधारण ब्याज',
          'परिमाप, क्षेत्रफल और आयतन'
        ]
      },
      {
        subjectEn: 'Language Test',
        subjectHi: 'भाषा परीक्षण',
        questions: 20,
        marks: 25,
        topicsEn: [
          '4 Unseen Reading Passages',
          '5 Questions per Passage (Comprehension & Vocabulary)',
          'Synonyms, Antonyms & Contextual Meaning'
        ],
        topicsHi: [
          '4 अपठित गद्यांश',
          'प्रत्येक गद्यांश पर 5 प्रश्न (समझ और शब्दावली)',
          'पर्यायवाची, विलोम और संदर्भगत अर्थ'
        ]
      }
    ]
  },
  {
    id: 'class9',
    titleEn: 'JNVST Class 9 Lateral Entry Test',
    titleHi: 'JNVST कक्षा 9 लेटरल एंट्री परीक्षा',
    totalQuestions: 100,
    totalMarks: 100,
    durationMinutes: 150,
    negativeMarkingEn: 'No negative marking',
    negativeMarkingHi: 'कोई नेगेटिव मार्किंग नहीं',
    sections: [
      {
        subjectEn: 'English',
        subjectHi: 'अंग्रेजी',
        questions: 15,
        marks: 15,
        topicsEn: [
          'Comprehension (Unseen Passage)',
          'Word & Sentence (Grammar)',
          'Tenses, Prepositions, Active/Passive & Reported Speech'
        ],
        topicsHi: [
          'अपठित गद्यांश',
          'शब्द और वाक्य (व्याकरण)',
          'काल (Tenses), पूर्वसर्ग, वाच्य और प्रत्यक्ष/अप्रत्यक्ष कथन'
        ]
      },
      {
        subjectEn: 'Hindi',
        subjectHi: 'हिंदी',
        questions: 15,
        marks: 15,
        topicsEn: [
          'Varna Vichar, Vartani & Shabd Bhed',
          'Paryayvachi, Vilom & Shabd Vivek',
          'Vakya Rachna, Muhavare & Lokoktiyan'
        ],
        topicsHi: [
          'वर्ण विचार, वर्तनी और शब्द भेद',
          'पर्यायवाची, विलोम और शब्द विवेक',
          'वाक्य रचना, मुहावरे और लोकोक्तियाँ'
        ]
      },
      {
        subjectEn: 'Mathematics',
        subjectHi: 'गणित',
        questions: 35,
        marks: 35,
        topicsEn: [
          'Rational Numbers, Squares & Cubes',
          'Exponents & Powers',
          'Direct & Inverse Proportions',
          'Comparing Quantities (Percentage, Profit/Loss, CI)',
          'Algebraic Expressions & Linear Equations',
          'Quadrilaterals, Mensuration & Data Handling'
        ],
        topicsHi: [
          'परिमेय संख्याएं, वर्ग और घन',
          'घातांक और घात',
          'प्रत्यक्ष और व्युत्क्रम अनुपात',
          'राशियों की तुलना (प्रतिशत, लाभ/हानि, चक्रवृद्धि ब्याज)',
          'बीजीय व्यंजक और रैखिक समीकरण',
          'चतुर्भुज, क्षेत्रमिति और आँकड़ों का प्रबंधन'
        ]
      },
      {
        subjectEn: 'General Science',
        subjectHi: 'सामान्य विज्ञान',
        questions: 35,
        marks: 35,
        topicsEn: [
          'Crop Production, Microorganisms & Conservation',
          'Force, Pressure, Friction & Sound',
          'Chemical Effects of Electric Current & Light',
          'Coal, Petroleum & Combustion',
          'Cell Structure, Reproduction & Adolescence'
        ],
        topicsHi: [
          'फसल उत्पादन, सूक्ष्मजीव और संरक्षण',
          'बल, दाब, घर्षण और ध्वनि',
          'विद्युत धारा के रासायनिक प्रभाव और प्रकाश',
          'कोयला, पेट्रोलियम और दहन',
          'कोशिका संरचना, प्रजनन और किशोरावस्था'
        ]
      }
    ]
  }
];

export const JNVST_SYLLABUS: Record<'class6' | 'class9', ExamSection[]> = {
  class6: JNVST_EXAM_PATTERNS[0].sections,
  class9: JNVST_EXAM_PATTERNS[1].sections
};

export interface DocumentItem {
  id: string;
  labelEn: string;
  labelHi: string;
  requiredForEn: string;
  requiredForHi: string;
}

export const ADMISSION_DOCUMENTS: DocumentItem[] = [
  {
    id: 'dob-cert',
    labelEn: 'Date of Birth Proof (Birth Certificate)',
    labelHi: 'जन्म तिथि प्रमाण पत्र',
    requiredForEn: 'All candidates',
    requiredForHi: 'सभी अभ्यर्थियों के लिए'
  },
  {
    id: 'residence-cert',
    labelEn: 'Residence Certificate (Valid District Proof)',
    labelHi: 'निवास प्रमाण पत्र (जिले का वैध प्रमाण)',
    requiredForEn: 'All candidates',
    requiredForHi: 'सभी अभ्यर्थियों के लिए'
  },
  {
    id: 'study-cert',
    labelEn: 'School Study Certificate (Classes 3, 4 & 5)',
    labelHi: 'विद्यालय अध्ययन प्रमाण पत्र (कक्षा 3, 4 और 5)',
    requiredForEn: 'Class 6 admission & Rural quota proof',
    requiredForHi: 'कक्षा 6 प्रवेश एवं ग्रामीण कोटा के लिए'
  },
  {
    id: 'category-cert',
    labelEn: 'Caste / Category Certificate (SC / ST / OBC-NCL)',
    labelHi: 'जाति / श्रेणी प्रमाण पत्र (SC / ST / OBC-NCL)',
    requiredForEn: 'Reserved category candidates only',
    requiredForHi: 'केवल आरक्षित श्रेणी के अभ्यर्थियों के लिए'
  },
  {
    id: 'disability-cert',
    labelEn: 'Disability Certificate (if applicable)',
    labelHi: 'दिव्यांगता प्रमाण पत्र (यदि लागू हो)',
    requiredForEn: 'PwD candidates only',
    requiredForHi: 'केवल दिव्यांग अभ्यर्थियों के लिए'
  },
  {
    id: 'aadhaar-photo',
    labelEn: 'Student Aadhaar Card & Passport-size Photographs',
    labelHi: 'छात्र का आधार कार्ड एवं पासपोर्ट साइज फोटो',
    requiredForEn: 'All candidates',
    requiredForHi: 'सभी अभ्यर्थियों के लिए'
  }
];
