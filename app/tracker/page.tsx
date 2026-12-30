'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, ClipboardCheck, Printer, ShieldCheck } from 'lucide-react';
import { JNV_EXAM_GUIDES, READINESS_CHECKLIST } from '../../data/jnv-guides';
import { useLanguage } from '../components/LanguageProvider';

const CHECK_KEY = 'jnvtimes-next-checklist-v2';

export default function TrackerPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [now, setNow] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'eligibility' | 'readiness'>('eligibility');
  const [targetCls, setTargetCls] = useState<'6' | '9' | '11'>('6');
  const [dob, setDob] = useState('');
  const [eligMsg, setEligMsg] = useState<{ kind: string; text: string } | null>(null);
  const [region, setRegion] = useState('Lucknow');
  const [cat, setCat] = useState('General');
  const [area, setArea] = useState('Rural');
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    try {
      const saved = localStorage.getItem(CHECK_KEY);
      if (saved) setChecked(JSON.parse(saved));
    } catch {
      // ignore
    }
    return () => clearInterval(id);
  }, []);

  const targetTime = new Date('2027-01-16T11:30:00+05:30').getTime();
  const diff = now ? Math.max(0, targetTime - now) : 0;
  const days = Math.floor(diff / 86400000);
  const hrs = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  const checkEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dob) return;
    const windows = {
      '6': ['2015-05-01', '2017-07-31'],
      '9': ['2012-05-01', '2014-07-31'],
      '11': ['2010-06-01', '2012-07-31']
    };
    const [min, max] = windows[targetCls];
    const t = new Date(`${dob}T00:00:00`).getTime();
    const ok = t >= new Date(`${min}T00:00:00`).getTime() && t <= new Date(`${max}T00:00:00`).getTime();
    setEligMsg(
      ok
        ? {
            kind: 'eligible',
            text: isHi
              ? `कक्षा ${targetCls} के लिए पात्र (मानक विंडो ${min} से ${max})। अंतिम पुष्टि navodaya.gov.in पर करें।`
              : `Eligible for Class ${targetCls} (within ${min} to ${max}). Always confirm against the annual prospectus.`
          }
        : {
            kind: 'ineligible',
            text: isHi
              ? `मानक कक्षा ${targetCls} जन्मतिथि विंडो (${min} से ${max}) से बाहर।`
              : `Outside standard Class ${targetCls} DOB window (${min} to ${max}).`
          }
    );
  };

  const bias: Record<string, number> = { Lucknow: 2, Jaipur: 2, Patna: 1, Chandigarh: 1, Bhopal: 0, Pune: 0, Hyderabad: -1, Shillong: -3 };
  const base: Record<string, number> = { General: 86, OBC: 82, SC: 76, ST: 71 };
  const est = Math.min(97, Math.max(60, base[cat] + (bias[region] ?? 0) + (area === 'Urban' ? 3 : 0)));

  const toggleDoc = (id: string) => {
    const next = { ...checked, [id]: !checked[id] };
    setChecked(next);
    try {
      localStorage.setItem(CHECK_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const completedCount = READINESS_CHECKLIST.filter((item) => checked[item.id]).length;
  const readinessPct = Math.round((completedCount / READINESS_CHECKLIST.length) * 100);
  const examDayItems = READINESS_CHECKLIST.filter((i) => i.category === 'exam-day');
  const documentItems = READINESS_CHECKLIST.filter((i) => i.category === 'documents');

  return (
    <main className="page-shell">
      <div className="container flex flex-col gap-6">
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">{isHi ? 'सत्र 2027–28' : 'Session 2027–28'}</span>
          <h1 className="page-title">
            {isHi ? (
              <>
                JNVST एग्ज़ाम <span className="text-gradient">ट्रैकर</span>
              </>
            ) : (
              <>
                JNVST Exam <span className="text-gradient">Tracker</span>
              </>
            )}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'लाइव काउंटडाउन, आयु पात्रता कैलकुलेटर, अनौपचारिक कटऑफ अनुमान और प्रिंट-फ्रेंडली परीक्षा दिवस एवं दस्तावेज़ चेकलिस्ट।'
              : 'Live countdown, DOB eligibility calculator, unofficial cutoff estimator, and interactive Exam Day & Document Readiness checklist.'}
          </p>
        </header>

        {/* Hydration-safe Countdown */}
        <section className="panel-card glass">
          <h2 className="panel-title">
            {isHi ? 'JNVST कक्षा 6 (फ़ेज़-I) काउंटडाउन' : 'JNVST Class 6 (Phase-I) Countdown'}
          </h2>
          <div className="grid grid-cols-4 gap-3 text-center">
            {[
              [isHi ? 'दिन' : 'Days', now ? days : '--'],
              [isHi ? 'घंटे' : 'Hrs', now ? hrs : '--'],
              [isHi ? 'मिनट' : 'Min', now ? mins : '--'],
              [isHi ? 'सेकंड' : 'Sec', now ? secs : '--']
            ].map(([u, v]) => (
              <div key={String(u)} className="modal-info-box">
                <strong className="font-mono text-2xl" style={{ color: 'var(--cyan-text)' }}>
                  {String(v)}
                </strong>
                <span>{u}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Tabs */}
        <div role="tablist" className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'eligibility'}
            className={`btn ${activeTab === 'eligibility' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('eligibility')}
          >
            <ShieldCheck size={16} />
            {isHi ? 'पात्रता व कटऑफ अनुमान' : 'Eligibility & Cutoff Estimator'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'readiness'}
            className={`btn ${activeTab === 'readiness' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('readiness')}
          >
            <ClipboardCheck size={16} />
            {isHi
              ? `परीक्षा दिवस व दस्तावेज़ तैयारी (${completedCount}/${READINESS_CHECKLIST.length})`
              : `Exam Day & Document Readiness (${completedCount}/${READINESS_CHECKLIST.length})`}
          </button>
        </div>

        {activeTab === 'eligibility' ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="panel-card glass">
              <h2 className="panel-title">
                {isHi ? 'जन्मतिथि पात्रता कैलकुलेटर' : 'DOB Eligibility Calculator'}
              </h2>
              <form onSubmit={checkEligibility} className="flex flex-col gap-3">
                <select
                  className="control-select"
                  value={targetCls}
                  onChange={(e) => setTargetCls(e.target.value as '6' | '9' | '11')}
                >
                  <option value="6">{isHi ? 'कक्षा 6 (JNVST)' : 'Class 6 (JNVST)'}</option>
                  <option value="9">{isHi ? 'कक्षा 9 (लेटरल एंट्री)' : 'Class 9 (Lateral Entry)'}</option>
                  <option value="11">{isHi ? 'कक्षा 11 (लेटरल एंट्री)' : 'Class 11 (Lateral Entry)'}</option>
                </select>
                <input
                  type="date"
                  className="control-input"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary">
                  {isHi ? 'पात्रता जांचें' : 'Check Eligibility'}
                </button>
              </form>
              {eligMsg ? <div className={`eligibility-result ${eligMsg.kind}`}>{eligMsg.text}</div> : null}
            </section>

            <section className="panel-card glass">
              <h2 className="panel-title">
                {isHi ? 'संभावित कटऑफ अनुमान (अनौपचारिक)' : 'Expected Cutoff Estimator (Unofficial)'}
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <select className="control-select" value={region} onChange={(e) => setRegion(e.target.value)}>
                  {Object.keys(bias).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <select className="control-select" value={cat} onChange={(e) => setCat(e.target.value)}>
                  {['General', 'OBC', 'SC', 'ST'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select className="control-select" value={area} onChange={(e) => setArea(e.target.value)}>
                  <option value="Rural">{isHi ? 'ग्रामीण (Rural)' : 'Rural'}</option>
                  <option value="Urban">{isHi ? 'शहरी (Urban)' : 'Urban'}</option>
                </select>
              </div>
              <div className="eligibility-result verify">
                <strong className="text-xl" style={{ color: 'var(--amber-text)' }}>
                  {est - 3} – {est + 3} / 100 {isHi ? 'अंक' : 'marks'}
                </strong>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {isHi
                    ? 'पिछले वर्षों के रुझानों पर आधारित अनौपचारिक मार्गदर्शन।'
                    : 'Unofficial trend estimate based on past cycles — not official NVS cutoff data.'}
                </span>
              </div>
            </section>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Readiness Progress */}
            <section className="panel-card glass">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="panel-title">
                    {isHi ? 'आपकी तैयारी प्रगति' : 'Your Readiness Progress'}
                  </h2>
                  <p className="panel-desc">
                    {isHi
                      ? 'यह चेकलिस्ट आपके ब्राउज़र में सुरक्षित रहती है (लॉगिन आवश्यक नहीं)।'
                      : 'Saved locally in your browser — no login required.'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="badge badge-verified">
                    <CheckCircle2 size={13} /> {readinessPct}%
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm no-print"
                    onClick={() => window.print()}
                  >
                    <Printer size={14} />
                    {isHi ? 'प्रिंट / PDF' : 'Print / PDF'}
                  </button>
                </div>
              </div>
              <div
                role="progressbar"
                aria-valuenow={readinessPct}
                aria-valuemin={0}
                aria-valuemax={100}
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
                    width: `${readinessPct}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--cyan), var(--verified))',
                    transition: 'width 240ms ease'
                  }}
                />
              </div>

              <h3 className="font-bold" style={{ fontSize: '0.96rem', marginTop: 4 }}>
                {isHi ? '1. परीक्षा दिवस आवश्यक जाँच' : '1. Exam Day Essentials'}
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {examDayItems.map((item) => (
                  <label key={item.id} className="modal-info-box flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      style={{ marginTop: 4 }}
                      checked={Boolean(checked[item.id])}
                      onChange={() => toggleDoc(item.id)}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <strong className={checked[item.id] ? 'line-through opacity-75' : ''}>
                        {isHi ? item.labelHi : item.labelEn}
                      </strong>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'none' }}>
                        {isHi ? item.noteHi : item.noteEn}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              <h3 className="font-bold" style={{ fontSize: '0.96rem', marginTop: 6 }}>
                {isHi ? '2. प्रवेश सत्यापन दस्तावेज़' : '2. Admission Verification Documents'}
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {documentItems.map((item) => (
                  <label key={item.id} className="modal-info-box flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      style={{ marginTop: 4 }}
                      checked={Boolean(checked[item.id])}
                      onChange={() => toggleDoc(item.id)}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <strong className={checked[item.id] ? 'line-through opacity-75' : ''}>
                        {isHi ? item.labelHi : item.labelEn}
                      </strong>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'none' }}>
                        {isHi ? item.noteHi : item.noteEn}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </section>

            {/* Quick Syllabus Snapshot */}
            <section className="panel-card glass">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="panel-title">
                  <BookOpen size={18} style={{ display: 'inline', marginRight: 6 }} />
                  {isHi ? 'त्वरित परीक्षा पैटर्न झलक' : 'Quick Exam Pattern Snapshot'}
                </h2>
                <Link href="/resources" className="btn btn-ghost btn-sm no-print">
                  {isHi ? 'पूर्ण पाठ्यक्रम देखें →' : 'Full Syllabus & NCERT Links →'}
                </Link>
              </div>
              <div className="updates-grid">
                {JNV_EXAM_GUIDES.map((g) => (
                  <div key={g.id} className="modal-info-box" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span className="badge badge-new" style={{ width: 'fit-content' }}>
                      {isHi ? g.badgeHi : g.badgeEn}
                    </span>
                    <strong>{isHi ? g.titleHi : g.titleEn}</strong>
                    <span style={{ textTransform: 'none', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {g.totalQuestions
                        ? `${g.totalQuestions} Q · ${g.totalMarks} Marks · ${isHi ? g.durationLabelHi : g.durationLabelEn}`
                        : isHi
                          ? g.durationLabelHi
                          : g.durationLabelEn}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
