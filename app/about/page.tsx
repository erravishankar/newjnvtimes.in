import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About JNV Times | jnvtimes.in',
  description: 'Learn about JNV Times, an independent digital hub built for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants across India.'
};

export default function AboutPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ maxWidth: 820 }}>
        <article className="article-body glass">
          <span className="badge badge-new" style={{ width: 'fit-content' }}>About Us</span>
          <h1 className="page-title">About JNV Times</h1>
          <p>
            <strong>JNV Times (jnvtimes.in)</strong> is an independent, community-first digital hub dedicated to Jawahar Navodaya Vidyalaya (JNV) students, alumni, teachers, and aspirants across India&apos;s 8 NVS regions.
          </p>
          <p>
            Our mission is to organize JNVST admission alerts, Class 6/9/11 lateral entry study guides, CBSE board trackers, PYQ archives, and campus stories inside a blazingly fast, mobile-first experience tailored for Indian mobile networks.
          </p>
          <p>
            <strong>Editorial Independence:</strong> JNV Times is not affiliated with, endorsed by, or operated by Navodaya Vidyalaya Samiti (NVS), CBSE, or the Ministry of Education.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/contact" className="btn btn-primary btn-sm">Contact Desk</Link>
            <Link href="/disclaimer" className="btn btn-ghost btn-sm">Read Disclaimer</Link>
          </div>
        </article>
      </div>
    </main>
  );
}
