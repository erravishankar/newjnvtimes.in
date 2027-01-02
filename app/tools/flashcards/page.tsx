'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Layers, Plus, RotateCw, Shuffle, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

interface Flashcard {
  id: string;
  front: string;
  back: string;
  tag: string;
  mastered?: boolean;
}

const DEFAULT_CARDS: Flashcard[] = [
  { id: 'fc1', front: '(a + b)²', back: 'a² + 2ab + b²', tag: 'Maths' },
  { id: 'fc2', front: 'Article 21A of Indian Constitution', back: 'Right to Free & Compulsory Education (6–14 years)', tag: 'Polity' },
  { id: 'fc3', front: 'SI Unit of Electric Current', back: 'Ampere (A)', tag: 'Science' },
  { id: 'fc4', front: 'Idiom: "Bite the bullet"', back: 'Face a difficult situation bravely without complaining', tag: 'English' },
  { id: 'fc5', front: 'LCM × HCF =', back: 'Product of the two numbers', tag: 'Maths' }
];

const STORAGE_KEY = 'jnvtimes_flashcards_v2';

export default function FlashcardsPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [cards, setCards] = useState<Flashcard[]>(DEFAULT_CARDS);
  const [activeTag, setActiveTag] = useState('All');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [tag, setTag] = useState('GK');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Flashcard[];
        if (Array.isArray(parsed) && parsed.length > 0) setCards(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const persist = (next: Flashcard[]) => {
    setCards(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const tags = useMemo(() => ['All', ...Array.from(new Set(cards.map((c) => c.tag)))], [cards]);
  const deck = useMemo(() => (activeTag === 'All' ? cards : cards.filter((c) => c.tag === activeTag)), [cards, activeTag]);
  const active = deck[index % Math.max(1, deck.length)] || deck[0];
  const masteredCount = cards.filter((c) => c.mastered).length;
  const masteryPct = Math.round((masteredCount / Math.max(1, cards.length)) * 100);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    const next = [...cards, { id: `fc-${Date.now()}`, front: front.trim(), back: back.trim(), tag: tag.trim() || 'Study', mastered: false }];
    persist(next);
    setFront('');
    setBack('');
    setActiveTag('All');
    setIndex(next.length - 1);
    setFlipped(false);
  };

  const toggleMastered = () => {
    if (!active) return;
    persist(cards.map((c) => (c.id === active.id ? { ...c, mastered: !c.mastered } : c)));
  };

  const shuffleDeck = () => {
    const copy = [...cards].sort(() => Math.random() - 0.5);
    persist(copy);
    setIndex(0);
    setFlipped(false);
  };

  return (
    <main className="page-shell">
      <div className="container max-w-3xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Layers size={12} /> Active Recall · Mastery Tracking · Shuffle
          </span>
          <h1 className="page-title">
            {isHi ? 'इंटरैक्टिव फ्लैशकार्ड मेकर' : 'Interactive Flashcard Maker'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'टैग फ़िल्टर, शफल और मास्टरी प्रगति के साथ फॉर्मूला, शब्दावली व GK तेज़ी से याद करें।'
              : 'Organize decks by subject, shuffle cards, and track mastery locally.'}
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <button key={t} type="button" onClick={() => { setActiveTag(t); setIndex(0); setFlipped(false); }} className={`btn btn-sm text-xs ${activeTag === t ? 'btn-primary' : 'btn-ghost'}`}>
                  {t}
                </button>
              ))}
            </div>
            <button type="button" onClick={shuffleDeck} className="btn btn-ghost btn-sm text-xs inline-flex items-center gap-1">
              <Shuffle size={13} /> Shuffle
            </button>
          </div>
          <div className="text-xs flex items-center justify-between">
            <span>Mastery Progress: <strong>{masteredCount}/{cards.length}</strong> ({masteryPct}%)</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full transition-all" style={{ width: `${masteryPct}%`, background: 'var(--verified)' }} />
          </div>
        </section>

        {active ? (
          <section className="panel-card glass flex flex-col items-center gap-4 text-center">
            <div className="flex w-full items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="badge badge-new">{active.tag} {active.mastered ? '· Mastered' : ''}</span>
              <span>Card {(index % deck.length) + 1} / {deck.length}</span>
            </div>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="w-full min-h-[190px] rounded-2xl border p-6 flex flex-col items-center justify-center gap-2 transition hover:brightness-110"
              style={{ borderColor: active.mastered ? 'rgba(16,185,129,0.5)' : 'var(--border-glow)', background: 'var(--bg-chip)' }}
            >
              <span className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--cyan-text)' }}>
                {flipped ? 'Answer — Click to flip' : 'Prompt — Click to flip'}
              </span>
              <div className="text-xl font-extrabold">{flipped ? active.back : active.front}</div>
              <RotateCw size={14} className="opacity-60 mt-1" />
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button type="button" onClick={() => { setFlipped(false); setIndex((i) => (i - 1 + deck.length) % deck.length); }} className="btn btn-ghost btn-sm inline-flex items-center gap-1">
                <ChevronLeft size={14} /> Prev
              </button>
              <button type="button" onClick={toggleMastered} className={`btn btn-sm inline-flex items-center gap-1 ${active.mastered ? 'btn-ghost' : 'btn-primary'}`}>
                <CheckCircle2 size={14} /> {active.mastered ? 'Unmark Mastered' : 'Know It (Mastered)'}
              </button>
              <button type="button" onClick={() => { setFlipped(false); setIndex((i) => (i + 1) % deck.length); }} className="btn btn-ghost btn-sm inline-flex items-center gap-1">
                Next <ChevronRight size={14} />
              </button>
              {cards.length > 1 ? (
                <button type="button" onClick={() => { const next = cards.filter((c) => c.id !== active.id); persist(next); setIndex(0); setFlipped(false); }} className="btn btn-ghost btn-sm text-red-400" aria-label="Delete">
                  <Trash2 size={14} />
                </button>
              ) : null}
            </div>
          </section>
        ) : null}

        <form onSubmit={handleAdd} className="panel-card glass grid gap-3 sm:grid-cols-3">
          <input type="text" required value={front} onChange={(e) => setFront(e.target.value)} placeholder="Front (Prompt / Formula)" className="control-input text-sm" />
          <input type="text" required value={back} onChange={(e) => setBack(e.target.value)} placeholder="Back (Answer / Meaning)" className="control-input text-sm" />
          <div className="flex gap-2">
            <input type="text" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Tag" className="control-input text-sm w-24" />
            <button type="submit" className="btn btn-primary btn-sm flex-1 inline-flex items-center justify-center gap-1"><Plus size={14} /> Add</button>
          </div>
        </form>
      </div>
    </main>
  );
}
