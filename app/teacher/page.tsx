import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { CommunityPortalView } from '../../components/CommunityPortalView';
import { TeacherResourceForm } from '../../components/TeacherResourceForm';
import { TeacherResourcesLibrary } from '../../components/TeacherResourcesLibrary';
import { COMMUNITY_MODULES } from '../../data/communityModules';
import type {
  PublicTeacherResource,
  TeacherExamCategory,
  TeacherResourceType
} from '../../data/teacherResources';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';
import { serializeSafeJsonLd } from '../../lib/jnv-schema';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Teacher Portal — Lesson Plans, Question Bank & Teaching Exams | JNV Times' },
  description:
    'Teacher Hub on jnvtimes.in: lesson plans, JNVST question bank, syllabus tracker, CTET/Bihar STET/BPSC TRE guides, and resource submissions.',
  alternates: { canonical: 'https://jnvtimes.in/teacher' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/teacher',
    title: 'Teacher Portal | JNV Times',
    description: COMMUNITY_MODULES.teacher.description,
    siteName: 'JNV Times'
  }
};

async function loadTeacherPortalData(): Promise<{
  resources: PublicTeacherResource[];
  isSignedIn: boolean;
}> {
  let isSignedIn = false;
  let resources: PublicTeacherResource[] = [];

  try {
    const adminAuth = await getAdminAuth();
    const db = await getAdminDb();
    const jar = await cookies();
    const sessionCookie = jar.get('__session')?.value || '';

    if (adminAuth && sessionCookie) {
      try {
        await adminAuth.verifySessionCookie(sessionCookie, true);
        isSignedIn = true;
      } catch {
        isSignedIn = false;
      }
    }

    if (db) {
      const snap = await db
        .collection('teacherResources')
        .where('status', '==', 'approved')
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get();

      // Strictly zero author email/phone PII exposed
      resources = snap.docs.map((doc) => {
        const d = doc.data() || {};
        const rawUrl = typeof d.resourceUrl === 'string' ? d.resourceUrl : '';
        return {
          resourceId: doc.id,
          title: String(d.title || 'Resource'),
          subject: String(d.subject || ''),
          examCategory: (d.examCategory as TeacherExamCategory) || 'General',
          resourceType: (d.resourceType as TeacherResourceType) || 'Notes',
          resourceUrl: rawUrl.startsWith('https://') ? rawUrl : '',
          teacherName: String(d.teacherName || 'Educator'),
          schoolOrAffiliation: String(d.schoolOrAffiliation || ''),
          description: String(d.description || ''),
          createdAt: String(d.createdAt || '')
        };
      });
    }
  } catch {
    resources = [];
  }

  return { resources, isSignedIn };
}

export default async function TeacherPortalPage() {
  const { resources, isSignedIn } = await loadTeacherPortalData();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jnvtimes.in/' },
      { '@type': 'ListItem', position: 2, name: 'Teacher Portal', item: 'https://jnvtimes.in/teacher' }
    ]
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(breadcrumbJsonLd) }}
      />
      <div className="container flex flex-col gap-8">
        <CommunityPortalView module={COMMUNITY_MODULES.teacher} />
        <TeacherResourcesLibrary resources={resources} />
        <TeacherResourceForm isSignedIn={isSignedIn} />
      </div>
    </main>
  );
}
