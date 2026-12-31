'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { CheckCircle2, Lock, UserPlus } from 'lucide-react';
import { submitAlumniProfileAction } from '../app/alumni/actions';

const TOPIC_OPTIONS = [
  'JNVST',
  'JEE/NEET',
  'SSC/Railways',
  'UPSC',
  'Career/Coding'
] as const;

export interface AlumniOwnStatus {
  status: 'pending' | 'approved' | 'rejected';
  fullName?: string;
}

interface AlumniRegistrationFormProps {
  isSignedIn: boolean;
  initialOwnStatus?: AlumniOwnStatus | null;
}

export function AlumniRegistrationForm({
  isSignedIn,
  initialOwnStatus = null
}: AlumniRegistrationFormProps) {
  const [ownStatus, setOwnStatus] = useState<AlumniOwnStatus | null>(initialOwnStatus);
  const [fullName, setFullName] = useState(initialOwnStatus?.fullName || '');
  const [jnvName, setJnvName] = useState('');
  const [passoutYear, setPassoutYear] = useState('2016');
  const [currentRole, setCurrentRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [city, setCity] = useState('');
  const [mentorshipAvailable, setMentorshipAvailable] = useState(true);
  const [mentorshipTopics, setMentorshipTopics] = useState<string[]>(['JNVST']);
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [shortBio, setShortBio] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isSignedIn) {
    return (
      <section id="register" className="panel-card glass items-center text-center py-8">
        <Lock size={26} style={{ color: 'var(--cyan-text)' }} />
        <h2 className="text-lg font-bold">Alumni Registration &amp; Mentorship Signup</h2>
        <p className="text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
          Sign in to register your JNV alumni profile and volunteer for student mentorship. Email and phone details are never published publicly.
        </p>
        <Link href="/login?next=/alumni" className="btn btn-primary min-h-[44px]">
          Sign In to Register
        </Link>
      </section>
    );
  }

  const toggleTopic = (topic: string) => {
    setMentorshipTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await submitAlumniProfileAction({
        fullName,
        jnvName,
        passoutYear: Number(passoutYear),
        currentRole,
        organization,
        city,
        mentorshipAvailable,
        mentorshipTopics,
        linkedinUrl,
        shortBio
      });
      if (!res.ok) {
        setFeedback({ ok: false, text: `Submission error: ${res.reason} (HTTP ${res.httpStatus})` });
        return;
      }
      setOwnStatus({ status: 'pending', fullName });
      setFeedback({
        ok: true,
        text: 'Profile submitted for admin review (status: pending). It will appear publicly once approved.'
      });
    });
  };

  return (
    <form id="register" onSubmit={handleSubmit} className="panel-card glass" style={{ gap: 14 }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold inline-flex items-center gap-2">
          <UserPlus size={16} style={{ color: 'var(--cyan-text)' }} />
          Alumni Registration &amp; Mentorship Form
        </h2>
        {ownStatus && (
          <span
            className={`badge uppercase text-[10px] ${
              ownStatus.status === 'approved'
                ? 'badge-verified'
                : ownStatus.status === 'rejected'
                  ? 'badge-neutral'
                  : 'badge-amber'
            }`}
          >
            Profile Status: {ownStatus.status}
          </span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="field">
          <label className="field-label" htmlFor="alu-name">Full Name</label>
          <input
            id="alu-name"
            type="text"
            required
            className="control-input min-h-[44px]"
            placeholder="e.g., Priya Sharma"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="alu-jnv">JNV School / District</label>
          <input
            id="alu-jnv"
            type="text"
            required
            className="control-input min-h-[44px]"
            placeholder="e.g., JNV Supaul, Bihar"
            value={jnvName}
            onChange={(e) => setJnvName(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="alu-year">Passout Year</label>
          <input
            id="alu-year"
            type="number"
            min={1986}
            max={2030}
            required
            className="control-input min-h-[44px]"
            value={passoutYear}
            onChange={(e) => setPassoutYear(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="alu-role">Current Role</label>
          <input
            id="alu-role"
            type="text"
            required
            className="control-input min-h-[44px]"
            placeholder="e.g., Software Engineer, IAS, Doctor, Teacher"
            value={currentRole}
            onChange={(e) => setCurrentRole(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="alu-org">Organization (optional)</label>
          <input
            id="alu-org"
            type="text"
            className="control-input min-h-[44px]"
            placeholder="e.g., AIIMS, Ministry of Finance, ISRO"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="alu-city">City</label>
          <input
            id="alu-city"
            type="text"
            required
            className="control-input min-h-[44px]"
            placeholder="e.g., Bengaluru / Patna"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="alu-linkedin">LinkedIn URL (optional, must start with https://)</label>
        <input
          id="alu-linkedin"
          type="url"
          className="control-input min-h-[44px]"
          placeholder="https://www.linkedin.com/in/..."
          value={linkedinUrl}
          onChange={(e) => setLinkedinUrl(e.target.value)}
        />
      </div>

      <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
        <input
          type="checkbox"
          checked={mentorshipAvailable}
          onChange={(e) => setMentorshipAvailable(e.target.checked)}
        />
        <span>Available for student mentorship</span>
      </label>

      {mentorshipAvailable && (
        <div className="field">
          <span className="field-label">Mentorship Topics (select any)</span>
          <div className="flex flex-wrap gap-2">
            {TOPIC_OPTIONS.map((topic) => {
              const selected = mentorshipTopics.includes(topic);
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => toggleTopic(topic)}
                  className={`btn btn-sm min-h-[44px] ${selected ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="field">
        <label className="field-label" htmlFor="alu-bio">
          Short Bio ({shortBio.length}/300 chars)
        </label>
        <textarea
          id="alu-bio"
          required
          minLength={10}
          maxLength={300}
          className="control-textarea"
          placeholder="Share your JNV batch journey and how you can help current students…"
          value={shortBio}
          onChange={(e) => setShortBio(e.target.value.slice(0, 300))}
        />
      </div>

      {feedback && (
        <p
          role="status"
          className="inline-flex items-center gap-1.5 text-xs"
          style={{ color: feedback.ok ? '#10b981' : '#f87171' }}
        >
          {feedback.ok && <CheckCircle2 size={14} />}
          {feedback.text}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="btn btn-primary btn-sm min-h-[44px] w-fit disabled:opacity-50"
      >
        {isPending ? 'Submitting…' : 'Submit Alumni Profile'}
      </button>
    </form>
  );
}
