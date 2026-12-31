'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { ExternalLink, MessageSquarePlus, Search, X } from 'lucide-react';
import { requestMentorshipAction } from '../app/alumni/mentorship-action';

export interface PublicAlumniProfile {
  profileId: string;
  fullName: string;
  jnvName: string;
  passoutYear: number;
  currentRole: string;
  organization: string;
  city: string;
  mentorshipAvailable: boolean;
  mentorshipTopics: string[];
  linkedinUrl: string;
  shortBio: string;
}

const TOPICS = ['All', 'JNVST', 'JEE/NEET', 'SSC/Railways', 'UPSC', 'Career/Coding'] as const;

interface AlumniApprovedDirectoryProps {
  profiles: PublicAlumniProfile[];
  isSignedIn: boolean;
}

export function AlumniApprovedDirectory({
  profiles,
  isSignedIn
}: AlumniApprovedDirectoryProps) {
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');
  const [batchFilter, setBatchFilter] = useState('All');
  const [activeMentor, setActiveMentor] = useState<PublicAlumniProfile | null>(null);
  const [reqTopic, setReqTopic] = useState('JNVST');
  const [reqMessage, setReqMessage] = useState('');
  const [reqFeedback, setReqFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const batches = useMemo(() => {
    const years = Array.from(new Set(profiles.map((p) => p.passoutYear).filter(Boolean))).sort(
      (a, b) => b - a
    );
    return ['All', ...years.map(String)];
  }, [profiles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (topicFilter !== 'All' && !p.mentorshipTopics.includes(topicFilter)) return false;
      if (batchFilter !== 'All' && String(p.passoutYear) !== batchFilter) return false;
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.jnvName.toLowerCase().includes(q) ||
        p.currentRole.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
      );
    });
  }, [profiles, search, topicFilter, batchFilter]);

  const handleOpenRequest = (profile: PublicAlumniProfile) => {
    setActiveMentor(profile);
    setReqTopic(profile.mentorshipTopics[0] || 'JNVST');
    setReqMessage('');
    setReqFeedback(null);
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMentor) return;
    setReqFeedback(null);
    startTransition(async () => {
      const res = await requestMentorshipAction({
        alumniUserId: activeMentor.profileId,
        topic: reqTopic,
        message: reqMessage
      });
      if (!res.ok) {
        setReqFeedback({ ok: false, text: `Request error: ${res.reason} (HTTP ${res.httpStatus})` });
        return;
      }
      setReqFeedback({
        ok: true,
        text: `Mentorship request (${res.requestId}) submitted with status: pending.`
      });
      setReqMessage('');
    });
  };

  if (profiles.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="panel-title">Verified Alumni Mentors &amp; Members</h2>
        <span className="badge badge-verified text-[10px]">
          {filtered.length} Approved
        </span>
      </div>

      {/* Search & Filters */}
      <div className="glass flex flex-col gap-3 p-4">
        <div className="relative">
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }}
          />
          <input
            type="search"
            aria-label="Search alumni mentors"
            placeholder="Search by name, JNV school, role, or city…"
            className="control-input min-h-[44px]"
            style={{ paddingLeft: 40 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopicFilter(t)}
              className={`btn btn-sm min-h-[40px] ${topicFilter === t ? 'btn-primary' : 'btn-ghost'}`}
            >
              {t}
            </button>
          ))}
          <select
            aria-label="Filter by Passout Batch"
            className="control-select min-h-[40px]"
            style={{ width: 'auto' }}
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
          >
            {batches.map((b) => (
              <option key={b} value={b}>
                {b === 'All' ? 'All Batches' : `Batch ${b}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Alumni Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <article key={p.profileId} className="panel-card glass justify-between">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <strong className="text-base block">{p.fullName}</strong>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {p.currentRole}
                    {p.organization ? ` · ${p.organization}` : ''}
                  </span>
                </div>
                <span className="badge badge-amber text-[10px]">Batch {p.passoutYear}</span>
              </div>
              <span className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                {p.jnvName} · {p.city}
              </span>
              <p className="text-xs leading-relaxed">{p.shortBio}</p>
              {p.mentorshipAvailable && p.mentorshipTopics.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {p.mentorshipTopics.map((t) => (
                    <span key={t} className="badge badge-new text-[10px]">{t}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              {p.mentorshipAvailable && (
                <button
                  type="button"
                  onClick={() => handleOpenRequest(p)}
                  className="btn btn-primary btn-sm min-h-[44px]"
                >
                  <MessageSquarePlus size={13} /> Request Mentorship
                </button>
              )}
              {p.linkedinUrl && (
                <a
                  href={p.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm min-h-[44px]"
                >
                  LinkedIn <ExternalLink size={12} />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Inline Mentorship Request Drawer/Box */}
      {activeMentor && (
        <section className="panel-card glass" style={{ borderColor: 'var(--border-glow)' }}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold">
              Request Mentorship from {activeMentor.fullName}
            </h3>
            <button
              type="button"
              onClick={() => setActiveMentor(null)}
              aria-label="Close mentorship request form"
              className="btn btn-ghost btn-sm"
            >
              <X size={14} />
            </button>
          </div>

          {!isSignedIn ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span style={{ color: 'var(--text-muted)' }}>
                Sign in to send a moderated mentorship request (zero personal email/phone shared).
              </span>
              <Link href="/login?next=/alumni" className="btn btn-primary btn-sm min-h-[44px]">
                Sign In to Request
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmitRequest} className="flex flex-col gap-3">
              <select
                aria-label="Mentorship topic"
                className="control-select min-h-[44px]"
                value={reqTopic}
                onChange={(e) => setReqTopic(e.target.value)}
              >
                {TOPICS.filter((t) => t !== 'All').map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <textarea
                required
                minLength={10}
                maxLength={400}
                className="control-textarea"
                placeholder="Write a concise question about exam strategy, hostel life, or career guidance (10–400 chars)…"
                value={reqMessage}
                onChange={(e) => setReqMessage(e.target.value.slice(0, 400))}
              />
              {reqFeedback && (
                <p
                  role="status"
                  className="text-xs"
                  style={{ color: reqFeedback.ok ? '#10b981' : '#f87171' }}
                >
                  {reqFeedback.text}
                </p>
              )}
              <button
                type="submit"
                disabled={isPending}
                className="btn btn-primary btn-sm min-h-[44px] w-fit"
              >
                {isPending ? 'Sending…' : 'Send Mentorship Request'}
              </button>
            </form>
          )}
        </section>
      )}
    </section>
  );
}
