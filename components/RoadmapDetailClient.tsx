'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  ShoppingBag,
  Sparkles,
  Zap
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import type { CourseItem } from '../data/courses-catalog';
import type { ExamRoadmapItem } from '../data/examRoadmaps';
import { getExamApplyDetails } from '../lib/examApplyDetails';
import type {
  RoadmapAffiliateBook,
  RoadmapTeacherSite
} from '../lib/roadmapRecommendations';

const CATEGORY_HI: Record<string, string> = {
  'School Entrance': 'स्कूली प्रवेश परीक्षाएं',
  'SSC & Railways': 'SSC और रेलवे',
  'Banking & Insurance': 'बैंकिंग और बीमा',
  'Teaching & State': 'शिक्षक भर्ती व राज्य PSC',
  'UPSC & Defence': 'UPSC और रक्षा सेवाएं',
  'Engineering / Medical': 'इंजीनियरिंग / मेडिकल'
};

const STAGE_HI: Record<string, string> = {
  Foundation: 'नींव निर्माण (Foundation)',
  'Syllabus Mastery': 'सिलेबस महारत (Syllabus)',
  'PYQs & Mock Tests': 'PYQs व मॉक टेस्ट',
  'Revision & Interview': 'अंतिम रिवीज़न व सत्यापन'
};

interface RoadmapDetailClientProps {
  exam: ExamRoadmapItem;
  recommendedCourses: CourseItem[];
  affiliateBooks: RoadmapAffiliateBook[];
  teachersAndSites: RoadmapTeacherSite[];
}

export function RoadmapDetailClient({
  exam,
  recommendedCourses,
  affiliateBooks,
  teachersAndSites
}: RoadmapDetailClientProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const applyDetails = getExamApplyDetails(exam);

  return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <nav
        aria-label="Breadcrumb"
        className="text-xs flex flex-wrap items-center gap-2"
        style={{ color: 'var(--text-muted)' }}
      >
        <Link href="/" className="hover:underline">
          {isHi ? 'होम' : 'Home'}
        </Link>
        <span>/</span>
        <Link href="/roadmap" className="hover:underline">
          {isHi ? 'परीक्षा रोडमैप' : 'Exam Roadmaps'}
        </Link>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)' }}>{exam.name}</span>
      </nav>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          {isHi ? CATEGORY_HI[exam.category] || exam.category : exam.category}
        </span>
        <h1 className="page-title">
          {isHi ? `${exam.name} तैयारी रोडमैप व आवेदन विवरण` : `${exam.name} Roadmap & Apply Details`}
        </h1>
        <p className="page-subtitle">{exam.shortDesc}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href={applyDetails.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
          >
            <span>{isHi ? 'ऑनलाइन आवेदन करें (Apply Now)' : 'Apply Online Now'}</span>
            <ExternalLink size={13} />
          </a>
          <Link href={applyDetails.ageToolHref} className="btn btn-ghost btn-sm">
            {isHi ? 'आयु पात्रता जांचें' : 'Check Age Eligibility'}
          </Link>
          <Link href="/tools/photo-resizer" className="btn btn-ghost btn-sm">
            {isHi ? 'फोटो/हस्ताक्षर रिसाइज़र (20–50 KB)' : 'Photo / Sign Resizer'}
          </Link>
        </div>
      </header>

      {/* Sarkari Result-Style Complete Apply Details Post */}
      <section className="panel-card glass flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <span className="badge badge-verified text-[10px] uppercase">
              {applyDetails.officialBody}
            </span>
            <h2 className="text-lg font-extrabold mt-1">
              {isHi
                ? `${exam.name} — आवेदन विवरण, शुल्क, तिथियाँ व चयन प्रक्रिया`
                : `${exam.name} — Full Application Details & Important Links`}
            </h2>
          </div>
          <span className="text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
            {isHi ? applyDetails.modeHi : applyDetails.modeEn}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border p-3.5 flex flex-col gap-2" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'महत्वपूर्ण तिथियाँ (Important Dates)' : 'Important Dates'}
            </h3>
            <ul className="flex flex-col gap-1.5 text-xs">
              {applyDetails.importantDates.map((d) => (
                <li key={d.labelEn} className="flex items-center justify-between gap-2 border-b border-white/5 pb-1">
                  <span style={{ color: 'var(--text-muted)' }}>{isHi ? d.labelHi : d.labelEn}</span>
                  <strong className="text-right">{d.value}</strong>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border p-3.5 flex flex-col gap-2" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--verified)' }}>
              {isHi ? 'आवेदन शुल्क (Application Fee)' : 'Application Fee'}
            </h3>
            <ul className="flex flex-col gap-1.5 text-xs">
              {applyDetails.applicationFee.map((f) => (
                <li key={f.category} className="flex items-center justify-between gap-2 border-b border-white/5 pb-1">
                  <span style={{ color: 'var(--text-muted)' }}>{f.category}</span>
                  <strong className="text-right">{f.fee}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 text-xs">
          <div className="rounded-xl border p-3.5 flex flex-col gap-1.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            <h3 className="text-sm font-extrabold">{isHi ? 'आयु सीमा (Age Limit)' : 'Age Limit'}</h3>
            <p className="leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {isHi ? applyDetails.ageLimitHi : applyDetails.ageLimitEn}
            </p>
            <h3 className="text-sm font-extrabold mt-2">{isHi ? 'चयन प्रक्रिया (Selection Process)' : 'Selection Process'}</h3>
            <ol className="list-decimal pl-4 flex flex-col gap-1" style={{ color: 'var(--text-muted)' }}>
              {(isHi ? applyDetails.selectionProcessHi : applyDetails.selectionProcessEn).map((st) => (
                <li key={st}>{st}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border p-3.5 flex flex-col gap-1.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            <h3 className="text-sm font-extrabold">{isHi ? 'आवश्यक दस्तावेज़ (Documents Required)' : 'Documents Required for Form'}</h3>
            <ul className="list-disc pl-4 flex flex-col gap-1" style={{ color: 'var(--text-muted)' }}>
              {(isHi ? applyDetails.documentsRequiredHi : applyDetails.documentsRequiredEn).map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link href="/tools/photo-resizer" className="text-[11px] font-bold underline" style={{ color: 'var(--cyan-text)' }}>
                Resize Photo (20–50 KB) →
              </Link>
              <Link href="/tools/pdf-studio" className="text-[11px] font-bold underline" style={{ color: 'var(--cyan-text)' }}>
                Combine Docs to PDF →
              </Link>
            </div>
          </div>
        </div>

        {/* Sarkari Result-Style Important Links Table */}
        <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider" style={{ background: 'rgba(34,211,238,0.12)', color: 'var(--cyan-text)' }}>
            {isHi ? 'महत्वपूर्ण उपयोगी लिंक्स (Useful Important Links)' : 'Some Useful Important Links'}
          </div>
          <div className="divide-y divide-white/10 text-xs">
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="font-semibold">{isHi ? 'ऑनलाइन आवेदन करें (Apply Online)' : 'Apply Online (Official Portal)'}</span>
              <a href={applyDetails.applyUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline inline-flex items-center gap-1" style={{ color: 'var(--verified)' }}>
                Click Here <ExternalLink size={11} />
              </a>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="font-semibold">{isHi ? 'आधिकारिक वेबसाइट / नोटिफिकेशन' : 'Official Website & Notification'}</span>
              <a href={applyDetails.notificationUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline inline-flex items-center gap-1" style={{ color: 'var(--cyan-text)' }}>
                Click Here <ExternalLink size={11} />
              </a>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="font-semibold">{isHi ? 'आयु पात्रता कैलकुलेटर' : 'Age Limit Eligibility Calculator'}</span>
              <Link href={applyDetails.ageToolHref} className="font-bold underline" style={{ color: 'var(--cyan-text)' }}>
                Check Now →
              </Link>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="font-semibold">{isHi ? 'फोटो व हस्ताक्षर रिसाइज़र' : 'Photo & Signature Resizer (20–50 KB)'}</span>
              <Link href="/tools/photo-resizer" className="font-bold underline" style={{ color: 'var(--cyan-text)' }}>
                Open Tool →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Eligibility & Exam Pattern Summary */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="panel-card glass">
          <h2 className="text-base font-bold inline-flex items-center gap-2">
            <GraduationCap size={17} style={{ color: 'var(--cyan-text)' }} />
            {isHi ? 'पात्रता (Eligibility)' : 'Eligibility'}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {exam.eligibility}
          </p>
        </div>
        <div className="panel-card glass">
          <h2 className="text-base font-bold inline-flex items-center gap-2">
            <ClipboardList size={17} style={{ color: 'var(--cyan-text)' }} />
            {isHi ? 'परीक्षा पैटर्न सारांश (Exam Pattern)' : 'Exam Pattern Summary'}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {exam.examPattern}
          </p>
        </div>
      </section>

      {/* Vertical Step-by-Step Timeline */}
      <section className="panel-card glass" style={{ gap: 16 }}>
        <h2 className="panel-title">
          {isHi ? 'चरण-दर-चरण तैयारी टाइमलाइन' : 'Stage-by-Stage Preparation Timeline'}
        </h2>
        <ol
          className="relative flex flex-col gap-5 pl-6"
          style={{ borderLeft: '2px solid var(--border-glow)' }}
        >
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
                <span className="badge badge-new text-[10px]">
                  {isHi ? STAGE_HI[phase.stage] || phase.stage : phase.stage}
                </span>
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
                    <CheckCircle2
                      size={13}
                      style={{ color: '#10b981', flexShrink: 0, marginTop: 2 }}
                    />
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
          <h2 className="text-base font-bold">
            {isHi ? 'मुख्य विषय चेकलिस्ट' : 'Key Subjects Checklist'}
          </h2>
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
            {isHi ? 'अनुशंसित संसाधन व पुस्तकें' : 'Recommended Resources'}
          </h2>
          <ul className="flex flex-col gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            {exam.recommendedResources.map((res) => (
              <li key={res}>• {res}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Recommended JNV Times Courses */}
      {recommendedCourses.length > 0 ? (
        <section className="panel-card glass flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold inline-flex items-center gap-2">
              <Sparkles size={16} style={{ color: 'var(--cyan-text)' }} />
              {isHi
                ? `${exam.name} के लिए अनुशंसित JNV Times कोर्सेस`
                : `Recommended JNV Times Courses for ${exam.name}`}
            </h2>
            <Link href="/courses" className="text-xs underline" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'सभी कोर्स देखें →' : 'Browse All Courses →'}
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {recommendedCourses.map((course) => (
              <article
                key={course.slug}
                className="flex flex-col justify-between gap-3 rounded-xl border p-4"
                style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge badge-new text-[10px]">{course.category}</span>
                    <strong className="text-sm" style={{ color: 'var(--cyan-text)' }}>
                      {course.priceInr === 0 ? (isHi ? 'निःशुल्क' : 'FREE') : `₹${course.priceInr}`}
                    </strong>
                  </div>
                  <h3 className="mt-2 text-sm font-bold">
                    {isHi ? course.titleHi : course.titleEn}
                  </h3>
                  <p className="mt-1 text-xs line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                    {isHi ? course.subtitleHi : course.subtitleEn}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={
                      course.priceInr === 0
                        ? `/courses/${encodeURIComponent(course.slug)}`
                        : `/checkout/${encodeURIComponent(course.slug)}`
                    }
                    className="btn btn-primary btn-sm flex-1 justify-center"
                  >
                    <Zap size={13} />
                    {course.priceInr === 0
                      ? isHi
                        ? 'मुफ़्त जुड़ें'
                        : 'Enroll Free'
                      : isHi
                        ? 'अभी खरीदें'
                        : 'Buy Now'}
                  </Link>
                  <Link
                    href={`/courses/${encodeURIComponent(course.slug)}`}
                    className="btn btn-ghost btn-sm"
                  >
                    {isHi ? 'विवरण' : 'Details'}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* Affiliate Recommended Books & Study Kits (Amazon / Flipkart) */}
      <section className="panel-card glass flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold inline-flex items-center gap-2">
            <ShoppingBag size={16} style={{ color: 'var(--cyan-text)' }} />
            {isHi
              ? 'अनुशंसित पुस्तकें व प्रैक्टिस किट (Amazon / Flipkart)'
              : 'Recommended Books & Practice Kits (Amazon / Flipkart)'}
          </h2>
          <Link href="/store" className="text-xs underline" style={{ color: 'var(--cyan-text)' }}>
            {isHi ? 'मर्च व बुक स्टोर देखें →' : 'Visit Merch & Book Store →'}
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {affiliateBooks.map((book) => (
            <article
              key={book.title}
              className="flex flex-col justify-between gap-3 rounded-xl border p-4"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
            >
              <div>
                <h3 className="text-sm font-bold">{book.title}</h3>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {book.subtitle}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={book.amazonHref}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="btn btn-primary btn-sm flex-1 justify-center"
                >
                  <span>Amazon</span>
                  <ExternalLink size={12} />
                </a>
                <a
                  href={book.flipkartHref}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="btn btn-ghost btn-sm flex-1 justify-center"
                >
                  <span>Flipkart</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          {isHi
            ? 'एफिलिएट प्रकटीकरण: कुछ बाहरी पुस्तक लिंक एफिलिएट लिंक हैं — आपके बिना किसी अतिरिक्त शुल्क के JNV Times को छोटा कमीशन मिल सकता है।'
            : 'Affiliate disclosure: Some outbound book links are affiliate links — JNV Times may earn a small commission at no extra cost to you.'}
        </p>
      </section>

      {/* Best Teachers, Online Coaching Channels & Official Sites */}
      {teachersAndSites.length > 0 ? (
        <section className="panel-card glass flex flex-col gap-3">
          <div>
            <h2 className="panel-title inline-flex items-center gap-2">
              <GraduationCap size={18} style={{ color: 'var(--cyan-text)' }} />
              {isHi
                ? 'सर्वश्रेष्ठ शिक्षक, ऑनलाइन कोचिंग व आधिकारिक वेबसाइट्स'
                : 'Recommended Teachers, Online Channels & Official Sites'}
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {isHi
                ? `${exam.name} के लिए विश्वसनीय मुफ्त YouTube चैनल, कोचिंग प्लेटफॉर्म और आधिकारिक परीक्षा पोर्टल।`
                : `Trusted official portals, top educators, and free online channels for ${exam.name} preparation.`}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {teachersAndSites.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border p-3.5 flex items-start justify-between gap-3 transition hover:brightness-110"
                style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="badge badge-new w-fit text-[10px]">{item.type}</span>
                  <strong className="text-sm leading-snug">{item.name}</strong>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {item.subjectFocus}
                  </span>
                </div>
                <ExternalLink size={14} className="shrink-0 mt-1" style={{ color: 'var(--cyan-text)' }} />
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {/* CTA & Navigation */}
      <section className="panel-card glass flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <strong className="block text-base">
            {isHi
              ? `${exam.name} की तैयारी शुरू करने के लिए तैयार हैं?`
              : `Ready to Start ${exam.name} Practice?`}
          </strong>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? 'JNV Times पर संरचित कोर्स, PYQ पैक और मॉक टेस्ट सीरीज़ देखें।'
              : 'Explore structured courses, PYQ packs & mock test series on JNV Times.'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={exam.courseHref} className="btn btn-primary btn-sm min-h-[44px]">
            {isHi ? 'तैयारी और कोर्स देखें' : 'Explore Prep & Courses'} <ArrowRight size={14} />
          </Link>
          <Link href="/roadmap" className="btn btn-ghost btn-sm min-h-[44px]">
            <ArrowLeft size={14} /> {isHi ? 'सभी रोडमैप' : 'All Roadmaps'}
          </Link>
        </div>
      </section>
    </div>
  );
}
