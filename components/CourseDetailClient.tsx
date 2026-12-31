'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Heart, Printer, ShoppingBag, Sparkles, Zap } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { enrollFreeCourseAction } from '../app/courses/actions';
import { getTrackLabel, type CourseItem } from '../data/courses-catalog';
import { useAuth } from './AuthProvider';
import { useCart } from './CartProvider';

const RECENT_KEY = 'jnvtimes-courses-recent-v1';
const WISHLIST_KEY = 'jnvtimes-courses-wishlist-v1';
const MAX_LOCAL = 20;

export function CourseDetailClient({ course }: { course: CourseItem }) {
  const router = useRouter();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const { user, openModal } = useAuth();
  const { addItem } = useCart();
  const [wished, setWished] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [enrollErr, setEnrollErr] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!user) {
      setEnrolled(false);
      return;
    }
    fetch('/api/enrollments')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.ok && Array.isArray(json.courseIds)) {
          setEnrolled(json.courseIds.includes(course.slug));
        }
      })
      .catch(() => undefined);
  }, [user, course.slug]);

  const handleEnrollFree = () => {
    if (!user) {
      openModal('signin');
      return;
    }
    setEnrollErr(null);
    startTransition(async () => {
      const res = await enrollFreeCourseAction(course.slug);
      if (!res.ok) {
        setEnrollErr(res.error || 'Unable to enroll.');
        return;
      }
      setEnrolled(true);
      router.refresh();
    });
  };

  useEffect(() => {
    try {
      const r = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      const nextR = [course.slug, ...(Array.isArray(r) ? r.filter((x: string) => x !== course.slug) : [])].slice(0, MAX_LOCAL);
      localStorage.setItem(RECENT_KEY, JSON.stringify(nextR));
      const w = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      if (Array.isArray(w)) setWished(w.includes(course.slug));
    } catch {
      // ignore
    }
  }, [course.slug]);

  const toggleWish = () => {
    try {
      const w = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      const arr = Array.isArray(w) ? w : [];
      const next = arr.includes(course.slug)
        ? arr.filter((x: string) => x !== course.slug)
        : [course.slug, ...arr].slice(0, MAX_LOCAL);
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      setWished(next.includes(course.slug));
    } catch {
      // ignore
    }
  };

  const navoHref = `/e-jnv?q=${encodeURIComponent(
    isHi
      ? `${course.titleHi} कोर्स का सिलेबस और अध्ययन रणनीति समझाएँ`
      : `Explain the syllabus and study plan for ${course.titleEn}`
  )}`;

  const discount = course.mrpInr > course.priceInr
    ? Math.round(((course.mrpInr - course.priceInr) / course.mrpInr) * 100)
    : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="no-print flex flex-wrap items-center gap-2">
        <Link href={`/courses?track=${course.track}`} className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} />
          {isHi ? 'सभी कोर्स' : 'Back to Courses'}
        </Link>
        <span className="badge badge-new">{course.category}</span>
        <span className="badge badge-neutral">{getTrackLabel(course.track, isHi)}</span>
      </div>

      <article className="panel-card glass">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl flex-col gap-2">
            <h1 className="page-title text-3xl">{isHi ? course.titleHi : course.titleEn}</h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {isHi ? course.subtitleHi : course.subtitleEn}
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="badge badge-amber">{isHi ? course.durationHi : course.durationEn}</span>
              <span className="badge badge-neutral">{course.mode}</span>
              {course.isFreePreview ? (
                <span className="badge badge-verified">{isHi ? 'फ्री प्रीव्यू उपलब्ध' : 'Free Preview Included'}</span>
              ) : null}
            </div>
          </div>

          <div className="modal-info-box flex min-w-[200px] flex-col gap-2">
            <span>{isHi ? 'सांकेतिक शुल्क (INR)' : 'Indicative Fee (INR)'}</span>
            <strong className="text-2xl" style={{ color: 'var(--cyan-text)' }}>
              {course.priceInr === 0 ? (isHi ? 'निःशुल्क' : 'Free') : `₹${course.priceInr.toLocaleString('en-IN')}`}
            </strong>
            {course.mrpInr > course.priceInr ? (
              <span className="text-xs">
                <span className="line-through" style={{ color: 'var(--text-subtle)' }}>
                  ₹{course.mrpInr.toLocaleString('en-IN')}
                </span>{' '}
                {discount > 0 ? `(${discount}% off)` : ''}
              </span>
            ) : null}
            <div className="no-print flex flex-col gap-2 pt-1">
              {enrolled ? (
                <Link href="/my-courses" className="btn btn-primary btn-sm justify-center">
                  <CheckCircle2 size={14} />
                  {isHi ? 'कोर्स खोलें (Go to Course)' : 'Go to Course'}
                </Link>
              ) : course.priceInr === 0 ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleEnrollFree}
                  className="btn btn-primary btn-sm justify-center"
                >
                  <Zap size={14} />
                  {isPending
                    ? isHi
                      ? 'नामांकन हो रहा है...'
                      : 'Enrolling...'
                    : isHi
                      ? 'मुफ़्त नामांकन करें (Enroll Free)'
                      : 'Enroll Free'}
                </button>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/checkout/${encodeURIComponent(course.slug)}`}
                    className="btn btn-primary btn-sm flex-1 justify-center"
                  >
                    <Zap size={14} />
                    {isHi ? 'अभी खरीदें (Buy Now)' : 'Buy Now'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => addItem(course.slug, 'course', 1)}
                    className="btn btn-ghost btn-sm flex-1 justify-center"
                  >
                    <ShoppingBag size={14} />
                    {isHi ? 'कार्ट में जोड़ें' : 'Add to Cart'}
                  </button>
                </div>
              )}
              {enrollErr ? (
                <span className="text-[11px]" style={{ color: '#f87171' }}>
                  {enrollErr}
                </span>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={toggleWish} className="btn btn-ghost btn-sm">
                  <Heart size={13} fill={wished ? 'currentColor' : 'none'} />
                  {wished ? (isHi ? 'सेव किया' : 'Saved') : (isHi ? 'सेव करें' : 'Wishlist')}
                </button>
                <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
                  <Printer size={13} />
                  {isHi ? 'प्रिंट' : 'Print'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="modal-info-box flex flex-col gap-2">
            <strong style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'सिलेबस हाइलाइट्स' : 'Syllabus Highlights'}
            </strong>
            <ul className="flex flex-col gap-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {(isHi ? course.syllabusHi : course.syllabusEn).map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-1 shrink-0" style={{ color: 'var(--verified)' }} />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="modal-info-box flex flex-col gap-2">
            <strong style={{ color: 'var(--amber-text)' }}>
              {isHi ? 'मुख्य परिणाम व लाभ' : 'Key Learning Outcomes'}
            </strong>
            <ul className="flex flex-col gap-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {(isHi ? course.outcomesHi : course.outcomesEn).map((o) => (
                <li key={o} className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-1 shrink-0" style={{ color: 'var(--cyan-text)' }} />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="eligibility-result verify text-xs leading-relaxed">
          {isHi
            ? 'यह पृष्ठ सांकेतिक कोर्स विवरण व पूछताछ के लिए है। क्लाइंट पर कोई भुगतान कुंजी मौजूद नहीं है।'
            : 'Demo catalog listing — no live payment gateway is active on this site yet. Use Navo or /contribute for free guidance.'}
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <Link href={navoHref} className="btn btn-primary">
            <Sparkles size={15} />
            {isHi ? 'संदेह है? नवो से पूछें' : 'Doubt? Ask Navo'}
          </Link>
          <Link href="/jnvst-prep" className="btn btn-ghost">
            {isHi ? 'निःशुल्क JNVST तैयारी' : 'Free JNVST Prep'}
          </Link>
          <Link href="/courses" className="btn btn-ghost">
            {isHi ? 'अन्य कोर्स देखें' : 'Browse All Courses'}
          </Link>
        </div>
      </article>
    </div>
  );
}
