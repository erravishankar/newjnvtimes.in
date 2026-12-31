import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import {
  AlumniApprovedDirectory,
  type PublicAlumniProfile
} from '../../components/AlumniApprovedDirectory';
import { AlumniDirectoryClient } from '../../components/AlumniDirectoryClient';
import {
  AlumniRegistrationForm,
  type AlumniOwnStatus
} from '../../components/AlumniRegistrationForm';
import { CommunityPortalView } from '../../components/CommunityPortalView';
import { COMMUNITY_MODULES } from '../../data/communityModules';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';
import { serializeSafeJsonLd } from '../../lib/jnv-schema';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Alumni Portal — JNV Network, Mentorship & Success Stories | JNV Times' },
  description:
    'JNV Alumni Network on jnvtimes.in: mentorship signup, batch directory across all 8 NVS regions, success stories, and career & competitive exam guidance.',
  alternates: { canonical: 'https://jnvtimes.in/alumni' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/alumni',
    title: 'Alumni Portal | JNV Times',
    description: COMMUNITY_MODULES.alumni.description,
    siteName: 'JNV Times'
  }
};

async function loadAlumniPortalData(): Promise<{
  approvedProfiles: PublicAlumniProfile[];
  isSignedIn: boolean;
  initialOwnStatus: AlumniOwnStatus | null;
}> {
  let isSignedIn = false;
  let initialOwnStatus: AlumniOwnStatus | null = null;
  let approvedProfiles: PublicAlumniProfile[] = [];

  try {
    const db = await getAdminDb();
    const adminAuth = await getAdminAuth();
    const jar = await cookies();
    const sessionCookie = jar.get('__session')?.value || '';

    if (adminAuth && sessionCookie) {
      try {
        const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
        isSignedIn = true;
        if (db) {
          const ownSnap = await db.collection('alumniProfiles').doc(decoded.uid).get();
          if (ownSnap.exists) {
            const od = ownSnap.data() || {};
            const st = String(od.status || 'pending');
            initialOwnStatus = {
              status: st === 'approved' || st === 'rejected' ? st : 'pending',
              fullName: typeof od.fullName === 'string' ? od.fullName : undefined
            };
          }
        }
      } catch {
        isSignedIn = false;
      }
    }

    if (db) {
      const approvedSnap = await db
        .collection('alumniProfiles')
        .where('status', '==', 'approved')
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get();

      // Expose strictly non-PII public fields (zero email or phone)
      approvedProfiles = approvedSnap.docs.map((doc) => {
        const d = doc.data() || {};
        const rawUrl = typeof d.linkedinUrl === 'string' ? d.linkedinUrl : '';
        return {
          profileId: doc.id,
          fullName: String(d.fullName || 'Alumnus'),
          jnvName: String(d.jnvName || 'JNV'),
          passoutYear: Number(d.passoutYear || 0),
          currentRole: String(d.currentRole || ''),
          organization: String(d.organization || ''),
          city: String(d.city || ''),
          mentorshipAvailable: Boolean(d.mentorshipAvailable),
          mentorshipTopics: Array.isArray(d.mentorshipTopics)
            ? d.mentorshipTopics.map(String)
            : [],
          linkedinUrl: rawUrl.startsWith('https://') ? rawUrl : '',
          shortBio: String(d.shortBio || '')
        };
      });
    }
  } catch {
    approvedProfiles = [];
  }

  return { approvedProfiles, isSignedIn, initialOwnStatus };
}

export default async function AlumniPage() {
  const { approvedProfiles, isSignedIn, initialOwnStatus } = await loadAlumniPortalData();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jnvtimes.in/' },
      { '@type': 'ListItem', position: 2, name: 'Alumni Portal', item: 'https://jnvtimes.in/alumni' }
    ]
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(breadcrumbJsonLd) }}
      />
      <div className="container flex flex-col gap-8">
        <CommunityPortalView module={COMMUNITY_MODULES.alumni} />

        {/* Verified Firestore-Approved Searchable Alumni Directory + Mentorship Request */}
        <AlumniApprovedDirectory profiles={approvedProfiles} isSignedIn={isSignedIn} />

        {/* Zero-Trust Alumni Registration & Mentorship Form */}
        <AlumniRegistrationForm
          isSignedIn={isSignedIn}
          initialOwnStatus={initialOwnStatus}
        />

        {/* Featured Success Stories Callout */}
        <section className="panel-card glass flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Featured Navodayan Success Stories</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Explore alumni journeys across IAS/IPS, IIT/AIIMS, Defence, Academia, and Entrepreneurship.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/alumni/stories" className="btn btn-primary btn-sm min-h-[44px]">
              View Success Stories
            </Link>
            <Link href="/login?next=/alumni" className="btn btn-ghost btn-sm min-h-[44px]">
              Mentor Sign In
            </Link>
          </div>
        </section>

        <AlumniDirectoryClient />
      </div>
    </main>
  );
}
