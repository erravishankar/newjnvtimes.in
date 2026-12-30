import { JNVST_CLASS9_QUESTIONS } from './jnvst-class9';
import { JNVST_CLASS6_BANK } from './jnvst-class6-bank';
import {
  mergeExtraQuestionsJson,
  type JnvstPrepQuestion,
  type PrepDifficulty,
  type PrepTip
} from './jnvst-types';

export type { JnvstPrepQuestion, PrepTip };
export { mergeExtraQuestionsJson };

// Verified Class 6 JNVST Starter Bank (20 Questions: 8 MAT + 7 Arithmetic + 5 Language)
export const JNVST_CLASS6_QUESTIONS: JnvstPrepQuestion[] = [
  // --- MAT (8) ---
  {
    id: 'c6-mat-series-1',
    classLevel: 6,
    subject: 'MAT',
    subjectHi: 'मानसिक योग्यता',
    topic: 'Number Series',
    difficulty: 'Easy',
    questionEn: 'Find the next number in the series: 3, 6, 12, 24, ?',
    questionHi: 'श्रृंखला में अगली संख्या ज्ञात कीजिए: 3, 6, 12, 24, ?',
    optionsEn: ['36', '42', '48', '54'],
    optionsHi: ['36', '42', '48', '54'],
    correctIndex: 2,
    hintEn: 'Compare each term to the term right before it.',
    hintHi: 'प्रत्येक संख्या की पिछली संख्या से तुलना कीजिए।',
    explanationEn: 'Each term is doubled (×2): 3→6→12→24→48.',
    explanationHi: 'प्रत्येक संख्या को 2 से गुणा किया गया है: 24 × 2 = 48।'
  },
  {
    id: 'c6-mat-odd-1',
    classLevel: 6,
    subject: 'MAT',
    subjectHi: 'मानसिक योग्यता',
    topic: 'Odd-Man Out',
    difficulty: 'Easy',
    questionEn: 'Find the odd one out: Apple, Mango, Potato, Banana',
    questionHi: 'असंगत को अलग कीजिए: सेब, आम, आलू, केला',
    optionsEn: ['Apple', 'Mango', 'Potato', 'Banana'],
    optionsHi: ['सेब', 'आम', 'आलू', 'केला'],
    correctIndex: 2,
    hintEn: 'Three items belong to the same food group.',
    hintHi: 'तीन विकल्प एक ही वर्ग के हैं।',
    explanationEn: 'Apple, Mango, and Banana are fruits; Potato is a vegetable.',
    explanationHi: 'सेब, आम और केला फल हैं, जबकि आलू एक सब्जी है।'
  },
  {
    id: 'c6-mat-squares-1',
    classLevel: 6,
    subject: 'MAT',
    subjectHi: 'मानसिक योग्यता',
    topic: 'Odd-Man Out',
    difficulty: 'Medium',
    questionEn: 'Find the odd number out: 16, 25, 36, 48, 64',
    questionHi: 'विषम संख्या चुनिए: 16, 25, 36, 48, 64',
    optionsEn: ['16', '25', '48', '64'],
    optionsHi: ['16', '25', '48', '64'],
    correctIndex: 2,
    hintEn: 'Check which number is NOT a perfect square.',
    hintHi: 'देखें कि कौन-सी संख्या पूर्ण वर्ग नहीं है।',
    explanationEn: '16=4², 25=5², 36=6², 64=8²; only 48 is not a perfect square.',
    explanationHi: '16, 25, 36 और 64 पूर्ण वर्ग हैं; केवल 48 पूर्ण वर्ग नहीं है।'
  },
  {
    id: 'c6-mat-analogy-1',
    classLevel: 6,
    subject: 'MAT',
    subjectHi: 'मानसिक योग्यता',
    topic: 'Analogy',
    difficulty: 'Easy',
    questionEn: 'Book : Reading :: Pen : ?',
    questionHi: 'पुस्तक : पढ़ना :: कलम : ?',
    optionsEn: ['Ink', 'Writing', 'Paper', 'Drawing'],
    optionsHi: ['स्याही', 'लिखना', 'कागज़', 'चित्र'],
    correctIndex: 1,
    hintEn: 'Think of the main action done with a pen.',
    hintHi: 'कलम के मुख्य कार्य के बारे में सोचें।',
    explanationEn: 'A book is used for reading; a pen is used for writing.',
    explanationHi: 'पुस्तक पढ़ने के लिए होती है; कलम लिखने के लिए होती है।'
  },
  {
    id: 'c6-mat-letters-1',
    classLevel: 6,
    subject: 'MAT',
    subjectHi: 'मानसिक योग्यता',
    topic: 'Letter Series',
    difficulty: 'Medium',
    questionEn: 'Complete the letter series: A, C, F, J, ?',
    questionHi: 'अक्षर श्रृंखला पूरी कीजिए: A, C, F, J, ?',
    optionsEn: ['M', 'N', 'O', 'P'],
    optionsHi: ['M', 'N', 'O', 'P'],
    correctIndex: 2,
    hintEn: 'Count the gap between consecutive letters (+2, +3, +4...).',
    hintHi: 'लगातार अक्षरों का अंतर गिनें (+2, +3, +4...)।',
    explanationEn: 'Gaps increase by 1: A(+2)=C, C(+3)=F, F(+4)=J, J(+5)=O.',
    explanationHi: 'अंतर हर बार 1 बढ़ रहा है: J के बाद 5वाँ अक्षर O है।'
  },
  {
    id: 'c6-mat-code-1',
    classLevel: 6,
    subject: 'MAT',
    subjectHi: 'मानसिक योग्यता',
    topic: 'Coding-Decoding',
    difficulty: 'Medium',
    questionEn: 'If CAT is coded as DBU, how is DOG coded?',
    questionHi: 'यदि CAT का कोड DBU है, तो DOG का कोड क्या होगा?',
    optionsEn: ['EPH', 'EPI', 'FOH', 'EOH'],
    optionsHi: ['EPH', 'EPI', 'FOH', 'EOH'],
    correctIndex: 0,
    hintEn: 'Shift every letter forward by 1 step.',
    hintHi: 'प्रत्येक अक्षर को 1 स्थान आगे बढ़ाएँ।',
    explanationEn: 'Each letter moves +1: D→E, O→P, G→H, so DOG → EPH.',
    explanationHi: 'हर अक्षर +1 आगे जाता है: D→E, O→P, G→H ⇒ EPH।'
  },
  {
    id: 'c6-mat-dir-1',
    classLevel: 6,
    subject: 'MAT',
    subjectHi: 'मानसिक योग्यता',
    topic: 'Direction Sense',
    difficulty: 'Hard',
    questionEn: 'Riya faces North, turns right, walks 10 m, then turns right again. Which direction is she facing now?',
    questionHi: 'रिया उत्तर की ओर मुख करके खड़ी है, दाएँ मुड़ती है, 10 मी चलती है, फिर दाएँ मुड़ती है। अब उसका मुख किस दिशा में है?',
    optionsEn: ['North', 'East', 'South', 'West'],
    optionsHi: ['उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम'],
    correctIndex: 2,
    hintEn: 'Two right turns always make a 180° reversal.',
    hintHi: 'दो बार दाएँ मुड़ना 180° विपरीत दिशा देता है।',
    explanationEn: 'North → right turn → East → right turn → South.',
    explanationHi: 'उत्तर → दाएँ → पूर्व → दाएँ → दक्षिण।'
  },
  {
    id: 'c6-mat-series-2',
    classLevel: 6,
    subject: 'MAT',
    subjectHi: 'मानसिक योग्यता',
    topic: 'Number Series',
    difficulty: 'Hard',
    questionEn: 'Find the missing number: 2, 5, 10, 17, 26, ?',
    questionHi: 'लुप्त संख्या ज्ञात कीजिए: 2, 5, 10, 17, 26, ?',
    optionsEn: ['35', '36', '37', '38'],
    optionsHi: ['35', '36', '37', '38'],
    correctIndex: 2,
    hintEn: 'Look at the odd differences: +3, +5, +7, +9...',
    hintHi: 'विषम संख्याओं के अंतर देखें: +3, +5, +7, +9...',
    explanationEn: 'Differences increase by 2 (+3, +5, +7, +9, +11): 26 + 11 = 37 (also n²+1).',
    explanationHi: 'अंतर +2 से बढ़ रहा है: 26 + 11 = 37 (अर्थात 6² + 1)।'
  },

  // --- Arithmetic (7) ---
  {
    id: 'c6-arith-pct-1',
    classLevel: 6,
    subject: 'Arithmetic',
    subjectHi: 'अंकगणित',
    topic: 'Percentage',
    difficulty: 'Easy',
    questionEn: 'What is 25% of 200?',
    questionHi: '200 का 25% कितना होगा?',
    optionsEn: ['25', '40', '50', '75'],
    optionsHi: ['25', '40', '50', '75'],
    correctIndex: 2,
    hintEn: '25% is the same as dividing by 4.',
    hintHi: '25% का अर्थ 4 से भाग देना है।',
    explanationEn: '25% = 1/4, so 200 ÷ 4 = 50.',
    explanationHi: '25% = 1/4 होता है, इसलिए 200 ÷ 4 = 50।'
  },
  {
    id: 'c6-arith-si-1',
    classLevel: 6,
    subject: 'Arithmetic',
    subjectHi: 'अंकगणित',
    topic: 'Simple Interest',
    difficulty: 'Easy',
    questionEn: 'Find the simple interest on ₹1,000 at 10% per annum for 2 years.',
    questionHi: '₹1,000 पर 10% वार्षिक दर से 2 वर्ष का साधारण ब्याज ज्ञात कीजिए।',
    optionsEn: ['₹100', '₹150', '₹200', '₹250'],
    optionsHi: ['₹100', '₹150', '₹200', '₹250'],
    correctIndex: 2,
    hintEn: 'Use SI = (P × R × T) / 100.',
    hintHi: 'सूत्र लगाएँ: ब्याज = (मूलधन × दर × समय) / 100।',
    explanationEn: 'SI = (1000 × 10 × 2) / 100 = ₹200.',
    explanationHi: 'साधारण ब्याज = (1000 × 10 × 2) / 100 = ₹200।'
  },
  {
    id: 'c6-arith-perim-1',
    classLevel: 6,
    subject: 'Arithmetic',
    subjectHi: 'अंकगणित',
    topic: 'Perimeter & Area',
    difficulty: 'Easy',
    questionEn: 'What is the perimeter of a square whose side is 12 cm?',
    questionHi: 'उस वर्ग का परिमाप क्या होगा जिसकी भुजा 12 सेमी है?',
    optionsEn: ['24 cm', '36 cm', '48 cm', '144 cm'],
    optionsHi: ['24 सेमी', '36 सेमी', '48 सेमी', '144 सेमी'],
    correctIndex: 2,
    hintEn: 'A square has 4 equal sides.',
    hintHi: 'वर्ग की चारों भुजाएँ बराबर होती हैं।',
    explanationEn: 'Perimeter = 4 × side = 4 × 12 = 48 cm.',
    explanationHi: 'परिमाप = 4 × 12 = 48 सेमी।'
  },
  {
    id: 'c6-arith-lcm-1',
    classLevel: 6,
    subject: 'Arithmetic',
    subjectHi: 'अंकगणित',
    topic: 'LCM & HCF',
    difficulty: 'Medium',
    questionEn: 'What is the LCM of 12 and 18?',
    questionHi: '12 और 18 का ल.स.प. (LCM) क्या होगा?',
    optionsEn: ['6', '24', '36', '72'],
    optionsHi: ['6', '24', '36', '72'],
    correctIndex: 2,
    hintEn: 'List multiples of 18 until one is divisible by 12.',
    hintHi: '18 के गुणज लिखें और देखें कि कौन 12 से विभाज्य है।',
    explanationEn: 'Multiples of 18: 18, 36. Since 36 ÷ 12 = 3, LCM(12, 18) = 36.',
    explanationHi: '18 × 2 = 36 और 12 × 3 = 36, अतः LCM = 36।'
  },
  {
    id: 'c6-arith-profit-1',
    classLevel: 6,
    subject: 'Arithmetic',
    subjectHi: 'अंकगणित',
    topic: 'Profit & Loss',
    difficulty: 'Medium',
    questionEn: 'A book bought for ₹80 is sold for ₹100. What is the profit percentage?',
    questionHi: '₹80 में खरीदी गई पुस्तक ₹100 में बेची गई। लाभ प्रतिशत क्या है?',
    optionsEn: ['15%', '20%', '25%', '30%'],
    optionsHi: ['15%', '20%', '25%', '30%'],
    correctIndex: 2,
    hintEn: 'Profit % = (Profit ÷ Cost Price) × 100.',
    hintHi: 'लाभ % = (लाभ ÷ क्रय मूल्य) × 100।',
    explanationEn: 'Profit = ₹100 − ₹80 = ₹20. Profit % = (20 / 80) × 100 = 25%.',
    explanationHi: 'लाभ = ₹20। लाभ % = (20/80) × 100 = 25%।'
  },
  {
    id: 'c6-arith-avg-1',
    classLevel: 6,
    subject: 'Arithmetic',
    subjectHi: 'अंकगणित',
    topic: 'Average',
    difficulty: 'Medium',
    questionEn: 'What is the average of 10, 20, 30, 40, and 50?',
    questionHi: '10, 20, 30, 40 और 50 का औसत क्या होगा?',
    optionsEn: ['25', '30', '35', '40'],
    optionsHi: ['25', '30', '35', '40'],
    correctIndex: 1,
    hintEn: 'Add all 5 numbers and divide by 5.',
    hintHi: 'सभी 5 संख्याओं को जोड़कर 5 से भाग दें।',
    explanationEn: '(10 + 20 + 30 + 40 + 50) ÷ 5 = 150 ÷ 5 = 30.',
    explanationHi: '150 ÷ 5 = 30।'
  },
  {
    id: 'c6-arith-speed-1',
    classLevel: 6,
    subject: 'Arithmetic',
    subjectHi: 'अंकगणित',
    topic: 'Distance, Speed & Time',
    difficulty: 'Hard',
    questionEn: 'A train travels 180 km in 3 hours. How far will it travel in 5 hours at the same speed?',
    questionHi: 'एक ट्रेन 3 घंटे में 180 किमी चलती है। उसी चाल से वह 5 घंटे में कितनी दूरी तय करेगी?',
    optionsEn: ['240 km', '270 km', '300 km', '360 km'],
    optionsHi: ['240 किमी', '270 किमी', '300 किमी', '360 किमी'],
    correctIndex: 2,
    hintEn: 'First find speed in km/h.',
    hintHi: 'पहले प्रति घंटा चाल ज्ञात कीजिए।',
    explanationEn: 'Speed = 180 ÷ 3 = 60 km/h. In 5 hours: 60 × 5 = 300 km.',
    explanationHi: 'चाल = 60 किमी/घंटा। 5 घंटे में दूरी = 60 × 5 = 300 किमी।'
  },

  // --- Language (5) ---
  {
    id: 'c6-lang-ant-1',
    classLevel: 6,
    subject: 'Language',
    subjectHi: 'भाषा परीक्षण',
    topic: 'Antonyms',
    difficulty: 'Easy',
    questionEn: "Choose the opposite (antonym) of 'Ancient':",
    questionHi: "'प्राचीन' शब्द का विलोम शब्द चुनिए:",
    optionsEn: ['Old', 'Modern', 'Past', 'Historic'],
    optionsHi: ['पुराना', 'आधुनिक', 'भूतपूर्व', 'ऐतिहासिक'],
    correctIndex: 1,
    hintEn: 'Think of something belonging to the present time.',
    hintHi: 'वर्तमान समय से जुड़े शब्द को चुनें।',
    explanationEn: "'Modern' means contemporary/new, opposite to 'Ancient'.",
    explanationHi: "'प्राचीन' का सही विलोम 'आधुनिक' होता है।"
  },
  {
    id: 'c6-lang-syn-1',
    classLevel: 6,
    subject: 'Language',
    subjectHi: 'भाषा परीक्षण',
    topic: 'Synonyms',
    difficulty: 'Easy',
    questionEn: "Which word is closest in meaning to 'Brave'?",
    questionHi: "'वीर' (Brave) का सबसे निकट समानार्थी शब्द कौन-सा है?",
    optionsEn: ['Timid', 'Courageous', 'Lazy', 'Weak'],
    optionsHi: ['डरपोक', 'साहसी', 'आलसी', 'कमज़ोर'],
    correctIndex: 1,
    hintEn: 'Look for a positive quality showing fearlessness.',
    hintHi: 'निडरता दर्शाने वाला शब्द चुनें।',
    explanationEn: "'Courageous' (साहसी) is a synonym for 'Brave'.",
    explanationHi: "'साहसी' (Courageous), 'वीर' का समानार्थी है।"
  },
  {
    id: 'c6-lang-spell-1',
    classLevel: 6,
    subject: 'Language',
    subjectHi: 'भाषा परीक्षण',
    topic: 'Spelling & Vocabulary',
    difficulty: 'Medium',
    questionEn: 'Choose the correctly spelled English word:',
    questionHi: 'सही वर्तनी वाला शब्द चुनिए:',
    optionsEn: ['Enviroment', 'Environment', 'Envirnment', 'Envyronment'],
    optionsHi: ['Enviroment', 'Environment', 'Envirnment', 'Envyronment'],
    correctIndex: 1,
    hintEn: 'Remember the word "iron" sits in the middle.',
    hintHi: 'बीच में "iron" शब्द आता है, इसे ध्यान रखें।',
    explanationEn: 'The correct spelling is "Environment" (env-iron-ment).',
    explanationHi: 'सही वर्तनी "Environment" है।'
  },
  {
    id: 'c6-lang-comp-1',
    classLevel: 6,
    subject: 'Language',
    subjectHi: 'भाषा परीक्षण',
    topic: 'Reading Comprehension',
    difficulty: 'Medium',
    questionEn: 'Passage: "Trees absorb carbon dioxide and release oxygen, keeping our planet cool." What do trees release?',
    questionHi: 'गद्यांश: "पेड़ कार्बन डाइऑक्साइड सोखते हैं और ऑक्सीजन छोड़ते हैं, जिससे पृथ्वी ठंडी रहती है।" पेड़ क्या छोड़ते हैं?',
    optionsEn: ['Smoke', 'Carbon dioxide', 'Oxygen', 'Dust'],
    optionsHi: ['धुआँ', 'कार्बन डाइऑक्साइड', 'ऑक्सीजन', 'धूल'],
    correctIndex: 2,
    hintEn: 'Read the exact verb "release" in the passage.',
    hintHi: 'गद्यांश में "छोड़ते हैं" शब्द के पास ध्यान दें।',
    explanationEn: 'The passage explicitly states trees release oxygen.',
    explanationHi: 'गद्यांश में स्पष्ट लिखा है कि पेड़ ऑक्सीजन छोड़ते हैं।'
  },
  {
    id: 'c6-lang-grammar-1',
    classLevel: 6,
    subject: 'Language',
    subjectHi: 'भाषा परीक्षण',
    topic: 'Grammar',
    difficulty: 'Hard',
    questionEn: 'Choose the correct verb form: "The students _____ quietly in the library yesterday."',
    questionHi: 'सही क्रिया रूप चुनिए: "छात्र कल पुस्तकालय में चुपचाप _____।"',
    optionsEn: ['study', 'studies', 'studied', 'studying'],
    optionsHi: ['study', 'studies', 'studied', 'studying'],
    correctIndex: 2,
    hintEn: 'The word "yesterday" points to the simple past tense.',
    hintHi: '"yesterday" (कल) भूतकाल को दर्शाता है।',
    explanationEn: 'Simple past tense of "study" is "studied".',
    explanationHi: 'भूतकाल (Simple Past) में सही रूप "studied" होगा।'
  }
];

const DIFF_MAP: Record<'easy' | 'medium' | 'hard', PrepDifficulty> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard'
};

const MAPPED_CLASS6_BANK: JnvstPrepQuestion[] = JNVST_CLASS6_BANK.map((q) => ({
  id: q.id,
  classLevel: 6,
  subject: q.subject,
  subjectHi: q.subjectHi,
  topic: q.topic,
  difficulty: DIFF_MAP[q.difficulty],
  questionEn: q.questionEn,
  questionHi: q.questionHi,
  optionsEn: [q.optionsEn[0], q.optionsEn[1], q.optionsEn[2], q.optionsEn[3]],
  optionsHi: [q.optionsHi[0], q.optionsHi[1], q.optionsHi[2], q.optionsHi[3]],
  correctIndex: q.correctIndex as 0 | 1 | 2 | 3,
  hintEn: q.hintEn,
  hintHi: q.hintHi,
  explanationEn: q.explanationEn,
  explanationHi: q.explanationHi
}));

export const JNVST_PRACTICE_QUESTIONS: JnvstPrepQuestion[] = [
  ...JNVST_CLASS6_QUESTIONS,
  ...MAPPED_CLASS6_BANK
];
export const JNVST_ALL_QUESTIONS: JnvstPrepQuestion[] = [
  ...JNVST_CLASS6_QUESTIONS,
  ...MAPPED_CLASS6_BANK,
  ...JNVST_CLASS9_QUESTIONS
];

export const JNVST_PREP_TIPS: PrepTip[] = [
  {
    id: 'focus-mat',
    titleEn: 'Prioritize Mental Ability (50% Weightage)',
    titleHi: 'मानसिक योग्यता पर विशेष ध्यान दें (50% अंक)',
    descEn: 'In Class 6 JNVST, 40 of 80 questions come from MAT. Daily visual pattern practice gives the highest score boost.',
    descHi: 'कक्षा 6 JNVST में 80 में से 40 प्रश्न मानसिक योग्यता से होते हैं। रोजाना आकृति आधारित अभ्यास करें।'
  },
  {
    id: 'no-negative',
    titleEn: 'Attempt Every Question (No Negative Marking)',
    titleHi: 'सभी प्रश्न हल करें (कोई नेगेटिव मार्किंग नहीं)',
    descEn: 'There is zero penalty for wrong answers, so never leave an OMR bubble blank in the final minutes.',
    descHi: 'गलत उत्तर पर अंक नहीं कटते, इसलिए परीक्षा में कोई भी प्रश्न खाली न छोड़ें।'
  },
  {
    id: 'time-split',
    titleEn: 'Smart 120-Minute Time Split',
    titleHi: '120 मिनट का सही समय विभाजन',
    descEn: 'Aim for ~45 mins on MAT, ~40 mins on Arithmetic, ~25 mins on Language, and keep 10 mins for OMR review.',
    descHi: 'लगभग 45 मिनट MAT, 40 मिनट अंकगणित, 25 मिनट भाषा और अंत के 10 मिनट OMR जाँच के लिए रखें।'
  }
];
