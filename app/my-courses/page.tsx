import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ArrowRight, BookOpen, CheckCircle2, Receipt } from 'lucide-react';
import { getCourseBySlug } from '../../data/courses-catalog';
import { getAdminAuth, getAdminDb } from '../../lib/firebase-admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'My Courses & Learning Library | JNV Times' },
  alternates: { canonical: 'https://jnvtimes.in/my-courses' },
  robots: { index: false, follow: false }
};

type FilterKey = 'all' | 'paid' | 'free';

function normalizeFilter(raw?: string): FilterKey {
  const v = (raw || '').trim().toLowerCase();
  if (v === 'paid' || v === 'free') return v;
  return 'all';
}

export default async function MyCoursesPage({
  searchParams
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const jar = await cookies();
  const sessionCookie = jar.get('__session')?.value || '';
  if (!sessionCookie) {
    redirect('/login?next=/my-courses');
  }

  const adminAuth = await getAdminAuth();
  const db = await getAdminDb();
  if (!adminAuth || !db) {
    redirect('/login?next=/my-courses');
  }

  let uid = '';
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    redirect('/login?next=/my-courses');
  }

  const params = await searchParams;
  const activeFilter = normalizeFilter(params?.filter);

  const enrollSnap = await db
    .collection('enrollments')
    .where('userId', '==', uid)
    .where('status', '==', 'active')
    .limit(50)
    .get()
    .catch(() => ({ docs: [] }));

  const rawEnrollments = enrollSnap.docs
    .map((doc) => {
      const d = doc.data() || {};
      return {
        id: doc.id,
        courseId: String(d.courseId || ''),
        source: String(d.source || 'payu') === 'free' ? ('free' as const) : ('payu' as const),
        txnid: typeof d.txnid === 'string' ? d.txnid : '',
        enrolledAt: String(d.enrolledAt || '')
      };
    })
    .filter((e) => Boolean(e.courseId))
    .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt));

  // Batch-fetch matching course docs from Firestore (fallback to static catalog)
  const courseSnaps = await Promise.all(
    rawEnrollments.map((e) =>
      db
        .collection('courses')
        .doc(e.courseId)
        .get()
        .catch(() => null)
    )
  );

  const enrollments = rawEnrollments.map((e, idx) => {
    const snap = courseSnaps[idx];
    const staticCourse = getCourseBySlug(e.courseId);
    const d = snap && snap.exists ? snap.data?.() || {} : {};
    return {
      ...e,
      slug: String(d.slug || staticCourse?.slug || e.courseId),
      title: String(d.title || staticCourse?.titleEn || e.courseId),
      category: String(d.category || staticCourse?.category || 'Course'),
      summary: String(d.description || staticCourse?.subtitleEn || ''),
      thumbnail: String(d.image || 'https://jnvtimes.in/assets/og-image.svg')
    };
  });

  const paidCount = enrollments.filter((e) => e.source === 'payu').length;
  const freeCount = enrollments.filter((e) => e.source === 'free').length;

  const filtered =
    activeFilter === 'all'
      ? enrollments
      : enrollments.filter((e) =>
          activeFilter === 'paid' ? e.source === 'payu' : e.source === 'free'
        );

  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="badge badge-new w-fit">Student Library · Network-Only</span>
              <h1 className="page-title mt-2">My Courses</h1>
              <p className="page-subtitle">
                Access all your active free and PayU-purchased courses in one place.
              </p>
            </div>
            <Link href="/orders" className="btn btn-ghost btn-sm inline-flex items-center gap-1.5">
              <Receipt size={14} />
              <span>Order History &amp; Receipts</span>
            </Link>
          </div>
        </header>

        {/* KPI Row */}
        <section className="grid gap-3 sm:grid-cols-3">
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Total Enrolled
            </div>
            <div className="mt-1 text-2xl font-extrabold">{enrollments.length}</div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Purchased (PayU)
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--cyan-text)' }}>
              {paidCount}
            </div>
          </div>
          <div className="panel-card glass">
            <div className="text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
              Free Courses
            </div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--verified)' }}>
              {freeCount}
            </div>
          </div>
        </section>

        {/* Filter Tabs */}
        <nav className="flex flex-wrap items-center gap-2" aria-label="Course enrollment filter">
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'paid', label: 'Purchased' },
              { key: 'free', label: 'Free' }
            ] as const
          ).map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <Link
                key={tab.key}
                href={tab.key === 'all' ? '/my-courses' : `/my-courses?filter=${tab.key}`}
                className="rounded-full border px-4 py-1.5 text-xs font-semibold transition"
                style={{
                  borderColor: active ? 'var(--border-glow)' : 'var(--border-subtle)',
                  background: active ? 'var(--cyan-soft)' : 'var(--bg-chip)',
                  color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
                }}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        {/* Course Grid or Empty State */}
        {filtered.length === 0 ? (
          <section className="panel-card glass items-center py-12 text-center">
            <BookOpen size={28} style={{ color: 'var(--cyan-text)' }} />
            <h2 className="mt-2 text-lg font-extrabold">
              {enrollments.length === 0 ? 'No Active Courses Yet' : 'No Courses Match This Filter'}
            </h2>
            <p className="max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
              Browse JNVTimes courses or exam preparation roadmaps to enroll and start learning.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <Link href="/courses" className="btn btn-primary btn-sm">
                Browse Courses
              </Link>
              <Link href="/roadmap" className="btn btn-ghost btn-sm">
                Explore Exam Roadmaps
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <article key={item.id} className="panel-card glass flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-3">
                  <div
                    className="relative h-36 overflow-hidden rounded-xl border"
                    style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className="absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase"
                      style={{
                        background: item.source === 'payu' ? 'var(--cyan)' : 'var(--verified)',
                        color: '#061018'
                      }}
                    >
                      {item.source === 'payu' ? 'Purchased' : 'Free'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--cyan-text)' }}>
                      {item.category}
                    </span>
                    <h2 className="text-base font-extrabold leading-snug">{item.title}</h2>
                    {item.summary ? (
                      <p className="line-clamp-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {item.summary}
                      </p>
                    ) : null}
                    <div className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--verified)' }}>
                      <CheckCircle2 size={12} />
                      <span>Enrolled {item.enrolledAt.slice(0, 10)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <Link
                    href={`/courses/${encodeURIComponent(item.slug)}/learn`}
                    className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
                  >
                    <span>Start / Continue Course</span>
                    <ArrowRight size={13} />
                  </Link>

                  {item.source === 'payu' && item.txnid ? (
                    <Link
                      href={`/payment/status?txnid=${encodeURIComponent(item.txnid)}`}
                      className="text-xs underline"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      View Receipt
                    </Link>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
