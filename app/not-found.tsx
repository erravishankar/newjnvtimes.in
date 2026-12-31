import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: { absolute: 'Page Not Found | JnvTimes' },
  robots: { index: false, follow: false }
};

export default function NotFound() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 640 }}>
        <section
          className="panel-card glass items-center text-center"
          style={{ padding: '40px 28px', gap: 16 }}
        >
          <span className="badge badge-new font-mono">404</span>
          <h1 className="page-title" style={{ fontSize: '2rem' }}>
            Page Not Found
          </h1>
          <p className="text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
            The page or roadmap you&apos;re looking for may have moved or doesn&apos;t exist.
          </p>

          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <Link href="/" className="btn btn-primary btn-sm">
              Go to Homepage
            </Link>
            <Link href="/roadmap" className="btn btn-ghost btn-sm">
              Explore Exam Roadmaps
            </Link>
            <Link href="/courses" className="btn btn-ghost btn-sm">
              Browse Courses
            </Link>
            <Link href="/store" className="btn btn-ghost btn-sm">
              Navodayan Merch Store
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
