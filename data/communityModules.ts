/* ==========================================================================
   Community Portals Config (/data/communityModules.ts)
   - Strongly typed static config for Student, Teacher, and Alumni portals.
   - Zero Firestore reads on Spark ($0/month) plan.
   ========================================================================== */

export type CommunityModuleSlug = 'student' | 'teacher' | 'alumni';

export interface CommunityHighlight {
  title: string;
  summary: string;
  href: string;
}

export interface CommunityQuickLink {
  label: string;
  href: string;
}

export interface CommunityModuleConfig {
  slug: CommunityModuleSlug;
  title: string;
  tagline: string;
  description: string;
  accentColor: string;
  highlights: CommunityHighlight[];
  quickLinks: CommunityQuickLink[];
  cta: {
    label: string;
    href: string;
    secondaryLabel?: string;
    secondaryHref?: string;
  };
}

export const COMMUNITY_MODULES: Record<CommunityModuleSlug, CommunityModuleConfig> = {
  student: {
    slug: 'student',
    title: 'Student Portal',
    tagline: 'Roadmaps, Mock Tests, Previous Year Papers & Orders',
    description:
      'Everything a Navodaya aspirant or current JNV student needs in one fast, distraction-free workspace — exam roadmaps, timed OMR mocks, PYQs, study resources, and order receipts.',
    accentColor: '#00F0FF',
    highlights: [
      {
        title: 'Exam Preparation Roadmaps',
        summary: 'Stage-by-stage study timelines across 27 Indian exams — JNVST, Sainik School, SSC, Banking, UPSC, JEE, NEET & CUET.',
        href: '/roadmap'
      },
      {
        title: 'Timed Mock Tests & OMR Practice',
        summary: 'Class 6 & Class 9 JNVST interactive mocks, OMR bubbling sheet, and auto-saved Mistake Notebook.',
        href: '/jnvst-prep/omr'
      },
      {
        title: 'Previous Year Papers & Study Sheets',
        summary: 'Searchable PYQ archive, bilingual Q&A solutions, and printable revision sheets.',
        href: '/resources'
      },
      {
        title: 'Orders & Print-Ready Receipts',
        summary: 'Track your course enrollments and download verified PayU PDF/text receipts anytime.',
        href: '/orders'
      }
    ],
    quickLinks: [
      { label: 'All 27 Roadmaps', href: '/roadmap' },
      { label: 'JNVST Prep Hub', href: '/jnvst-prep' },
      { label: 'Browse Courses', href: '/courses' },
      { label: 'My Orders', href: '/orders' },
      { label: 'Ask Navo AI', href: '/e-jnv' }
    ],
    cta: {
      label: 'Explore Exam Roadmaps',
      href: '/roadmap',
      secondaryLabel: 'Start JNVST Mock Test',
      secondaryHref: '/jnvst-prep/mocks'
    }
  },
  teacher: {
    slug: 'teacher',
    title: 'Teacher Portal',
    tagline: 'Lesson Plans, Question Bank, Syllabus Tracker & Teaching Exams',
    description:
      'Designed for JNV teachers, TGT/PGT aspirants, and academic mentors — access structured CBSE/JNVST syllabi, question banks, CTET/BPSC TRE/STET roadmaps, and resource contribution tools.',
    accentColor: '#F59E0B',
    highlights: [
      {
        title: 'Teaching Exam Roadmaps',
        summary: 'Structured preparation timelines for CTET, Bihar STET / BPSC TRE, NVS TGT/PGT, and state teaching recruitments.',
        href: '/roadmap/ctet'
      },
      {
        title: 'JNVST Question Bank & PYQ Archive',
        summary: 'Class 6 & Class 9 Mental Ability, Arithmetic, Maths, Science & Language sets ready for classroom practice.',
        href: '/jnvst-prep'
      },
      {
        title: 'Syllabus & Exam Tracker',
        summary: 'Track CBSE/NVS admission timelines, eligibility rules, and mandatory document checklists.',
        href: '/tracker'
      },
      {
        title: 'Lesson Plans & Resource Submissions',
        summary: 'Browse printable study sheets or submit classroom notes and sample papers for Navodayan students.',
        href: '/contribute'
      }
    ],
    quickLinks: [
      { label: 'CTET Roadmap', href: '/roadmap/ctet' },
      { label: 'Bihar STET / BPSC TRE', href: '/roadmap/bihar-stet-bpsc-tre' },
      { label: 'NVS Teacher Jobs', href: '/careers/nvs-jobs' },
      { label: 'Study Resources', href: '/resources' },
      { label: 'Submit Notes / PYQs', href: '/contribute' }
    ],
    cta: {
      label: 'Contribute Classroom Notes',
      href: '/contribute',
      secondaryLabel: 'View NVS Recruitment Guide',
      secondaryHref: '/careers/nvs-jobs'
    }
  },
  alumni: {
    slug: 'alumni',
    title: 'Alumni Portal',
    tagline: 'JNV Alumni Network, Mentorship Program & Success Stories',
    description:
      'Connect across batches and all 8 NVS Regional Offices — mentor younger Navodayans for JEE, NEET, UPSC & Defence, read alumni journeys, and list your profile in the directory.',
    accentColor: '#10B981',
    highlights: [
      {
        title: 'JNV Alumni Batch Directory',
        summary: 'Browse verified alumni across Civil Services, Tech, Medicine, Academia, and Entrepreneurship.',
        href: '/alumni#directory'
      },
      {
        title: 'Mentorship Signup Program',
        summary: 'Sign in to volunteer as a career/exam mentor or submit moderated guidance for students.',
        href: '/login?next=/alumni'
      },
      {
        title: 'Navodayan Success Stories',
        summary: 'Read inspiring real journeys of former JNV students across India and global institutions.',
        href: '/alumni/stories'
      },
      {
        title: 'Career & Competitive Guidance',
        summary: 'Share preparation notes for UPSC CSE, JEE/NEET, NDA, Banking, and SSC roadmaps.',
        href: '/roadmap'
      }
    ],
    quickLinks: [
      { label: 'Sign In for Mentorship', href: '/login?next=/alumni' },
      { label: 'Success Stories', href: '/alumni/stories' },
      { label: 'Dakshana Guide', href: '/partners/dakshana' },
      { label: 'Volunteer Careers', href: '/careers' },
      { label: 'All-India JNV Directory', href: '/directory' }
    ],
    cta: {
      label: 'Sign In for Mentorship',
      href: '/login?next=/alumni',
      secondaryLabel: 'Read Success Stories',
      secondaryHref: '/alumni/stories'
    }
  }
};

export const COMMUNITY_MODULE_LIST: CommunityModuleConfig[] = [
  COMMUNITY_MODULES.student,
  COMMUNITY_MODULES.teacher,
  COMMUNITY_MODULES.alumni
];
