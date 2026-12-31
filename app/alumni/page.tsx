import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { ExternalLink } from 'lucide-react';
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

interface PublicAlumniProfile {
  profileId: string;
  fullName: string;
  jnvName: string;
  passoutYear: number;
  currentRole: string;
  organization: string;
  city: string;
  mentorshipAvailable: boolean;
  mentorshipTopics: string[];
  linkedinUrl: string;
  shortBio: string;
}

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

        {/* Verified Firestore-Approved Alumni Profiles (Zero PII) */}
        {approvedProfiles.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="panel-title">Verified Alumni Mentors &amp; Members</h2>
              <span className="badge badge-verified text-[10px]">
                {approvedProfiles.length} Approved
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {approvedProfiles.map((p) => (
                <article key={p.profileId} className="panel-card glass">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <strong className="text-base block">{p.fullName}</strong>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {p.currentRole}
                        {p.organization ? ` · ${p.organization}` : ''}
                      </span>
                    </div>
                    <span className="badge badge-amber text-[10px]">Batch {p.passoutYear}</span>
                  </div>
                  <span className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                    {p.jnvName} · {p.city}
                  </span>
                  <p className="text-xs leading-relaxed">{p.shortBio}</p>
                  {p.mentorshipAvailable && p.mentorshipTopics.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {p.mentorshipTopics.map((t) => (
                        <span key={t} className="badge badge-new text-[10px]">{t}</span>
                      ))}
                    </div>
                  )}
                  {p.linkedinUrl && (
                    <a
                      href={p.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs underline w-fit"
                      style={{ color: 'var(--cyan-text)' }}
                    >
                      LinkedIn Profile <ExternalLink size={12} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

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
