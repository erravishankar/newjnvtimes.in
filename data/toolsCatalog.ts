export type ToolCategoryId = 'essentials' | 'study' | 'teachers';

export interface ToolCatalogItem {
  id: string;
  category: ToolCategoryId;
  href: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  badge?: string;
}

export interface ToolCategoryGroup {
  id: ToolCategoryId;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
}

export const TOOL_CATEGORIES: ToolCategoryGroup[] = [
  {
    id: 'essentials',
    titleEn: '1. Exam Essentials & Utilities',
    titleHi: '1. परीक्षा आवश्यक व यूटिलिटी टूल्स',
    subtitleEn: 'Eligibility, age cut-off, photo/signature compressor & PDF studio',
    subtitleHi: 'पात्रता, आयु गणना, फोटो/हस्ताक्षर कंप्रेसर और PDF स्टूडियो'
  },
  {
    id: 'study',
    titleEn: '2. Study, Practice & Revision',
    titleHi: '2. अध्ययन, अभ्यास व रिवीजन टूल्स',
    subtitleEn: 'OMR simulator, CGPA converter, focus timer & typing test',
    subtitleHi: 'OMR सिमुलेटर, CGPA कन्वर्टर, फोकस टाइमर व टाइपिंग टेस्ट'
  },
  {
    id: 'teachers',
    titleEn: '3. Teachers & Content Creators',
    titleHi: '3. शिक्षक एवं कंटेंट क्रिएटर्स टूल्स',
    subtitleEn: 'Printable MCQ worksheet generator & interactive flashcards',
    subtitleHi: 'प्रिंटेबल MCQ वर्कशीट जनरेटर व इंटरैक्टिव फ्लैशकार्ड्स'
  }
];

export const TOOLS_CATALOG: ToolCatalogItem[] = [
  {
    id: 'eligibility',
    category: 'essentials',
    href: '/tools/jnvst-age-calculator',
    titleEn: 'JNVST Age Eligibility Calculator',
    titleHi: 'JNVST आयु पात्रता कैलकुलेटर',
    descEn: 'Check JNVST Class 6 & Class 9 eligibility instantly by Date of Birth.',
    descHi: 'जन्म तिथि और कक्षा के अनुसार JNVST कक्षा 6 व 9 की पात्रता तुरंत जांचें।',
    badge: 'Popular'
  },
  {
    id: 'age-calculator',
    category: 'essentials',
    href: '/tools/exam-age-calculator',
    titleEn: 'Exam Age Cut-Off Calculator',
    titleHi: 'सरकारी परीक्षा आयु कैलकुलेटर',
    descEn: 'Exact age in years, months & days on SSC, BPSC, UPSC cut-off dates.',
    descHi: 'SSC, BPSC व UPSC कट-ऑफ तिथि पर सटीक आयु (वर्ष, माह, दिन) निकालें।',
    badge: 'SSC / BPSC'
  },
  {
    id: 'photo-resizer',
    category: 'essentials',
    href: '/tools/photo-resizer',
    titleEn: 'Photo & Signature Resizer (20–50 KB)',
    titleHi: 'फोटो व हस्ताक्षर रिसाइज़र (20–50 KB)',
    descEn: 'Compress & resize exam photos/signatures to exact KB & dimensions in-browser.',
    descHi: 'NTA, SSC व JNV फॉर्म के लिए फोटो/हस्ताक्षर को सटीक KB व साइज में बदलें।',
    badge: 'Zero Upload'
  },
  {
    id: 'pdf-studio',
    category: 'essentials',
    href: '/tools/pdf-studio',
    titleEn: 'Image-to-PDF & Notes Combiner',
    titleHi: 'इमेज-टू-PDF व नोट्स कंबाइनर',
    descEn: 'Convert multiple exam notes or photos into a single downloadable PDF.',
    descHi: 'नोट्स और फोटो को मिलाकर तुरंत एक डाउनलोड करने योग्य PDF बनाएं।'
  },
  {
    id: 'omr',
    category: 'study',
    href: '/tools/omr-score-calculator',
    titleEn: 'OMR Score & Negative Marking Calculator',
    titleHi: 'OMR स्कोर व नेगेटिव मार्किंग कैलकुलेटर',
    descEn: 'Negative-marking score breakdown & accuracy tracker for top exams.',
    descHi: 'नेगेटिव मार्किंग के साथ सटीक स्कोर व सटीकता प्रतिशत गणना।',
    badge: 'Mock Ready'
  },
  {
    id: 'percentage-cgpa',
    category: 'study',
    href: '/tools/cgpa-percentage-converter',
    titleEn: 'Percentage, CGPA & Marks Converter',
    titleHi: 'प्रतिशत, CGPA व अंक कन्वर्टर',
    descEn: 'Convert CBSE 9.5x CGPA, total marks & percentage with division check.',
    descHi: 'CBSE 9.5x CGPA, कुल अंक और प्रतिशत की तुरंत गणना करें।'
  },
  {
    id: 'focus-timer',
    category: 'study',
    href: '/tools/focus-timer',
    titleEn: 'Pomodoro & Exam Countdown Timer',
    titleHi: 'पोमोडोरो व परीक्षा काउंटडाउन टाइमर',
    descEn: '25/5 & 50/10 study focus timer plus live countdowns for top exams.',
    descHi: 'फोकस स्टडी टाइमर और आगामी प्रमुख परीक्षाओं का लाइव काउंटडाउन।'
  },
  {
    id: 'typing-test',
    category: 'study',
    href: '/tools/typing-test',
    titleEn: 'Typing Speed Test (EN / HI)',
    titleHi: 'टाइपिंग स्पीड टेस्ट (EN / HI)',
    descEn: 'SSC CGL/CHSL typing practice with live WPM & accuracy tracker.',
    descHi: 'SSC CGL/CHSL के लिए लाइव WPM और सटीकता ट्रैकर के साथ टाइपिंग अभ्यास।',
    badge: 'SSC CGL'
  },
  {
    id: 'quiz-generator',
    category: 'teachers',
    href: '/tools/quiz-generator',
    titleEn: 'Quick Quiz & MCQ Worksheet Generator',
    titleHi: 'क्विक क्विज़ व MCQ वर्कशीट जनरेटर',
    descEn: 'Create printable A4 MCQ PDF worksheets or interactive practice quizzes.',
    descHi: 'प्रिंटेबल A4 MCQ PDF वर्कशीट या इंटरैक्टिव अभ्यास क्विज़ तैयार करें।',
    badge: 'Teachers'
  },
  {
    id: 'flashcards',
    category: 'teachers',
    href: '/tools/flashcards',
    titleEn: 'Interactive Flashcard Maker',
    titleHi: 'इंटरैक्टिव फ्लैशकार्ड मेकर',
    descEn: 'Flip-card decks for formulas, vocabulary & GK dates saved locally.',
    descHi: 'फॉर्मूला, शब्दावली और GK तिथियों के लिए इंटरैक्टिव फ्लिप-कार्ड डेक।'
  }
];
