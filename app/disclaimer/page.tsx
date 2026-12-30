import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer | JNV Times (jnvtimes.in)',
  description: 'Official disclaimer clarifying that jnvtimes.in is an independent informational portal and not an official NVS website.'
};

export default function DisclaimerPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 820 }}>
        <article className="article-body glass">
          <span className="badge badge-urgent" style={{ width: 'fit-content' }}>Important Notice</span>
          <h1 className="page-title">Disclaimer</h1>
          <p>
            <strong>JNV Times (jnvtimes.in)</strong> is an <strong>independent</strong> digital portal created for Jawahar Navodaya Vidyalaya (JNV) students, alumni, teachers, and aspirants. It is <strong>not</strong> an official website of Navodaya Vidyalaya Samiti (NVS), CBSE, or the Ministry of Education, Government of India.
          </p>
          <p>
            While we strive for timely accuracy across JNVST updates, lateral entry guides, school profiles, and PYQ blueprints, readers must always verify final admit cards, seat matrices, result notifications, and recruitment circulars directly on{' '}
            <a href="https://navodaya.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              navodaya.gov.in
            </a>{' '}
            and{' '}
            <a href="https://www.cbse.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              cbse.gov.in
            </a>.
          </p>
        </article>
      </div>
    </main>
  );
}
