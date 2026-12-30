import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About JNV Times | jnvtimes.in',
  description:
    'Learn about JNV Times, an independent digital hub built for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants across India.'
};

export default function AboutPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 860 }}>
        <article className="article-body glass">
          <span className="badge badge-new" style={{ width: 'fit-content' }}>About Us</span>
          <h1 className="page-title">About JNV Times</h1>
          <p>
            <strong>JNV Times (jnvtimes.in)</strong> is an independent, community-first digital hub dedicated to Jawahar Navodaya Vidyalaya (JNV) students, alumni, teachers, parents, and JNVST aspirants across all 8 NVS Regional Offices in India.
          </p>
          <p>
            Our goal is to make Navodaya-related educational information clear, accurate, and fast to access on every mobile network. Instead of scattering critical updates across PDFs and chat forwards, we organize JNVST Class 6, 9, and 11 lateral entry admission timelines, CBSE board exam trackers, Previous Year Question Papers (PYQs), interactive Vidyalaya profiles, daily practice quizzes, and verified alumni mentorship stories in one structured platform.
          </p>
          <h2 className="panel-title">Editorial Standards &amp; Independence</h2>
          <p>
            Every guide, exam tracker, and school summary published on jnvtimes.in is reviewed against publicly available academic circulars before publication. We maintain strict editorial independence: JNV Times is <strong>not</strong> affiliated with, endorsed by, or operated by Navodaya Vidyalaya Samiti (NVS), CBSE, or the Ministry of Education, Government of India.
          </p>
          <div className="modal-info-grid">
            <div className="modal-info-box"><span>Coverage</span><strong>8 NVS Regions · 648+ JNVs</strong></div>
            <div className="modal-info-box"><span>Languages</span><strong>English &amp; Hindi (EN | हिं)</strong></div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/contact" className="btn btn-primary btn-sm">Contact Editorial Desk</Link>
            <Link href="/disclaimer" className="btn btn-ghost btn-sm">Read Full Disclaimer</Link>
            <Link href="/privacy-policy" className="btn btn-ghost btn-sm">Privacy Policy</Link>
          </div>
        </article>
      </div>
    </main>
  );
}
