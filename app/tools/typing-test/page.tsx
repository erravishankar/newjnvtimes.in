'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Keyboard, RotateCcw, Trophy } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

const PASSAGES: Record<'en' | 'hi', Array<{ label: string; text: string }>> = {
  en: [
    {
      label: 'SSC CGL',
      text: 'Success in competitive examinations such as SSC CGL, BPSC, and JNVST depends on consistent daily practice, conceptual clarity, and calm time management during the final sixty minutes.'
    },
    {
      label: 'BPSC / Clerk',
      text: 'Public administration demands accuracy, transparency, and timely execution of citizen services across districts, blocks, and village councils with complete digital record keeping.'
    }
  ],
  hi: [
    {
      label: 'सामान्य अभ्यास',
      text: 'प्रतियोगी परीक्षाओं में सफलता नियमित अभ्यास, स्पष्ट अवधारणा और परीक्षा कक्ष में शांत समय प्रबंधन पर निर्भर करती है। प्रतिदिन छोटा लक्ष्य बनाकर आगे बढ़ना सबसे प्रभावी तरीका है।'
    },
    {
      label: 'सरकारी क्लर्क',
      text: 'कार्यालय में सटीक और तेज़ टाइपिंग कौशल दस्तावेज़ निर्माण, रिपोर्ट तैयार करने और नागरिक सेवाओं को समय पर पूरा करने के लिए अत्यंत आवश्यक होता है।'
    }
  ]
};

const BEST_KEY = 'jnvtimes_typing_best_wpm_v1';

export default function TypingTestPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [passageLang, setPassageLang] = useState<'en' | 'hi'>('en');
  const [passageIdx, setPassageIdx] = useState(0);
  const [durationSec, setDurationSec] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [started, setStarted] = useState(false);
  const [typed, setTyped] = useState('');
  const [backspaces, setBackspaces] = useState(0);
  const [bestWpm, setBestWpm] = useState(0);

  const list = PASSAGES[passageLang];
  const target = list[passageIdx]?.text || list[0].text;

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(BEST_KEY) || '0');
      if (Number.isFinite(saved)) setBestWpm(saved);
    } catch {
      // ignore
    }
  }, []);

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
    const grossWpm = started ? Math.round((chars / 5 / elapsedSec) * 60) : 0;
    const netWpm = started ? Math.round((correctChars / 5 / elapsedSec) * 60) : 0;
    return { grossWpm, netWpm, accuracy, chars, errors: chars - correctChars };
  }, [typed, target, durationSec, secondsLeft, started]);

  useEffect(() => {
    if (stats.netWpm > bestWpm && typed.length >= 25) {
      setBestWpm(stats.netWpm);
      try {
        window.localStorage.setItem(BEST_KEY, String(stats.netWpm));
      } catch {
        // ignore
      }
    }
  }, [stats.netWpm, bestWpm, typed.length]);

  const reset = (newDuration = durationSec, newLang = passageLang, newIdx = 0) => {
    setStarted(false);
    setTyped('');
    setBackspaces(0);
    setDurationSec(newDuration);
    setSecondsLeft(newDuration);
    setPassageLang(newLang);
    setPassageIdx(newIdx);
  };

  return (
    <main className="page-shell">
      <div className="container max-w-4xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Keyboard size={12} /> Character-by-Character Highlighting · Best WPM Saved
          </span>
          <h1 className="page-title">
            {isHi ? 'टाइपिंग स्पीड टेस्ट (EN / HI)' : 'Typing Speed Test (English & Hindi)'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'रियल-टाइम सही/गलत हाइलाइटिंग, Gross/Net WPM और बैकस्पेस काउंट के साथ SSC टाइपिंग अभ्यास।'
              : 'Real-time character highlighting, Gross vs Net WPM, accuracy %, and personal best tracking.'}
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => reset(durationSec, 'en', 0)} className={`btn btn-sm text-xs ${passageLang === 'en' ? 'btn-primary' : 'btn-ghost'}`}>English</button>
              <button type="button" onClick={() => reset(durationSec, 'hi', 0)} className={`btn btn-sm text-xs ${passageLang === 'hi' ? 'btn-primary' : 'btn-ghost'}`}>हिन्दी (Unicode)</button>
              {list.map((p, idx) => (
                <button key={p.label} type="button" onClick={() => reset(durationSec, passageLang, idx)} className={`btn btn-sm text-xs ${passageIdx === idx ? 'btn-primary' : 'btn-ghost'}`}>
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {[60, 120, 300].map((sec) => (
                <button key={sec} type="button" onClick={() => reset(sec, passageLang, passageIdx)} className={`btn btn-sm text-xs ${durationSec === sec ? 'btn-primary' : 'btn-ghost'}`}>
                  {sec / 60}m
                </button>
              ))}
              <button type="button" onClick={() => reset(durationSec, passageLang, passageIdx)} className="btn btn-ghost btn-sm inline-flex items-center gap-1">
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center">
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono" style={{ color: 'var(--cyan-text)' }}>{secondsLeft}s</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Time</div>
            </div>
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono" style={{ color: 'var(--verified)' }}>{stats.netWpm}</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Net WPM</div>
            </div>
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono">{stats.grossWpm}</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Gross WPM</div>
            </div>
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono">{stats.accuracy}%</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Accuracy</div>
            </div>
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono text-red-400">{stats.errors}</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Errors / BS:{backspaces}</div>
            </div>
            <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="text-xl font-extrabold font-mono inline-flex items-center gap-1" style={{ color: '#fbbf24' }}>
                <Trophy size={14} /> {bestWpm}
              </div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Best WPM</div>
            </div>
          </div>

          <div className="rounded-xl border p-4 text-sm leading-relaxed select-none font-mono" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
            {target.split('').map((ch, idx) => {
              let color = 'rgba(226,232,240,0.6)';
              let bg = 'transparent';
              if (idx < typed.length) {
                if (typed[idx] === ch) {
                  color = '#34d399';
                } else {
                  color = '#f87171';
                  bg = 'rgba(248,113,113,0.18)';
                }
              } else if (idx === typed.length) {
                color = '#22d3ee';
                bg = 'rgba(34,211,238,0.15)';
              }
              return (
                <span key={idx} style={{ color, backgroundColor: bg }}>
                  {ch}
                </span>
              );
            })}
          </div>

          <textarea
            rows={4}
            disabled={secondsLeft === 0}
            value={typed}
            onKeyDown={(e) => {
              if (e.key === 'Backspace') setBackspaces((b) => b + 1);
            }}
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
