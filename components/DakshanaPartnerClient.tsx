'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  ChevronDown,
  ExternalLink,
  Info,
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  DAKSHANA_BENEFITS,
  DAKSHANA_FAQS,
  DAKSHANA_OFFICIAL_URL,
  DAKSHANA_OVERVIEW
} from '../data/partners-dakshana';

export function DakshanaPartnerClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [openFaq, setOpenFaq] = useState<string>(DAKSHANA_FAQS[0]?.id ?? '');

  const askNavoAboutDakshana = () => {
    window.dispatchEvent(
      new CustomEvent('jnvtimes:ask-navo', {
        detail: {
          question: isHi
            ? 'दक्षिणा फाउंडेशन चयन प्रक्रिया (JDST) और पात्रता कैसे समझें?'
            : 'Explain Dakshana Foundation JDST selection and eligibility'
        }
      })
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Hero */}
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <Award size={12} />
          {isHi ? 'स्वतंत्र इकोसिस्टम मार्गदर्शिका' : 'Independent Ecosystem Reference'}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              <span className="text-gradient">दक्षिणा फाउंडेशन</span> — नवोदय छात्र मार्गदर्शिका
            </>
          ) : (
            <>
              <span className="text-gradient">Dakshana Foundation</span> Ecosystem Guide
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'JNV के मेधावी छात्रों के लिए IIT-JEE व NEET निःशुल्क आवासीय कोचिंग छात्रवृत्ति की संपूर्ण जानकारी — क्या, क्यों, कौन, कहाँ, कब और कैसे।'
            : 'Complete What, Why, Who, Where, When & How guide to Dakshana scholarships supporting meritorious JNV scholars for IIT-JEE and NEET.'}
        </p>

        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={askNavoAboutDakshana} className="btn btn-primary btn-sm">
            <Sparkles size={14} />
            {isHi ? 'नवो (Navo) से पूछें' : 'Ask Navo'}
          </button>
          <a
            href={DAKSHANA_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-amber btn-sm"
          >
            {isHi ? 'आधिकारिक dakshana.org खोलें' : 'Official dakshana.org'}
            <ExternalLink size={13} />
          </a>
          <Link href="/jnvst-prep" className="btn btn-ghost btn-sm">
            <BookOpen size={14} />
            {isHi ? 'JNVST तैयारी हब' : 'JNVST Prep Hub'}
          </Link>
        </div>
      </header>

      {/* Clear Non-Affiliation Disclaimer */}
      <div className="eligibility-result verify text-xs leading-relaxed">
        <strong className="inline-flex items-center gap-1.5">
          <Info size={14} />
          {isHi ? 'महत्वपूर्ण अस्वीकरण' : 'Important Informational Notice'}
        </strong>
        <span>
          {isHi
            ? 'यह पृष्ठ केवल छात्रों के मार्गदर्शन हेतु एक स्वतंत्र इकोसिस्टम संदर्भ है। jnvtimes.in और दक्षिणा फाउंडेशन के बीच कोई आधिकारिक या व्यावसायिक साझेदारी नहीं है। सटीक तिथियों, पात्रता व कटऑफ के लिए सदैव आधिकारिक दक्षिणा / NVS परिपत्र देखें।'
            : 'This page is an independent informational/ecosystem reference published by jnvtimes.in—not an official or commercial partnership with Dakshana Foundation. Official Dakshana and NVS notifications solely govern exact dates, eligibility rules, and cutoffs.'}
        </span>
      </div>

      {/* What / Why / Who / Where / When / How Grid */}
      <section>
        <h2 className="mb-3 text-xl font-bold">
          {isHi ? 'दक्षिणा एक नज़र में (6 प्रमुख पहलू)' : 'Dakshana at a Glance (5W + 1H)'}
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DAKSHANA_OVERVIEW.map((card) => (
            <article key={card.id} className="panel-card glass">
              <span className="badge badge-new w-fit">{isHi ? card.labelHi : card.labelEn}</span>
              <h3 className="text-base font-bold">{isHi ? card.titleHi : card.titleEn}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {isHi ? card.bodyHi : card.bodyEn}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Key Benefits */}
      <section className="panel-card glass">
        <h2 className="panel-title">
          {isHi ? 'छात्रों के लिए प्रमुख लाभ' : 'Key Benefits for Scholars'}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {DAKSHANA_BENEFITS.map((b) => (
            <div key={b.id} className="modal-info-box flex flex-col gap-1.5">
              <strong style={{ color: 'var(--cyan-text)' }}>
                {isHi ? b.titleHi : b.titleEn}
              </strong>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {isHi ? b.descHi : b.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bilingual FAQ Accordion */}
      <section className="panel-card glass">
        <h2 className="panel-title">
          {isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {DAKSHANA_FAQS.map((faq) => {
            const expanded = openFaq === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-xl border"
                style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-input)' }}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? '' : faq.id)}
                  className="flex w-full items-center justify-between gap-3 p-3.5 text-left text-sm font-bold"
                >
                  <span>{isHi ? faq.questionHi : faq.questionEn}</span>
                  <ChevronDown
                    size={16}
                    style={{
                      transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease'
                    }}
                  />
                </button>
                {expanded ? (
                  <p
                    className="border-t px-3.5 py-3 text-xs leading-relaxed"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                  >
                    {isHi ? faq.answerHi : faq.answerEn}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
