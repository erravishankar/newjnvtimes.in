'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, MessageCircle, Send, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { COMMUNITY_MODULE_LIST } from '../data/communityModules';
import { EXAM_ROADMAPS, EXAM_ROADMAP_CATEGORIES } from '../data/examRoadmaps';
import { TELEGRAM_CHANNEL_URL, WHATSAPP_CHANNEL_URL } from '../lib/constants';
import { FooterAffiliateModule } from './FooterAffiliateModule';

interface FooterGroup {
  id: string;
  headingEn: string;
  headingHi: string;
  headingHref?: string;
  ariaEn: string;
  ariaHi: string;
  noteEn?: string;
  noteHi?: string;
  links: { href: string; labelEn: string; labelHi: string; external?: boolean }[];
}

export function Footer() {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const groups: FooterGroup[] = [
    {
      id: 'courses',
      headingEn: 'Courses',
      headingHi: 'कोर्स (Courses)',
      headingHref: '/courses',
      ariaEn: 'JNV Times Courses navigation',
      ariaHi: 'JNV Times कोर्स नेविगेशन',
      links: [
        { href: '/courses?track=kg-12', labelEn: 'KG to Class 12 — School & Boards', labelHi: 'KG से 12 — स्कूल व बोर्ड' },
        { href: '/courses?track=jnvst-olympiad', labelEn: 'JNVST, Sainik & Olympiads', labelHi: 'JNVST, सैनिक व ओलंपियाड' },
        { href: '/courses?track=ug-pg', labelEn: 'B.Tech, B.Sc, B.Com, MBA & PG', labelHi: 'UG, PG, MBA व उच्च शिक्षा' },
        { href: '/courses?track=tech-career', labelEn: 'Coding, Full-Stack, AI & Cloud', labelHi: 'कोडिंग, AI, डेटा व क्लाउड' },
        { href: '/courses?track=skills-govt', labelEn: 'English, Hindi & Govt Exams', labelHi: 'अंग्रेज़ी, हिंदी व सरकारी परीक्षा' },
        { href: '/courses?track=exams', labelEn: 'All Indian Exams Index', labelHi: 'सभी 11 परीक्षा श्रेणियाँ' }
      ]
    },
    {
      id: 'products',
      headingEn: 'Products & Store',
      headingHi: 'उत्पाद व स्टोर (Store)',
      headingHref: '/store',
      ariaEn: 'JNV Times Products & Partner Store navigation',
      ariaHi: 'JNV Times उत्पाद व स्टोर नेविगेशन',
      noteEn: 'Some store links are affiliate links — we may earn a small commission at no extra cost to you.',
      noteHi: 'कुछ स्टोर लिंक एफिलिएट लिंक हैं — बिना अतिरिक्त शुल्क के हमें छोटा कमीशन मिल सकता है।',
      links: [
        { href: '/store', labelEn: 'All Navodayan Merch (Store)', labelHi: 'नवोदयन मर्चेंडाइज़ स्टोर' },
        { href: '/store?category=t-shirts', labelEn: 'T-Shirts & Hoodies', labelHi: 'टी-शर्ट व हुडीज़' },
        { href: '/store?category=gifts', labelEn: 'Mugs, Bottles & Gifts', labelHi: 'मग, बोतल व गिफ्ट्स' },
        { href: '/store?category=accessories', labelEn: 'Study Desk & Accessories', labelHi: 'स्टडी डेस्क व एक्सेसरीज़' },
        { href: '/e-jnv', labelEn: 'Navo (AI Tutor)', labelHi: 'नवो (AI ट्यूटर)' },
        { href: '/jnvst-prep', labelEn: 'JNVST Prep & PYQs', labelHi: 'JNVST तैयारी व PYQ' },
        { href: '/jnvst-prep/omr', labelEn: 'OMR & Mistake Notebook', labelHi: 'OMR व गलती नोटबुक' },
        { href: '/notes', labelEn: 'Handwritten & Short Notes', labelHi: 'हस्तलिखित व शॉर्ट नोट्स' },
        { href: '/directory', labelEn: 'All-India JNV Directory', labelHi: '652 JNV डायरेक्टरी' }
      ]
    },
    {
      id: 'services',
      headingEn: 'Services',
      headingHi: 'सेवाएँ (Services)',
      headingHref: '/services',
      ariaEn: 'JNV Times Services navigation',
      ariaHi: 'JNV Times सेवाएँ नेविगेशन',
      links: [
        { href: '/resources', labelEn: 'Printable Study Sheets', labelHi: 'प्रिंटेबल अध्ययन शीट' },
        { href: '/resources/admission-documents', labelEn: 'Document Checklist', labelHi: 'दस्तावेज़ चेकलिस्ट' },
        { href: '/notices', labelEn: 'Academic Calendar & Notices', labelHi: 'कैलेंडर व नोटिस बोर्ड' },
        { href: '/alerts', labelEn: 'Alert Preferences', labelHi: 'अलर्ट प्राथमिकताएँ' },
        { href: '/campus-life', labelEn: 'JNV Campus Life A–Z', labelHi: 'JNV कैंपस जीवन A–Z' },
        { href: '/partners/dakshana', labelEn: 'Dakshana Ecosystem Guide', labelHi: 'दक्षिणा इकोसिस्टम गाइड' },
        { href: '/faq', labelEn: 'Bilingual FAQ', labelHi: 'द्विभाषी FAQ' },
        { href: '/admin/status', labelEn: 'Cache & Quota Status', labelHi: 'कैश व कोटा स्थिति' }
      ]
    },
    {
      id: 'careers',
      headingEn: 'Careers',
      headingHi: 'करियर (Careers)',
      headingHref: '/careers',
      ariaEn: 'JNV Times Careers and Contribution navigation',
      ariaHi: 'JNV Times करियर व योगदान नेविगेशन',
      links: [
        { href: '/careers', labelEn: 'Open Volunteer Roles', labelHi: 'स्वैच्छिक भूमिकाएँ' },
        { href: '/careers/nvs-jobs', labelEn: 'NVS Teacher & Staff Jobs', labelHi: 'NVS शिक्षक व स्टाफ भर्ती' },
        { href: '/careers#tracks', labelEn: 'Post-JNV Career Tracks', labelHi: 'JNV के बाद करियर मार्ग' },
        { href: '/careers#contribute', labelEn: 'Submit Alumni / PYQ Note', labelHi: 'पूर्व छात्र / PYQ योगदान' },
        { href: '/alumni', labelEn: 'Alumni Spotlight', labelHi: 'पूर्व छात्र स्पॉटलाइट' },
        { href: '/contribute', labelEn: 'Campus News Form', labelHi: 'कैंपस समाचार फ़ॉर्म' }
      ]
    },
    {
      id: 'partner',
      headingEn: 'Partner',
      headingHi: 'पार्टनर / इकोसिस्टम',
      headingHref: '/partners/dakshana',
      ariaEn: 'Ecosystem reference navigation',
      ariaHi: 'इकोसिस्टम संदर्भ नेविगेशन',
      noteEn: 'Informational ecosystem reference only (no official tie-up claimed).',
      noteHi: 'केवल स्वतंत्र सूचना संदर्भ (कोई आधिकारिक समझौता नहीं)।',
      links: [
        { href: '/partners/dakshana', labelEn: 'Dakshana Foundation Guide', labelHi: 'दक्षिणा फाउंडेशन गाइड' },
        { href: '/partners/dakshana/ncst-vs-jdst', labelEn: 'NCST vs JDST Matrix', labelHi: 'NCST बनाम JDST मैट्रिक्स' },
        { href: '/partners/dakshana/campuses', labelEn: 'Campuses & COEs', labelHi: 'कैंपस व COE' },
        { href: '/partners/dakshana/checklist', labelEn: 'Printable Checklist', labelHi: 'दस्तावेज़ चेकलिस्ट' },
        { href: 'https://www.dakshana.org/', labelEn: 'dakshana.org ↗', labelHi: 'dakshana.org ↗', external: true },
        { href: 'https://www.dakshana.org/campuses/', labelEn: 'dakshana.org/campuses ↗', labelHi: 'कैंपस पोर्टल ↗', external: true },
        { href: 'https://apply.scholarship.dakshana.org/', labelEn: 'apply.scholarship.dakshana.org ↗', labelHi: 'आवेदन पोर्टल ↗', external: true }
      ]
    },
    {
      id: 'trust',
      headingEn: 'Community & Legal',
      headingHi: 'समुदाय व नीति',
      ariaEn: 'Community and legal policies navigation',
      ariaHi: 'समुदाय व नीति नेविगेशन',
      links: [
        { href: '/updates', labelEn: 'Notice Hub', labelHi: 'नोटिस हब' },
        { href: '/community', labelEn: 'Community Q&A', labelHi: 'समुदाय Q&A' },
        { href: '/alumni/stories', labelEn: 'Success Stories', labelHi: 'सफलता की कहानियाँ' },
        { href: '/tracker', labelEn: 'Exam Tracker', labelHi: 'एग्ज़ाम ट्रैकर' },
        { href: '/campus-life', labelEn: 'Campus Life', labelHi: 'कैंपस जीवन' },
        { href: '/about', labelEn: 'About Us', labelHi: 'हमारे बारे में' },
        { href: '/contact', labelEn: 'Contact', labelHi: 'संपर्क करें' },
        { href: '/privacy-policy', labelEn: 'Privacy Policy', labelHi: 'गोपनीयता नीति' },
        { href: '/disclaimer', labelEn: 'Disclaimer', labelHi: 'अस्वीकरण' },
        { href: '/terms', labelEn: 'Terms', labelHi: 'नियम व शर्तें' },
        { href: '/orders', labelEn: 'My Orders', labelHi: 'मेरे ऑर्डर' },
        { href: '/feed.xml', labelEn: 'RSS Feed', labelHi: 'RSS फ़ीड', external: true },
        { href: TELEGRAM_CHANNEL_URL, labelEn: 'Telegram Channel ↗', labelHi: 'Telegram चैनल ↗', external: true }
      ]
    }
  ];

  return (
    <footer
      role="contentinfo"
      className="no-print border-t py-10 text-sm"
      style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-canvas-alt)' }}
    >
      <div className="container flex flex-col gap-8">
        {/* Top Brand & Primary CTA Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="max-w-lg">
            <div className="text-lg font-extrabold">JNV Times</div>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {t('footer.tagline')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/jnvst-prep"
              className="btn btn-primary btn-sm w-fit"
              style={{
                boxShadow: '0 0 24px rgba(0, 240, 255, 0.28)'
              }}
            >
              <Sparkles size={14} />
              {isHi ? 'नवोदय तैयारी हब' : 'JNVST Prep Hub'}
            </Link>
            <a
              href={WHATSAPP_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm w-fit"
            >
              <MessageCircle size={14} />
              {isHi ? 'WhatsApp चैनल से जुड़ें' : 'Join WhatsApp Channel'}
            </a>
            <a
              href={TELEGRAM_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm w-fit"
            >
              <Send size={14} />
              {isHi ? 'Telegram चैनल' : 'Join Telegram'}
            </a>
          </div>
        </div>

        {/* 6 Structured Accordion Columns */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">

        {/* Structured Accordion Columns (Mobile collapsible, Desktop expanded) */}
        {groups.map((group) => {
          const isOpen = !!openGroups[group.id];
          const panelId = `footer-panel-${group.id}`;
          return (
            <nav
              key={group.id}
              aria-label={isHi ? group.ariaHi : group.ariaEn}
              className="border-b pb-3 lg:border-none lg:pb-0"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {/* Mobile Accordion Trigger */}
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(group.id)}
                className="flex w-full items-center justify-between gap-2 py-1 text-left font-bold lg:hidden"
                style={{ color: 'var(--text-primary)' }}
              >
                <span>{isHi ? group.headingHi : group.headingEn}</span>
                <ChevronDown
                  size={15}
                  style={{
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease'
                  }}
                />
              </button>

              {/* Desktop Heading */}
              <div className="mb-2 hidden font-bold lg:block" style={{ color: 'var(--text-primary)' }}>
                {group.headingHref ? (
                  <Link href={group.headingHref} className="hover:underline">
                    {isHi ? group.headingHi : group.headingEn}
                  </Link>
                ) : (
                  <span>{isHi ? group.headingHi : group.headingEn}</span>
                )}
              </div>

              <div
                id={panelId}
                className={`${isOpen ? 'flex' : 'hidden'} mt-2 flex-col gap-1.5 text-xs lg:mt-0 lg:flex lg:text-[0.82rem]`}
                style={{ color: 'var(--text-muted)' }}
              >
                {group.links.map((ln) =>
                  ln.external ? (
                    <a
                      key={`${group.id}-${ln.href}`}
                      href={ln.href}
                      target={ln.href.startsWith('http') ? '_blank' : undefined}
                      rel={ln.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="hover:underline"
                    >
                      {isHi ? ln.labelHi : ln.labelEn}
                    </a>
                  ) : (
                    <Link
                      key={`${group.id}-${ln.href}`}
                      href={ln.href}
                      className="hover:underline"
                    >
                      {isHi ? ln.labelHi : ln.labelEn}
                    </Link>
                  )
                )}
                {group.noteEn ? (
                  <span className="mt-1 text-[11px] leading-snug" style={{ color: 'var(--text-subtle)' }}>
                    {isHi ? group.noteHi : group.noteEn}
                  </span>
                ) : null}
              </div>
            </nav>
          );
        })}
        </div>

        {/* Exam Preparation Roadmaps Mega-Grid (Mobile collapsible, Desktop 6-col grid) */}
        <section
          aria-label={isHi ? 'परीक्षा तैयारी रोडमैप' : 'Exam Preparation Roadmaps'}
          className="border-t pt-6"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {isHi ? 'प्रतियोगी परीक्षा तैयारी रोडमैप' : 'Exam Preparation Roadmaps'}
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {isHi
                  ? '27 परीक्षाओं के लिए चरण-दर-चरण तैयारी मार्गदर्शिका'
                  : 'Stage-by-stage preparation guides across 27 Indian competitive exams'}
              </p>
            </div>
            <Link href="/roadmap" className="text-xs font-bold hover:underline" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'सभी रोडमैप देखें →' : 'View All Roadmaps →'}
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {EXAM_ROADMAP_CATEGORIES.map((category) => {
              const catKey = `roadmap-${category}`;
              const isOpen = !!openGroups[catKey];
              const panelId = `footer-panel-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
              const items = EXAM_ROADMAPS.filter((ex) => ex.category === category);

              return (
                <div
                  key={category}
                  className="border-b pb-2 lg:border-none lg:pb-0"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(catKey)}
                    className="flex w-full items-center justify-between gap-2 py-1 text-left text-xs font-bold lg:hidden"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span>{category}</span>
                    <ChevronDown
                      size={14}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease'
                      }}
                    />
                  </button>

                  <div className="mb-2 hidden text-xs font-bold lg:block" style={{ color: 'var(--text-primary)' }}>
                    {category}
                  </div>

                  <div
                    id={panelId}
                    className={`${isOpen ? 'flex' : 'hidden'} mt-1.5 flex-col gap-1 text-xs lg:mt-0 lg:flex`}
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {items.map((exam) => (
                      <Link
                        key={exam.slug}
                        href={`/roadmap/${exam.slug}`}
                        className="hover:underline truncate"
                      >
                        {exam.name}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Community Portals: Student, Teacher, Alumni */}
        <section
          aria-label={isHi ? 'कम्युनिटी पोर्टल' : 'Community Portals'}
          className="border-t pt-6"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {isHi ? 'कम्युनिटी पोर्टल (Student · Teacher · Alumni)' : 'Community Portals'}
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {isHi
                  ? 'छात्रों, शिक्षकों और पूर्व छात्रों के लिए समर्पित कार्यक्षेत्र'
                  : 'Dedicated portals for Students, Teachers, and JNV Alumni'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {COMMUNITY_MODULE_LIST.map((mod) => (
              <div
                key={mod.slug}
                className="rounded-xl border p-4 flex flex-col gap-2"
                style={{ borderColor: 'var(--border-subtle)', background: 'rgba(255,255,255,0.02)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/${mod.slug}`}
                    className="text-xs font-extrabold hover:underline"
                    style={{ color: mod.accentColor }}
                  >
                    {mod.title}
                  </Link>
                  <Link
                    href={`/${mod.slug}`}
                    className="text-[11px] font-semibold hover:underline"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Open →
                  </Link>
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {mod.tagline}
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] pt-1" style={{ color: 'var(--text-subtle)' }}>
                  {mod.quickLinks.slice(0, 4).map((ql) => (
                    <Link key={`${mod.slug}-${ql.href}`} href={ql.href} className="hover:underline">
                      {ql.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <FooterAffiliateModule />

      <div
        className="container mt-8 border-t pt-5 text-xs"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}
      >
        {t('footer.copy')}
      </div>
    </footer>
  );
}
