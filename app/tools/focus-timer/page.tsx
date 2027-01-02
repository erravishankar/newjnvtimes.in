'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bell, BellOff, Clock, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

interface ExamCountdown {
  name: string;
  date: string;
}

const DEFAULT_EXAMS: ExamCountdown[] = [
  { name: 'JNVST Class 6 (Phase II)', date: '2027-04-10' },
  { name: 'JEE Main Session 2', date: '2027-04-02' },
  { name: 'NEET UG', date: '2027-05-02' },
  { name: 'SSC CGL Tier 1', date: '2027-07-15' },
  { name: 'BPSC CCE Prelims', date: '2027-09-20' }
];

const STATS_KEY = 'jnvtimes_pomodoro_stats_v1';

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.0);
  } catch {
    // ignore audio block
  }
}

export default function FocusTimerPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [modeMin, setModeMin] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [sessionsDone, setSessionsDone] = useState(0);
  const [totalMins, setTotalMins] = useState(0);
  const [exams, setExams] = useState<ExamCountdown[]>(DEFAULT_EXAMS);
  const [customName, setCustomName] = useState('');
  const [customDate, setCustomDate] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STATS_KEY) || '{}') as {
        sessions?: number;
        mins?: number;
        exams?: ExamCountdown[];
      };
      if (typeof saved.sessions === 'number') setSessionsDone(saved.sessions);
      if (typeof saved.mins === 'number') setTotalMins(saved.mins);
      if (Array.isArray(saved.exams) && saved.exams.length > 0) setExams(saved.exams);
    } catch {
      // ignore
    }
  }, []);

  const persist = (sessions: number, mins: number, nextExams: ExamCountdown[]) => {
    try {
      window.localStorage.setItem(STATS_KEY, JSON.stringify({ sessions, mins, exams: nextExams }));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (soundOn) playChime();
          setSessionsDone((s) => {
            const ns = s + 1;
            setTotalMins((m) => {
              const nm = m + modeMin;
              persist(ns, nm, exams);
              return nm;
            });
            return ns;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, soundOn, modeMin, exams]);

  const setPreset = (mins: number) => {
    setRunning(false);
    setModeMin(mins);
    setSecondsLeft(mins * 60);
  };

  const addCustomExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !customDate) return;
    const next = [...exams, { name: customName.trim(), date: customDate }];
    setExams(next);
    persist(sessionsDone, totalMins, next);
    setCustomName('');
    setCustomDate('');
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const progressPct = Math.round(((modeMin * 60 - secondsLeft) / Math.max(1, modeMin * 60)) * 100);
  const nowMs = Date.now();

  return (
    <main className="page-shell">
      <div className="container max-w-3xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <Clock size={12} /> Audio Chime · Persisted Study Log
          </span>
          <h1 className="page-title">
            {isHi ? 'पोमोडोरो फोकस व परीक्षा काउंटडाउन' : 'Pomodoro & Exam Countdown Timer'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'वेब ऑडियो अलर्ट, अध्ययन मिनट ट्रैकर और कस्टम परीक्षा काउंटडाउन के साथ फोकस बढ़ाएं।'
              : 'Distraction-free focus timer with completion chime, saved study minutes, and custom exam countdowns.'}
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
              <button key={p.label} type="button" onClick={() => setPreset(p.mins)} className={`btn btn-sm text-xs ${modeMin === p.mins ? 'btn-primary' : 'btn-ghost'}`}>
                {p.label}
              </button>
            ))}
          </div>

          <div className="text-6xl font-black font-mono tracking-tight my-1" style={{ color: 'var(--cyan-text)' }}>
            {mm}:{ss}
          </div>

          <div className="h-2 w-full max-w-sm overflow-hidden rounded-full bg-slate-800">
            <div className="h-full transition-all" style={{ width: `${progressPct}%`, background: 'var(--cyan-text)' }} />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => setRunning((r) => !r)} className="btn btn-primary inline-flex items-center gap-2">
              {running ? <Pause size={16} /> : <Play size={16} />}
              {running ? (isHi ? 'रोकें' : 'Pause') : isHi ? 'शुरू करें' : 'Start Focus'}
            </button>
            <button type="button" onClick={() => setPreset(modeMin)} className="btn btn-ghost inline-flex items-center gap-1.5">
              <RotateCcw size={15} /> {isHi ? 'रीसेट' : 'Reset'}
            </button>
            <button type="button" onClick={() => setSoundOn((s) => !s)} className="btn btn-ghost btn-sm inline-flex items-center gap-1">
              {soundOn ? <Bell size={14} /> : <BellOff size={14} />}
              {soundOn ? 'Sound On' : 'Muted'}
            </button>
          </div>

          <div className="text-xs font-semibold" style={{ color: 'var(--verified)' }}>
            Completed Sessions: {sessionsDone} · Total Focus Time: {totalMins} mins (Saved locally)
          </div>
        </section>

        <section className="panel-card glass flex flex-col gap-3">
          <h2 className="text-base font-extrabold">{isHi ? 'आगामी प्रमुख परीक्षा काउंटडाउन' : 'Upcoming Exam Countdowns'}</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {exams.map((ex) => {
              const days = Math.max(0, Math.ceil((new Date(ex.date).getTime() - nowMs) / (1000 * 60 * 60 * 24)));
              return (
                <div key={`${ex.name}-${ex.date}`} className="rounded-xl border p-3 flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                  <div>
                    <div className="text-sm font-bold">{ex.name}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Target: {ex.date}</div>
                  </div>
                  <span className="badge badge-new font-mono">{days}d left</span>
                </div>
              );
            })}
          </div>

          <form onSubmit={addCustomExam} className="grid gap-2 sm:grid-cols-[1fr_160px_auto] pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <input type="text" required value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Add custom exam..." className="control-input text-xs" />
            <input type="date" required value={customDate} onChange={(e) => setCustomDate(e.target.value)} className="control-input text-xs" />
            <button type="submit" className="btn btn-primary btn-sm inline-flex items-center gap-1"><Plus size={13} /> Pin</button>
          </form>
        </section>
      </div>
    </main>
  );
}
