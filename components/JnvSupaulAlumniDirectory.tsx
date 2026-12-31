'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, GraduationCap, MessageSquare, Send, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import type { PublicAlumniCard } from '../types/alumni';

interface JnvSupaulAlumniDirectoryProps {
  alumni: PublicAlumniCard[];
}

export function JnvSupaulAlumniDirectory({ alumni }: JnvSupaulAlumniDirectoryProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [batchFilter, setBatchFilter] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [openMentorId, setOpenMentorId] = useState<string | null>(null);
  const [studentName, setStudentName] = useState('');
  const [targetExamOrGoal, setTargetExamOrGoal] = useState('');
  const [question, setQuestion] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const batchYears = useMemo(() => {
    const years = Array.from(new Set(alumni.map((a) => a.batchYear))).sort((a, b) => b - a);
    return years;
  }, [alumni]);

  const filtered = useMemo(() => {
    return alumni.filter((a) => {
      if (verifiedOnly && !a.verified) return false;
      if (batchFilter !== 'all' && String(a.batchYear) !== batchFilter) return false;
      return true;
    });
  }, [alumni, batchFilter, verifiedOnly]);

  const handleSubmitRequest = async (e: React.FormEvent, alumniId: string) => {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');
    try {
      const res = await fetch('/api/mentorship', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alumniId,
          studentName,
          targetExamOrGoal,
          question
        })
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus('error');
        setFeedback(
          data.error ||
            (isHi ? 'अनुरोध भेजा नहीं जा सका।' : 'Could not submit mentorship request.')
        );
        return;
      }
      setStatus('sent');
      setFeedback(
        isHi
          ? 'अनुरोध समीक्षा हेतु सहेजा गया (pending_review)। किसी भी निजी संपर्क को सार्वजनिक नहीं किया जाता।'
          : 'Request queued as pending_review. No private contact details are exposed.'
      );
      setStudentName('');
      setTargetExamOrGoal('');
      setQuestion('');
    } catch {
      setStatus('error');
      setFeedback(isHi ? 'नेटवर्क त्रुटि — कृपया पुनः प्रयास करें।' : 'Network error — please try again.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-semibold" htmlFor="supaul-batch-select" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'बैच वर्ष' : 'Batch'}
          </label>
          <select
            id="supaul-batch-select"
            aria-label={isHi ? 'बैच वर्ष चुनें' : 'Select batch year'}
            className="control-select"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            style={{ width: 'auto', minWidth: 140 }}
          >
            <option value="all">{isHi ? 'सभी बैच' : 'All Batches'}</option>
            {batchYears.map((yr) => (
              <option key={yr} value={String(yr)}>
                {yr}
              </option>
            ))}
          </select>

          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-medium" style={{ borderColor: 'var(--border)' }}>
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              aria-label={isHi ? 'केवल सत्यापित पूर्व छात्र दिखाएँ' : 'Show verified alumni only'}
              className="h-4 w-4 accent-cyan-400"
            />
            <span>{isHi ? 'केवल सत्यापित' : 'Verified only'}</span>
          </label>
        </div>

        <Link
          href="/e-jnv?school=bihar-supaul&tab=alumni"
          className="btn btn-primary btn-sm min-h-[44px]"
        >
          <Sparkles size={14} /> {isHi ? 'नवो से तुरंत पूछें' : 'Ask e-JNV Tutor'}
        </Link>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div
          className="rounded-xl p-6 text-center text-sm"
          style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
        >
          <p style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? 'वर्तमान फ़िल्टर से कोई सत्यापित पूर्व छात्र प्रोफ़ाइल मेल नहीं खाती।'
              : 'No profiles match the active filter yet. Verified alumni profiles appear here after opt-in review.'}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Link href="/contribute" className="btn btn-primary btn-sm">
              {isHi ? 'अपना बैच प्रोफ़ाइल भेजें' : 'Submit Alumni Profile'}
            </Link>
            <Link href="/e-jnv?school=bihar-supaul&tab=alumni" className="btn btn-ghost btn-sm">
              <Sparkles size={13} /> {isHi ? 'नवो से तैयारी प्रश्न पूछें' : 'Ask e-JNV Tutor'}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((person) => {
            const formOpen = openMentorId === person.id;
            return (
              <article
                key={person.id}
                className="flex flex-col gap-2.5 rounded-xl p-4"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.025)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                    <GraduationCap size={16} style={{ color: 'var(--cyan-text)' }} />
                    {person.name}
                  </span>
                  <span className={`badge ${person.verified ? 'badge-verified' : 'badge-amber'} text-[10px]`}>
                    {person.verified
                      ? isHi ? 'सत्यापित पूर्व छात्र' : 'Verified Alumni'
                      : isHi ? 'सत्यापन लंबित' : 'Pending Verification'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="badge badge-neutral">Batch {person.batchYear}</span>
                  <span className="badge badge-neutral">{person.domain}</span>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {person.roleSummary}
                </p>

                {person.mentorshipOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMentorId(formOpen ? null : person.id);
                      setStatus('idle');
                      setFeedback('');
                    }}
                    className="btn btn-ghost btn-sm w-fit min-h-[44px]"
                  >
                    <MessageSquare size={13} />
                    {formOpen
                      ? isHi ? 'फ़ॉर्म बंद करें' : 'Close Request Form'
                      : isHi ? 'मेंटरशिप अनुरोध भेजें' : 'Request Mentorship'}
                  </button>
                )}

                {formOpen && (
                  <form
                    onSubmit={(e) => handleSubmitRequest(e, person.id)}
                    className="mt-1 flex flex-col gap-2 rounded-xl p-3"
                    style={{ border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}
                  >
                    <input
                      type="text"
                      required
                      aria-label={isHi ? 'छात्र का नाम' : 'Student name'}
                      placeholder={isHi ? 'आपका नाम (फ़ोन/ईमेल नहीं)' : 'Your name (no phone/email)'}
                      className="control-input"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                    />
                    <input
                      type="text"
                      required
                      aria-label={isHi ? 'लक्षित परीक्षा या करियर लक्ष्य' : 'Target exam or goal'}
                      placeholder={isHi ? 'लक्ष्य (उदा. JNVST 6, JEE, NEET, UPSC)' : 'Goal (e.g. JNVST 6, JEE, NEET, UPSC)'}
                      className="control-input"
                      value={targetExamOrGoal}
                      onChange={(e) => setTargetExamOrGoal(e.target.value)}
                    />
                    <textarea
                      required
                      rows={3}
                      aria-label={isHi ? 'आपका प्रश्न' : 'Your mentorship question'}
                      placeholder={isHi ? 'अपना प्रश्न लिखें (फ़ोन, ईमेल या ID न लिखें)' : 'Your question (do not include phone, email, or ID digits)'}
                      className="control-input"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="submit"
                        disabled={status === 'submitting'}
                        className="btn btn-primary btn-sm min-h-[44px]"
                      >
                        <Send size={13} />
                        {status === 'submitting'
                          ? isHi ? 'भेजा जा रहा है...' : 'Sending...'
                          : isHi ? 'समीक्षा हेतु भेजें' : 'Submit Request'}
                      </button>
                      {status === 'sent' && (
                        <span className="inline-flex items-center gap-1 text-xs" style={{ color: '#10b981' }}>
                          <CheckCircle2 size={13} /> {feedback}
                        </span>
                      )}
                      {status === 'error' && (
                        <span className="text-xs" style={{ color: '#ef4444' }}>
                          {feedback}
                        </span>
                      )}
                    </div>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
