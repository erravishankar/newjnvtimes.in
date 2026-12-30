'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  Compass,
  MapPin,
  Search,
  Sparkles,
  Users
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { TELEGRAM_CHANNEL_URL, WHATSAPP_CHANNEL_URL } from '../lib/constants';
import { JNV_FAQS } from '../data/jnv-faq';
import { getNvsRegionMeta } from '../data/nvs-regions';
import { pickField } from '../lib/i18n';
import type { AlumniDoc, NoticeDoc } from '../lib/firestore';
import type { RegionSummary } from '../lib/jnvDirectory';
import { AdUnit } from './AdUnit';

interface HomeClientProps {
  notices: NoticeDoc[];
  regionSummaries: RegionSummary[];
  totalSchools: number;
  resourceCount: number;
  alumni: AlumniDoc[];
}

export function HomeClient({
  notices,
  regionSummaries,
  totalSchools,
  resourceCount,
  alumni
}: HomeClientProps) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<string>(JNV_FAQS[0].id);

  const ticker = [...notices, ...notices];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      window.dispatchEvent(new Event('jnvtimes:open-palette'));
      return;
    }
    if (/notice|result|admit|cbse|syllabus|cutoff|quiz/i.test(q)) {
      router.push('/updates');
    } else {
      router.push('/directory');
    }
  };

  const quickTiles = [
    {
      href: '/tracker',
      Icon: Calendar,
      title: isHi ? 'JNVST ट्रैकर' : 'JNVST Tracker',
      desc: isHi ? 'आयु पात्रता व चेकलिस्ट' : 'Countdown & DOB check',
      accent: 'var(--cyan-text)'
    },
    {
      href: '/updates',
      Icon: Bell,
      title: isHi ? 'परिणाम व नोटिस' : 'Results & Notices',
      desc: isHi ? 'एडमिट कार्ड व अपडेट्स' : 'Admissions & circulars',
      accent: 'var(--amber-text)'
    },
    {
      href: '/resources',
      Icon: BookOpen,
      title: isHi ? 'सिलेबस व PYQ' : 'Syllabus & PYQs',
      desc: isHi ? 'कक्षा 6, 9, 11 पैटर्न' : 'Official NVS/NCERT links',
      accent: 'var(--verified)'
    },
    {
      href: '/directory',
      Icon: MapPin,
      title: isHi ? `${totalSchools} JNV डायरेक्टरी` : `${totalSchools} JNV Directory`,
      desc: isHi ? '8 NVS रीजन कवरेज' : 'Filter by state & district',
      accent: 'var(--cyan-text)'
    },
    {
      href: '/quiz',
      Icon: Sparkles,
      title: isHi ? 'दैनिक क्विज़' : 'Daily Quiz',
      desc: isHi ? '5 प्रश्न · स्ट्रीक ट्रैकर' : 'MAT, Maths & Language',
      accent: 'var(--amber-text)'
    },
    {
      href: '/alumni',
      Icon: Users,
      title: isHi ? 'पूर्व छात्र नेटवर्क' : 'Alumni Network',
      desc: isHi ? 'सफलता व मार्गदर्शन' : 'Spotlights & mentorship',
      accent: 'var(--verified)'
    }
  ];

  return (
    <div className="container flex flex-col gap-12">
      {/* Hero */}
      <section className="flex flex-col items-center gap-5 pt-4 text-center">
        <span className="badge badge-new">{t('hero.badge')}</span>
        <h1 className="max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          {t('hero.title.prefix')}{' '}
          <span className="text-gradient">{t('hero.title.accent')}</span>
        </h1>
        <p className="max-w-2xl text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {t('hero.subtitle')}
        </p>

        {/* Live Search Bar */}
        <form
          onSubmit={handleHeroSearch}
          className="glass flex w-full max-w-2xl items-center gap-2 rounded-full p-1.5 pl-4"
          style={{ borderColor: 'var(--border-glass)' }}
        >
          <Search size={18} style={{ color: 'var(--cyan-text)', flexShrink: 0 }} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('hero.search.placeholder')}
            className="min-h-[42px] flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            {t('hero.search.btn')}
          </button>
        </form>

        {/* Live Ticker */}
        <div className="glass w-full max-w-4xl overflow-hidden rounded-full px-4 py-2">
          <div className="ticker-track">
            {ticker.map((n, idx) => (
              <Link
                key={`${n.slug}-${idx}`}
                href={`/updates/${n.slug}`}
                className="whitespace-nowrap text-sm hover:underline"
              >
                <strong style={{ color: 'var(--amber-text)' }}>[{n.category}]</strong> {pickField(n.title, n.titleHi, lang)}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/jnvst-prep" className="btn btn-primary">
            {isHi ? 'नवोदय तैयारी हब' : 'JNVST Prep Hub'}
          </Link>
          <Link href="/tracker" className="btn btn-ghost">{t('hero.cta.tracker')}</Link>
          <Link href="/quiz" className="btn btn-amber">{t('hero.cta.quiz')}</Link>
          <Link href="/resources" className="btn btn-ghost">{t('hero.cta.resources')}</Link>
        </div>
      </section>

      {/* Quick-Access 6-Tile Grid */}
      <section>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {quickTiles.map(({ href, Icon, title, desc, accent }) => (
            <Link
              key={href}
              href={href}
              className="glass glass-interactive flex flex-col gap-2 p-4"
            >
              <Icon size={20} style={{ color: accent }} />
              <strong className="text-sm leading-snug">{title}</strong>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {desc}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Updates */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold">
              {isHi ? 'ताज़ा नोटिस और अपडेट्स' : 'Live Updates'}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {isHi ? 'नवीनतम JNVST, लेटरल एंट्री और CBSE सूचनाएँ' : 'Latest JNVST, Lateral Entry & CBSE notices'}
            </p>
          </div>
          <Link href="/updates" className="btn btn-ghost btn-sm">
            {isHi ? 'सभी नोटिस →' : 'All Notices →'}
          </Link>
        </div>
        <div className="updates-grid">
          {notices.slice(0, 6).map((n) => (
            <Link key={n.slug} href={`/updates/${n.slug}`} className="update-card glass glass-interactive">
              <div className="flex flex-wrap gap-2">
                {n.isPinned ? <span className="badge badge-amber">{isHi ? 'पिन' : 'Pinned'}</span> : null}
                <span
                  className={`badge ${
                    n.priority === 'Urgent'
                      ? 'badge-urgent'
                      : n.priority === 'Verified'
                        ? 'badge-verified'
                        : 'badge-new'
                  }`}
                >
                  {n.priority}
                </span>
                <span className="badge badge-neutral">{n.category}</span>
              </div>
              <h3 className="update-title">{pickField(n.title, n.titleHi, lang)}</h3>
              <p className="update-summary">{pickField(n.summary, n.summaryHi, lang)}</p>
            </Link>
          ))}
        </div>
      </section>

      <AdUnit slot="home-mid-banner" variant="banner" />

      {/* 8-Region NVS Overview (Exact counts from data/jnv-schools.json) */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold">
              {isHi ? '8 NVS रीजन अवलोकन' : '8-Region NVS Overview'}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {isHi
                ? `सत्यापित डेटासेट में कुल ${totalSchools} जवाहर नवोदय विद्यालय`
                : `${totalSchools} Jawahar Navodaya Vidyalayas indexed across India`}
            </p>
          </div>
          <Link href="/directory" className="btn btn-ghost btn-sm">
            {isHi ? 'पूरी डायरेक्टरी →' : 'Full Directory →'}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {regionSummaries.map((r) => {
            const meta = getNvsRegionMeta(r.region);
            return (
              <Link
                key={r.region}
                href="/directory"
                className="glass glass-interactive flex flex-col gap-1.5 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-base">
                    {meta ? (isHi ? meta.labelHi : meta.labelEn.replace(' Region', ' RO')) : `${r.region} RO`}
                  </strong>
                  <span className="badge badge-new">{r.count}</span>
                </div>
                {meta ? (
                  <span className="text-[11px] font-medium" style={{ color: 'var(--cyan-text)' }}>
                    HQ: {isHi ? meta.hqCityHi : meta.hqCityEn}
                  </span>
                ) : null}
                <span className="text-xs leading-snug" style={{ color: 'var(--text-muted)' }}>
                  {meta ? (isHi ? meta.statesHi.join(', ') : meta.statesEn.join(', ')) : r.states.join(', ')}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Alumni Spotlight & Campus Life */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold">
              {isHi ? 'पूर्व छात्र स्पॉटलाइट' : 'Alumni Spotlight'}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {isHi ? 'सिविल सेवा, तकनीक और चिकित्सा में नवोदयन' : 'Navodayans across Civil Services, Tech & Medicine'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/campus-life" className="btn btn-ghost btn-sm">
              <Compass size={14} />
              {isHi ? 'कैंपस जीवन' : 'Campus Life'}
            </Link>
            <Link href="/alumni" className="btn btn-ghost btn-sm">
              {isHi ? 'सभी पूर्व छात्र →' : 'Alumni Directory →'}
            </Link>
          </div>
        </div>
        <div className="schools-grid">
          {alumni.slice(0, 3).map((a) => (
            <article key={a.slug} className="school-card glass">
              <div className="flex items-center justify-between gap-2">
                <h3 className="school-name">{a.name}</h3>
                <span className="badge badge-amber">Batch {a.batchYear}</span>
              </div>
              <p className="school-loc">{a.role} · {a.homeJnv}</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{a.bio}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Student FAQ Accordion */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold">
              {isHi ? 'छात्र एवं अभिभावक प्रश्नोत्तरी' : 'Student & Parent FAQs'}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {isHi ? 'JNVST, ग्रामीण कोटा, हॉस्टल और शुल्क संबंधी प्रमुख प्रश्न' : 'Quick answers on JNVST, rural quota, fees & hostel life'}
            </p>
          </div>
          <Link href="/faq" className="btn btn-ghost btn-sm">
            {isHi ? 'सभी FAQ →' : 'All FAQs →'}
          </Link>
        </div>
        <div className="flex flex-col gap-2.5">
          {JNV_FAQS.slice(0, 4).map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div
                key={faq.id}
                className="glass overflow-hidden"
                style={{ borderColor: isOpen ? 'var(--border-glow)' : 'var(--border-subtle)' }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? '' : faq.id)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left"
                >
                  <strong className="text-sm sm:text-base">{isHi ? faq.questionHi : faq.questionEn}</strong>
                  <ChevronDown
                    size={17}
                    style={{
                      flexShrink: 0,
                      color: 'var(--cyan-text)',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 180ms ease'
                    }}
                  />
                </button>
                {isOpen ? (
                  <p className="px-4 pb-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {isHi ? faq.answerHi : faq.answerEn}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* Community CTA */}
      <section className="glass p-8 text-center" style={{ borderColor: 'var(--border-glass)' }}>
        <h2 className="text-2xl font-extrabold sm:text-3xl">
          {isHi ? 'स्टडी वॉल्ट और नवोदय समुदाय' : 'Study Vault & Community'}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm" style={{ color: 'var(--text-muted)' }}>
          {isHi
            ? `${resourceCount}+ आधिकारिक अध्ययन लिंक, दैनिक अभ्यास क्विज़ और WhatsApp परीक्षा अलर्ट।`
            : `Access ${resourceCount}+ official study portals, daily practice quizzes, and instant WhatsApp exam alerts.`}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
          >
            {isHi ? 'WhatsApp चैनल से जुड़ें' : 'Join WhatsApp Channel'}
          </a>
          <a
            href={TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost"
          >
            {isHi ? 'Telegram चैनल से जुड़ें' : 'Join Telegram Channel'}
          </a>
          <Link href="/contribute" className="btn btn-primary">
            {isHi ? 'कैंपस समाचार भेजें' : 'Submit Campus News'}
          </Link>
        </div>
      </section>
    </div>
  );
}
