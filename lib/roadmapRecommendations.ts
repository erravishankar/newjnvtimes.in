import { ALL_COURSES_CATALOG, type CourseItem } from '../data/courses-catalog';
import type { ExamRoadmapItem } from '../data/examRoadmaps';

export interface RoadmapAffiliateBook {
  title: string;
  subtitle: string;
  amazonHref: string;
  flipkartHref: string;
}

export interface RoadmapRecommendations {
  courses: CourseItem[];
  affiliateBooks: RoadmapAffiliateBook[];
}

function makeBook(title: string, subtitle: string, query: string): RoadmapAffiliateBook {
  return {
    title,
    subtitle,
    amazonHref: `/api/store/go?platform=amazon&q=${encodeURIComponent(query)}`,
    flipkartHref: `/api/store/go?platform=flipkart&q=${encodeURIComponent(query)}`
  };
}

function pickCoursesBySlugs(slugs: string[]): CourseItem[] {
  const picked: CourseItem[] = [];
  for (const s of slugs) {
    const hit = ALL_COURSES_CATALOG.find((c) => c.slug === s);
    if (hit && !picked.some((p) => p.slug === hit.slug)) {
      picked.push(hit);
    }
  }
  return picked;
}

export function getRoadmapRecommendations(exam: ExamRoadmapItem): RoadmapRecommendations {
  const slug = exam.slug.toLowerCase();

  // 1. Match JNV Times Courses
  let courseSlugs: string[] = [];
  if (slug.includes('jnvst')) {
    courseSlugs = ['jnvst-class-6', 'jnvst-class-9', 'jnvst-short-notes-test'];
  } else if (slug.includes('sainik') || slug.includes('rms') || slug.includes('chs')) {
    courseSlugs = ['jnvst-class-6', 'jnvst-class-9', 'english-speaking-interview-bootcamp'];
  } else if (slug.includes('ssc') || slug.includes('rrb') || slug.includes('police')) {
    courseSlugs = ['ssc-cgl-foundation', 'english-speaking-interview-bootcamp'];
  } else if (slug.includes('ibps') || slug.includes('sbi') || slug.includes('rbi') || slug.includes('lic')) {
    courseSlugs = ['ssc-cgl-foundation', 'english-speaking-interview-bootcamp'];
  } else if (slug.includes('ctet') || slug.includes('bpsc') || slug.includes('stet')) {
    courseSlugs = ['bpsc-tre-prep', 'ssc-cgl-foundation'];
  } else if (slug.includes('neet') || slug.includes('jee') || slug.includes('cuet')) {
    courseSlugs = ['neet-jee-starter', 'class-11-12-pcm-pcb-launchpad'];
  } else if (slug.includes('upsc') || slug.includes('nda') || slug.includes('cds') || slug.includes('afcat') || slug.includes('agniveer')) {
    courseSlugs = ['ssc-cgl-foundation', 'neet-jee-starter', 'english-speaking-interview-bootcamp'];
  } else {
    courseSlugs = ['jnvst-class-6', 'ssc-cgl-foundation'];
  }

  const courses = pickCoursesBySlugs(courseSlugs);

  // 2. Match Exam-Specific Amazon & Flipkart Affiliate Books / Kits
  const affiliateBooks: RoadmapAffiliateBook[] = [
    makeBook(
      `${exam.name} Complete Guide & Solved PYQs`,
      'Latest edition comprehensive study guide + previous year solved papers',
      `${exam.name} previous year solved papers book`
    )
  ];

  if (exam.category === 'School Entrance') {
    affiliateBooks.push(
      makeBook(
        `${exam.name} Practice Sets & OMR Workbook`,
        '25+ full-length model papers with OMR sheets for exam-day speed',
        `${exam.name} practice sets workbook OMR`
      ),
      makeBook(
        'NCERT Class 5–8 Mathematics & Science Combo',
        'Official foundation textbooks for concept clarity',
        'NCERT Class 6 7 8 Maths Science books'
      )
    );
  } else if (exam.category === 'SSC & Railways' || exam.category === 'Banking & Insurance') {
    affiliateBooks.push(
      makeBook(
        'Quantitative Aptitude + Reasoning PYQ Bank',
        'Chapter-wise solved papers for Arithmetic, Advance Maths & Reasoning',
        `${exam.name} chapterwise solved papers quantitative reasoning`
      ),
      makeBook(
        'Lucent General Knowledge & English Grammar',
        'Must-have Static GK & Objective English reference set',
        'Lucent General Knowledge latest edition book'
      )
    );
  } else if (exam.category === 'Teaching & State') {
    affiliateBooks.push(
      makeBook(
        'Child Development, Pedagogy & Bihar/State GK',
        'SCERT/NCERT summary + teaching aptitude practice sets',
        `${exam.name} pedagogy general studies book`
      ),
      makeBook(
        'Hindi & English Qualifying Language Guide',
        'Complete grammar, comprehension & mock drills',
        `${exam.name} language qualifying practice book`
      )
    );
  } else if (exam.category === 'UPSC & Defence') {
    affiliateBooks.push(
      makeBook(
        'Indian Polity (Laxmikanth) & Modern History (Spectrum)',
        'Standard reference combo for GS & Defence exams',
        'M Laxmikanth Indian Polity Spectrum Modern History'
      ),
      makeBook(
        `${exam.name} Pathfinder / Topicwise PYQ Book`,
        '10-year solved papers with detailed explanations',
        `${exam.name} pathfinder solved papers book`
      )
    );
  } else {
    affiliateBooks.push(
      makeBook(
        'NCERT Fingertips / PYQ Question Bank (PCM / PCB)',
        'Line-by-line NCERT MCQs & 15-year chapterwise archive',
        `${exam.name} NCERT fingertips previous year questions`
      ),
      makeBook(
        'Formula Handbook + OMR / Mock Test Pad',
        'Quick revision formula pocketbook for final 30 days',
        `${exam.name} formula handbook revision book`
      )
    );
  }

  return { courses, affiliateBooks };
}
