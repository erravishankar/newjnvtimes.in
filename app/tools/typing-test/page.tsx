'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Keyboard, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

const PASSAGES = {
  en: 'Success in competitive examinations such as SSC CGL, BPSC, and JNVST depends on consistent daily practice, conceptual clarity, and calm time management during the final sixty minutes.',
  hi: 'प्रतियोगी परीक्षाओं में सफलता नियमित अभ्यास, स्पष्ट अवधारणा और परीक्षा कक्ष में शांत समय प्रबंधन पर निर्भर करती है। प्रतिदिन छोटा लक्ष्य बनाकर आगे बढ़ना सबसे प्रभावी तरीका है।'
};

export default function TypingTestPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [passageLang, setPassageLang] = useState<'en' | 'hi'>('en');
  const [durationSec, setDurationSec] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [started, setStarted] = useState(false);
  const [typed, setTyped] = useState('');

  const target = PASSAGES[passageLang];

  useEffect(() => {
    if (!started || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [started, secondsLeft]);

  const stats = useMemo(() => {
    const elapsedSec = Math.max(1, durationSec - secondsLeft);
    const chars = typed.length;
    let correctChars = 0;
    for (let i = 0; i < chars; i += 1) {
      if (typed[i] === target[i]) correctChars += 1;
    }
    const accuracy = chars > 0 ? Math.round((correctChars / chars) * 100) : 100;
    const wpm = started ? Math.round((correctChars / 5 / elapsedSec) * 60) : 0;
    return { wpm, accuracy, chars, errors: chars - correctChars };
  }, [typed, target, durationSec, secondsLeft, started]);

  const reset = (newDuration = durationSec, newLang = passageLang) => {
    setStarted(false);
    setTyped('');
    setDurationSec(newDuration);
    setSecondsLeft(newDuration);
    setPassageLang(newLang);
  };

  return (
    <main className="page-shell">
      <div className="container max-w-3xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Keyboard size={12} /> SSC CGL / CHSL Typing Practice
          </span>
          <h1 className="page-title">
            {isHi ? 'टाइपिंग स्पीड टेस्ट (EN / HI)' : 'Typing Speed Test (English & Hindi)'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'लाइव WPM और सटीकता (Accuracy) ट्रैकर के साथ सरकारी क्लर्क व SSC टाइपिंग अभ्यास करें।'
              : 'Practice exam-style typing with live Net WPM, accuracy percentage, and error tracking.'}
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button type="button" onClick={() => reset(durationSec, 'en')} className={`btn btn-sm text-xs ${passageLang === 'en' ? 'btn-primary' : 'btn-ghost'}`}>
                English
              </button>
              <button type="button" onClick={() => reset(durationSec, 'hi')} className={`btn btn-sm text-xs ${passageLang === 'hi' ? 'btn-primary' : 'btn-ghost'}`}>
                हिन्दी (Unicode)
              </button>
            </div>
            <div className="flex gap-2">
              {[60, 120, 300].map((sec) => (
                <button key={sec} type="button" onClick={() => reset(sec, passageLang)} className={`btn btn-sm text-xs ${durationSec === sec ? 'btn-primary' : 'btn-ghost'}`}>
                  {sec / 60}m
                </button>
              ))}
              <button type="button" onClick={() => reset()} className="btn btn-ghost btn-sm inline-flex items-center gap-1">
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono" style={{ color: 'var(--cyan-text)' }}>{secondsLeft}s</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Time</div>
            </div>
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono" style={{ color: 'var(--verified)' }}>{stats.wpm}</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Net WPM</div>
            </div>
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono">{stats.accuracy}%</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Accuracy</div>
            </div>
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono text-red-400">{stats.errors}</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Errors</div>
            </div>
          </div>

          <div className="rounded-xl border p-4 text-sm leading-relaxed select-none" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            {target}
          </div>

          <textarea
            rows={4}
            disabled={secondsLeft === 0}
            value={typed}
            onChange={(e) => {
              if (!started) setStarted(true);
              setTyped(e.target.value);
            }}
            placeholder={isHi ? 'टाइपिंग शुरू करने के लिए यहाँ लिखें...' : 'Start typing here to begin the timer...'}
            className="control-input text-sm font-mono"
          />
        </section>
      </div>
    </main>
  );
}
