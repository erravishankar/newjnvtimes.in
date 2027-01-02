'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

const UPCOMING_EXAMS = [
  { name: 'JNVST Class 6 (Phase II)', date: '2027-04-10' },
  { name: 'JEE Main Session 2', date: '2027-04-02' },
  { name: 'NEET UG', date: '2027-05-02' },
  { name: 'SSC CGL Tier 1', date: '2027-07-15' },
  { name: 'BPSC CCE Prelims', date: '2027-09-20' }
];

export default function FocusTimerPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [modeMin, setModeMin] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionsDone, setSessionsDone] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setSessionsDone((s) => s + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const setPreset = (mins: number) => {
    setRunning(false);
    setModeMin(mins);
    setSecondsLeft(mins * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const nowMs = Date.now();

  return (
    <main className="page-shell">
      <div className="container max-w-3xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Clock size={12} /> Deep Work · Exam Countdowns
          </span>
          <h1 className="page-title">
            {isHi ? 'पोमोडोरो फोकस व परीक्षा काउंटडाउन' : 'Pomodoro & Exam Countdown Timer'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'बिना भटकाव के अध्ययन सत्र चलाएं और आगामी परीक्षाओं के शेष दिन देखें।'
              : 'Run distraction-free Pomodoro study sessions and track days left for major exams.'}
          </p>
        </header>

        <section className="panel-card glass flex flex-col items-center gap-4 text-center py-8">
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { label: 'Pomodoro 25m', mins: 25 },
              { label: 'Deep Study 50m', mins: 50 },
              { label: 'Short Break 5m', mins: 5 },
              { label: 'Long Break 15m', mins: 15 }
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPreset(p.mins)}
                className={`btn btn-sm text-xs ${modeMin === p.mins ? 'btn-primary' : 'btn-ghost'}`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="text-6xl font-black font-mono tracking-tight my-2" style={{ color: 'var(--cyan-text)' }}>
            {mm}:{ss}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              {running ? <Pause size={16} /> : <Play size={16} />}
              {running ? (isHi ? 'रोकें' : 'Pause') : isHi ? 'शुरू करें' : 'Start Focus'}
            </button>
            <button
              type="button"
              onClick={() => setPreset(modeMin)}
              className="btn btn-ghost inline-flex items-center gap-1.5"
            >
              <RotateCcw size={15} /> {isHi ? 'रीसेट' : 'Reset'}
            </button>
          </div>

          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi ? `आज पूर्ण सत्र: ${sessionsDone}` : `Completed sessions this visit: ${sessionsDone}`}
          </div>
        </section>

        <section className="panel-card glass flex flex-col gap-3">
          <h2 className="text-base font-extrabold">
            {isHi ? 'आगामी प्रमुख परीक्षा काउंटडाउन' : 'Upcoming Exam Countdowns'}
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {UPCOMING_EXAMS.map((ex) => {
              const days = Math.max(0, Math.ceil((new Date(ex.date).getTime() - nowMs) / (1000 * 60 * 60 * 24)));
              return (
                <div key={ex.name} className="rounded-xl border p-3 flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                  <div>
                    <div className="text-sm font-bold">{ex.name}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Target: {ex.date}</div>
                  </div>
                  <span className="badge badge-new font-mono">{days}d left</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
