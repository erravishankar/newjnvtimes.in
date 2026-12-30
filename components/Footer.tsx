'use client';

import Link from 'next/link';
import { MessageCircle, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { WHATSAPP_CHANNEL_URL } from '../lib/constants';

export function Footer() {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <footer
      className="no-print border-t py-10 text-sm"
      style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-canvas-alt)' }}
    >
      <div className="container grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex flex-col gap-3">
          <div className="text-base font-extrabold">JNV Times</div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {t('footer.tagline')}
          </p>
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
        </div>

        <div className="flex flex-col gap-1.5" style={{ color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>{t('footer.explore')}</strong>
          <Link href="/updates">{t('nav.updates')}</Link>
          <Link href="/resources">{t('nav.resources')}</Link>
          <Link href="/directory">{t('nav.directory')}</Link>
          <Link href="/tracker">{t('nav.tracker')}</Link>
          <Link href="/jnvst-prep">{isHi ? 'नवोदय तैयारी (JNVST Prep)' : 'JNVST Prep Hub'}</Link>
          <Link href="/jnvst-prep/omr">{isHi ? 'OMR व गलती नोटबुक' : 'OMR & Mistake Notebook'}</Link>
          <Link href="/e-jnv">{isHi ? 'नवो (Navo)' : 'Navo'}</Link>
        </div>

        <div className="flex flex-col gap-1.5" style={{ color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>{t('footer.community')}</strong>
          <Link href="/quiz">{t('nav.quiz')}</Link>
          <Link href="/alumni">{t('nav.alumni')}</Link>
          <Link href="/campus-life">{t('nav.campus')}</Link>
          <Link href="/faq">{t('nav.faq')}</Link>
          <Link href="/contribute">{t('nav.contribute')}</Link>
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {isHi ? 'WhatsApp चैनल' : 'WhatsApp Channel'}
          </a>
        </div>

        <div className="flex flex-col gap-1.5" style={{ color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>{t('footer.trust')}</strong>
          <Link href="/about">{t('footer.about')}</Link>
          <Link href="/contact">{t('footer.contact')}</Link>
          <Link href="/privacy-policy">{t('footer.privacy')}</Link>
          <Link href="/disclaimer">{t('footer.disclaimer')}</Link>
          <Link href="/terms">{t('footer.terms')}</Link>
          <a href="/feed.xml">RSS Feed (/feed.xml)</a>
        </div>

        <div className="flex flex-col gap-1.5" style={{ color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>
            {isHi ? 'पार्टनर / इकोसिस्टम' : 'Partner'}
          </strong>
          <Link href="/partners/dakshana">
            {isHi ? 'दक्षिणा फाउंडेशन गाइड' : 'Dakshana Foundation Guide'}
          </Link>
          <Link href="/e-jnv">{isHi ? 'नवो (Navo) ट्यूटर' : 'Ask Navo'}</Link>
          <Link href="/jnvst-prep">{isHi ? 'JNVST तैयारी हब' : 'JNVST Prep Hub'}</Link>
          <a
            href="https://www.dakshana.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            dakshana.org ↗
          </a>
          <span className="mt-1 text-[11px] leading-snug" style={{ color: 'var(--text-subtle)' }}>
            {isHi
              ? 'स्वतंत्र सूचना संदर्भ (आधिकारिक समझौता नहीं)।'
              : 'Informational ecosystem reference only.'}
          </span>
        </div>
      </div>

      <div
        className="container mt-8 border-t pt-5 text-xs"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}
      >
        {t('footer.copy')}
      </div>
    </footer>
  );
}
