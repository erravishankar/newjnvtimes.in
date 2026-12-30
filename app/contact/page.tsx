import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Contact JNV Times | jnvtimes.in',
  description: 'Reach the JNV Times editorial team for notice corrections, alumni mentorship spotlights, partnerships, or feedback.'
};

export default function ContactPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 820 }}>
        <article className="article-body glass">
          <span className="badge badge-amber" style={{ width: 'fit-content' }}>Contact</span>
          <h1 className="page-title">Contact JNV Times</h1>
          <p>
            Have a correction, campus story, alumni scholarship drive, or advertising inquiry? Reach our editorial desk directly:
          </p>
          <div className="modal-info-grid">
            <div className="modal-info-box"><span>Editorial &amp; Corrections</span><strong>hello@jnvtimes.in</strong></div>
            <div className="modal-info-box"><span>Typical Response</span><strong>Within 24–48 hours</strong></div>
          </div>
          <p>
            Students, teachers, and alumni can also share campus news directly through our moderated submissions form.
          </p>
          <Link href="/contribute" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
            Submit Campus News →
          </Link>
        </article>
      </div>
    </main>
  );
}
