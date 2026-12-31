'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  ClipboardCheck,
  ExternalLink,
  FileText,
  LayoutGrid,
  Sparkles,
  Timer
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { JNVST_ALL_QUESTIONS } from '../data/jnvst-prep';
import type { PrepAttemptRecord } from '../data/jnvst-types';
import { PrepOverviewTab } from './prep/PrepOverviewTab';
import { PrepPracticeTab } from './prep/PrepPracticeTab';
import { PrepMockTestTab } from './prep/PrepMockTestTab';
import { PrepOmrTab } from './prep/PrepOmrTab';
import { PrepBookmarksTab } from './prep/PrepBookmarksTab';
import { PrepPapersTab } from './prep/PrepPapersTab';
import { PrepPyqQaTab } from './prep/PrepPyqQaTab';
import { QaDigestCard } from './QaDigestCard';

type TabId = 'overview' | 'practice' | 'mock' | 'papers' | 'qa' | 'omr' | 'saved';

const BM_KEY = 'jnvtimes-prep-bookmarks-v1';
const HIST_KEY = 'jnvtimes-prep-history-v1';

export function JnvstPrepClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [history, setHistory] = useState<PrepAttemptRecord[]>([]);

  useEffect(() => {
    try {
      const savedBm = JSON.parse(localStorage.getItem(BM_KEY) || '[]');
      if (Array.isArray(savedBm)) setBookmarkedIds(savedBm);
      const savedHist = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');
      if (Array.isArray(savedHist)) setHistory(savedHist);
    } catch {
      // ignore
    }
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(BM_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const saveAttempt = useCallback((record: PrepAttemptRecord) => {
    setHistory((prev) => {
      const next = [record, ...prev].slice(0, 15);
      try {
        localStorage.setItem(HIST_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(HIST_KEY);
    } catch {
      // ignore
    }
  }, []);

  const tabs: { id: TabId; en: string; hi: string; Icon: typeof LayoutGrid }[] = [
    { id: 'overview', en: 'Overview & Planner', hi: 'अवलोकन व प्लानर', Icon: LayoutGrid },
    { id: 'practice', en: 'Topic Practice', hi: 'विषयवार अभ्यास', Icon: BookOpen },
    { id: 'mock', en: 'Timed Mock Test', hi: 'टाइम्ड मॉक टेस्ट', Icon: Timer },
    { id: 'papers', en: 'Papers & PYQs', hi: 'पिछले प्रश्न पत्र', Icon: FileText },
    { id: 'qa', en: 'PYQ Q&A', hi: 'प्रश्न-उत्तर', Icon: BookOpenCheck },
    { id: 'omr', en: 'OMR Practice', hi: 'OMR अभ्यास', Icon: ClipboardCheck },
    {
      id: 'saved',
      en: `Saved (${bookmarkedIds.length})`,
      hi: `सेव किए (${bookmarkedIds.length})`,
      Icon: Bookmark
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Hero Header */}
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <Sparkles size={12} />
          {isHi
            ? `निःशुल्क JNVST तैयारी केंद्र · ${JNVST_ALL_QUESTIONS.length} द्विभाषी प्रश्न`
            : `Free JNVST Prep Hub · ${JNVST_ALL_QUESTIONS.length} Bilingual Questions`}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              JNVST <span className="text-gradient">प्रवेश परीक्षा तैयारी हब</span>
            </>
          ) : (
            <>
              JNVST Entrance <span className="text-gradient">Exam Prep Hub</span>
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'कक्षा 6 (JNVST) और कक्षा 9 (LEST) के लिए परीक्षा ब्लूप्रिंट, दैनिक अध्ययन प्लानर, विषयवार अभ्यास, टाइम्ड मॉक टेस्ट और मिनी-OMR ट्रेनर।'
            : 'Complete Class 6 (JNVST) & Class 9 (LEST) blueprint, daily study planner, topic-wise untimed practice, full timed mock tests, and interactive mini-OMR trainer.'}
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          <Link href="/jnvst-prep/omr" className="btn btn-amber btn-sm">
            <ClipboardCheck size={14} />
            {isHi ? 'OMR + गलती नोटबुक' : 'OMR + Mistake Notebook'}
          </Link>
          <Link href="/jnvst-prep/alerts" className="btn btn-ghost btn-sm">{isHi ? 'फ़ॉर्म अलर्ट' : 'Alerts'}</Link>
          <Link href="/jnvst-prep/mocks" className="btn btn-ghost btn-sm">{isHi ? 'मॉक टेस्ट' : 'Mocks'}</Link>
          <Link href="/jnvst-prep/cutoff-checker" className="btn btn-ghost btn-sm">{isHi ? 'कटऑफ चेकर' : 'Cutoff Checker'}</Link>
          <Link href="/jnvst-prep/eligibility" className="btn btn-ghost btn-sm">{isHi ? 'पात्रता जाँच' : 'Eligibility'}</Link>
          <Link href="/partners/dakshana" className="btn btn-ghost btn-sm">
            <Award size={14} />
            {isHi ? 'दक्षिणा फाउंडेशन गाइड' : 'Dakshana Guide'}
          </Link>
          <a
            href="https://www.dakshana.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
          >
            dakshana.org <ExternalLink size={12} />
          </a>
        </div>
      </header>

      {/* 5-Tab Navigation Bar */}
      <div
        role="tablist"
        aria-label={isHi ? 'JNVST तैयारी टैब' : 'JNVST preparation tabs'}
        className="glass flex flex-wrap gap-2 p-2"
      >
        {tabs.map(({ id, en, hi, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(id)}
              className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
            >
              <Icon size={14} />
              {isHi ? hi : en}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      {activeTab === 'overview' ? (
        <>
          <PrepOverviewTab />
          <QaDigestCard />
        </>
      ) : null}
      {activeTab === 'practice' ? (
        <PrepPracticeTab bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} />
      ) : null}
      {activeTab === 'mock' ? <PrepMockTestTab onSaveAttempt={saveAttempt} /> : null}
      {activeTab === 'papers' ? (
        <PrepPapersTab onPracticeClick={() => setActiveTab('mock')} />
      ) : null}
      {activeTab === 'qa' ? <PrepPyqQaTab /> : null}
      {activeTab === 'omr' ? <PrepOmrTab /> : null}
      {activeTab === 'saved' ? (
        <PrepBookmarksTab
          bookmarkedIds={bookmarkedIds}
          onToggleBookmark={toggleBookmark}
          history={history}
          onClearHistory={clearHistory}
        />
      ) : null}
    </div>
  );
}
