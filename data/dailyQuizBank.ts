export type QuizSubjectId =
  | 'mathematics'
  | 'reasoning'
  | 'science'
  | 'english'
  | 'hindi'
  | 'history'
  | 'polity'
  | 'geography'
  | 'economics'
  | 'computer_gk';

export interface QuizSubjectMeta {
  id: QuizSubjectId;
  labelEn: string;
  labelHi: string;
}

export interface DailyQuizQuestion {
  id: string;
  subject: QuizSubjectId;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionEn: string;
  questionHi: string;
  optionsEn: [string, string, string, string];
  optionsHi: [string, string, string, string];
  correctIndex: number;
  explanationEn: string;
  explanationHi: string;
}

export const QUIZ_SUBJECTS: QuizSubjectMeta[] = [
  { id: 'mathematics', labelEn: 'Mathematics', labelHi: 'गणित' },
  { id: 'reasoning', labelEn: 'Reasoning & Mental Ability', labelHi: 'मानसिक योग्यता / रीजनिंग' },
  { id: 'science', labelEn: 'General Science', labelHi: 'सामान्य विज्ञान' },
  { id: 'english', labelEn: 'English Grammar', labelHi: 'अंग्रेज़ी व्याकरण' },
  { id: 'hindi', labelEn: 'Hindi Vyakaran', labelHi: 'हिन्दी व्याकरण' },
  { id: 'history', labelEn: 'History & Movement', labelHi: 'इतिहास' },
  { id: 'polity', labelEn: 'Indian Polity', labelHi: 'राजव्यवस्था' },
  { id: 'geography', labelEn: 'Geography & Env.', labelHi: 'भूगोल व पर्यावरण' },
  { id: 'economics', labelEn: 'Economics & Banking', labelHi: 'अर्थशास्त्र' },
  { id: 'computer_gk', labelEn: 'Computer & Static GK', labelHi: 'कंप्यूटर व GK' }
];

export const DAILY_QUIZ_BANK: DailyQuizQuestion[] = [
  // MATHEMATICS
  {
    id: 'm1', subject: 'mathematics', difficulty: 'Easy',
    questionEn: 'What is the LCM of 12, 18, and 24?',
    questionHi: '12, 18 और 24 का ल.स. (LCM) क्या होगा?',
    optionsEn: ['36', '48', '72', '144'], optionsHi: ['36', '48', '72', '144'], correctIndex: 2,
    explanationEn: 'Prime factors: 12=2²×3, 18=2×3², 24=2³×3 → LCM = 2³×3² = 72.',
    explanationHi: 'अभाज्य गुणनखंड से LCM = 2³ × 3² = 72।'
  },
  {
    id: 'm2', subject: 'mathematics', difficulty: 'Easy',
    questionEn: 'If 20% of a number is 45, what is the number?',
    questionHi: 'यदि किसी संख्या का 20% मान 45 है, तो वह संख्या क्या है?',
    optionsEn: ['180', '200', '225', '250'], optionsHi: ['180', '200', '225', '250'], correctIndex: 2,
    explanationEn: 'x × 0.20 = 45 → x = 45 × 5 = 225.',
    explanationHi: 'संख्या = 45 × 100 / 20 = 225।'
  },
  {
    id: 'm3', subject: 'mathematics', difficulty: 'Medium',
    questionEn: 'A train 150m long crosses a pole in 10 seconds. What is its speed in km/h?',
    questionHi: '150 मीटर लंबी ट्रेन एक खंभे को 10 सेकंड में पार करती है। उसकी चाल (km/h) क्या है?',
    optionsEn: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'], optionsHi: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'], correctIndex: 1,
    explanationEn: 'Speed = 150/10 = 15 m/s = 15 × (18/5) = 54 km/h.',
    explanationHi: 'चाल = 150/10 = 15 m/s = 15 × 18/5 = 54 km/h।'
  },
  {
    id: 'm4', subject: 'mathematics', difficulty: 'Medium',
    questionEn: 'Find the simple interest on ₹2,000 at 5% per annum for 3 years.',
    questionHi: '₹2,000 पर 5% वार्षिक दर से 3 वर्षों का साधारण ब्याज क्या होगा?',
    optionsEn: ['₹250', '₹300', '₹350', '₹400'], optionsHi: ['₹250', '₹300', '₹350', '₹400'], correctIndex: 1,
    explanationEn: 'SI = (P×R×T)/100 = (2000×5×3)/100 = ₹300.',
    explanationHi: 'SI = (2000 × 5 × 3) / 100 = ₹300।'
  },
  {
    id: 'm5', subject: 'mathematics', difficulty: 'Hard',
    questionEn: 'If a + 1/a = 4, what is the value of a² + 1/a²?',
    questionHi: 'यदि a + 1/a = 4 है, तो a² + 1/a² का मान क्या होगा?',
    optionsEn: ['12', '14', '16', '18'], optionsHi: ['12', '14', '16', '18'], correctIndex: 1,
    explanationEn: '(a + 1/a)² = a² + 1/a² + 2 → 16 − 2 = 14.',
    explanationHi: 'a² + 1/a² = 4² − 2 = 14।'
  },

  // REASONING
  {
    id: 'r1', subject: 'reasoning', difficulty: 'Easy',
    questionEn: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
    questionHi: 'श्रृंखला में अगला पद खोजें: 2, 6, 12, 20, 30, ?',
    optionsEn: ['36', '40', '42', '48'], optionsHi: ['36', '40', '42', '48'], correctIndex: 2,
    explanationEn: 'Differences increase by 2: +4, +6, +8, +10, +12 → 30 + 12 = 42.',
    explanationHi: 'अंतर +4, +6, +8, +10, +12 है → 30 + 12 = 42।'
  },
  {
    id: 'r2', subject: 'reasoning', difficulty: 'Easy',
    questionEn: 'Odd one out: Apple, Mango, Potato, Banana.',
    questionHi: 'विषम चुनें: सेब, आम, आलू, केला।',
    optionsEn: ['Apple', 'Mango', 'Potato', 'Banana'], optionsHi: ['सेब', 'आम', 'आलू', 'केला'], correctIndex: 2,
    explanationEn: 'Potato is a vegetable (stem); the others are fruits.',
    explanationHi: 'आलू सब्ज़ी है जबकि बाकी सभी फल हैं।'
  },
  {
    id: 'r3', subject: 'reasoning', difficulty: 'Medium',
    questionEn: 'If CAT is coded as 3120, how is DOG coded?',
    questionHi: 'यदि CAT को 3120 लिखा जाए, तो DOG को कैसे लिखा जाएगा?',
    optionsEn: ['4157', '4147', '4167', '3157'], optionsHi: ['4157', '4147', '4167', '3157'], correctIndex: 0,
    explanationEn: 'Alphabet positions: D=4, O=15, G=7 → 4157.',
    explanationHi: 'अक्षर स्थिति: D=4, O=15, G=7 → 4157।'
  },
  {
    id: 'r4', subject: 'reasoning', difficulty: 'Medium',
    questionEn: 'A walks 5 km North, turns right and walks 3 km, turns right and walks 5 km. How far is A from the start?',
    questionHi: 'A उत्तर में 5 km चलता है, दाएं मुड़कर 3 km, फिर दाएं मुड़कर 5 km चलता है। वह शुरुआती स्थान से कितनी दूर है?',
    optionsEn: ['2 km', '3 km', '5 km', '8 km'], optionsHi: ['2 km', '3 km', '5 km', '8 km'], correctIndex: 1,
    explanationEn: 'North 5 km and South 5 km cancel out, leaving 3 km East.',
    explanationHi: 'उत्तर 5 km और दक्षिण 5 km कट जाते हैं, शेष दूरी 3 km पूर्व।'
  },
  {
    id: 'r5', subject: 'reasoning', difficulty: 'Hard',
    questionEn: 'How many times do clock hands coincide in 12 hours?',
    questionHi: '12 घंटों में घड़ी की दोनों सुइयां कितनी बार एक साथ (संपाती) होती हैं?',
    optionsEn: ['10', '11', '12', '22'], optionsHi: ['10', '11', '12', '22'], correctIndex: 1,
    explanationEn: 'Clock hands coincide 11 times in 12 hours (22 times in 24 hours).',
    explanationHi: '12 घंटे में 11 बार और 24 घंटे में 22 बार संपाती होती हैं।'
  },

  // SCIENCE
  {
    id: 's1', subject: 'science', difficulty: 'Easy',
    questionEn: 'Which gas is most abundant in Earth’s atmosphere?',
    questionHi: 'पृथ्वी के वायुमंडल में सबसे अधिक कौन-सी गैस पाई जाती है?',
    optionsEn: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Argon'], optionsHi: ['ऑक्सीजन', 'नाइट्रोजन', 'कार्बन डाइऑक्साइड', 'आर्गन'], correctIndex: 1,
    explanationEn: 'Nitrogen makes up ~78% of Earth’s atmosphere.',
    explanationHi: 'वायुमंडल में नाइट्रोजन लगभग 78% होती है।'
  },
  {
    id: 's2', subject: 'science', difficulty: 'Easy',
    questionEn: 'What is the SI unit of Electric Current?',
    questionHi: 'विद्युत धारा (Electric Current) का SI मात्रक क्या है?',
    optionsEn: ['Volt', 'Ohm', 'Ampere', 'Watt'], optionsHi: ['वोल्ट', 'ओम', 'एम्पीयर', 'वाट'], correctIndex: 2,
    explanationEn: 'Ampere (A) is the SI unit of electric current.',
    explanationHi: 'विद्युत धारा का SI मात्रक एम्पीयर (A) है।'
  },
  {
    id: 's3', subject: 'science', difficulty: 'Medium',
    questionEn: 'Which organelle is known as the powerhouse of the cell?',
    questionHi: 'कोशिका का शक्ति गृह (Powerhouse) किसे कहा जाता है?',
    optionsEn: ['Ribosome', 'Nucleus', 'Mitochondria', 'Golgi Body'], optionsHi: ['राइबोसोम', 'केंद्रक', 'माइटोकॉन्ड्रिया', 'गॉल्जी बॉडी'], correctIndex: 2,
    explanationEn: 'Mitochondria generate ATP energy via cellular respiration.',
    explanationHi: 'माइटोकॉन्ड्रिया ATP के रूप में ऊर्जा उत्पन्न करता है।'
  },
  {
    id: 's4', subject: 'science', difficulty: 'Medium',
    questionEn: 'What is the pH value of pure neutral water at 25°C?',
    questionHi: '25°C पर शुद्ध उदासीन जल का pH मान कितना होता है?',
    optionsEn: ['5', '6', '7', '8'], optionsHi: ['5', '6', '7', '8'], correctIndex: 2,
    explanationEn: 'Pure water is neutral with pH = 7.',
    explanationHi: 'शुद्ध जल उदासीन होता है, जिसका pH मान 7 है।'
  },
  {
    id: 's5', subject: 'science', difficulty: 'Hard',
    questionEn: 'Which vitamin deficiency causes Scurvy?',
    questionHi: 'किस विटामिन की कमी से स्कर्वी रोग होता है?',
    optionsEn: ['Vitamin A', 'Vitamin B1', 'Vitamin C', 'Vitamin D'], optionsHi: ['विटामिन A', 'विटामिन B1', 'विटामिन C', 'विटामिन D'], correctIndex: 2,
    explanationEn: 'Vitamin C (ascorbic acid) deficiency causes scurvy.',
    explanationHi: 'विटामिन C (एस्कॉर्बिक एसिड) की कमी से स्कर्वी होता है।'
  },

  // ENGLISH
  {
    id: 'e1', subject: 'english', difficulty: 'Easy',
    questionEn: 'Choose the correct synonym of "BRAVE".',
    questionHi: '"BRAVE" का सही पर्यायवाची (Synonym) चुनें।',
    optionsEn: ['Coward', 'Courageous', 'Lazy', 'Weak'], optionsHi: ['Coward', 'Courageous', 'Lazy', 'Weak'], correctIndex: 1,
    explanationEn: 'Courageous means showing courage, same as brave.',
    explanationHi: 'Brave और Courageous दोनों का अर्थ साहसी होता है।'
  },
  {
    id: 'e2', subject: 'english', difficulty: 'Easy',
    questionEn: 'Fill in the blank: She is fond ___ classical music.',
    questionHi: 'रिक्त स्थान भरें: She is fond ___ classical music.',
    optionsEn: ['in', 'of', 'at', 'with'], optionsHi: ['in', 'of', 'at', 'with'], correctIndex: 1,
    explanationEn: 'Fixed preposition rule: "fond of".',
    explanationHi: 'सही preposition प्रयोग: "fond of"। '
  },
  {
    id: 'e3', subject: 'english', difficulty: 'Medium',
    questionEn: 'Choose the correct antonym of "ANCIENT".',
    questionHi: '"ANCIENT" का सही विलोम (Antonym) चुनें।',
    optionsEn: ['Old', 'Modern', 'Historic', 'Past'], optionsHi: ['Old', 'Modern', 'Historic', 'Past'], correctIndex: 1,
    explanationEn: 'Ancient means very old; Modern is its opposite.',
    explanationHi: 'Ancient का विलोम Modern (आधुनिक) है।'
  },
  {
    id: 'e4', subject: 'english', difficulty: 'Medium',
    questionEn: 'Meaning of idiom "Once in a blue moon":',
    questionHi: 'मुहावरा "Once in a blue moon" का अर्थ:',
    optionsEn: ['Every day', 'Very rarely', 'At night', 'Very angrily'], optionsHi: ['हर दिन', 'बहुत कभी-कभार', 'रात में', 'गुस्से में'], correctIndex: 1,
    explanationEn: 'It refers to an event that happens very rarely.',
    explanationHi: 'इसका अर्थ बहुत दुर्लभ/कभी-कभार होने वाली घटना है।'
  },
  {
    id: 'e5', subject: 'english', difficulty: 'Hard',
    questionEn: 'Identify the correctly spelled word:',
    questionHi: 'सही वर्तनी (Spelling) वाला शब्द चुनें:',
    optionsEn: ['Accomodation', 'Accommodation', 'Acommodation', 'Acomodation'], optionsHi: ['Accomodation', 'Accommodation', 'Acommodation', 'Acomodation'], correctIndex: 1,
    explanationEn: 'Accommodation has double "c" and double "m".',
    explanationHi: 'Accommodation में दो "c" और दो "m" होते हैं।'
  },

  // HINDI
  {
    id: 'h1', subject: 'hindi', difficulty: 'Easy',
    questionEn: 'What is the synonym (पर्यायवाची) of "सूर्य"?',
    questionHi: '"सूर्य" का सही पर्यायवाची शब्द क्या है?',
    optionsEn: ['शशि', 'दिनकर', 'नीर', 'पावक'], optionsHi: ['शशि', 'दिनकर', 'नीर', 'पावक'], correctIndex: 1,
    explanationEn: 'दिनकर, रवि, भानु, भास्कर सूर्य के पर्यायवाची हैं।',
    explanationHi: 'दिनकर, रवि, भानु और भास्कर सूर्य के पर्यायवाची हैं।'
  },
  {
    id: 'h2', subject: 'hindi', difficulty: 'Easy',
    questionEn: 'Antonym (विलोम) of "अंधकार":',
    questionHi: '"अंधकार" का विलोम शब्द क्या है?',
    optionsEn: ['रात', 'प्रकाश', 'छाया', 'तिमिर'], optionsHi: ['रात', 'प्रकाश', 'छाया', 'तिमिर'], correctIndex: 1,
    explanationEn: 'अंधकार का विलोम प्रकाश (उजाला) है।',
    explanationHi: 'अंधकार का सही विलोम प्रकाश होता है।'
  },
  {
    id: 'h3', subject: 'hindi', difficulty: 'Medium',
    questionEn: 'Sandhi-vicched of "विद्यालय":',
    questionHi: '"विद्यालय" का सही संधि-विच्छेद क्या है?',
    optionsEn: ['विद्या + लय', 'विद्या + आलय', 'विद्य + आलय', 'विध + आलय'], optionsHi: ['विद्या + लय', 'विद्या + आलय', 'विद्य + आलय', 'विध + आलय'], correctIndex: 1,
    explanationEn: 'दीर्घ स्वर संधि: विद्या + आलय = विद्यालय।',
    explanationHi: 'आ + आ = आ (दीर्घ स्वर संधि)।'
  },
  {
    id: 'h4', subject: 'hindi', difficulty: 'Medium',
    questionEn: 'Meaning of "नौ दो ग्यारह होना":',
    questionHi: 'मुहावरा "नौ दो ग्यारह होना" का अर्थ है:',
    optionsEn: ['जोड़ना', 'भाग जाना', 'सो जाना', 'जीत जाना'], optionsHi: ['जोड़ना', 'भाग जाना', 'सो जाना', 'जीत जाना'], correctIndex: 1,
    explanationEn: 'इस मुहावरे का अर्थ तुरंत भाग जाना होता है।',
    explanationHi: 'इस मुहावरे का अर्थ भाग जाना है।'
  },
  {
    id: 'h5', subject: 'hindi', difficulty: 'Hard',
    questionEn: 'Which Samas is in "राजपुत्र"?',
    questionHi: '"राजपुत्र" शब्द में कौन-सा समास है?',
    optionsEn: ['द्वंद्व', 'तत्पुरुष', 'कर्मधारय', 'बहुव्रीहि'], optionsHi: ['द्वंद्व', 'तत्पुरुष', 'कर्मधारय', 'बहुव्रीहि'], correctIndex: 1,
    explanationEn: 'राजा का पुत्र (संबंध तत्पुरुष समास)।',
    explanationHi: 'विग्रह: राजा का पुत्र → तत्पुरुष समास।'
  },

  // HISTORY
  {
    id: 'hi1', subject: 'history', difficulty: 'Easy',
    questionEn: 'Who started the Non-Cooperation Movement in 1920?',
    questionHi: '1920 में असहयोग आंदोलन की शुरुआत किसने की थी?',
    optionsEn: ['Subhas Chandra Bose', 'Mahatma Gandhi', 'Jawaharlal Nehru', 'Sardar Patel'], optionsHi: ['सुभाष चंद्र बोस', 'महात्मा गांधी', 'जवाहरलाल नेहरू', 'सरदार पटेल'], correctIndex: 1,
    explanationEn: 'Mahatma Gandhi launched the Non-Cooperation Movement in August 1920.',
    explanationHi: 'महात्मा गांधी ने अगस्त 1920 में असहयोग आंदोलन शुरू किया।'
  },
  {
    id: 'hi2', subject: 'history', difficulty: 'Easy',
    questionEn: 'Where was the First Battle of Panipat (1526) fought?',
    questionHi: 'पानीपत का प्रथम युद्ध (1526) किनके बीच लड़ा गया था?',
    optionsEn: ['Akbar & Hemu', 'Babur & Ibrahim Lodi', 'Humayun & Sher Shah', 'Ashoka & Kalinga'], optionsHi: ['अकबर व हेमू', 'बाबर व इब्राहिम लोदी', 'हुमायूं व शेरशाह', 'अशोक व कलिंग'], correctIndex: 1,
    explanationEn: 'Babur defeated Ibrahim Lodi in 1526 to establish the Mughal Empire.',
    explanationHi: '1526 में बाबर ने इब्राहिम लोदी को हराकर मुगल साम्राज्य की नींव रखी।'
  },
  {
    id: 'hi3', subject: 'history', difficulty: 'Medium',
    questionEn: 'Who founded the Indian National Congress in 1885?',
    questionHi: '1885 में भारतीय राष्ट्रीय कांग्रेस की स्थापना किसने की?',
    optionsEn: ['A.O. Hume', 'Dadabhai Naoroji', 'W.C. Bonnerjee', 'Bal Gangadhar Tilak'], optionsHi: ['ए.ओ. ह्यूम', 'दादाभाई नौरोजी', 'डब्ल्यू.सी. बनर्जी', 'बाल गंगाधर तिलक'], correctIndex: 0,
    explanationEn: 'A.O. Hume founded the INC in December 1885 in Bombay.',
    explanationHi: 'ए.ओ. ह्यूम ने दिसंबर 1885 में मुंबई में कांग्रेस की स्थापना की।'
  },
  {
    id: 'hi4', subject: 'history', difficulty: 'Medium',
    questionEn: 'Which movement began with the Dandi March in 1930?',
    questionHi: '1930 में दांडी मार्च से कौन-सा आंदोलन शुरू हुआ?',
    optionsEn: ['Quit India', 'Civil Disobedience', 'Swadeshi', 'Khilafat'], optionsHi: ['भारत छोड़ो', 'सविनय अवज्ञा', 'स्वदेशी', 'खिलाफत'], correctIndex: 1,
    explanationEn: 'The Salt Satyagraha/Dandi March launched Civil Disobedience.',
    explanationHi: 'नमक सत्याग्रह के साथ सविनय अवज्ञा आंदोलन आरंभ हुआ।'
  },
  {
    id: 'hi5', subject: 'history', difficulty: 'Hard',
    questionEn: 'Where did Gautam Buddha deliver his first sermon?',
    questionHi: 'गौतम बुद्ध ने अपना पहला उपदेश कहाँ दिया था?',
    optionsEn: ['Lumbini', 'Bodh Gaya', 'Sarnath', 'Kushinagar'], optionsHi: ['लुंबिनी', 'बोधगया', 'सारनाथ', 'कुशीनगर'], correctIndex: 2,
    explanationEn: 'Buddha gave his first sermon (Dharmachakra Pravartana) at Sarnath.',
    explanationHi: 'पहला उपदेश (धर्मचक्र प्रवर्तन) सारनाथ में दिया गया था।'
  },

  // POLITY
  {
    id: 'p1', subject: 'polity', difficulty: 'Easy',
    questionEn: 'Who is known as the Father of the Indian Constitution?',
    questionHi: 'भारतीय संविधान के जनक के रूप में किसे जाना जाता है?',
    optionsEn: ['Dr. Rajendra Prasad', 'Dr. B.R. Ambedkar', 'Mahatma Gandhi', 'Jawaharlal Nehru'], optionsHi: ['डॉ. राजेंद्र प्रसाद', 'डॉ. बी.आर. अंबेडकर', 'महात्मा गांधी', 'जवाहरलाल नेहरू'], correctIndex: 1,
    explanationEn: 'Dr. B.R. Ambedkar chaired the Drafting Committee of the Constitution.',
    explanationHi: 'डॉ. बी.आर. अंबेडकर संविधान प्रारूप समिति के अध्यक्ष थे।'
  },
  {
    id: 'p2', subject: 'polity', difficulty: 'Medium',
    questionEn: 'Which Article guarantees Right to Free & Compulsory Education (6–14 years)?',
    questionHi: 'कौन-सा अनुच्छेद 6–14 वर्ष के बच्चों को निःशुल्क शिक्षा का अधिकार देता है?',
    optionsEn: ['Article 14', 'Article 19', 'Article 21A', 'Article 32'], optionsHi: ['अनुच्छेद 14', 'अनुच्छेद 19', 'अनुच्छेद 21A', 'अनुच्छेद 32'], correctIndex: 2,
    explanationEn: '86th Amendment (2002) inserted Article 21A.',
    explanationHi: '86वें संविधान संशोधन (2002) द्वारा अनुच्छेद 21A जोड़ा गया।'
  },
  {
    id: 'p3', subject: 'polity', difficulty: 'Medium',
    questionEn: 'Minimum age to become a member of the Lok Sabha is:',
    questionHi: 'लोकसभा का सदस्य बनने की न्यूनतम आयु कितनी है?',
    optionsEn: ['21 years', '25 years', '30 years', '35 years'], optionsHi: ['21 वर्ष', '25 वर्ष', '30 वर्ष', '35 वर्ष'], correctIndex: 1,
    explanationEn: 'Lok Sabha: 25 yrs; Rajya Sabha: 30 yrs; President: 35 yrs.',
    explanationHi: 'लोकसभा: 25 वर्ष, राज्यसभा: 30 वर्ष, राष्ट्रपति: 35 वर्ष।'
  },
  {
    id: 'p4', subject: 'polity', difficulty: 'Medium',
    questionEn: 'Which Constitutional Amendment added Fundamental Duties?',
    questionHi: 'मौलिक कर्तव्यों को किस संविधान संशोधन द्वारा जोड़ा गया?',
    optionsEn: ['42nd Amendment', '44th Amendment', '73rd Amendment', '91st Amendment'], optionsHi: ['42वां संशोधन', '44वां संशोधन', '73वां संशोधन', '91वां संशोधन'], correctIndex: 0,
    explanationEn: '42nd Amendment (1976) added Part IV-A (Article 51A).',
    explanationHi: '42वें संशोधन (1976) से भाग IV-A (अनुच्छेद 51A) जोड़ा गया।'
  },
  {
    id: 'p5', subject: 'polity', difficulty: 'Hard',
    questionEn: 'Article 32 is related to:',
    questionHi: 'अनुच्छेद 32 किससे संबंधित है?',
    optionsEn: ['Right to Equality', 'Constitutional Remedies', 'Election Commission', 'Emergency'], optionsHi: ['समानता का अधिकार', 'संवैधानिक उपचारों का अधिकार', 'चुनाव आयोग', 'आपातकाल'], correctIndex: 1,
    explanationEn: 'Dr. Ambedkar called Article 32 the heart and soul of the Constitution.',
    explanationHi: 'अनुच्छेद 32 को संविधान की आत्मा कहा गया है।'
  },

  // GEOGRAPHY
  {
    id: 'g1', subject: 'geography', difficulty: 'Easy',
    questionEn: 'Which is the longest river flowing through India?',
    questionHi: 'भारत में प्रवाहित होने वाली सबसे लंबी नदी कौन-सी है?',
    optionsEn: ['Yamuna', 'Ganga', 'Godavari', 'Narmada'], optionsHi: ['यमुना', 'गंगा', 'गोदावरी', 'नर्मदा'], correctIndex: 1,
    explanationEn: 'The Ganga (~2,525 km) is the longest river in India.',
    explanationHi: 'गंगा नदी (~2,525 किमी) भारत की सबसे लंबी नदी है।'
  },
  {
    id: 'g2', subject: 'geography', difficulty: 'Easy',
    questionEn: 'How many states does the Tropic of Cancer pass through in India?',
    questionHi: 'कर्क रेखा भारत के कितने राज्यों से होकर गुजरती है?',
    optionsEn: ['6', '7', '8', '9'], optionsHi: ['6', '7', '8', '9'], correctIndex: 2,
    explanationEn: 'It passes through 8 states: GJ, RJ, MP, CG, JH, WB, TR, MZ.',
    explanationHi: 'कर्क रेखा भारत के 8 राज्यों से होकर गुजरती है।'
  },
  {
    id: 'g3', subject: 'geography', difficulty: 'Medium',
    questionEn: 'Which layer of the atmosphere contains the Ozone layer?',
    questionHi: 'ओजोन परत वायुमंडल की किस परत में पाई जाती है?',
    optionsEn: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'], optionsHi: ['क्षोभमंडल', 'समतापमंडल', 'मध्यमंडल', 'तापमंडल'], correctIndex: 1,
    explanationEn: 'The ozone layer lies in the Stratosphere and absorbs UV rays.',
    explanationHi: 'ओजोन परत समतापमंडल (Stratosphere) में स्थित है।'
  },
  {
    id: 'g4', subject: 'geography', difficulty: 'Medium',
    questionEn: 'Which soil is best suited for cotton cultivation in India?',
    questionHi: 'कपास की खेती के लिए कौन-सी मिट्टी सबसे उपयुक्त है?',
    optionsEn: ['Alluvial', 'Black (Regur)', 'Red', 'Laterite'], optionsHi: ['जलोढ़', 'काली (रेगुर)', 'लाल', 'लेटराइट'], correctIndex: 1,
    explanationEn: 'Black cotton soil (Regur) retains moisture well.',
    explanationHi: 'काली मिट्टी (रेगुर) कपास उत्पादन के लिए सर्वोत्तम है।'
  },
  {
    id: 'g5', subject: 'geography', difficulty: 'Hard',
    questionEn: 'Which is the highest peak of the Eastern Ghats / South India (Peninsular)?',
    questionHi: 'प्रायद्वीपीय भारत (दक्षिण भारत) की सबसे ऊँची चोटी कौन-सी है?',
    optionsEn: ['Doda Betta', 'Anamudi', 'Mahendragiri', 'Guru Shikhar'], optionsHi: ['दोदाबेट्टा', 'अनाईमुडी', 'महेंद्रगिरि', 'गुरु शिखर'], correctIndex: 1,
    explanationEn: 'Anamudi (2,695 m) in Kerala is the highest peak in Peninsular India.',
    explanationHi: 'अनाईमुडी (2,695 मीटर) दक्षिण भारत की सबसे ऊँची चोटी है।'
  },

  // ECONOMICS
  {
    id: 'ec1', subject: 'economics', difficulty: 'Easy',
    questionEn: 'Which institution is the central bank of India?',
    questionHi: 'भारत का केंद्रीय बैंक कौन-सा है?',
    optionsEn: ['SBI', 'NABARD', 'RBI', 'SEBI'], optionsHi: ['SBI', 'NABARD', 'RBI', 'SEBI'], correctIndex: 2,
    explanationEn: 'Reserve Bank of India (RBI), established in 1935.',
    explanationHi: 'भारतीय रिजर्व बैंक (RBI), स्थापना 1 अप्रैल 1935।'
  },
  {
    id: 'ec2', subject: 'economics', difficulty: 'Medium',
    questionEn: 'GDP stands for:',
    questionHi: 'GDP का पूर्ण रूप क्या है?',
    optionsEn: ['Gross Domestic Product', 'General Data Policy', 'Global Development Plan', 'Gross Demand Price'], optionsHi: ['सकल घरेलू उत्पाद', 'सामान्य डेटा नीति', 'वैश्विक विकास योजना', 'सकल मांग मूल्य'], correctIndex: 0,
    explanationEn: 'GDP measures the total value of goods & services produced inside a country.',
    explanationHi: 'GDP देश की सीमा के भीतर उत्पादित वस्तुओं व सेवाओं का कुल मूल्य है।'
  },
  {
    id: 'ec3', subject: 'economics', difficulty: 'Medium',
    questionEn: 'When was GST implemented in India?',
    questionHi: 'भारत में GST कब लागू हुआ था?',
    optionsEn: ['1 April 2016', '1 July 2017', '1 Jan 2018', '1 July 2016'], optionsHi: ['1 अप्रैल 2016', '1 जुलाई 2017', '1 जनवरी 2018', '1 जुलाई 2016'], correctIndex: 1,
    explanationEn: 'GST came into effect nationwide on 1 July 2017.',
    explanationHi: 'भारत में 1 जुलाई 2017 से GST लागू किया गया।'
  },
  {
    id: 'ec4', subject: 'economics', difficulty: 'Medium',
    questionEn: 'The Repo Rate is the rate at which:',
    questionHi: 'रेपो रेट (Repo Rate) वह दर है जिस पर:',
    optionsEn: ['Banks lend to customers', 'RBI lends short-term money to banks', 'Customers deposit money', 'RBI borrows from banks'], optionsHi: ['बैंक ग्राहकों को कर्ज देते हैं', 'RBI बैंकों को अल्पकालिक ऋण देता है', 'ग्राहक जमा करते हैं', 'RBI बैंकों से उधार लेता है'], correctIndex: 1,
    explanationEn: 'Repo rate is RBI’s key short-term lending rate to commercial banks.',
    explanationHi: 'रेपो रेट पर RBI वाणिज्यिक बैंकों को अल्पकालिक ऋण देता है।'
  },
  {
    id: 'ec5', subject: 'economics', difficulty: 'Hard',
    questionEn: 'Which body regulates the stock market in India?',
    questionHi: 'भारत में शेयर बाजार को कौन-सी संस्था नियंत्रित करती है?',
    optionsEn: ['IRDAI', 'SEBI', 'TRAI', 'FSSAI'], optionsHi: ['IRDAI', 'SEBI', 'TRAI', 'FSSAI'], correctIndex: 1,
    explanationEn: 'Securities and Exchange Board of India (SEBI).',
    explanationHi: 'भारतीय प्रतिभूति और विनिमय बोर्ड (SEBI)।'
  },

  // COMPUTER & STATIC GK
  {
    id: 'c1', subject: 'computer_gk', difficulty: 'Easy',
    questionEn: 'CPU stands for:',
    questionHi: 'CPU का पूरा नाम क्या है?',
    optionsEn: ['Central Process Unit', 'Central Processing Unit', 'Computer Personal Unit', 'Control Program Unit'], optionsHi: ['सेंट्रल प्रोसेस यूनिट', 'सेंट्रल प्रोसेसिंग यूनिट', 'कंप्यूटर पर्सनल यूनिट', 'कंट्रोल प्रोग्राम यूनिट'], correctIndex: 1,
    explanationEn: 'CPU is the brain of the computer — Central Processing Unit.',
    explanationHi: 'CPU कंप्यूटर का मस्तिष्क (Central Processing Unit) है।'
  },
  {
    id: 'c2', subject: 'computer_gk', difficulty: 'Easy',
    questionEn: 'Which memory is volatile (cleared on power off)?',
    questionHi: 'कौन-सी मेमोरी अस्थायी (Volatile) होती है?',
    optionsEn: ['ROM', 'Hard Disk', 'RAM', 'SSD'], optionsHi: ['ROM', 'हार्ड डिस्क', 'RAM', 'SSD'], correctIndex: 2,
    explanationEn: 'RAM (Random Access Memory) loses data when power is turned off.',
    explanationHi: 'बिजली बंद होने पर RAM का डेटा मिट जाता है।'
  },
  {
    id: 'c3', subject: 'computer_gk', difficulty: 'Medium',
    questionEn: '1 Kilobyte (KB) in binary equals how many Bytes?',
    questionHi: '1 किलोबाइट (KB) कितने बाइट्स के बराबर होता है?',
    optionsEn: ['1000', '1024', '512', '2048'], optionsHi: ['1000', '1024', '512', '2048'], correctIndex: 1,
    explanationEn: 'In binary computing, 1 KB = 2¹⁰ = 1024 bytes.',
    explanationHi: 'कंप्यूटर बाइनरी प्रणाली में 1 KB = 1024 बाइट्स।'
  },
  {
    id: 'c4', subject: 'computer_gk', difficulty: 'Medium',
    questionEn: 'Keyboard shortcut to paste copied text:',
    questionHi: 'कॉपी किए गए टेक्स्ट को पेस्ट करने का शॉर्टकट क्या है?',
    optionsEn: ['Ctrl + C', 'Ctrl + X', 'Ctrl + V', 'Ctrl + Z'], optionsHi: ['Ctrl + C', 'Ctrl + X', 'Ctrl + V', 'Ctrl + Z'], correctIndex: 2,
    explanationEn: 'Ctrl+C copies, Ctrl+X cuts, Ctrl+V pastes, Ctrl+Z undoes.',
    explanationHi: 'Ctrl + V पेस्ट करने के लिए प्रयोग किया जाता है।'
  },
  {
    id: 'c5', subject: 'computer_gk', difficulty: 'Hard',
    questionEn: 'HTTP stands for:',
    questionHi: 'HTTP का पूर्ण रूप क्या है?',
    optionsEn: ['HyperText Transfer Protocol', 'HighText Transmission Path', 'Hyper Transfer Text Program', 'Host Text Transfer Protocol'], optionsHi: ['HyperText Transfer Protocol', 'HighText Transmission Path', 'Hyper Transfer Text Program', 'Host Text Transfer Protocol'], correctIndex: 0,
    explanationEn: 'HTTPS adds TLS encryption on top of HTTP.',
    explanationHi: 'HTTP वेब संचार का मुख्य प्रोटोकॉल है; HTTPS सुरक्षित संस्करण है।'
  }
];
