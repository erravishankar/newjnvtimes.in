'use client';

import { useEffect, useMemo, useState } from 'react';
import { fetchAlumni, submitEntry, type AlumniDoc } from '../../lib/firestore';

export default function AlumniPage() {
  const [rows, setRows] = useState<AlumniDoc[]>([]);
  const [field, setField] = useState('All');
  const [region, setRegion] = useState('All');
  const [name, setName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetchAlumni().then(setRows);
  }, []);

  const filtered = useMemo(
    () => rows.filter((a) => (field === 'All' || a.field === field) && (region === 'All' || a.region === region)),
    [rows, field, region]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitEntry({ name, role: 'Alumni', schoolName, title, message, type: 'alumni' });
      setName(''); setSchoolName(''); setTitle(''); setMessage('');
      setStatus('Alumni profile submitted for review!');
    } catch {
      setStatus('Submission failed. Please try again.');
    }
  };

  return (
    <main className="page-shell">
      <div className="container flex flex-col gap-6">
        <header className="page-hero">
          <span className="badge badge-new w-fit">Alumni Network</span>
          <h1 className="page-title">Navodaya <span className="text-gradient">Alumni Directory</span></h1>
        </header>

        <div className="glass grid gap-3 p-4 sm:grid-cols-2">
          <select className="control-select" value={field} onChange={(e) => setField(e.target.value)}>
            {['All', 'Civil Services', 'Tech', 'Medicine', 'Academia', 'Entrepreneurship'].map((f) => (
              <option key={f} value={f}>{f === 'All' ? 'All Fields' : f}</option>
            ))}
          </select>
          <select className="control-select" value={region} onChange={(e) => setRegion(e.target.value)}>
            {['All', 'Patna', 'Lucknow', 'Bhopal', 'Chandigarh', 'Hyderabad', 'Jaipur', 'Pune', 'Shillong'].map((r) => (
              <option key={r} value={r}>{r === 'All' ? 'All 8 Regions' : r}</option>
            ))}
          </select>
        </div>

        <div className="schools-grid">
          {filtered.map((a) => (
            <article key={a.id} className="school-card glass glass-interactive">
              <div className="flex items-center justify-between gap-2">
                <h2 className="school-name">{a.name}</h2>
                <span className="badge badge-new">{a.field}</span>
              </div>
              <p className="school-loc">{a.role} · {a.homeJnv} ({a.region})</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{a.bio}</p>
              <span className="badge badge-amber w-fit">Batch {a.batchYear}</span>
            </article>
          ))}
        </div>

        <section className="panel-card glass mx-auto w-full max-w-2xl">
          <h2 className="panel-title">Submit Your Alumni Profile</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input className="control-input" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="control-input" required placeholder="Home JNV & Batch" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} />
            <input className="control-input" required placeholder="Current Role & Field" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea className="control-textarea" required placeholder="Short bio / mentorship note" value={message} onChange={(e) => setMessage(e.target.value)} />
            <button type="submit" className="btn btn-primary">Submit Alumni Profile</button>
            {status ? <p className="form-status ok">{status}</p> : null}
          </form>
        </section>
      </div>
    </main>
  );
}
