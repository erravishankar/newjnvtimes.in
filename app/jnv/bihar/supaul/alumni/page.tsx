import type { Metadata } from 'next';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { JnvSupaulAlumniDirectory } from '../../../../../components/JnvSupaulAlumniDirectory';
import { SupaulSubNav } from '../../../../../components/SupaulSubNav';
import { JNV_SUPAUL_PROFILE } from '../../../../../data/jnv-supaul';
import { db, isFirebaseReady } from '../../../../../lib/firebase';
import type { PublicAlumniCard } from '../../../../../types/alumni';

export const revalidate = 3600;

// Sparse/pending alumni seed data → keep out of Google index until verified profiles opt in
export const metadata: Metadata = {
  title: { absolute: 'JNV Supaul Alumni Directory & Mentorship (Updating Soon) | JNVTimes' },
  description:
    'JNV Supaul alumni batch filters and moderated mentorship request flow — zero exposed personal contacts.',
  alternates: { canonical: 'https://jnvtimes.in/jnv/bihar/supaul/alumni' },
  robots: { index: false, follow: true }
};

// Clearly labeled role-desk placeholders (ZERO fabricated personal names or contacts)
const STATIC_SUPAUL_ALUMNI: PublicAlumniCard[] = [
  {
    id: 'supaul-desk-engineering',
    name: 'Alumni Desk — Engineering & Tech',
    batchYear: 2018,
    domain: 'Engineering / Tech',
    roleSummary:
      'Placeholder desk for verified JNV Supaul seniors mentoring on JEE, B.Tech, and coding pathways. Real profiles appear after opt-in review.',
    verified: false,
    mentorshipOpen: true
  },
  {
    id: 'supaul-desk-civil-services',
    name: 'Alumni Desk — Civil Services & Academics',
    batchYear: 2014,
    domain: 'Civil Services / Academia',
    roleSummary:
      'Placeholder desk for verified alumni sharing guidance on foundation building, state exams, and higher education.',
    verified: false,
    mentorshipOpen: true
  }
];

async function loadSupaulAlumni(): Promise<PublicAlumniCard[]> {
  const merged = new Map<string, PublicAlumniCard>();
  for (const item of STATIC_SUPAUL_ALUMNI) merged.set(item.id, item);

  // Optional scoped Spark-safe Firestore `jnvAlumni` merge (`schoolId == "bihar-supaul"`)
  if (isFirebaseReady && db) {
    try {
      const q = query(
        collection(db, 'jnvAlumni'),
        where('schoolId', '==', 'bihar-supaul'),
        limit(20)
      );
      const snap = await getDocs(q);
      for (const doc of snap.docs) {
        const d = doc.data() as Record<string, unknown>;
        const name = String(d.name || '').trim();
        if (!name) continue;
        // Strict PII projection: never copy phone, email, WhatsApp, or IDs
        merged.set(doc.id, {
          id: doc.id,
          name,
          batchYear: Number(d.batchYear) || 2020,
          domain: String(d.domain || 'General'),
          roleSummary: String(d.roleSummary || ''),
          verified: Boolean(d.verified),
          mentorshipOpen: Boolean(d.mentorshipOpen)
        });
      }
    } catch {
      // Static desk fallback remains active
    }
  }

  return Array.from(merged.values());
}

export default async function JnvSupaulAlumniPage() {
  const alumni = await loadSupaulAlumni();

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <SupaulSubNav active="alumni" verificationStatus={JNV_SUPAUL_PROFILE.verificationStatus} />

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-amber w-fit">Updating soon · Zero PII Exposed</span>
          <h1 className="page-title inline-flex items-center gap-2">
            <Users size={24} style={{ color: 'var(--cyan-text)' }} />
            JNV Supaul — Alumni Directory & Mentorship
          </h1>
          <p className="page-subtitle">
            Browse by batch, request moderated mentorship guidance (queued as pending_review), or ask Navo instantly for exam prep doubts.
          </p>
        </header>

        <section className="panel-card glass">
          <JnvSupaulAlumniDirectory alumni={alumni} />
          <div className="flex flex-wrap gap-2 pt-2 no-print">
            <Link href="/contribute" className="btn btn-primary btn-sm">Submit Verified Alumni Profile</Link>
            <Link href="/alumni" className="btn btn-ghost btn-sm">All-India Alumni Directory</Link>
            <Link href="/careers" className="btn btn-ghost btn-sm">Career Guidance Hub</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
