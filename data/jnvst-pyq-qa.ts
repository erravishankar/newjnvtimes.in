// File: /data/jnvst-pyq-qa.ts
export interface JnvstPyqQA {
  id: string;
  classLevel: '6' | '9';
  year: number;
  subject: 'MAT' | 'Arithmetic' | 'Language' | 'Maths' | 'Science';
  subjectHi: string;
  questionEn: string;
  questionHi: string;
  optionsEn: string[];
  optionsHi: string[];
  answerLabel: 'A' | 'B' | 'C' | 'D';
  answerEn: string;
  answerHi: string;
  solutionEn: string;
  solutionHi: string;
}

export const JNVST_PYQ_QA: JnvstPyqQA[] = [
  {
    id: 'pyq-c6-2025-mat-1',
    classLevel: '6',
    year: 2025,
    subject: 'MAT',
    subjectHi: 'मानसिक योग्यता',
    questionEn: 'Which number completes the series: 2, 6, 12, 20, 30, ?',
    questionHi: 'श्रृंखला को पूरा करने वाली संख्या कौन-सी है: 2, 6, 12, 20, 30, ?',
    optionsEn: ['A) 36', 'B) 40', 'C) 42', 'D) 48'],
    optionsHi: ['A) 36', 'B) 40', 'C) 42', 'D) 48'],
    answerLabel: 'C',
    answerEn: '42',
    answerHi: '42',
    solutionEn:
      'Differences are +4, +6, +8, +10, so the next difference is +12. 30 + 12 = 42 (also n × (n + 1) for n = 1..6).',
    solutionHi: 'अंतर +4, +6, +8, +10 है, इसलिए अगला अंतर +12 होगा। 30 + 12 = 42।'
  },
  {
    id: 'pyq-c6-2024-arith-1',
    classLevel: '6',
    year: 2024,
    subject: 'Arithmetic',
    subjectHi: 'अंकगणित',
    questionEn: 'What is the smallest 4-digit number formed using digits 5, 0, 8, 2 without repetition?',
    questionHi: 'अंकों 5, 0, 8, 2 का बिना दोहराव के उपयोग करके बनने वाली सबसे छोटी 4 अंकों की संख्या क्या है?',
    optionsEn: ['A) 0258', 'B) 2058', 'C) 2508', 'D) 2580'],
    optionsHi: ['A) 0258', 'B) 2058', 'C) 2508', 'D) 2580'],
    answerLabel: 'B',
    answerEn: '2058',
    answerHi: '2058',
    solutionEn:
      'A 4-digit number cannot start with 0. Place the smallest non-zero digit (2) first, then 0, 5, and 8 → 2058.',
    solutionHi: '4 अंकों की संख्या 0 से शुरू नहीं हो सकती। सबसे पहले 2 रखें, फिर 0, 5 और 8 → 2058।'
  },
  {
    id: 'pyq-c6-2024-arith-2',
    classLevel: '6',
    year: 2024,
    subject: 'Arithmetic',
    subjectHi: 'अंकगणित',
    questionEn: 'A train leaves at 6:45 AM and reaches its destination at 11:15 AM. What is the total travel time?',
    questionHi: 'एक रेलगाड़ी सुबह 6:45 बजे चलती है और 11:15 बजे पहुँचती है। कुल यात्रा समय कितना है?',
    optionsEn: ['A) 4 hours 15 min', 'B) 4 hours 30 min', 'C) 4 hours 45 min', 'D) 5 hours 15 min'],
    optionsHi: ['A) 4 घंटे 15 मिनट', 'B) 4 घंटे 30 मिनट', 'C) 4 घंटे 45 मिनट', 'D) 5 घंटे 15 मिनट'],
    answerLabel: 'B',
    answerEn: '4 hours 30 minutes',
    answerHi: '4 घंटे 30 मिनट',
    solutionEn:
      'From 6:45 AM to 10:45 AM is 4 hours; from 10:45 AM to 11:15 AM is 30 minutes. Total = 4 hours 30 minutes.',
    solutionHi: '6:45 से 10:45 तक 4 घंटे और 10:45 से 11:15 तक 30 मिनट। कुल = 4 घंटे 30 मिनट।'
  },
  {
    id: 'pyq-c6-2023-lang-1',
    classLevel: '6',
    year: 2023,
    subject: 'Language',
    subjectHi: 'भाषा परीक्षण',
    questionEn: 'Choose the correctly spelled word:',
    questionHi: 'शुद्ध वर्तनी वाला शब्द चुनिए:',
    optionsEn: ['A) Environmnet', 'B) Environment', 'C) Enviornment', 'D) Envirunment'],
    optionsHi: ['A) पयावरण', 'B) पर्यावरण', 'C) प्रयावरण', 'D) पर्यावरन'],
    answerLabel: 'B',
    answerEn: 'Environment (पर्यावरण)',
    answerHi: 'पर्यावरण (Environment)',
    solutionEn: "'Environment' is the standard English spelling; in Hindi, 'पर्यावरण' is the correct spelling.",
    solutionHi: "हिंदी में सही वर्तनी 'पर्यावरण' है और अंग्रेजी में 'Environment'।"
  },
  {
    id: 'pyq-c9-2025-maths-1',
    classLevel: '9',
    year: 2025,
    subject: 'Maths',
    subjectHi: 'गणित',
    questionEn: 'If 2x + 5 = 17, what is the value of x?',
    questionHi: 'यदि 2x + 5 = 17 है, तो x का मान क्या होगा?',
    optionsEn: ['A) 4', 'B) 5', 'C) 6', 'D) 11'],
    optionsHi: ['A) 4', 'B) 5', 'C) 6', 'D) 11'],
    answerLabel: 'C',
    answerEn: '6',
    answerHi: '6',
    solutionEn: '2x = 17 - 5 = 12, so x = 12 / 2 = 6.',
    solutionHi: '2x = 17 - 5 = 12, इसलिए x = 12 / 2 = 6।'
  },
  {
    id: 'pyq-c9-2025-sci-1',
    classLevel: '9',
    year: 2025,
    subject: 'Science',
    subjectHi: 'सामान्य विज्ञान',
    questionEn: 'Which microorganism is responsible for converting milk into curd?',
    questionHi: 'दूध को दही में बदलने के लिए कौन-सा सूक्ष्मजीव जिम्मेदार है?',
    optionsEn: ['A) Virus', 'B) Lactobacillus', 'C) Plasmodium', 'D) Yeast'],
    optionsHi: ['A) विषाणु', 'B) लैक्टोबैसिलस', 'C) प्लाज्मोडियम', 'D) यीस्ट'],
    answerLabel: 'B',
    answerEn: 'Lactobacillus (लैक्टोबैसिलस)',
    answerHi: 'लैक्टोबैसिलस (Lactobacillus)',
    solutionEn:
      'Lactobacillus is a beneficial bacterium that ferments lactose into lactic acid, setting milk into curd.',
    solutionHi: 'लैक्टोबैसिलस जीवाणु दूध में लैक्टिक अम्ल बनाता है, जिससे दूध दही में बदल जाता है।'
  }
];
