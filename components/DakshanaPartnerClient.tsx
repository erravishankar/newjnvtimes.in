'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckSquare,
  ChevronDown,
  Compass,
  ExternalLink,
  Info,
  Sparkles,
  Table2
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  DAKSHANA_APPLY_URL,
  DAKSHANA_BENEFITS,
  DAKSHANA_CAMPUSES_URL,
  DAKSHANA_FAQS,
  DAKSHANA_KEY_FACTS,
  DAKSHANA_OFFICIAL_URL,
  DAKSHANA_OVERVIEW,
  DAKSHANA_PROGRAMS
} from '../data/partners-dakshana';

export function DakshanaPartnerClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [openFaq, setOpenFaq] = useState<string>(DAKSHANA_FAQS[0]?.id ?? '');
  const [finderTrack, setFinderTrack] = useState<'jnv9-10' | 'jnv11-12' | 'govt'>('jnv9-10');
  const [finderStream, setFinderStream] = useState<'JEE' | 'NEET'>('JEE');

  const finderResult =
    finderTrack === 'jnv9-10'
      ? {
          exam: 'JDST (2-Year / COE Track)',
          en: `Suggested path for Class 9–10 JNV (${finderStream}): focus on Class 10 Maths/Science NCERT and coordinate with your JNV Principal for official JDST nomination rules.`,
          hi: `कक्षा 9–10 JNV (${finderStream}) हेतु सुझाव: कक्षा 10 गणित/विज्ञान NCERT मजबूत करें और आधिकारिक JDST नामांकन नियमों के लिए विद्यालय प्राचार्य से संपर्क करें।`
        }
      : finderTrack === 'jnv11-12'
        ? {
            exam: 'NCST (1-Year Intensive Track)',
            en: `Suggested path for Class 11–12 JNV (${finderStream}): build strong Class 11–12 NCERT accuracy, solve timed PYQs, and verify eligibility on apply.scholarship.dakshana.org.`,
            hi: `कक्षा 11–12 JNV (${finderStream}) हेतु सुझाव: NCERT सटीकता बढ़ाएँ, टाइम्ड PYQ हल करें और apply.scholarship.dakshana.org पर पात्रता जाँचें।`
          }
        : {
            exam: 'NCST (Govt School Track)',
            en: `Suggested path for Govt School Track (${finderStream}): review current-cycle income & board criteria strictly on apply.scholarship.dakshana.org and prepare NCERT core chapters.`,
            hi: `सरकारी विद्यालय ट्रैक (${finderStream}) हेतु सुझाव: apply.scholarship.dakshana.org पर वर्तमान आय व बोर्ड मानदंड जाँचें और कोर NCERT अध्याय तैयार करें।`
          };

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
          <Link href="/e-jnv?topic=dakshana-ncst" className="btn btn-primary btn-sm">
            <Sparkles size={14} />
            {isHi ? 'नवो (Navo) से पूछें' : 'Ask Navo'}
          </Link>
          <a
            href={DAKSHANA_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-amber btn-sm"
          >
            {isHi ? 'आधिकारिक dakshana.org खोलें' : 'Official dakshana.org'}
            <ExternalLink size={13} />
          </a>
          <a
            href={DAKSHANA_CAMPUSES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
          >
            {isHi ? 'कैंपस पोर्टल' : 'Campuses'} <ExternalLink size={12} />
          </a>
          <a
            href={DAKSHANA_APPLY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
          >
            {isHi ? 'आवेदन पोर्टल' : 'Apply Portal'} <ExternalLink size={12} />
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

      {/* Anchor Tab Navigation */}
      <nav
        aria-label={isHi ? 'दक्षिणा अनुभाग नेविगेशन' : 'Dakshana section tabs'}
        className="no-print glass flex flex-wrap gap-2 p-2"
      >
        <a href="#hq-centers" className="btn btn-ghost btn-sm">{isHi ? 'मुख्यालय व केंद्र' : 'HQ & Centers'}</a>
        <a href="#parent-jnv" className="btn btn-ghost btn-sm">{isHi ? 'पैरेंट JNV मॉडल' : 'Parent JNV'}</a>
        <a href="#coaching-tracks" className="btn btn-ghost btn-sm">{isHi ? 'JEE/NEET ट्रैक' : 'JEE/NEET Tracks'}</a>
        <a href="#fee-admission" className="btn btn-ghost btn-sm">{isHi ? 'शुल्क व प्रवेश' : 'Fee & Admission'}</a>
        <a href="#facilities-benefits" className="btn btn-ghost btn-sm">{isHi ? 'सुविधाएँ व लाभ' : 'Facilities & Benefits'}</a>
        <a href="#faq" className="btn btn-ghost btn-sm">FAQ</a>
      </nav>

      {/* Key Profile Facts & Giving Back Philosophy */}
      <section id="hq-centers" className="panel-card glass">
        <h2 className="panel-title">
          {isHi ? 'प्रमुख तथ्य व परिचय (एक नज़र में)' : 'Key Profile Facts at a Glance'}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DAKSHANA_KEY_FACTS.map((f) => (
            <div key={f.id} className="modal-info-box flex flex-col gap-1">
              <span>{isHi ? f.labelHi : f.labelEn}</span>
              <strong style={{ fontSize: '0.88rem', lineHeight: 1.4 }}>
                {isHi ? f.valueHi : f.valueEn}
              </strong>
            </div>
          ))}
        </div>
      </section>

      {/* Parent JNV Model */}
      <section id="parent-jnv" className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="panel-title">
              {isHi ? 'पैरेंट JNV मॉडल व मुख्य पात्रता' : 'Parent JNV Model & Feeder Eligibility'}
            </h2>
            <p className="panel-desc">
              {isHi
                ? 'मुख्य फीडर जवाहर नवोदय विद्यालय (JNV) हैं; वार्षिक अधिसूचना अनुसार चयनित राज्य/EMRS सरकारी विद्यालय ट्रैक भी पात्र होते हैं।'
                : 'Primary feeder institutions are Jawahar Navodaya Vidyalayas (JNVs); selected state/EMRS government school tracks may apply per annual notifications.'}
            </p>
          </div>
          <Link href="/directory" className="btn btn-ghost btn-sm no-print">
            {isHi ? '652 JNV डायरेक्टरी →' : '652 JNV Directory →'}
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="modal-info-box">
            <span>{isHi ? 'प्रमुख परिसर' : 'Flagship Campus'}</span>
            <strong>{isHi ? 'दक्षिणा वैली, कडूस (पुणे · ~109 एकड़)' : 'Dakshana Valley, Kadus, Pune (~109 acres)'}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'JEE COE' : 'Engineering / JEE COE'}</span>
            <strong>{isHi ? 'JNV बेंगलुरु अर्बन (COE)' : 'JNV Bengaluru Urban (COE)'}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'NEET COE' : 'Medical / NEET COE'}</span>
            <strong>{isHi ? 'JNV पुणे (COE)' : 'JNV Pune (COE)'}</strong>
          </div>
        </div>
      </section>

      {/* Main Programs: 2-Year vs 1-Year Comparison */}
      <section id="coaching-tracks">
        <h2 className="mb-3 text-xl font-bold">
          {isHi ? 'मुख्य छात्रवृत्ति कार्यक्रम' : 'Main Scholar Programs'}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {DAKSHANA_PROGRAMS.map((p) => (
            <article key={p.id} className="panel-card glass flex flex-col gap-2">
              <span className="badge badge-new w-fit">{isHi ? p.durationHi : p.durationEn}</span>
              <h3 className="text-lg font-bold">{isHi ? p.titleHi : p.titleEn}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <strong>{isHi ? 'पात्रता:' : 'Eligibility:'}</strong> {isHi ? p.forWhomHi : p.forWhomEn}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <strong>{isHi ? 'केंद्र:' : 'Centres:'}</strong> {isHi ? p.locationsHi : p.locationsEn}
              </p>
              <p className="text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
                {isHi ? p.examsHi : p.examsEn}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Selection Process & Fee (100% Free) */}
      <section id="fee-admission" className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="panel-title">
            {isHi ? 'शुल्क (100% निःशुल्क) व चयन प्रक्रिया (JDST / NDST / NCST)' : 'Fee (100% Free) & Admission Process'}
          </h2>
          <span className="badge badge-verified">
            {isHi ? '₹0 कार्यक्रम शुल्क' : '₹0 Program Fee'}
          </span>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {isHi
            ? 'चयनित स्कॉलर्स के लिए कोचिंग, छात्रावास, मेस, पुस्तकें/मॉड्यूल और टेस्ट सीरीज़ 100% निःशुल्क हैं। चयन परीक्षा (JDST / NDST / NCST ट्रैक) मुख्यतः ऑफ़लाइन OMR माध्यम से होती है। विषय: भौतिकी, रसायन विज्ञान, गणित (JEE) / जीव विज्ञान (NEET) और तार्किक अभिरुचि। संभावित फ़ॉर्म: सितंबर–दिसंबर; परीक्षा: दिसंबर–जनवरी (आधिकारिक पुष्टि अनिवार्य)।'
            : 'For selected scholars, coaching, hostel, mess, books/modules, and test series are 100% free (₹0 program fee). Offline OMR-based selection tests (JDST / NDST / NCST tracks as applicable) cover Physics, Chemistry, Maths (JEE) or Biology (NEET), and Logical Reasoning/Aptitude. Final selection combines test score, board marks, and official income/document verification. Tentative forms Sept–Dec; exams around Dec–Jan (confirm exact dates officially).'}
        </p>
      </section>

      {/* Sub-Route Hub Navigation */}
      <div className="grid gap-3 md:grid-cols-3">
        <Link href="/partners/dakshana/ncst-vs-jdst" className="panel-card glass flex flex-col gap-1.5 hover:opacity-95">
          <span className="badge badge-new w-fit"><Table2 size={12} /> Matrix</span>
          <strong className="flex items-center gap-1.5">{isHi ? 'NCST बनाम JDST मैट्रिक्स' : 'NCST vs JDST Matrix'} <ArrowRight size={14} /></strong>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'पात्रता व चयन मार्ग की स्पष्ट तुलना' : 'Compare target classes, duration & portals'}
          </span>
        </Link>
        <Link href="/partners/dakshana/campuses" className="panel-card glass flex flex-col gap-1.5 hover:opacity-95">
          <span className="badge badge-amber w-fit"><Building2 size={12} /> Campuses</span>
          <strong className="flex items-center gap-1.5">{isHi ? 'कैंपस, COE व रोडमैप' : 'Campuses & Roadmap'} <ArrowRight size={14} /></strong>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'पुणे वैली, बेंगलुरु/पुणे COE व 6/12 माह प्लान' : 'Dakshana Valley, COEs & NCERT study plan'}
          </span>
        </Link>
        <Link href="/partners/dakshana/checklist" className="panel-card glass flex flex-col gap-1.5 hover:opacity-95">
          <span className="badge badge-verified w-fit"><CheckSquare size={12} /> A4 Print</span>
          <strong className="flex items-center gap-1.5">{isHi ? 'दस्तावेज़ चेकलिस्ट' : 'Document Checklist'} <ArrowRight size={14} /></strong>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'चेक करें और A4 पर प्रिंट करें' : 'Interactive localStorage checklist + print'}
          </span>
        </Link>
      </div>

      {/* Interactive Track Finder & Eligibility Estimator */}
      <section className="panel-card glass">
        <h2 className="panel-title">
          <Compass size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
          {isHi ? 'इंटरैक्टिव ट्रैक फ़ाइंडर व पात्रता अनुमानक' : 'Interactive Track Finder & Eligibility Estimator'}
        </h2>
        <div className="flex flex-wrap gap-2">
          {([
            ['jnv9-10', 'Class 9–10 JNV', 'कक्षा 9–10 JNV'],
            ['jnv11-12', 'Class 11–12 JNV', 'कक्षा 11–12 JNV'],
            ['govt', 'Govt School Track', 'सरकारी विद्यालय ट्रैक']
          ] as const).map(([id, en, hi]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFinderTrack(id)}
              className={`btn btn-sm ${finderTrack === id ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? hi : en}
            </button>
          ))}
          <span className="mx-1 self-center text-xs" style={{ color: 'var(--text-subtle)' }}>|</span>
          {(['JEE', 'NEET'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFinderStream(st)}
              className={`btn btn-sm ${finderStream === st ? 'btn-amber' : 'btn-ghost'}`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="eligibility-result eligible text-xs leading-relaxed">
          <strong>{finderResult.exam}</strong>
          <span>{isHi ? finderResult.hi : finderResult.en}</span>
          <div className="mt-1 flex flex-wrap gap-2">
            <button type="button" onClick={askNavoAboutDakshana} className="btn btn-primary btn-sm">
              <Sparkles size={12} /> {isHi ? 'ड्रॉअर में नवो से पूछें' : 'Open Navo Hint'}
            </button>
            <Link href="/notes?category=engineering-arch" className="btn btn-ghost btn-sm">
              {isHi ? 'हस्तलिखित नोट्स →' : 'Handwritten Notes →'}
            </Link>
          </div>
        </div>
      </section>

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
      <section id="facilities-benefits" className="panel-card glass">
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
      <section id="faq" className="panel-card glass">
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
