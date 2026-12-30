'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, HelpCircle, RotateCcw, Search } from 'lucide-react';
import { JNV_FAQS, type JnvFaqItem } from '../data/jnv-faq';
import { useLanguage } from '../app/components/LanguageProvider';

type CatFilter = 'All' | JnvFaqItem['category'];

const CATEGORY_TABS: { id: CatFilter; en: string; hi: string }[] = [
  { id: 'All', en: 'All', hi: 'सभी प्रश्न' },
  { id: 'Admission', en: 'Admission', hi: 'प्रवेश' },
  { id: 'Eligibility', en: 'Eligibility', hi: 'पात्रता' },
  { id: 'Campus Life', en: 'Campus Life', hi: 'कैंपस जीवन' },
  { id: 'Academics', en: 'Academics', hi: 'शिक्षा' }
];

export function FaqClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [category, setCategory] = useState<CatFilter>('All');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string>(JNV_FAQS[0].id);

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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <HelpCircle size={12} />
          {isHi ? 'सहायता व प्रश्नोत्तरी' : 'Help & FAQ Hub'}
        </span>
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
            ? 'प्रवेश, पात्रता, 75% ग्रामीण आरक्षण, निःशुल्क छात्रावास, माइग्रेशन योजना और चार सदनों से जुड़े प्रमुख प्रश्नों के उत्तर।'
            : 'Search answers grouped by Admission, Eligibility, Campus Life, and Academics—switching seamlessly between English and Hindi.'}
        </p>
      </header>

      {/* Search Bar */}
      <div className="glass flex flex-wrap items-center gap-3 p-3.5">
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isHi
                ? 'प्रश्न खोजें: आरक्षण, छात्रावास, माइग्रेशन, CBSE…'
                : 'Search FAQs: rural quota, hostel, migration, CBSE…'
            }
            className="control-input"
            style={{ paddingLeft: 36 }}
          />
        </div>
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
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {isHi ? `${visible.length} प्रश्न` : `${visible.length} FAQs`}
        </span>
      </div>

      {/* Category Filter Pills */}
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
            {isHi ? tab.hi : tab.en}
          </button>
        ))}
      </div>

      {/* Accordion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {visible.length ? (
          visible.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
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
                  onClick={() => setOpenId(isOpen ? '' : item.id)}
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
                      transition: 'transform 180ms ease'
                    }}
                  />
                </button>
                {isOpen ? (
                  <div
                    className="px-5 pb-5 text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {isHi ? item.answerHi : item.answerEn}
                  </div>
                ) : null}
              </div>
            );
          })
        ) : (
          <div className="empty-state">
            <p style={{ marginBottom: 10 }}>
              {isHi
                ? 'आपकी खोज से मेल खाने वाला कोई प्रश्न नहीं मिला।'
                : 'No FAQs matched your search query.'}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setCategory('All');
                setQuery('');
              }}
            >
              {isHi ? 'सभी प्रश्न दिखाएँ' : 'Show All FAQs'}
            </button>
          </div>
        )}
      </div>

      <section className="panel-card glass text-center" style={{ alignItems: 'center' }}>
        <h2 className="panel-title">
          {isHi ? 'क्या आपका प्रश्न अभी भी अनुत्तरित है?' : 'Still have a question?'}
        </h2>
        <p className="panel-desc">
          {isHi
            ? 'हमारे एग्ज़ाम ट्रैकर में आयु पात्रता जांचें या संपादकीय डेस्क से संपर्क करें।'
            : 'Check your exact eligibility window in the Exam Tracker or reach our editorial desk.'}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          <Link href="/tracker" className="btn btn-primary btn-sm">
            {isHi ? 'एग्ज़ाम ट्रैकर खोलें' : 'Open Exam Tracker'}
          </Link>
          <Link href="/campus-life" className="btn btn-amber btn-sm">
            {isHi ? 'कैंपस जीवन देखें' : 'Explore Campus Life'}
          </Link>
          <Link href="/contact" className="btn btn-ghost btn-sm">
            {isHi ? 'संपर्क करें' : 'Contact Us'}
          </Link>
        </div>
      </section>
    </div>
  );
}
