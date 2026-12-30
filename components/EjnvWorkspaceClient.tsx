'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  CalendarDays,
  Check,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Pin,
  Printer,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Volume2
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { NvsRegionsStrip } from './NvsRegionsStrip';
import { getJnvGeoBySlug } from '../data/jnv-geo-directory';
import { POST_JNV_CAREER_GOALS } from '../data/jnv-careers-scope';
import { ExamSeasonBanner } from './ExamSeasonBanner';
import { EjnvErrorBoundary } from './EjnvErrorBoundary';
import { QaDigestCard } from './QaDigestCard';
import { clearJnvTimesCaches } from './ServiceWorkerRegister';
import { answerWithNavo, type TutorLink } from '../lib/ejnvTutor';
import {
  downloadNotesAsTxt,
  setPinnedNotesCount,
  trackEjnvQuery,
  trackStudyPlanGenerated
} from '../lib/ejnvAnalytics';
import {
  detectSubjectForQuery,
  readFlashcards,
  removeFlashcard,
  saveFlashcardFromReply,
  type EjnvFlashcard
} from '../lib/ejnvQuizBridge';

interface WsMessage {
  id: string;
  role: 'user' | 'navo';
  textEn: string;
  textHi: string;
  links?: TutorLink[];
}

interface PinnedNote {
  id: string;
  savedAt: string;
  textEn: string;
  textHi: string;
}

const NOTES_KEY = 'jnvtimes-navo-notes-v1';
const MAX_NOTES = 30;

const TOPIC_PRESETS = [
  { en: 'Class 6 JNVST', hi: 'कक्षा 6 JNVST', query: 'Class 6 exam pattern and syllabus' },
  { en: 'Class 9 LEST', hi: 'कक्षा 9 LEST', query: 'Class 9 lateral entry pattern and syllabus' },
  { en: 'Rural Quota & Eligibility', hi: 'ग्रामीण आरक्षण व पात्रता', query: 'Rural quota 75% reservation rule' },
  { en: 'Document Checklist', hi: 'दस्तावेज़ चेकलिस्ट', query: 'Admission document checklist' },
  { en: '4 Houses & Migration', hi: '4 सदन व माइग्रेशन', query: '4 houses and migration scheme' },
  { en: 'All-India JNV Directory', hi: 'अखिल भारतीय JNV डायरेक्टरी', query: 'Find my JNV across 8 regions' },
  { en: 'Dakshana Guide', hi: 'दक्षिणा गाइड', query: 'Dakshana Foundation JDST selection and eligibility' }
];

const INITIAL_MSG: WsMessage = {
  id: 'init',
  role: 'navo',
  textEn:
    "Welcome to Navo! Pick any preset topic, ask a question below, pin helpful answers to your notes, or generate a custom 7-Day Study Plan.",
  textHi:
    'नवो में आपका स्वागत है! कोई भी विषय चुनें, नीचे प्रश्न पूछें, उपयोगी उत्तर अपने नोट्स में सेव करें या 7-दिन का अध्ययन प्लान बनाएँ।',
  links: [
    { labelEn: 'JNVST Prep Hub', labelHi: 'JNVST तैयारी हब', href: '/jnvst-prep' },
    { labelEn: 'JNV Directory', labelHi: 'JNV डायरेक्टरी', href: '/directory' }
  ]
};

export function EjnvWorkspaceClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [messages, setMessages] = useState<WsMessage[]>([INITIAL_MSG]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [pinned, setPinned] = useState<PinnedNote[]>([]);
  const [flashcards, setFlashcards] = useState<EjnvFlashcard[]>([]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // 7-Day Study Plan Builder
  const [planClass, setPlanClass] = useState<'6' | '9'>('6');
  const [planHours, setPlanHours] = useState(2.5);
  const [weakSection, setWeakSection] = useState('MAT');
  const [planCopied, setPlanCopied] = useState(false);
  const [cacheNotice, setCacheNotice] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(NOTES_KEY) || '[]');
      if (Array.isArray(saved)) setPinned(saved.slice(0, MAX_NOTES));
      setFlashcards(readFlashcards());
      const sp = new URLSearchParams(window.location.search);
      const prefill = sp.get('q');
      const topic = sp.get('topic');
      const schoolSlug = sp.get('school');
      if (prefill && prefill.trim()) {
        setInput(prefill.trim().slice(0, 300));
      } else if (schoolSlug) {
        const g = getJnvGeoBySlug(schoolSlug);
        if (g) {
          setInput(`Tell me about ${g.nameEn} (${g.region} RO, ${g.districtEn}, ${g.stateEn}). ${g.famousForEn}`.slice(0, 300));
        }
      } else if (topic === 'dakshana-ncst') {
        setInput('Compare Dakshana NCST vs JDST eligibility and selection rules');
      } else if (topic === 'campus-life') {
        setInput('Explain JNV campus life, daily routine, 4 houses, mess system, and A-Z packing checklist');
      } else if (topic && topic.startsWith('career-')) {
        const goal = POST_JNV_CAREER_GOALS.find((x) => `career-${x.slug}` === topic);
        if (goal) {
          setInput(`Guide me on the post-JNV pathway for ${goal.domainEn}: ${goal.titleEn} (exams: ${goal.exams.join(', ')})`.slice(0, 300));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const ask = async (raw: string) => {
    const q = raw.trim();
    if (!q || busy) return;
    const userMsg: WsMessage = {
      id: `u-${Date.now().toString(36)}`,
      role: 'user',
      textEn: q,
      textHi: q
    };
    setMessages((prev) => [...prev.slice(-19), userMsg]);
    trackEjnvQuery(detectSubjectForQuery(q));
    setInput('');
    setBusy(true);

    try {
      const res = await fetch('/api/ejnv-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      });
      if (!res.ok) throw new Error('fallback');
      setOfflineFallback(false);
      const data = (await res.json()) as { textEn: string; textHi: string; links?: TutorLink[] };
      setMessages((prev) => [
        ...prev,
        { id: `n-${Date.now().toString(36)}`, role: 'navo', textEn: data.textEn, textHi: data.textHi, links: data.links }
      ]);
    } catch {
      setOfflineFallback(true);
      const fb = answerWithNavo(q);
      setMessages((prev) => [
        ...prev,
        { id: `n-${Date.now().toString(36)}`, role: 'navo', textEn: fb.textEn, textHi: fb.textHi, links: fb.links }
      ]);
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // ignore
    }
  };

  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = isHi ? 'hi-IN' : 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  const togglePin = (m: WsMessage) => {
    setPinned((prev) => {
      const exists = prev.some((x) => x.id === m.id);
      const next = exists
        ? prev.filter((x) => x.id !== m.id)
        : [{ id: m.id, savedAt: new Date().toISOString().slice(0, 10), textEn: m.textEn, textHi: m.textHi }, ...prev].slice(0, MAX_NOTES);
      try {
        localStorage.setItem(NOTES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      setPinnedNotesCount(next.length);
      return next;
    });
  };

  const removeNote = (id: string) => {
    setPinned((prev) => {
      const next = prev.filter((x) => x.id !== id);
      try {
        localStorage.setItem(NOTES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      setPinnedNotesCount(next.length);
      return next;
    });
  };

  const handleSaveFlashcard = (m: WsMessage) => {
    setFlashcards(saveFlashcardFromReply({ id: m.id, textEn: m.textEn, textHi: m.textHi }));
  };

  const sectionOptions =
    planClass === '6'
      ? ['MAT', 'Arithmetic', 'Language']
      : ['Maths', 'Science', 'English', 'Hindi'];

  const totalMins = Math.round(planHours * 60);
  const weakMins = Math.round(totalMins * 0.45);
  const remMins = Math.round((totalMins - weakMins) / Math.max(1, sectionOptions.length - 1));

  const sevenDayPlan = Array.from({ length: 7 }, (_, i) => {
    const day = i + 1;
    const isMockDay = day === 7;
    const isRevDay = day === 4;
    return {
      day,
      focusEn: isMockDay
        ? `Full Timed Mock Test (Class ${planClass}) + Mistake Review`
        : isRevDay
          ? `Revision Day: ${weakSection} (${weakMins} min) + Formula/Passage Review`
          : `${weakSection} (${weakMins} min) + Other Sections (${remMins} min each)`,
      focusHi: isMockDay
        ? `पूर्ण टाइम्ड मॉक टेस्ट (कक्षा ${planClass}) + गलती समीक्षा`
        : isRevDay
          ? `रिवीज़न दिवस: ${weakSection} (${weakMins} मिनट) + सूत्र/गद्यांश अभ्यास`
          : `${weakSection} (${weakMins} मिनट) + अन्य विषय (${remMins} मिनट प्रत्येक)`
    };
  });

  const handleCopyPlan = async () => {
    const header = isHi
      ? `JNVST कक्षा ${planClass} — 7-दिन का अध्ययन प्लान (${planHours} घंटे/दिन, कमजोर विषय: ${weakSection})\n`
      : `JNVST Class ${planClass} — 7-Day Study Plan (${planHours} hrs/day, Weak Section: ${weakSection})\n`;
    const body = sevenDayPlan
      .map((d) => `Day ${d.day}: ${isHi ? d.focusHi : d.focusEn}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(`${header}\n${body}\n\nGenerated on https://jnvtimes.in/e-jnv`);
      trackStudyPlanGenerated();
      setPlanCopied(true);
      setTimeout(() => setPlanCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyParentSummary = async () => {
    const thread = messages
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Navo'}: ${isHi ? m.textHi : m.textEn}`)
      .join('\n\n');
    const planText = sevenDayPlan
      .map((d) => `Day ${d.day}: ${isHi ? d.focusHi : d.focusEn}`)
      .join('\n');
    const summary = isHi
      ? `📘 JNV Times — अभिभावक / छात्र सारांश (कक्षा ${planClass})\n\n${thread}\n\n📅 7-दिन का प्लान (${planHours} घंटे/दिन):\n${planText}\n\nhttps://jnvtimes.in/e-jnv`
      : `📘 JNV Times — Parent / Student Summary (Class ${planClass})\n\n${thread}\n\n📅 7-Day Plan (${planHours} hrs/day):\n${planText}\n\nhttps://jnvtimes.in/e-jnv`;
    try {
      await navigator.clipboard.writeText(summary);
      setSummaryCopied(true);
      setTimeout(() => setSummaryCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <Sparkles size={12} />
          {isHi ? 'नवो (Navo) वर्कस्पेस' : 'Navo AI Workspace'}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              <span className="text-gradient">नवो</span> से पूछें &amp; 7-दिन का प्लान बनाएँ
            </>
          ) : (
            <>
              Ask <span className="text-gradient">Navo</span> &amp; Build Your Plan
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'सत्यापित JNVST पाठ्यक्रम, 56+ अभ्यास प्रश्नों, FAQ और 652 विद्यालयों के डेटासेट पर आधारित द्विभाषी मार्गदर्शन।'
            : 'Grounded bilingual guidance across syllabi, 56 verified questions, FAQs, and 652 JNVs—plus a printable 7-day study plan builder.'}
        </p>
      </header>

      <ExamSeasonBanner />

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
        {/* Full-Height Tutor Console */}
        <section className="panel-card glass flex min-h-[520px] flex-col">
          <div className="no-print flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {TOPIC_PRESETS.map((t) => (
                <button
                  key={t.en}
                  type="button"
                  onClick={() => ask(t.query)}
                  className="btn btn-ghost btn-sm"
                >
                  {isHi ? t.hi : t.en}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleCopyParentSummary} className="btn btn-amber btn-sm">
                {summaryCopied ? <Check size={13} /> : <Copy size={13} />}
                {summaryCopied
                  ? isHi ? 'सारांश कॉपी' : 'Copied'
                  : isHi ? 'अभिभावक सारांश' : 'Parent Summary'}
              </button>
              <Link href="/contribute" className="btn btn-ghost btn-sm">
                {isHi ? 'विषय सुझाएँ / रिपोर्ट' : 'Report / Suggest Topic'}
              </Link>
              <Link href="/partners/dakshana" className="btn btn-ghost btn-sm">
                {isHi ? 'दक्षिणा गाइड' : 'Dakshana Guide'}
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={async () => {
                  const n = await clearJnvTimesCaches();
                  setCacheNotice(
                    isHi
                      ? `कैश रीफ़्रेश हुआ (${n})`
                      : `Cache cleared (${n})`
                  );
                  setTimeout(() => setCacheNotice(''), 2500);
                }}
              >
                <RefreshCw size={13} />
                {cacheNotice || (isHi ? 'कैश साफ़ करें' : 'Refresh Cache')}
              </button>
            </div>
          </div>

          {offlineFallback ? (
            <div className="eligibility-result verify text-xs">
              {isHi
                ? 'ऑफ़लाइन / लोकल मोड सक्रिय — बंडल किए गए सत्यापित डेटासेट से तुरंत उत्तर दिए जा रहे हैं।'
                : 'Offline / Local Mode — answering instantly from bundled verified datasets.'}
            </div>
          ) : null}

          <div
            className="flex flex-1 flex-col gap-3 overflow-y-auto rounded-2xl border p-4"
            style={{
              maxHeight: 420,
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-input)'
            }}
          >
            {messages.map((m) => {
              const display = isHi ? m.textHi : m.textEn;
              const isPinned = pinned.some((p) => p.id === m.id);
              return (
                <div
                  key={m.id}
                  className={`flex flex-col gap-2 rounded-2xl border p-3.5 text-sm leading-relaxed ${
                    m.role === 'user' ? 'ml-10 self-end' : 'mr-4 self-start'
                  }`}
                  style={{
                    whiteSpace: 'pre-line',
                    borderColor: m.role === 'user' ? 'var(--border-glass)' : 'var(--border-subtle)',
                    background: m.role === 'user' ? 'var(--cyan-soft)' : 'var(--bg-elevated)'
                  }}
                >
                  <span>{display}</span>
                  {m.links?.length ? (
                    <div className="flex flex-wrap gap-1.5">
                      {m.links.map((ln) =>
                        ln.external ? (
                          <a
                            key={ln.href}
                            href={ln.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="badge badge-amber"
                            style={{ textTransform: 'none' }}
                          >
                            {isHi ? ln.labelHi : ln.labelEn} <ExternalLink size={10} />
                          </a>
                        ) : (
                          <Link
                            key={ln.href}
                            href={ln.href}
                            className="badge badge-new"
                            style={{ textTransform: 'none' }}
                          >
                            {isHi ? ln.labelHi : ln.labelEn} →
                          </Link>
                        )
                      )}
                    </div>
                  ) : null}
                  {m.role === 'navo' ? (
                    <div className="no-print flex flex-wrap gap-2 pt-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() => handleCopy(m.id, display)}
                        className="inline-flex items-center gap-1 font-semibold"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {copiedId === m.id ? <Check size={12} /> : <Copy size={12} />}
                        {copiedId === m.id ? (isHi ? 'कॉपी' : 'Copied') : isHi ? 'कॉपी करें' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSpeak(display)}
                        className="inline-flex items-center gap-1 font-semibold"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Volume2 size={12} />
                        {isHi ? 'सुनें' : 'Listen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePin(m)}
                        className="inline-flex items-center gap-1 font-semibold"
                        style={{ color: isPinned ? 'var(--amber-text)' : 'var(--text-muted)' }}
                      >
                        <Pin size={12} />
                        {isPinned ? (isHi ? 'सेव है' : 'Pinned') : isHi ? 'नोट्स में सेव' : 'Pin to Notes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveFlashcard(m)}
                        className="inline-flex items-center gap-1 font-semibold"
                        style={{ color: flashcards.some((c) => c.id === m.id) ? 'var(--verified)' : 'var(--text-muted)' }}
                      >
                        <Layers size={12} />
                        {flashcards.some((c) => c.id === m.id)
                          ? isHi ? 'फ़्लैशकार्ड सेव' : 'Card Saved'
                          : isHi ? 'फ़्लैशकार्ड बनाएँ' : 'Make Flashcard'}
                      </button>
                      <Link
                        href="/jnvst-prep"
                        className="inline-flex items-center gap-1 font-semibold"
                        style={{ color: 'var(--cyan-text)' }}
                      >
                        {isHi
                          ? `अभ्यास: ${detectSubjectForQuery(m.textEn)} →`
                          : `Practice ${detectSubjectForQuery(m.textEn)} →`}
                      </Link>
                    </div>
                  ) : null}
                </div>
              );
            })}
            {busy ? (
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {isHi ? 'नवो उत्तर तैयार कर रहा है…' : 'Navo is thinking…'}
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="no-print flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              className="control-input flex-1"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isHi
                  ? 'कक्षा 6 पैटर्न, ग्रामीण कोटा, दस्तावेज़ पूछें… (/ दबाएँ)'
                  : 'Ask about Class 6 pattern, rural quota, or any JNV… (press /)'
              }
            />
            <button type="submit" disabled={busy || !input.trim()} className="btn btn-primary">
              <Send size={15} />
              {isHi ? 'भेजें' : 'Send'}
            </button>
          </form>
        </section>

        {/* Pinned Notes & Flashcards */}
        <EjnvErrorBoundary scope="Pinned Notes & Flashcards">
        <aside className="panel-card glass">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="panel-title">
              <Bookmark size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--amber-text)' }} />
              {isHi ? `सेव किए गए नोट्स (${pinned.length})` : `Pinned Notes (${pinned.length})`}
            </h2>
            {pinned.length > 0 ? (
              <button
                type="button"
                onClick={() => downloadNotesAsTxt(pinned, lang)}
                className="btn btn-ghost btn-sm"
              >
                <Download size={13} />
                .txt
              </button>
            ) : null}
          </div>
          {pinned.length ? (
            <div className="flex max-h-[260px] flex-col gap-2.5 overflow-y-auto">
              {pinned.map((n) => (
                <div key={n.id} className="modal-info-box flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span>{n.savedAt}</span>
                    <button
                      type="button"
                      aria-label={isHi ? 'नोट हटाएँ' : 'Remove note'}
                      onClick={() => removeNote(n.id)}
                      style={{ color: 'var(--urgent)' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ whiteSpace: 'pre-line', color: 'var(--text-secondary)' }}>
                    {isHi ? n.textHi : n.textEn}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              {isHi
                ? 'किसी भी उत्तर पर "नोट्स में सेव" दबाकर यहाँ त्वरित रिवीज़न हेतु सुरक्षित रखें।'
                : 'Click "Pin to Notes" on any reply from Navo to keep it saved locally.'}
            </div>
          )}

          {flashcards.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
              <strong className="text-xs uppercase tracking-wide" style={{ color: 'var(--cyan-text)' }}>
                {isHi ? `रिवीज़न फ़्लैशकार्ड (${flashcards.length})` : `Revision Flashcards (${flashcards.length})`}
              </strong>
              {flashcards.slice(0, 4).map((card) => (
                <div key={card.id} className="modal-info-box flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold">{card.subject} · {card.createdAt}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link href="/jnvst-prep" style={{ color: 'var(--cyan-text)' }}>
                      {isHi ? 'अभ्यास' : 'Practice'}
                    </Link>
                    <button
                      type="button"
                      aria-label="Remove flashcard"
                      onClick={() => setFlashcards(removeFlashcard(card.id))}
                      style={{ color: 'var(--urgent)' }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </aside>
        </EjnvErrorBoundary>
      </div>

      {/* 7-Day Study Plan Builder */}
      <EjnvErrorBoundary scope="7-Day Study Plan Builder">
      <section className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="panel-title">
              <CalendarDays size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
              {isHi ? '7-दिन का अध्ययन प्लान निर्माता' : 'Interactive 7-Day Study Plan Builder'}
            </h2>
            <p className="panel-desc">
              {isHi
                ? 'कक्षा, दैनिक घंटे और कमजोर विषय चुनें — तुरंत प्रिंट या कॉपी करने योग्य प्लान पाएँ।'
                : 'Pick your class, daily study hours, and weakest section to generate a printable bilingual plan.'}
            </p>
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <button type="button" onClick={handleCopyPlan} className="btn btn-ghost btn-sm">
              {planCopied ? <Check size={14} /> : <Copy size={14} />}
              {planCopied ? (isHi ? 'प्लान कॉपी हुआ' : 'Plan Copied') : isHi ? 'प्लान कॉपी' : 'Copy Plan'}
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
              <Printer size={14} />
              {isHi ? 'प्रिंट / PDF' : 'Print / PDF'}
            </button>
          </div>
        </div>

        <div className="no-print grid gap-3 sm:grid-cols-3">
          <select
            className="control-select"
            value={planClass}
            onChange={(e) => {
              const next = e.target.value as '6' | '9';
              setPlanClass(next);
              setWeakSection(next === '6' ? 'MAT' : 'Maths');
            }}
          >
            <option value="6">{isHi ? 'कक्षा 6 (JNVST)' : 'Class 6 (JNVST)'}</option>
            <option value="9">{isHi ? 'कक्षा 9 (LEST)' : 'Class 9 (LEST)'}</option>
          </select>

          <select
            className="control-select"
            value={weakSection}
            onChange={(e) => setWeakSection(e.target.value)}
          >
            {sectionOptions.map((s) => (
              <option key={s} value={s}>
                {isHi ? `कमजोर विषय: ${s}` : `Weakest: ${s}`}
              </option>
            ))}
          </select>

          <select
            className="control-select"
            value={planHours}
            onChange={(e) => setPlanHours(Number(e.target.value))}
          >
            {[1.5, 2, 2.5, 3, 4, 5].map((h) => (
              <option key={h} value={h}>
                {h} {isHi ? 'घंटे / दिन' : 'hrs / day'}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {sevenDayPlan.map((d) => (
            <div key={d.day} className="modal-info-box flex flex-col gap-1">
              <span className={`badge w-fit ${d.day === 7 ? 'badge-amber' : 'badge-new'}`}>
                {isHi ? `दिन ${d.day}` : `Day ${d.day}`}
              </span>
              <strong style={{ fontSize: '0.84rem', lineHeight: 1.4 }}>
                {isHi ? d.focusHi : d.focusEn}
              </strong>
            </div>
          ))}
        </div>
      </section>
      </EjnvErrorBoundary>

      <QaDigestCard />
      <NvsRegionsStrip />
    </div>
  );
}
