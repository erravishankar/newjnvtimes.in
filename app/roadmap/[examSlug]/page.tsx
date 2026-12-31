import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ClipboardList, GraduationCap } from 'lucide-react';
import { EXAM_ROADMAPS, getRoadmapBySlug } from '../../../data/examRoadmaps';
import { serializeSafeJsonLd } from '../../../lib/jnv-schema';

type Params = Promise<{ examSlug: string }>;

export function generateStaticParams() {
  return EXAM_ROADMAPS.map((exam) => ({ examSlug: exam.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { examSlug } = await params;
  const exam = getRoadmapBySlug(examSlug);
  if (!exam) {
    return {
      title: { absolute: 'Roadmap Not Found | JNV Times' },
      robots: { index: false, follow: false }
    };
  }

  const canonicalUrl = `https://jnvtimes.in/roadmap/${exam.slug}`;
  return {
    title: { absolute: `${exam.name} Preparation Roadmap | JNV Times` },
    description: `${exam.name} (${exam.category}) stage-by-stage preparation roadmap, eligibility, exam pattern, key subjects, and recommended resources.`,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title: `${exam.name} Preparation Roadmap | JNV Times`,
      description: exam.shortDesc,
      siteName: 'JNV Times'
    }
  };
}

export default async function ExamRoadmapDetailPage({ params }: { params: Params }) {
  const { examSlug } = await params;
  const exam = getRoadmapBySlug(examSlug);
  if (!exam) {
    notFound();
  }

  const canonicalUrl = `https://jnvtimes.in/roadmap/${exam.slug}`;
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jnvtimes.in/' },
      { '@type': 'ListItem', position: 2, name: 'Exam Roadmaps', item: 'https://jnvtimes.in/roadmap' },
      { '@type': 'ListItem', position: 3, name: exam.name, item: canonicalUrl }
    ]
  };

  return (
    <main className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(breadcrumbJsonLd) }}
      />
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <nav aria-label="Breadcrumb" className="text-xs flex flex-wrap items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          <Link href="/" className="hover:underline">Home</Link>
          <span>/</span>
          <Link href="/roadmap" className="hover:underline">Exam Roadmaps</Link>
          <span>/</span>
          <span style={{ color: 'var(--text-primary)' }}>{exam.name}</span>
        </nav>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">{exam.category}</span>
          <h1 className="page-title">{exam.name} Preparation Roadmap</h1>
          <p className="page-subtitle">{exam.shortDesc}</p>
        </header>

        {/* Eligibility & Exam Pattern Summary */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="panel-card glass">
            <h2 className="text-base font-bold inline-flex items-center gap-2">
              <GraduationCap size={17} style={{ color: 'var(--cyan-text)' }} />
              Eligibility
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {exam.eligibility}
            </p>
          </div>
          <div className="panel-card glass">
            <h2 className="text-base font-bold inline-flex items-center gap-2">
              <ClipboardList size={17} style={{ color: 'var(--cyan-text)' }} />
              Exam Pattern Summary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {exam.examPattern}
            </p>
          </div>
        </section>

        {/* Vertical Step-by-Step Timeline */}
        <section className="panel-card glass" style={{ gap: 16 }}>
          <h2 className="panel-title">Stage-by-Stage Preparation Timeline</h2>
          <ol className="relative flex flex-col gap-5 pl-6" style={{ borderLeft: '2px solid var(--border-glow)' }}>
            {exam.phases.map((phase, idx) => (
              <li key={phase.stage} className="relative flex flex-col gap-1.5">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold"
                  style={{
                    position: 'absolute',
                    left: -37,
                    top: 2,
                    background: 'var(--cyan)',
                    color: '#061018'
                  }}
                >
                  {idx + 1}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-new text-[10px]">{phase.stage}</span>
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {phase.duration}
                  </span>
                </div>
                <h3 className="text-base font-bold">{phase.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {phase.summary}
                </p>
                <ul className="flex flex-col gap-1 text-xs mt-1" style={{ color: 'var(--text-primary)' }}>
                  {phase.actionItems.map((act) => (
                    <li key={act} className="inline-flex items-start gap-1.5">
                      <CheckCircle2 size={13} style={{ color: '#10b981', flexShrink: 0, marginTop: 2 }} />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        {/* Key Subjects & Recommended Resources */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="panel-card glass">
            <h2 className="text-base font-bold">Key Subjects Checklist</h2>
            <ul className="flex flex-col gap-2 text-xs">
              {exam.keySubjects.map((sub) => (
                <li key={sub} className="inline-flex items-center gap-2">
                  <CheckCircle2 size={14} style={{ color: 'var(--cyan-text)', flexShrink: 0 }} />
                  <span>{sub}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel-card glass">
            <h2 className="text-base font-bold inline-flex items-center gap-2">
              <BookOpen size={16} style={{ color: 'var(--cyan-text)' }} />
              Recommended Resources
            </h2>
            <ul className="flex flex-col gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              {exam.recommendedResources.map((res) => (
                <li key={res}>• {res}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA & Navigation */}
        <section className="panel-card glass flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <strong className="block text-base">Ready to Start {exam.name} Practice?</strong>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Explore structured courses, PYQ packs &amp; mock test series on JNV Times.
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={exam.courseHref} className="btn btn-primary btn-sm min-h-[44px]">
              Explore Prep &amp; Courses <ArrowRight size={14} />
            </Link>
            <Link href="/roadmap" className="btn btn-ghost btn-sm min-h-[44px]">
              <ArrowLeft size={14} /> All Roadmaps
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
