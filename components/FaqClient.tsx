'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  HelpCircle,
  Link2,
  MessageSquare,
  RotateCcw,
  Search
} from 'lucide-react';
import { JNV_FAQS, type JnvFaqCategory } from '../data/jnv-faq';
import { useLanguage } from '../app/components/LanguageProvider';

type CatFilter = 'All' | JnvFaqCategory;

const CATEGORY_TABS: { id: CatFilter; en: string; hi: string }[] = [
  { id: 'All', en: 'All', hi: 'सभी प्रश्न' },
  { id: 'Admission', en: 'Admission', hi: 'प्रवेश' },
  { id: 'Eligibility', en: 'Eligibility', hi: 'पात्रता' },
  { id: 'Campus Life', en: 'Campus Life', hi: 'कैंपस जीवन' },
  { id: 'Academics', en: 'Academics', hi: 'शिक्षा' },
  { id: 'Courses & Payments', en: 'Courses & Payments', hi: 'कोर्स व भुगतान' },
  { id: 'Portal & Tools', en: 'Portal & Tools', hi: 'पोर्टल व टूल्स' }
];

const QUICK_TOPICS = [
  { labelEn: '75% Rural Quota', labelHi: '75% ग्रामीण कोटा', query: '75%' },
  { labelEn: 'Negative Marking', labelHi: 'नेगेटिव मार्किंग', query: 'negative' },
  { labelEn: 'Hostel & Fees', labelHi: 'छात्रावास व शुल्क', query: 'free' },
  { labelEn: 'PayU & Refunds', labelHi: 'PayU व रिफंड', query: 'refund' },
  { labelEn: 'Dakshana Coaching', labelHi: 'दक्षणा कोचिंग', query: 'dakshana' },
  { labelEn: 'Migration Scheme', labelHi: 'माइग्रेशन योजना', query: 'migration' }
];

export function FaqClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [category, setCategory] = useState<CatFilter>('All');
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState<string[]>([JNV_FAQS[0].id]);
  const [copiedId, setCopiedId] = useState('');

  // Support deep-linking directly to /faq#<id>
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (!hash) return;
    const found = JNV_FAQS.find((f) => f.id === hash);
    if (found) {
      setOpenIds((prev) => (prev.includes(found.id) ? prev : [...prev, found.id]));
      const el = document.getElementById(found.id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      }
    }
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: JNV_FAQS.length };
    for (const item of JNV_FAQS) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JNV_FAQS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (q) {
        const hay = `${item.questionEn} ${item.questionHi} ${item.answerEn} ${item.answerHi} ${item.category} ${item.categoryHi}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, query]);

  const hasFilters = category !== 'All' || query.trim() !== '';
  const allVisibleOpen = visible.length > 0 && visible.every((v) => openIds.includes(v.id));

  const toggleItem = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAllVisible = () => {
    if (allVisibleOpen) {
      const visibleSet = new Set(visible.map((v) => v.id));
      setOpenIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setOpenIds((prev) => Array.from(new Set([...prev, ...visible.map((v) => v.id)])));
    }
  };

  const copyFaqLink = async (id: string) => {
    const url = `https://jnvtimes.in/faq#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? '' : curr)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge badge-new w-fit">
            <HelpCircle size={12} />
            {isHi ? 'एंटरप्राइज़ सहायता केंद्र' : 'Enterprise Help & Knowledge Base'}
          </span>
          <span className="badge badge-verified">
            {JNV_FAQS.length}+ {isHi ? 'सत्यापित उत्तर' : 'Verified Bilingual FAQs'}
          </span>
        </div>
        <h1 className="page-title">
          {isHi ? (
            <>
              अक्सर पूछे जाने वाले <span className="text-gradient">प्रश्न (FAQ)</span>
            </>
          ) : (
            <>
              Frequently Asked <span className="text-gradient">Questions</span>
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'JNVST प्रवेश, 75% ग्रामीण आरक्षण, निःशुल्क छात्रावास, कोर्स खरीद, PayU रिफंड और पोर्टल टूल्स से जुड़े सभी प्रश्नों के सटीक उत्तर।'
            : 'Complete bilingual knowledge base covering JNVST admissions, 75% rural quota, hostel life, Dakshana prep, PayU course orders, refunds, and portal tools.'}
        </p>
      </header>

      {/* Search & Controls */}
      <div className="glass flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-subtle)',
                pointerEvents: 'none'
              }}
            />
            <input
              type="search"
              aria-label="Search FAQs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isHi
                  ? 'प्रश्न खोजें: आरक्षण, छात्रावास, PayU, रिफंड, दक्षणा…'
                  : 'Search FAQs: rural quota, hostel, PayU, refund, Dakshana…'
              }
              className="control-input"
              style={{ paddingLeft: 36 }}
            />
          </div>

          <button
            type="button"
            onClick={toggleAllVisible}
            disabled={visible.length === 0}
            className="btn btn-ghost btn-sm"
          >
            {allVisibleOpen ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />}
            {allVisibleOpen
              ? isHi
                ? 'सभी बंद करें'
                : 'Collapse All'
              : isHi
                ? 'सभी खोलें'
                : 'Expand All'}
          </button>

          {hasFilters ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setCategory('All');
                setQuery('');
              }}
            >
              <RotateCcw size={14} />
              {isHi ? 'रीसेट' : 'Reset'}
            </button>
          ) : null}

          <span className="text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
            {isHi ? `${visible.length} प्रश्न` : `${visible.length} results`}
          </span>
        </div>

        {/* Popular Topic Quick Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'लोकप्रिय विषय:' : 'Popular:'}
          </span>
          {QUICK_TOPICS.map((topic) => (
            <button
              key={topic.query}
              type="button"
              onClick={() => {
                setCategory('All');
                setQuery(topic.query);
              }}
              className="rounded-full border px-2.5 py-1 text-[11px] font-medium transition hover:brightness-110"
              style={{
                borderColor: 'var(--border-subtle)',
                background: 'var(--bg-chip)',
                color: 'var(--text-main)'
              }}
            >
              {isHi ? topic.labelHi : topic.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Pills with Counts */}
      <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={category === tab.id}
            onClick={() => setCategory(tab.id)}
            className={`btn btn-sm ${category === tab.id ? 'btn-primary' : 'btn-ghost'}`}
          >
            <span>{isHi ? tab.hi : tab.en}</span>
            <span className="opacity-75 text-[11px]">({categoryCounts[tab.id] || 0})</span>
          </button>
        ))}
      </div>

      {/* Accordion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {visible.length ? (
          visible.map((item) => {
            const isOpen = openIds.includes(item.id);
            const copied = copiedId === item.id;
            return (
              <div
                id={item.id}
                key={item.id}
                className="glass"
                style={{
                  borderColor: isOpen ? 'var(--border-glow)' : 'var(--border-subtle)',
                  overflow: 'hidden'
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span className="badge badge-neutral w-fit">
                      {isHi ? item.categoryHi : item.category}
                    </span>
                    <strong className="text-base">
                      {isHi ? item.questionHi : item.questionEn}
                    </strong>
                  </div>
                  <ChevronDown
                    size={18}
                    style={{
                      flexShrink: 0,
                      color: 'var(--cyan-text)',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease'
                    }}
                  />
                </button>
                {isOpen ? (
                  <div
                    className="border-t px-5 pb-5 pt-3.5 text-sm leading-relaxed"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-muted)'
                    }}
                  >
                    <p>{isHi ? item.answerHi : item.answerEn}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span style={{ color: 'var(--text-subtle)' }}>
                        jnvtimes.in/faq#{item.id}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyFaqLink(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-medium"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: copied ? 'var(--verified)' : 'var(--cyan-text)'
                        }}
                      >
                        {copied ? <Check size={12} /> : <Link2 size={12} />}
                        {copied
                          ? isHi
                            ? 'लिंक कॉपी हो गया'
                            : 'Link Copied'
                          : isHi
                            ? 'लिंक कॉपी करें'
                            : 'Copy Link'}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })
        ) : (
          <div className="glass p-8 text-center">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {isHi
                ? 'इस खोज से मेल खाने वाला कोई प्रश्न नहीं मिला।'
                : 'No matching FAQs found for your filter.'}
            </p>
          </div>
        )}
      </div>

      {/* Enterprise Support CTA */}
      <section className="panel-card glass flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <strong className="inline-flex items-center gap-2 text-base">
            <MessageSquare size={16} style={{ color: 'var(--cyan-text)' }} />
            {isHi ? 'क्या आपका प्रश्न यहाँ नहीं मिला?' : 'Still have a question?'}
          </strong>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? 'पात्रता जांचें, कोर्स ब्राउज़ करें या ऑर्डर/पेमेंट सहायता के लिए संपर्क करें।'
              : 'Check JNVST eligibility, browse courses, or reach out for order and payment support.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/jnvst-prep/eligibility" className="btn btn-primary btn-sm">
            {isHi ? 'पात्रता जांचें' : 'Eligibility Checker'}
          </Link>
          <Link href="/courses" className="btn btn-ghost btn-sm">
            {isHi ? 'कोर्स देखें' : 'Browse Courses'}
          </Link>
          <Link href="/contact" className="btn btn-ghost btn-sm">
            {isHi ? 'संपर्क करें' : 'Contact Support'}
          </Link>
        </div>
      </section>
    </div>
  );
}
