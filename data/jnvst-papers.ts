// File: /data/jnvst-papers.ts
/* ==========================================================================
   Sample Papers & Previous Year Papers (PYQ) Archive (/data/jnvst-papers.ts)
   --------------------------------------------------------------------------
   HOW TO ADD YOUR REAL PDF URLs:
   1. Upload the PDF to Google Drive (set sharing to "Anyone with the link")
      or obtain the verified official navodaya.gov.in PDF link.
   2. Replace `url: null` below with the full HTTPS URL string, e.g.:
        url: 'https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing'
   3. Entries with `url: null` intentionally show a safe "Upload PDF in /admin"
      badge so students never hit broken links.
   ========================================================================== */

export interface JnvstPaperItem {
  id: string;
  classLevel: '6' | '9';
  type: 'pyq' | 'sample' | 'answer-key';
  year: number;
  language: 'EN' | 'HI' | 'Bilingual';
  titleEn: string;
  titleHi: string;
  questions: number;
  marks: number;
  durationMinutes: number;
  highlightsEn: string;
  highlightsHi: string;
  sourceLabelEn: string;
  sourceLabelHi: string;
  url: string | null; // Replace null with your verified Google Drive / official PDF URL
}

export const JNVST_PAPERS: JnvstPaperItem[] = [
  {
    id: 'jnvst-c6-pyq-2025',
    classLevel: '6',
    type: 'pyq',
    year: 2025,
    language: 'Bilingual',
    titleEn: 'JNVST Class 6 Question Paper 2025 (Phase 1 & 2)',
    titleHi: 'JNVST कक्षा 6 प्रश्न पत्र 2025 (चरण 1 और 2)',
    questions: 80,
    marks: 100,
    durationMinutes: 120,
    highlightsEn: 'MAT (40), Arithmetic (20), Language (20) — Official Pattern',
    highlightsHi: 'मानसिक योग्यता (40), अंकगणित (20), भाषा (20) — आधिकारिक पैटर्न',
    sourceLabelEn: 'Previous Year Memory / Official Pattern',
    sourceLabelHi: 'पिछले वर्ष का प्रश्न पत्र पैटर्न',
    url: null
  },
  {
    id: 'jnvst-c6-pyq-2024',
    classLevel: '6',
    type: 'pyq',
    year: 2024,
    language: 'Bilingual',
    titleEn: 'JNVST Class 6 Question Paper 2024',
    titleHi: 'JNVST कक्षा 6 प्रश्न पत्र 2024',
    questions: 80,
    marks: 100,
    durationMinutes: 120,
    highlightsEn: 'Full 80-question paper with figure-based MAT sections',
    highlightsHi: 'आकृति आधारित मानसिक योग्यता सहित 80 प्रश्नों का पूरा पेपर',
    sourceLabelEn: 'Previous Year Archive',
    sourceLabelHi: 'पिछले वर्ष संग्रह',
    url: null
  },
  {
    id: 'jnvst-c6-pyq-2023',
    classLevel: '6',
    type: 'pyq',
    year: 2023,
    language: 'Bilingual',
    titleEn: 'JNVST Class 6 Question Paper 2023',
    titleHi: 'JNVST कक्षा 6 प्रश्न पत्र 2023',
    questions: 80,
    marks: 100,
    durationMinutes: 120,
    highlightsEn: 'Great for Arithmetic word-problem & reading passage speed',
    highlightsHi: 'अंकगणित और गद्यांश अभ्यास के लिए उपयोगी',
    sourceLabelEn: 'Previous Year Archive',
    sourceLabelHi: 'पिछले वर्ष संग्रह',
    url: null
  },
  {
    id: 'jnvst-c6-sample-1',
    classLevel: '6',
    type: 'sample',
    year: 2026,
    language: 'Bilingual',
    titleEn: 'JNVST Class 6 Full Mock Sample Paper – Set 1',
    titleHi: 'JNVST कक्षा 6 पूर्ण मॉडल सैंपल पेपर – सेट 1',
    questions: 80,
    marks: 100,
    durationMinutes: 120,
    highlightsEn: 'Expected 2026–27 difficulty level with no negative marking',
    highlightsHi: '2026–27 परीक्षा स्तर पर आधारित मॉडल पेपर (नेगेटिव मार्किंग नहीं)',
    sourceLabelEn: 'jnvtimes.in Editorial Model Paper',
    sourceLabelHi: 'jnvtimes.in मॉडल पेपर',
    url: null
  },
  {
    id: 'jnvst-c6-sample-2',
    classLevel: '6',
    type: 'sample',
    year: 2026,
    language: 'Bilingual',
    titleEn: 'JNVST Class 6 MAT Special Practice Set (40 Qs)',
    titleHi: 'JNVST कक्षा 6 मानसिक योग्यता विशेष अभ्यास सेट (40 प्रश्न)',
    questions: 40,
    marks: 50,
    durationMinutes: 45,
    highlightsEn: 'Odd-man out, pattern completion, mirror imaging & folded paper',
    highlightsHi: 'असंगत आकृति, पैटर्न पूर्ति, दर्पण प्रतिबिंब और कागज मोड़ना',
    sourceLabelEn: 'jnvtimes.in Focused Practice Set',
    sourceLabelHi: 'jnvtimes.in विशेष अभ्यास सेट',
    url: null
  },
  {
    id: 'jnvst-c9-pyq-2025',
    classLevel: '9',
    type: 'pyq',
    year: 2025,
    language: 'Bilingual',
    titleEn: 'JNVST Class 9 Lateral Entry Paper 2025',
    titleHi: 'JNVST कक्षा 9 लेटरल एंट्री प्रश्न पत्र 2025',
    questions: 100,
    marks: 100,
    durationMinutes: 150,
    highlightsEn: 'English (15), Hindi (15), Maths (35), General Science (35)',
    highlightsHi: 'अंग्रेजी (15), हिंदी (15), गणित (35), सामान्य विज्ञान (35)',
    sourceLabelEn: 'Previous Year Archive',
    sourceLabelHi: 'पिछले वर्ष संग्रह',
    url: null
  },
  {
    id: 'jnvst-c9-sample-1',
    classLevel: '9',
    type: 'sample',
    year: 2026,
    language: 'Bilingual',
    titleEn: 'JNVST Class 9 Full Model Sample Paper – Set 1',
    titleHi: 'JNVST कक्षा 9 पूर्ण मॉडल सैंपल पेपर – सेट 1',
    questions: 100,
    marks: 100,
    durationMinutes: 150,
    highlightsEn: 'Based on NCERT Class 8 syllabus for Science & Mathematics',
    highlightsHi: 'विज्ञान और गणित के लिए NCERT कक्षा 8 के पाठ्यक्रम पर आधारित',
    sourceLabelEn: 'jnvtimes.in Editorial Model Paper',
    sourceLabelHi: 'jnvtimes.in मॉडल पेपर',
    url: null
  },
  {
    id: 'jnvst-c6-omr-sheet',
    classLevel: '6',
    type: 'answer-key',
    year: 2026,
    language: 'Bilingual',
    titleEn: 'Official-Style Printable OMR Practice Sheet (80 Qs)',
    titleHi: 'प्रिंट करने योग्य OMR अभ्यास शीट (80 प्रश्न)',
    questions: 80,
    marks: 100,
    durationMinutes: 120,
    highlightsEn: 'Practice roll number bubbling and dark-circle shading before exam day',
    highlightsHi: 'परीक्षा से पहले रोल नंबर और गोले भरने का अभ्यास करें',
    sourceLabelEn: 'jnvtimes.in Printable Utility',
    sourceLabelHi: 'jnvtimes.in प्रिंट उपयोगी शीट',
    url: null
  }
];
