import { ALL_COURSES_CATALOG, type CourseItem } from '../data/courses-catalog';
import type { ExamRoadmapItem } from '../data/examRoadmaps';

export interface RoadmapAffiliateBook {
  title: string;
  subtitle: string;
  amazonHref: string;
  flipkartHref: string;
}

export interface RoadmapTeacherSite {
  name: string;
  type: 'Official Site' | 'YouTube Channel' | 'Online Coaching' | 'Top Educator';
  subjectFocus: string;
  url: string;
}

export interface RoadmapRecommendations {
  courses: CourseItem[];
  affiliateBooks: RoadmapAffiliateBook[];
  teachersAndSites: RoadmapTeacherSite[];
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

  const teachersAndSites: RoadmapTeacherSite[] = [];
  if (slug.includes('jnvst')) {
    teachersAndSites.push(
      { name: 'Navodaya Vidyalaya Samiti (Official)', type: 'Official Site', subjectFocus: 'Prospectus, Admit Card & Results', url: 'https://navodaya.gov.in' },
      { name: 'All Rounder BSS', type: 'YouTube Channel', subjectFocus: 'JNVST Mental Ability & Maths', url: 'https://www.youtube.com/results?search_query=All+Rounder+BSS+JNVST' },
      { name: 'DronSchool', type: 'Online Coaching', subjectFocus: 'JNVST Class 6 & 9 Mock Prep', url: 'https://www.youtube.com/results?search_query=DronSchool+JNVST' },
      { name: 'Magnet Brains (NCERT)', type: 'YouTube Channel', subjectFocus: 'Free Class 5–8 NCERT Foundation', url: 'https://www.youtube.com/results?search_query=Magnet+Brains+NCERT+Maths' }
    );
  } else if (exam.category === 'School Entrance') {
    const official = slug.includes('sainik')
      ? { name: 'NTA AISSEE (Official)', url: 'https://exams.nta.ac.in/AISSEE/' }
      : slug.includes('rms')
        ? { name: 'Rashtriya Military School (Official)', url: 'https://www.rashtriyamilitaryschools.edu.in' }
        : { name: 'BHU CHS Portal (Official)', url: 'https://bhuonline.in' };
    teachersAndSites.push(
      { name: official.name, type: 'Official Site', subjectFocus: 'Official Notices, Syllabus & Forms', url: official.url },
      { name: 'All Rounder BSS', type: 'YouTube Channel', subjectFocus: 'Sainik / RMS / CHS Entrance', url: `https://www.youtube.com/results?search_query=All+Rounder+BSS+${encodeURIComponent(exam.name)}` },
      { name: 'Adda247 School Prep', type: 'Online Coaching', subjectFocus: 'Maths, Reasoning & GK Live Classes', url: `https://www.youtube.com/results?search_query=Adda247+${encodeURIComponent(exam.name)}` },
      { name: 'DronSchool', type: 'Top Educator', subjectFocus: 'School Entrance PYQ Strategy', url: `https://www.youtube.com/results?search_query=DronSchool+${encodeURIComponent(exam.name)}` }
    );
  } else if (exam.category === 'SSC & Railways') {
    const isRail = slug.includes('rrb');
    teachersAndSites.push(
      {
        name: isRail ? 'Indian Railways RRB (Official)' : 'Staff Selection Commission (Official)',
        type: 'Official Site',
        subjectFocus: 'Official Notifications & Answer Keys',
        url: isRail ? 'https://indianrailways.gov.in' : 'https://ssc.gov.in'
      },
      { name: 'Gagan Pratap / Abhinay Maths', type: 'Top Educator', subjectFocus: 'Quantitative Aptitude & Shortcuts', url: 'https://www.youtube.com/results?search_query=Gagan+Pratap+Maths+SSC' },
      { name: 'Neetu Singh (KD Campus)', type: 'Top Educator', subjectFocus: 'English Grammar & Vocab', url: 'https://www.youtube.com/results?search_query=Neetu+Singh+English+SSC' },
      { name: 'Parmar SSC & Khan GS', type: 'YouTube Channel', subjectFocus: 'Static GK, Science & Current Affairs', url: 'https://www.youtube.com/results?search_query=Parmar+SSC+GK' }
    );
  } else if (exam.category === 'Banking & Insurance') {
    const official = slug.includes('sbi')
      ? { name: 'SBI Careers (Official)', url: 'https://sbi.co.in/web/careers' }
      : slug.includes('rbi')
        ? { name: 'RBI Opportunities (Official)', url: 'https://opportunities.rbi.org.in' }
        : slug.includes('lic')
          ? { name: 'LIC India Careers (Official)', url: 'https://licindia.in' }
          : { name: 'IBPS Official Portal', url: 'https://www.ibps.in' };
    teachersAndSites.push(
      { name: official.name, type: 'Official Site', subjectFocus: 'Exam Calendar, Forms & Cut-offs', url: official.url },
      { name: 'Ankush Lamba (Banking Chronicle)', type: 'Top Educator', subjectFocus: 'Puzzles & Seating Arrangement', url: 'https://www.youtube.com/results?search_query=Ankush+Lamba+Banking+Chronicle' },
      { name: 'Ashish Arora (Studified)', type: 'Top Educator', subjectFocus: 'DI, Arithmetic & Speed Maths', url: 'https://www.youtube.com/results?search_query=Ashish+Arora+Studified+Quant' },
      { name: 'Nimisha Bansal', type: 'YouTube Channel', subjectFocus: 'Banking English & RC Mastery', url: 'https://www.youtube.com/results?search_query=Nimisha+Bansal+English' }
    );
  } else if (exam.category === 'Teaching & State') {
    const official = slug.includes('ctet')
      ? { name: 'CTET Official (CBSE)', url: 'https://ctet.nic.in' }
      : slug.includes('uppsc')
        ? { name: 'UPPSC Official Portal', url: 'https://uppsc.up.nic.in' }
        : { name: 'BPSC Official Portal', url: 'https://www.bpsc.bih.nic.in' };
    teachersAndSites.push(
      { name: official.name, type: 'Official Site', subjectFocus: 'Official Syllabus, Admit Card & Merit', url: official.url },
      { name: "Let's LEARN (Himanshi Singh)", type: 'Top Educator', subjectFocus: 'CDP, Pedagogy & Teaching Exams', url: 'https://www.youtube.com/results?search_query=Lets+LEARN+Himanshi+Singh+CTET' },
      { name: 'Sachin Academy', type: 'Online Coaching', subjectFocus: 'CTET / STET / BPSC TRE Classes', url: 'https://www.youtube.com/results?search_query=Sachin+Academy+BPSC+TRE+CTET' },
      { name: 'Khan GS / BPSC Wallah', type: 'YouTube Channel', subjectFocus: 'Bihar Special GK, History & GS', url: 'https://www.youtube.com/results?search_query=Khan+GS+Research+Centre+BPSC' }
    );
  } else if (exam.category === 'UPSC & Defence') {
    const official = slug.includes('afcat')
      ? { name: 'AFCAT CDAC (Official)', url: 'https://afcat.cdac.in' }
      : slug.includes('agniveer')
        ? { name: 'Join Indian Army (Official)', url: 'https://joinindianarmy.nic.in' }
        : { name: 'UPSC Official Portal', url: 'https://upsc.gov.in' };
    teachersAndSites.push(
      { name: official.name, type: 'Official Site', subjectFocus: 'Notifications, PYQs & Final Lists', url: official.url },
      { name: 'Drishti IAS (Vikas Divyakirti)', type: 'Online Coaching', subjectFocus: 'GS, Ethics, Essay & Hindi Medium', url: 'https://www.drishtiias.com' },
      { name: 'StudyIQ IAS / Vision IAS', type: 'YouTube Channel', subjectFocus: 'Daily Current Affairs & Editorial', url: 'https://www.youtube.com/results?search_query=StudyIQ+IAS+Current+Affairs' },
      { name: 'Defence Wallah / CDS Journey', type: 'Top Educator', subjectFocus: 'NDA, CDS, AFCAT & SSB Strategy', url: 'https://www.youtube.com/results?search_query=Defence+Wallah+NDA+CDS' }
    );
  } else {
    const official = slug.includes('neet')
      ? { name: 'NTA NEET UG (Official)', url: 'https://exams.nta.ac.in/NEET/' }
      : slug.includes('cuet')
        ? { name: 'NTA CUET UG (Official)', url: 'https://exams.nta.ac.in/CUET-UG/' }
        : { name: 'NTA JEE Main (Official)', url: 'https://jeemain.nta.ac.in' };
    teachersAndSites.push(
      { name: official.name, type: 'Official Site', subjectFocus: 'Official Information Bulletin & Score', url: official.url },
      { name: 'Physics Wallah (Alakh Pandey)', type: 'Online Coaching', subjectFocus: 'Physics, Chemistry, Maths & Bio', url: 'https://www.pw.live' },
      { name: 'Mohit Tyagi (Competishun)', type: 'Top Educator', subjectFocus: 'JEE Advanced Maths, Phy & Chem', url: 'https://www.youtube.com/results?search_query=Mohit+Tyagi+Competishun+JEE' },
      { name: 'Garima Goel / Biology at Ease', type: 'YouTube Channel', subjectFocus: 'NCERT Biology Line-by-Line Revision', url: 'https://www.youtube.com/results?search_query=Garima+Goel+Biology+NEET' }
    );
  }

  return { courses, affiliateBooks, teachersAndSites };
}
