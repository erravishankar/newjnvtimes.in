'use client';

import { useEffect, useState } from 'react';

const CHECK_KEY = 'jnvtimes-next-checklist-v1';
const DOCS = [
  'Printed Admit Card (Signed)',
  'Date of Birth Certificate',
  'District Residence Proof',
  'Headmaster Study Certificate',
  'Rural Study Certificate (if applicable)',
  'Category / EWS / Divyang Certificate'
];

export default function TrackerPage() {
  const [now, setNow] = useState<number | null>(null);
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
        ? { kind: 'eligible', text: `Eligible for Class ${targetCls} (within ${min} to ${max}).` }
        : { kind: 'ineligible', text: `Outside standard Class ${targetCls} DOB window (${min} to ${max}).` }
    );
  };

  const bias: Record<string, number> = { Lucknow: 2, Jaipur: 2, Patna: 1, Chandigarh: 1, Bhopal: 0, Pune: 0, Hyderabad: -1, Shillong: -3 };
  const base: Record<string, number> = { General: 86, OBC: 82, SC: 76, ST: 71 };
  const est = Math.min(97, Math.max(60, base[cat] + (bias[region] ?? 0) + (area === 'Urban' ? 3 : 0)));

  const toggleDoc = (doc: string) => {
    const next = { ...checked, [doc]: !checked[doc] };
    setChecked(next);
    try { localStorage.setItem(CHECK_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  return (
    <main className="page-shell">
      <div className="container flex flex-col gap-6">
        <header className="page-hero">
          <span className="badge badge-new w-fit">Session 2027–28</span>
          <h1 className="page-title">JNVST Exam <span className="text-gradient">Tracker</span></h1>
        </header>

        {/* Hydration-safe Countdown */}
        <section className="panel-card glass">
          <h2 className="panel-title">JNVST Class 6 (Phase-I) Countdown</h2>
          <div className="grid grid-cols-4 gap-3 text-center">
            {[['Days', now ? days : '--'], ['Hrs', now ? hrs : '--'], ['Min', now ? mins : '--'], ['Sec', now ? secs : '--']].map(([u, v]) => (
              <div key={String(u)} className="modal-info-box">
                <strong className="text-2xl font-mono" style={{ color: 'var(--cyan-text)' }}>{String(v)}</strong>
                <span>{u}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="panel-card glass">
            <h2 className="panel-title">DOB Eligibility Calculator</h2>
            <form onSubmit={checkEligibility} className="flex flex-col gap-3">
              <select className="control-select" value={targetCls} onChange={(e) => setTargetCls(e.target.value as '6' | '9' | '11')}>
                <option value="6">Class 6 (JNVST)</option>
                <option value="9">Class 9 (Lateral Entry)</option>
                <option value="11">Class 11 (Lateral Entry)</option>
              </select>
              <input type="date" className="control-input" value={dob} onChange={(e) => setDob(e.target.value)} required />
              <button type="submit" className="btn btn-primary">Check Eligibility</button>
            </form>
            {eligMsg ? <div className={`eligibility-result ${eligMsg.kind}`}>{eligMsg.text}</div> : null}
          </section>

          <section className="panel-card glass">
            <h2 className="panel-title">Expected Cutoff Estimator (Unofficial)</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <select className="control-select" value={region} onChange={(e) => setRegion(e.target.value)}>
                {Object.keys(bias).map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <select className="control-select" value={cat} onChange={(e) => setCat(e.target.value)}>
                {['General', 'OBC', 'SC', 'ST'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select className="control-select" value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="Rural">Rural</option>
                <option value="Urban">Urban</option>
              </select>
            </div>
            <div className="eligibility-result verify">
              <strong className="text-xl" style={{ color: 'var(--amber-text)' }}>{est - 3} – {est + 3} / 100 marks</strong>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Unofficial trend estimate based on past cycles.</span>
            </div>
          </section>
        </div>

        <section className="panel-card glass">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="panel-title">Document Checklist</h2>
            <button type="button" className="btn btn-ghost btn-sm no-print" onClick={() => window.print()}>Print / Save PDF</button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {DOCS.map((d) => (
              <label key={d} className="modal-info-box flex cursor-pointer items-center gap-3">
                <input type="checkbox" checked={Boolean(checked[d])} onChange={() => toggleDoc(d)} />
                <strong className={checked[d] ? 'line-through opacity-75' : ''}>{d}</strong>
              </label>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
