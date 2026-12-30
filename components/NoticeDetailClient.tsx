'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Copy, ExternalLink, Printer, Share2 } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { TELEGRAM_CHANNEL_URL } from '../lib/constants';
import { formatLocalizedDate, pickField } from '../lib/i18n';
import type { NoticeDoc } from '../lib/firestore';
import { extractGoogleDriveId, toPreviewUrl } from '../lib/fileUtils';

interface NoticeDetailClientProps {
  notice: NoticeDoc;
  paragraphs: string[];
}

export function NoticeDetailClient({ notice, paragraphs }: NoticeDetailClientProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPost, setCopiedPost] = useState(false);

  const displayTitle = pickField(notice.title, notice.titleHi, lang);
  const displaySummary = pickField(notice.summary, notice.summaryHi, lang);
  const displayParagraphs =
    lang === 'hi' && notice.contentHi
      ? notice.contentHi
          .split(/\n\n+/)
          .map((p) => p.trim())
          .filter(Boolean)
      : paragraphs;

  const shareUrl = `https://jnvtimes.in/updates/${notice.slug}`;
  const formattedPost = `📢 ${displayTitle}\n\n${displaySummary}\n\nCategory: ${notice.category} · Priority: ${notice.priority}\n\nRead full details on JNV Times:\n${shareUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(formattedPost)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`${displayTitle} — ${displaySummary}`)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyPost = async () => {
    try {
      await navigator.clipboard.writeText(formattedPost);
      setCopiedPost(true);
      setTimeout(() => setCopiedPost(false), 2000);
    } catch {
      // ignore
    }
  };

  const publishedDate = formatLocalizedDate(notice.publishedAt, lang);

  const hasValidPdf = Boolean(
    notice.pdfUrl && notice.pdfUrl.startsWith('http') && !/Sample/i.test(notice.pdfUrl)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Link href="/updates" className="btn btn-ghost btn-sm no-print" style={{ width: 'fit-content' }}>
        <ArrowLeft size={15} />
        {isHi ? 'सभी नोटिस पर वापस जाएँ' : 'Back to All Notices'}
      </Link>

      <article className="article-body glass">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-new">{pickField(notice.category, notice.categoryHi, lang)}</span>
          <span
            className={`badge ${
              notice.priority === 'Urgent'
                ? 'badge-urgent'
                : notice.priority === 'Verified'
                  ? 'badge-verified'
                  : 'badge-amber'
            }`}
          >
            {notice.priority}
          </span>
          {publishedDate ? (
            <span className="badge badge-neutral">{publishedDate}</span>
          ) : null}
        </div>

        <h1 className="page-title">{displayTitle}</h1>

        {/* Clean Table of Contents */}
        <nav
          aria-label={isHi ? 'विषय सूची' : 'Table of contents'}
          className="modal-info-box no-print"
          style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
        >
          <span style={{ fontWeight: 700, letterSpacing: '0.06em' }}>
            {isHi ? 'विषय सूची' : 'On This Page'}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', fontSize: '0.88rem' }}>
            <a href="#summary" style={{ color: 'var(--cyan-text)' }}>
              1. {isHi ? 'सारांश' : 'Summary'}
            </a>
            <a href="#details" style={{ color: 'var(--cyan-text)' }}>
              2. {isHi ? 'विस्तृत जानकारी' : 'Full Notice Details'}
            </a>
            <a href="#actions" style={{ color: 'var(--cyan-text)' }}>
              3. {isHi ? 'साझा करें व संदर्भ' : 'Share & Official Links'}
            </a>
          </div>
        </nav>

        <section id="summary" style={{ scrollMarginTop: 88 }}>
          <h2 className="panel-title" style={{ marginBottom: 8 }}>
            {isHi ? 'सारांश' : 'Summary'}
          </h2>
          <p>{displaySummary}</p>
        </section>

        <section id="details" style={{ scrollMarginTop: 88, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="panel-title">
            {isHi ? 'विस्तृत जानकारी' : 'Full Notice Details'}
          </h2>
          {displayParagraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </section>

        <section
          id="actions"
          className="no-print"
          style={{
            scrollMarginTop: 88,
            paddingTop: 16,
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12
          }}
        >
          <h2 className="panel-title">
            {isHi ? 'साझा करें, प्रिंट करें और आधिकारिक लिंक' : 'Share, Print & Official Links'}
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm"
            >
              <Share2 size={14} />
              WhatsApp
            </a>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
            >
              <ExternalLink size={14} />
              Telegram
            </a>
            <a
              href={TELEGRAM_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
            >
              <ExternalLink size={14} />
              {isHi ? 'TG चैनल से जुड़ें' : 'Join TG Channel'}
            </a>
            <button type="button" onClick={handleCopyPost} className="btn btn-amber btn-sm">
              {copiedPost ? <Check size={14} /> : <Copy size={14} />}
              {copiedPost
                ? isHi
                  ? 'पोस्ट कॉपी हुई'
                  : 'Post Copied'
                : isHi
                  ? 'WhatsApp/TG पोस्ट कॉपी'
                  : 'Copy Formatted Post'}
            </button>
            <button type="button" onClick={handleCopyLink} className="btn btn-ghost btn-sm">
              {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              {copiedLink ? (isHi ? 'लिंक कॉपी हुआ' : 'Link Copied') : isHi ? 'लिंक कॉपी' : 'Copy Link'}
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
              <Printer size={14} />
              {isHi ? 'प्रिंट / PDF सेव' : 'Print / Save PDF'}
            </button>
            {hasValidPdf ? (
              <a
                href={extractGoogleDriveId(notice.pdfUrl) ? toPreviewUrl(notice.pdfUrl) : notice.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                {isHi ? 'आधिकारिक PDF देखें' : 'View Official PDF'}
                <ExternalLink size={14} />
              </a>
            ) : (
              <a
                href="https://navodaya.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                {isHi ? 'navodaya.gov.in देखें' : 'Verify on navodaya.gov.in'}
                <ExternalLink size={14} />
              </a>
            )}
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>
            {isHi
              ? 'नोट: JNV Times एक स्वतंत्र पोर्टल है। अंतिम प्रवेश, परिणाम व परीक्षा तिथियों की पुष्टि आधिकारिक navodaya.gov.in या cbse.gov.in पर करें।'
              : 'Disclaimer: JNV Times is an independent portal. Always verify final dates, admit cards, and circulars directly on navodaya.gov.in or cbse.gov.in.'}
          </p>
        </section>
      </article>
    </div>
  );
}
