'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageSquare, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { COMMUNITY_QA_SEED, type CommunityQaItem } from '../data/jnv-high-traffic';

const TOPICS: ('All' | CommunityQaItem['topic'])[] = ['All', 'Hostel', 'Mess', 'Migration', 'Exams'];

export function CommunityClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [topic, setTopic] = useState<'All' | CommunityQaItem['topic']>('All');

  const items = COMMUNITY_QA_SEED.filter((q) => topic === 'All' || q.topic === topic);

  const askNavo = (q: string) => {
    window.dispatchEvent(new CustomEvent('jnvtimes:ask-navo', { detail: { question: q } }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <MessageSquare size={12} /> {isHi ? 'समुदाय प्रश्न-उत्तर मंच' : 'Moderated Parent & Student Q&A'}
        </span>
        <h1 className="page-title">{isHi ? 'चर्चा मंच / समुदाय Q&A' : 'Community Discussion & Q&A'}</h1>
        <p className="page-subtitle">
          {isHi
            ? 'छात्रावास जीवन, मेस भोजन, कक्षा 9 माइग्रेशन नियम और परीक्षा टिप्स पर मॉडरेटेड उत्तर — तुरंत सहायता के लिए नवो (Navo) का उपयोग करें।'
            : 'Moderated Q&A covering hostel adjustment, mess food, migration rules, and exam tips—with instant Navo fallback.'}
        </p>
      </header>

      <div className="no-print flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button key={t} type="button" onClick={() => setTopic(t)} className={`btn btn-sm ${topic === t ? 'btn-primary' : 'btn-ghost'}`}>
            {t}
          </button>
        ))}
        <Link href="/contribute" className="btn btn-amber btn-sm">{isHi ? 'अपना प्रश्न भेजें' : 'Ask Community'}</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((qa) => (
          <article key={qa.id} className="panel-card glass flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="badge badge-new">{qa.topic}</span>
                <span style={{ color: 'var(--text-subtle)' }}>{isHi ? qa.askedByHi : qa.askedByEn}</span>
              </div>
              <h2 className="text-base font-bold">{isHi ? qa.questionHi : qa.questionEn}</h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {isHi ? qa.answerHi : qa.answerEn}
              </p>
            </div>
            <button type="button" onClick={() => askNavo(isHi ? qa.questionHi : qa.questionEn)} className="btn btn-ghost btn-sm w-fit">
              <Sparkles size={13} /> {isHi ? 'नवो से विस्तार में पूछें' : 'Ask Navo for More'}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
