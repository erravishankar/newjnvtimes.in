'use client';

import { useState } from 'react';
import { submitEntry, type SubmissionDoc } from '../../lib/firestore';

export default function ContributePage() {
  const [name, setName] = useState('');
  const [role, setRole] = useState<SubmissionDoc['role']>('Student');
  const [schoolName, setSchoolName] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setStatus('');
    if (name.trim().length < 2 || title.trim().length < 5 || message.trim().length < 15) {
      setError('Please complete all fields (message min 15 chars).');
      return;
    }
    try {
      const created = await submitEntry({ name, role, schoolName, title, message, type: 'campus' });
      setName(''); setSchoolName(''); setTitle(''); setMessage('');
      setStatus(`Submitted! Reference ID: ${created.id} (status: "${created.status}")`);
    } catch {
      setError('Unable to submit right now. Please try again.');
    }
  };

  return (
    <main className="page-shell">
      <div className="container max-w-2xl">
        <header className="page-hero">
          <span className="badge badge-new w-fit">Firestore: submissions</span>
          <h1 className="page-title">Submit <span className="text-gradient">Campus News</span></h1>
        </header>
        <form onSubmit={handleSubmit} className="panel-card glass">
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="control-input" required placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} />
            <select className="control-select" value={role} onChange={(e) => setRole(e.target.value as SubmissionDoc['role'])}>
              {['Student', 'Alumni', 'Teacher', 'Parent / Aspirant'].map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <input className="control-input" required placeholder="JNV School Name & State" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} />
          <input className="control-input" required placeholder="Headline / Notice Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className="control-textarea" required placeholder="Details…" value={message} onChange={(e) => setMessage(e.target.value)} />
          <button type="submit" className="btn btn-primary">Submit for Review</button>
          {error ? <p className="form-status err">{error}</p> : null}
          {status ? <p className="form-status ok">{status}</p> : null}
        </form>
      </div>
    </main>
  );
}
