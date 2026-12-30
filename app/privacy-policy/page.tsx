import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | JNV Times (jnvtimes.in)',
  description:
    'Privacy policy covering Google Analytics 4, Google AdSense cookies, DART/personalized ads opt-out, localStorage preferences, and user submissions on jnvtimes.in.'
};

export default function PrivacyPolicyPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 860 }}>
        <article className="article-body glass">
          <span className="badge badge-verified" style={{ width: 'fit-content' }}>Legal &amp; Privacy</span>
          <h1 className="page-title">Privacy Policy</h1>
          <p><strong>Effective Date:</strong> December 30, 2026</p>
          <p>
            At <strong>JNV Times (jnvtimes.in)</strong>, we respect visitor privacy and keep data collection minimal, transparent, and compliant with standard Google AdSense and analytics requirements.
          </p>
          <h2 className="panel-title">1. Local Browser Storage</h2>
          <p>
            Preferences such as dark/light theme, English/Hindi language selection, saved Reading List bookmarks, daily quiz streak count, and your JNVST document checklist are stored exclusively inside your browser&apos;s <code>localStorage</code>. We do not sell, rent, or trade this data.
          </p>
          <h2 className="panel-title">2. Google Analytics 4</h2>
          <p>
            We use Google Analytics 4 with IP anonymization enabled to measure aggregate traffic trends (such as popular PYQ resources and exam trackers) so we can improve educational content for students across India.
          </p>
          <h2 className="panel-title">3. Google AdSense &amp; Advertising Cookies</h2>
          <p>
            Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to jnvtimes.in and/or other sites on the Internet. Users may opt out of personalized advertising by visiting{' '}
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              Google Ads Settings
            </a>{' '}
            or{' '}
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              aboutads.info
            </a>.
          </p>
          <h2 className="panel-title">4. Community Submissions</h2>
          <p>
            Stories, tips, and alumni profiles submitted via <code>/contribute</code> or <code>/alumni</code> are reviewed manually before appearing publicly. Please avoid submitting personal phone numbers, home addresses, or confidential student records. To request removal of a submission, email <strong>hello@jnvtimes.in</strong>.
          </p>
        </article>
      </div>
    </main>
  );
}
