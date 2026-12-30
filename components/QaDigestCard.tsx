'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BookOpenCheck, Check, Copy, Send, Users } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { TELEGRAM_CHANNEL_URL } from '../lib/constants';
import { JNVST_PYQ_QA } from '../data/jnvst-pyq-qa';
import { JNV_FAQS } from '../data/jnv-faq';
import { NVS_REGIONS_META } from '../data/nvs-regions';

/**
 * Static, zero-read bilingual Alumni & JNVST Q&A Digest card.
 * Copies cleanly for WhatsApp/Telegram study groups.
 */
export function QaDigestCard() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [copied, setCopied] = useState(false);

  const sampleQa = JNVST_PYQ_QA.slice(0, 3);
  const topFaq = JNV_FAQS.find((f) => f.id === 'jnv-rural-reservation') ?? JNV_FAQS[0];

  const handleCopy = async () => {
    const regionsList = NVS_REGIONS_META.map((r) => (isHi ? r.labelHi : r.id)).join(', ');
    const qaLines = sampleQa
      .map(
        (q, i) =>
          `${i + 1}. [C${q.classLevel} ${q.subject}] ${isHi ? q.questionHi : q.questionEn}\n   ✅ ${q.answerLabel}) ${isHi ? q.answerHi : q.answerEn}`
      )
      .join('\n\n');

    const digest = isHi
      ? `📘 JNV Times — JNVST व पूर्व छात्र Q&A डाइजेस्ट\n\n${qaLines}\n\n❓ ${topFaq.questionHi}\n${topFaq.answerHi}\n\n🏫 8 NVS रीजन: ${regionsList}\n🔗 पूरा अभ्यास: https://jnvtimes.in/jnvst-prep | https://jnvtimes.in/alumni`
      : `📘 JNV Times — JNVST & Alumni Q&A Digest\n\n${qaLines}\n\n❓ ${topFaq.questionEn}\n${topFaq.answerEn}\n\n🏫 8 NVS Regions: ${regionsList}\n🔗 Practice: https://jnvtimes.in/jnvst-prep | https://jnvtimes.in/alumni`;

    try {
      await navigator.clipboard.writeText(digest);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <section className="panel-card glass">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="panel-title">
            <BookOpenCheck
              size={18}
              style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }}
            />
            {isHi ? 'साप्ताहिक JNVST व पूर्व छात्र Q&A डाइजेस्ट' : 'Alumni & JNVST Q&A Digest'}
          </h2>
          <p className="panel-desc">
            {isHi
              ? 'WhatsApp/Telegram स्टडी ग्रुप में साझा करने के लिए तैयार स्थिर द्विभाषी प्रश्न-उत्तर सारांश (0 Firestore रीड)।'
              : 'Ready-to-share static bilingual Q&A summary for WhatsApp/Telegram study groups (0 extra Firestore reads).'}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button type="button" onClick={handleCopy} className="btn btn-amber btn-sm">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? (isHi ? 'डाइजेस्ट कॉपी हुआ' : 'Digest Copied') : isHi ? 'डाइजेस्ट कॉपी' : 'Copy Digest'}
          </button>
          <Link href="/alumni" className="btn btn-ghost btn-sm">
            <Users size={14} />
            {isHi ? 'पूर्व छात्र टिप्स' : 'Alumni Tips'}
          </Link>
          <a
            href={TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
          >
            <Send size={14} />
            {isHi ? 'Telegram चैनल' : 'Telegram'}
          </a>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {sampleQa.map((q) => (
          <article key={q.id} className="modal-info-box flex flex-col gap-1.5">
            <span className="badge badge-new w-fit">
              C{q.classLevel} · {isHi ? q.subjectHi : q.subject}
            </span>
            <strong style={{ fontSize: '0.84rem', lineHeight: 1.4 }}>
              {isHi ? q.questionHi : q.questionEn}
            </strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--verified)', fontWeight: 700 }}>
              {isHi ? 'उत्तर:' : 'Ans:'} {q.answerLabel}) {isHi ? q.answerHi : q.answerEn}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
