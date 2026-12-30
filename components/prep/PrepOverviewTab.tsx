'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Calendar, Clock, Lightbulb } from 'lucide-react';
import { useLanguage } from '../../app/components/LanguageProvider';
import { JNVST_EXAM_PATTERNS } from '../../data/jnv-syllabus';
import { JNVST_PREP_TIPS } from '../../data/jnvst-prep';
import { NvsRegionsStrip } from '../NvsRegionsStrip';

export function PrepOverviewTab() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [classTab, setClassTab] = useState<'class6' | 'class9'>('class6');
  const [targetDate, setTargetDate] = useState('2027-01-16');
  const [dailyHours, setDailyHours] = useState(2.5);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    const diff = new Date(`${targetDate}T11:30:00+05:30`).getTime() - Date.now();
    setDaysLeft(Math.max(0, Math.ceil(diff / 86400000)));
  }, [targetDate]);

  const pattern =
    JNVST_EXAM_PATTERNS.find((p) => p.id === classTab) ?? JNVST_EXAM_PATTERNS[0];

  const totalDailyMins = Math.round(dailyHours * 60);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Class Selector + Blueprint */}
      <section className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="panel-title">{isHi ? pattern.titleHi : pattern.titleEn}</h2>
            <p className="panel-desc">
              {pattern.totalQuestions} {isHi ? 'प्रश्न' : 'Questions'} · {pattern.totalMarks}{' '}
              {isHi ? 'अंक' : 'Marks'} · {pattern.durationMinutes} {isHi ? 'मिनट' : 'Minutes'} ·{' '}
              {isHi ? pattern.negativeMarkingHi : pattern.negativeMarkingEn}
            </p>
          </div>
          <div role="tablist" style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              role="tab"
              aria-selected={classTab === 'class6'}
              onClick={() => setClassTab('class6')}
              className={`btn btn-sm ${classTab === 'class6' ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? 'कक्षा 6' : 'Class 6'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={classTab === 'class9'}
              onClick={() => setClassTab('class9')}
              className={`btn btn-sm ${classTab === 'class9' ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? 'कक्षा 9' : 'Class 9'}
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="modal-info-box">
            <span>{isHi ? 'कुल प्रश्न' : 'Total Questions'}</span>
            <strong>{pattern.totalQuestions}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'कुल अंक' : 'Total Marks'}</span>
            <strong>{pattern.totalMarks}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'अवधि' : 'Duration'}</span>
            <strong>
              {pattern.durationMinutes} {isHi ? 'मिनट' : 'mins'}
            </strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'नेगेटिव मार्किंग' : 'Negative Marking'}</span>
            <strong style={{ color: 'var(--verified)' }}>
              {isHi ? 'कोई नहीं' : 'None (0)'}
            </strong>
          </div>
        </div>

        {/* Subject Weightage Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--text-subtle)' }}>
            {isHi ? 'विषयवार अंक भार' : 'Subject-Wise Weightage'}
          </h3>
          {pattern.sections.map((sec) => {
            const pct = Math.round((sec.marks / pattern.totalMarks) * 100);
            return (
              <div key={sec.subjectEn} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <strong>{isHi ? sec.subjectHi : sec.subjectEn}</strong>
                  <span style={{ color: 'var(--cyan-text)', fontWeight: 700 }}>
                    {sec.questions}Q · {sec.marks}M ({pct}%)
                  </span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: 10,
                    borderRadius: 999,
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, var(--cyan), var(--amber))'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/resources" className="btn btn-ghost btn-sm">
            <BookOpen size={14} />
            {isHi ? 'पूर्ण पाठ्यक्रम व PYQ →' : 'Full Syllabus & Official PYQs →'}
          </Link>
          <Link href="/tracker" className="btn btn-ghost btn-sm">
            <Calendar size={14} />
            {isHi ? 'पात्रता व दस्तावेज़ →' : 'DOB Eligibility & Docs →'}
          </Link>
        </div>
      </section>

      {/* Interactive Daily Study Planner */}
      <section className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="panel-title">
              <Clock size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
              {isHi ? 'दैनिक अध्ययन प्लानर और काउंटडाउन' : 'Daily Study Planner & Countdown'}
            </h2>
            <p className="panel-desc">
              {isHi
                ? 'लक्ष्य परीक्षा तिथि और दैनिक समय चुनें — स्वतः विषयवार मिनट विभाजन पाएँ।'
                : 'Choose your target exam date and daily study hours to get a balanced minute-by-minute split.'}
            </p>
          </div>
          <span className="badge badge-amber">
            {daysLeft ?? '--'} {isHi ? 'दिन शेष' : 'days left'}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="planner-date" className="field-label">
              {isHi ? 'लक्ष्य परीक्षा तिथि' : 'Target Exam Date'}
            </label>
            <input
              id="planner-date"
              type="date"
              className="control-input"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="planner-hrs" className="field-label">
              {isHi ? `दैनिक अध्ययन समय (${dailyHours} घंटे)` : `Daily Study Time (${dailyHours} hrs)`}
            </label>
            <input
              id="planner-hrs"
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={dailyHours}
              onChange={(e) => setDailyHours(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--cyan)' }}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {pattern.sections.map((sec) => {
            const mins = Math.round((sec.marks / pattern.totalMarks) * totalDailyMins);
            return (
              <div key={sec.subjectEn} className="modal-info-box">
                <span>{isHi ? sec.subjectHi : sec.subjectEn}</span>
                <strong style={{ color: 'var(--cyan-text)' }}>
                  {mins} {isHi ? 'मिनट / दिन' : 'mins / day'}
                </strong>
              </div>
            );
          })}
        </div>
      </section>

      {/* Prep Tips */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <Lightbulb size={18} style={{ color: 'var(--amber-text)' }} />
          <h2 className="text-xl font-bold">
            {isHi ? 'स्मार्ट तैयारी रणनीति' : 'Smart Prep Strategy'}
          </h2>
        </div>
        <div className="updates-grid">
          {JNVST_PREP_TIPS.map((tip) => (
            <article key={tip.id} className="panel-card glass">
              <span className="badge badge-amber w-fit">{isHi ? 'रणनीति' : 'Strategy'}</span>
              <h3 className="text-base font-bold">{isHi ? tip.titleHi : tip.titleEn}</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {isHi ? tip.descHi : tip.descEn}
              </p>
            </article>
          ))}
        </div>
      </section>

      <NvsRegionsStrip />
    </div>
  );
}
