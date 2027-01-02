import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { CommunityPortalView } from '../../components/CommunityPortalView';
import { PortalToolsStrip } from '../../components/PortalToolsStrip';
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

interface OwnTeacherSubmission {
  resourceId: string;
  title: string;
  status: string;
  examCategory: string;
}

async function loadTeacherPortalData(): Promise<{
  resources: PublicTeacherResource[];
  ownSubmissions: OwnTeacherSubmission[];
  isSignedIn: boolean;
}> {
  let isSignedIn = false;
  let uid = '';
  let resources: PublicTeacherResource[] = [];
  let ownSubmissions: OwnTeacherSubmission[] = [];

  try {
    const adminAuth = await getAdminAuth();
    const db = await getAdminDb();
    const jar = await cookies();
    const sessionCookie = jar.get('__session')?.value || '';

    if (adminAuth && sessionCookie) {
      try {
        const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
        isSignedIn = true;
        uid = decoded.uid;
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

      if (uid) {
        const ownSnap = await db
          .collection('teacherResources')
          .where('authorUserId', '==', uid)
          .limit(20)
          .get();
        ownSubmissions = ownSnap.docs.map((doc) => {
          const d = doc.data() || {};
          return {
            resourceId: doc.id,
            title: String(d.title || doc.id),
            status: String(d.status || 'pending'),
            examCategory: String(d.examCategory || 'General')
          };
        });
      }
    }
  } catch {
    resources = [];
    ownSubmissions = [];
  }

  return { resources, ownSubmissions, isSignedIn };
}

export default async function TeacherPortalPage() {
  const { resources, ownSubmissions, isSignedIn } = await loadTeacherPortalData();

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

        {/* Contributor Dashboard Banner for signed-in teachers */}
        {isSignedIn && ownSubmissions.length > 0 && (
          <section className="panel-card glass" style={{ gap: 10 }}>
            <h2 className="text-base font-bold">My Submitted Resources ({ownSubmissions.length})</h2>
            <div className="flex flex-wrap gap-2">
              {ownSubmissions.map((s) => (
                <div
                  key={s.resourceId}
                  className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <strong>{s.title}</strong>
                  <span
                    className={`badge uppercase text-[10px] ${
                      s.status === 'approved'
                        ? 'badge-verified'
                        : s.status === 'rejected'
                          ? 'badge-neutral'
                          : 'badge-amber'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        <TeacherResourcesLibrary resources={resources} />
        <PortalToolsStrip variant="teacher" />
        <TeacherResourceForm isSignedIn={isSignedIn} />
      </div>
    </main>
  );
}
