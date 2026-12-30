'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bot, Check, Copy, ExternalLink, MessageSquarePlus, Send, Sparkles, Trash2, Volume2, X } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { answerWithNavo, type TutorLink } from '../lib/ejnvTutor';
import { trackEjnvQuery } from '../lib/ejnvAnalytics';
import { detectSubjectForQuery } from '../lib/ejnvQuizBridge';
import { ExamSeasonBanner } from './ExamSeasonBanner';

interface ChatMessage {
  id: string;
  role: 'user' | 'navo';
  textEn: string;
  textHi: string;
  links?: TutorLink[];
}

const CHAT_KEY = 'jnvtimes-navo-chat-v1';
const MAX_MESSAGES = 20;

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  role: 'navo',
  textEn:
    "Hi! I'm Navo. Ask me about Class 6 & 9 JNVST patterns, the 75% rural quota, admission documents, PYQs, campus life, or your district's JNV.",
  textHi:
    'नमस्ते! मैं नवो हूँ। कक्षा 6 व 9 JNVST पैटर्न, 75% ग्रामीण आरक्षण, दस्तावेज़ सूची, PYQ, कैंपस जीवन या अपने जिले के JNV के बारे में पूछें।',
  links: [
    { labelEn: 'JNVST Prep Hub', labelHi: 'JNVST तैयारी हब', href: '/jnvst-prep' },
    { labelEn: '652 JNV Directory', labelHi: '652 JNV डायरेक्टरी', href: '/directory' }
  ]
};

const QUICK_CHIPS = [
  { en: 'Class 6 Pattern', hi: 'कक्षा 6 पैटर्न', query: 'Class 6 exam pattern and syllabus' },
  { en: 'Rural Quota Rule', hi: 'ग्रामीण आरक्षण', query: 'Rural quota 75% reservation rule' },
  { en: 'Document Checklist', hi: 'दस्तावेज़ सूची', query: 'Admission document checklist' },
  { en: 'Solve a MAT Question', hi: 'MAT प्रश्न हल करें', query: 'Solve a MAT question' },
  { en: 'Find My JNV', hi: 'मेरा JNV खोजें', query: 'Find my JNV school' },
  { en: 'Dakshana Guide', hi: 'दक्षिणा गाइड', query: 'Dakshana Foundation JDST selection and eligibility' }
];

export function EjnvTutorDrawer() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CHAT_KEY) || '[]');
      if (Array.isArray(saved) && saved.length > 0) {
        setMessages(saved.slice(-MAX_MESSAGES));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  useEffect(() => {
    const onAskNavo = (evt: Event) => {
      const custom = evt as CustomEvent<{ question?: string }>;
      const q = custom.detail?.question?.trim();
      setOpen(true);
      if (q) {
        setTimeout(() => {
          void askNavo(q);
        }, 60);
      }
    };
    window.addEventListener('jnvtimes:ask-navo', onAskNavo);
    return () => window.removeEventListener('jnvtimes:ask-navo', onAskNavo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, busy]);

  const persist = (next: ChatMessage[]) => {
    const trimmed = next.slice(-MAX_MESSAGES);
    setMessages(trimmed);
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(trimmed));
    } catch {
      // ignore
    }
  };

  const askNavo = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || busy) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now().toString(36)}`,
      role: 'user',
      textEn: text,
      textHi: text
    };
    const withUser = [...messages, userMsg].slice(-MAX_MESSAGES);
    persist(withUser);
    trackEjnvQuery(detectSubjectForQuery(text));
    setInput('');
    setBusy(true);

    try {
      const res = await fetch('/api/ejnv-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text })
      });
      if (!res.ok) throw new Error('fallback');
      setOfflineFallback(false);
      const data = (await res.json()) as {
        textEn: string;
        textHi: string;
        links?: TutorLink[];
      };
      persist([
        ...withUser,
        {
          id: `n-${Date.now().toString(36)}`,
          role: 'navo',
          textEn: data.textEn,
          textHi: data.textHi,
          links: data.links
        }
      ]);
    } catch {
      setOfflineFallback(true);
      const fallback = answerWithNavo(text);
      persist([
        ...withUser,
        {
          id: `n-${Date.now().toString(36)}`,
          role: 'navo',
          textEn: fallback.textEn,
          textHi: fallback.textHi,
          links: fallback.links
        }
      ]);
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    persist([WELCOME_MSG]);
  };

  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = isHi ? 'hi-IN' : 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  const handleCopySummary = async () => {
    const header = isHi
      ? '📘 JNV Times — नवो चैट सारांश\n'
      : '📘 JNV Times — Navo Study Summary\n';
    const body = messages
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Navo'}: ${isHi ? m.textHi : m.textEn}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(`${header}\n${body}\n\nhttps://jnvtimes.in/e-jnv`);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Floating Navo Launcher Pill */}
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={isHi ? 'नवो खोलें' : 'Open Navo AI'}
          className="no-print fixed bottom-20 right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full border px-4 text-sm font-bold shadow-2xl transition hover:scale-105 lg:bottom-5 lg:right-5"
          style={{
            background: 'linear-gradient(120deg, var(--cyan), #00C4D4)',
            color: '#061018',
            borderColor: 'rgba(255, 255, 255, 0.35)',
            boxShadow: '0 10px 30px rgba(0, 240, 255, 0.35)'
          }}
        >
          <Bot size={18} />
          <span>{isHi ? 'नवो' : 'Navo'}</span>
        </button>
      ) : null}

      {/* Slide-Over Corner Tutor Panel */}
      {open ? (
        <div
          className="no-print fixed inset-0 z-[130] flex items-end justify-end p-3 sm:p-5"
          style={{ background: 'rgba(3, 6, 12, 0.45)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={isHi ? 'नवो' : 'Navo'}
            className="flex h-[min(560px,82vh)] w-full max-w-[400px] flex-col overflow-hidden rounded-2xl border shadow-2xl"
            style={{
              background: 'var(--bg-modal)',
              borderColor: 'var(--border-glow)'
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between gap-2 border-b px-4 py-3"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-nav)' }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full"
                  style={{ background: 'var(--cyan-soft)', color: 'var(--cyan-text)' }}
                >
                  <Sparkles size={17} />
                </div>
                <div className="leading-tight">
                  <strong className="block text-sm">
                    {isHi ? 'नवो' : 'Navo'}
                  </strong>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {isHi ? 'सत्यापित लोकल डेटासेट आधारित' : 'Grounded in verified jnvtimes.in data'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Link
                  href="/e-jnv"
                  onClick={() => setOpen(false)}
                  className="badge badge-new"
                  style={{ textTransform: 'none', padding: '4px 8px' }}
                >
                  {isHi ? 'पूरा पेज' : 'Full Workspace'}
                </Link>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  title={isHi ? 'सारांश कॉपी करें' : 'Copy summary'}
                  aria-label={isHi ? 'चैट सारांश कॉपी करें' : 'Copy chat summary'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                >
                  {copiedSummary ? <Check size={14} /> : <Copy size={14} />}
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  title={isHi ? 'चैट साफ़ करें' : 'Clear chat'}
                  aria-label={isHi ? 'चैट साफ़ करें' : 'Clear chat'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                >
                  <Trash2 size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={isHi ? 'बंद करें' : 'Close tutor'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Exam-Season Static Notice */}
            <div className="border-b px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <ExamSeasonBanner compact onNavigate={() => setOpen(false)} />
            </div>

            {/* Offline Fallback Notice */}
            {offlineFallback ? (
              <div
                className="border-b px-3 py-1.5 text-[11px]"
                style={{ background: 'var(--amber-soft)', color: 'var(--amber-text)', borderColor: 'var(--border-amber)' }}
              >
                {isHi
                  ? 'ऑफ़लाइन / लोकल मोड सक्रिय — सत्यापित डेटासेट से त्वरित उत्तर दिए जा रहे हैं।'
                  : 'Offline / Local Mode — answering instantly from bundled verified datasets.'}
              </div>
            ) : null}

            {/* Messages */}
            <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col gap-2 rounded-2xl border p-3 text-xs leading-relaxed ${
                    m.role === 'user' ? 'ml-8 self-end' : 'mr-6 self-start'
                  }`}
                  style={{
                    whiteSpace: 'pre-line',
                    borderColor: m.role === 'user' ? 'var(--border-glass)' : 'var(--border-subtle)',
                    background: m.role === 'user' ? 'var(--cyan-soft)' : 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                >
                  <span>{isHi ? m.textHi : m.textEn}</span>
                  {m.role === 'navo' ? (
                    <button
                      type="button"
                      onClick={() => handleSpeak(isHi ? m.textHi : m.textEn)}
                      className="inline-flex w-fit items-center gap-1 text-[10px] font-semibold"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Volume2 size={11} />
                      {isHi ? 'सुनें' : 'Listen'}
                    </button>
                  ) : null}
                  {m.links && m.links.length ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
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
                            {isHi ? ln.labelHi : ln.labelEn}
                            <ExternalLink size={10} />
                          </a>
                        ) : (
                          <Link
                            key={ln.href}
                            href={ln.href}
                            onClick={() => setOpen(false)}
                            className="badge badge-new"
                            style={{ textTransform: 'none' }}
                          >
                            {isHi ? ln.labelHi : ln.labelEn} →
                          </Link>
                        )
                      )}
                    </div>
                  ) : null}
                </div>
              ))}
              {busy ? (
                <div className="mr-8 self-start rounded-2xl border p-3 text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                  {isHi ? 'नवो सोच रहा है…' : 'Navo is thinking…'}
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            {/* Quick Starter Chips */}
            <div
              className="flex gap-1.5 overflow-x-auto border-t px-3 py-2"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.en}
                  type="button"
                  onClick={() => askNavo(chip.query)}
                  className="badge badge-neutral shrink-0 cursor-pointer py-1.5"
                  style={{ textTransform: 'none' }}
                >
                  {isHi ? chip.hi : chip.en}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                askNavo(input);
              }}
              className="flex items-center gap-2 border-t p-3"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-nav)' }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isHi ? 'नवो से पूछें…' : 'Ask Navo about JNVST, PYQs, or JNVs…'}
                className="control-input flex-1 text-xs"
                style={{ minHeight: 38 }}
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label={isHi ? 'प्रश्न भेजें' : 'Send question'}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full disabled:opacity-50"
                style={{ background: 'var(--cyan)', color: '#061018' }}
              >
                <Send size={15} />
              </button>
            </form>
            <div className="flex items-center justify-between border-t px-3 py-1.5 text-[10px]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}>
              <span>{isHi ? 'Esc बंद करें · Alt+L भाषा' : 'Esc close · Alt+L language'}</span>
              <Link href="/contribute" onClick={() => setOpen(false)} className="inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--cyan-text)' }}>
                <MessageSquarePlus size={11} />
                {isHi ? 'विषय सुझाएँ' : 'Suggest Topic'}
              </Link>
              <Link href="/partners/dakshana" onClick={() => setOpen(false)} className="hover:underline" style={{ color: 'var(--amber-text)' }}>
                {isHi ? 'दक्षिणा गाइड' : 'Dakshana Guide'}
              </Link>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
