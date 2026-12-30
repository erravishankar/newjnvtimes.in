import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | JNV Times (jnvtimes.in)',
  description: 'Privacy policy covering Google Analytics, Google AdSense cookies, localStorage preferences, and community submissions on jnvtimes.in.'
};

export default function PrivacyPolicyPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 820 }}>
        <article className="article-body glass">
          <span className="badge badge-verified" style={{ width: 'fit-content' }}>Legal</span>
          <h1 className="page-title">Privacy Policy</h1>
          <p>Last updated: December 30, 2026</p>
          <p>
            <strong>Data Stored Locally:</strong> Bookmarks, theme preference (dark/light), language preference (EN/HI), and your JNVST document checklist are stored in your browser&apos;s <code>localStorage</code> and never sold to third parties.
          </p>
          <p>
            <strong>Analytics &amp; Advertising:</strong> JNV Times may use privacy-friendly Google Analytics 4 (IP anonymization enabled) to understand popular resources and Google AdSense to keep study content free. Third-party vendors may use cookies to serve relevant ads; you can manage ad personalization via your Google Ads Settings at any time.
          </p>
          <p>
            <strong>Submissions:</strong> Information submitted on <code>/contribute</code> is reviewed solely for publishing community news. Do not share sensitive personal phone numbers or confidential student records.
          </p>
        </article>
      </div>
    </main>
  );
}
