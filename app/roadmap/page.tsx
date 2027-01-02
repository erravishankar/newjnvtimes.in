import type { Metadata } from 'next';
import { RoadmapHubClient } from '../../components/RoadmapHubClient';

export const metadata: Metadata = {
  title: { absolute: 'Competitive Exams Preparation Roadmaps | JNV Times' },
  description:
    'Step-by-step preparation roadmaps for 27 Indian competitive exams — JNVST, Sainik School, SSC CGL/CHSL, RRB, IBPS/SBI, CTET, BPSC, UPSC CSE, NDA, JEE, NEET & CUET.',
  alternates: { canonical: 'https://jnvtimes.in/roadmap' },
  openGraph: {
    type: 'website',
    url: 'https://jnvtimes.in/roadmap',
    title: 'Competitive Exams Preparation Roadmaps | JNV Times',
    description:
      'Stage-by-stage preparation timelines, eligibility, exam patterns & resource checklists across 6 exam categories.',
    siteName: 'JNV Times'
  }
};

export default function RoadmapHubPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <RoadmapHubClient />
      </div>
    </main>
  );
}
