'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight, Layers, Plus, RotateCw, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

interface Flashcard {
  id: string;
  front: string;
  back: string;
  tag: string;
}

const DEFAULT_CARDS: Flashcard[] = [
  { id: 'fc1', front: '(a + b)²', back: 'a² + 2ab + b²', tag: 'Maths' },
  { id: 'fc2', front: 'Article 21A of Indian Constitution', back: 'Right to Free & Compulsory Education (6–14 years)', tag: 'Polity' },
  { id: 'fc3', front: 'SI Unit of Electric Current', back: 'Ampere (A)', tag: 'Science' },
  { id: 'fc4', front: 'Idiom: "Bite the bullet"', back: 'Face a difficult situation bravely without complaining', tag: 'English' }
];

const STORAGE_KEY = 'jnvtimes_flashcards_v1';

export default function FlashcardsPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [cards, setCards] = useState<Flashcard[]>(DEFAULT_CARDS);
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

  const active = cards[index] || cards[0];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    const next = [...cards, { id: `fc-${Date.now()}`, front: front.trim(), back: back.trim(), tag: tag.trim() || 'Study' }];
    persist(next);
    setFront('');
    setBack('');
    setIndex(next.length - 1);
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
            <Layers size={12} /> Active Recall · Saved Locally
          </span>
          <h1 className="page-title">
            {isHi ? 'इंटरैक्टिव फ्लैशकार्ड मेकर' : 'Interactive Flashcard Maker'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'फॉर्मूला, शब्दावली और GK तिथियों को याद रखने के लिए फ्लिप-कार्ड बनाएं व दोहराएं।'
              : 'Create and revise flip-card decks for formulas, vocabulary, and GK facts.'}
          </p>
        </header>

        {active ? (
          <section className="panel-card glass flex flex-col items-center gap-4 text-center">
            <div className="flex w-full items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="badge badge-new">{active.tag}</span>
              <span>Card {index + 1} / {cards.length}</span>
            </div>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="w-full min-h-[180px] rounded-2xl border p-6 flex flex-col items-center justify-center gap-2 transition hover:brightness-110"
              style={{ borderColor: 'var(--border-glow)', background: 'var(--bg-chip)' }}
            >
              <span className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--cyan-text)' }}>
                {flipped ? (isHi ? 'उत्तर (Answer)' : 'Answer — Click to flip') : (isHi ? 'प्रश्न (Question)' : 'Prompt — Click to flip')}
              </span>
              <div className="text-xl font-extrabold">
                {flipped ? active.back : active.front}
              </div>
              <RotateCw size={14} className="opacity-60 mt-1" />
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setIndex((i) => (i - 1 + cards.length) % cards.length);
                }}
                className="btn btn-ghost btn-sm inline-flex items-center gap-1"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setIndex((i) => (i + 1) % cards.length);
                }}
                className="btn btn-primary btn-sm inline-flex items-center gap-1"
              >
                Next <ChevronRight size={14} />
              </button>
              {cards.length > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    const next = cards.filter((c) => c.id !== active.id);
                    persist(next);
                    setIndex(0);
                    setFlipped(false);
                  }}
                  className="btn btn-ghost btn-sm text-red-400"
                  aria-label="Delete card"
                >
                  <Trash2 size={14} />
                </button>
              ) : null}
            </div>
          </section>
        ) : null}

        <form onSubmit={handleAdd} className="panel-card glass grid gap-3 sm:grid-cols-3">
          <input type="text" required value={front} onChange={(e) => setFront(e.target.value)} placeholder={isHi ? 'प्रश्न / फॉर्मूला' : 'Front (Prompt / Formula)'} className="control-input text-sm" />
          <input type="text" required value={back} onChange={(e) => setBack(e.target.value)} placeholder={isHi ? 'उत्तर / अर्थ' : 'Back (Answer / Meaning)'} className="control-input text-sm" />
          <div className="flex gap-2">
            <input type="text" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Tag" className="control-input text-sm w-24" />
            <button type="submit" className="btn btn-primary btn-sm flex-1 inline-flex items-center justify-center gap-1">
              <Plus size={14} /> Add
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
