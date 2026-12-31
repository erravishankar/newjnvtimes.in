'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { CheckCircle2, FilePlus2, Lock } from 'lucide-react';
import { submitTeacherResourceAction } from '../app/teacher/actions';
import {
  TEACHER_EXAM_CATEGORIES,
  TEACHER_RESOURCE_TYPES,
  TEACHER_SUBJECTS
} from '../data/teacherResources';

interface TeacherResourceFormProps {
  isSignedIn: boolean;
}

export function TeacherResourceForm({ isSignedIn }: TeacherResourceFormProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<string>(TEACHER_SUBJECTS[0]);
  const [examCategory, setExamCategory] = useState<string>(TEACHER_EXAM_CATEGORIES[0]);
  const [resourceType, setResourceType] = useState<string>(TEACHER_RESOURCE_TYPES[0]);
  const [resourceUrl, setResourceUrl] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [schoolOrAffiliation, setSchoolOrAffiliation] = useState('');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isSignedIn) {
    return (
      <section id="submit-resource" className="panel-card glass items-center text-center py-8">
        <Lock size={26} style={{ color: '#F59E0B' }} />
        <h2 className="text-lg font-bold">Submit Teacher Resource or Notes</h2>
        <p className="text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
          Sign in to share curated lesson plans, question banks, and HTTPS Drive/PDF links. Author email and phone are never published.
        </p>
        <Link href="/login?next=/teacher" className="btn btn-primary min-h-[44px]">
          Sign In to Submit Resource
        </Link>
      </section>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await submitTeacherResourceAction({
        title,
        subject,
        examCategory,
        resourceType,
        resourceUrl,
        teacherName,
        schoolOrAffiliation,
        description
      });
      if (!res.ok) {
        setFeedback({ ok: false, text: `Submission error: ${res.reason} (HTTP ${res.httpStatus})` });
        return;
      }
      setFeedback({
        ok: true,
        text: `Resource queued (${res.resourceId}) with status: pending. It will appear publicly on /teacher after admin approval.`
      });
      setTitle('');
      setResourceUrl('');
      setDescription('');
    });
  };

  return (
    <form id="submit-resource" onSubmit={handleSubmit} className="panel-card glass" style={{ gap: 14 }}>
      <h2 className="text-base font-bold inline-flex items-center gap-2">
        <FilePlus2 size={16} style={{ color: '#F59E0B' }} />
        Submit Teacher Resource / Notes (Admin Moderated)
      </h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="field sm:col-span-2">
          <label className="field-label" htmlFor="tr-title">Resource Title (max 120 chars)</label>
          <input
            id="tr-title"
            type="text"
            required
            minLength={3}
            maxLength={120}
            className="control-input min-h-[44px]"
            placeholder="e.g., JNVST Class 6 Mental Ability 50-Question Practice Sheet"
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 120))}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="tr-subject">Subject</label>
          <select
            id="tr-subject"
            className="control-input min-h-[44px]"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            {TEACHER_SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="tr-cat">Exam Category</label>
          <select
            id="tr-cat"
            className="control-input min-h-[44px]"
            value={examCategory}
            onChange={(e) => setExamCategory(e.target.value)}
          >
            {TEACHER_EXAM_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="tr-type">Resource Type</label>
          <select
            id="tr-type"
            className="control-input min-h-[44px]"
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value)}
          >
            {TEACHER_RESOURCE_TYPES.map((rt) => (
              <option key={rt} value={rt}>{rt}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="tr-url">Resource URL (HTTPS Drive / PDF / Docs)</label>
          <input
            id="tr-url"
            type="url"
            required
            className="control-input min-h-[44px]"
            placeholder="https://drive.google.com/..."
            value={resourceUrl}
            onChange={(e) => setResourceUrl(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="tr-name">Teacher Name</label>
          <input
            id="tr-name"
            type="text"
            required
            className="control-input min-h-[44px]"
            placeholder="e.g., R. K. Verma (TGT Maths)"
            value={teacherName}
            onChange={(e) => setTeacherName(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="tr-aff">School / Affiliation (optional)</label>
          <input
            id="tr-aff"
            type="text"
            className="control-input min-h-[44px]"
            placeholder="e.g., JNV Supaul / Independent Educator"
            value={schoolOrAffiliation}
            onChange={(e) => setSchoolOrAffiliation(e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="tr-desc">
          Description ({description.length}/400 chars)
        </label>
        <textarea
          id="tr-desc"
          required
          minLength={10}
          maxLength={400}
          className="control-textarea"
          placeholder="Brief overview of topics covered, target class, and how students should use this material…"
          value={description}
          onChange={(e) => setDescription(e.target.value.slice(0, 400))}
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
        {isPending ? 'Submitting…' : 'Submit for Review'}
      </button>
    </form>
  );
}
