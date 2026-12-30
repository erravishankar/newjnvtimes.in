'use client';

import { useMemo, useState } from 'react';
import { BookOpenCheck, Check, Copy, Eye, EyeOff, Share2 } from 'lucide-react';
import { useLanguage } from '../../app/components/LanguageProvider';
import { JNVST_PYQ_QA, type JnvstPyqQA } from '../../data/jnvst-pyq-qa';

export function PrepPyqQaTab() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [cls, setCls] = useState<'All' | '6' | '9'>('All');
  const [year, setYear] = useState<string>('All');
  const [subject, setSubject] = useState<string>('All');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [revealAll, setRevealAll] = useState(false);
  const [copiedId, setCopiedId] = useState<string>('');

  const years = useMemo(
    () => Array.from(new Set(JNVST_PYQ_QA.map((q) => String(q.year)))).sort((a, b) => Number(b) - Number(a)),
    []
  );

  const subjects = useMemo(() => {
    const pool = cls === 'All' ? JNVST_PYQ_QA : JNVST_PYQ_QA.filter((q) => q.classLevel === cls);
    return Array.from(new Set(pool.map((q) => q.subject)));
  }, [cls]);

  const filtered = useMemo(() => {
    return JNVST_PYQ_QA.filter((q) => {
      if (cls !== 'All' && q.classLevel !== cls) return false;
      if (year !== 'All' && String(q.year) !== year) return false;
      if (subject !== 'All' && q.subject !== subject) return false;
      return true;
    });
  }, [cls, year, subject]);

  const toggleRevealAll = () => {
    const next = !revealAll;
    setRevealAll(next);
    const nextMap: Record<string, boolean> = {};
    for (const q of JNVST_PYQ_QA) nextMap[q.id] = next;
    setRevealedIds(nextMap);
  };

  const toggleOne = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const buildCardText = (q: JnvstPyqQA) => {
    const opts = (isHi ? q.optionsHi : q.optionsEn).join('\n');
    return isHi
      ? `📘 JNVST कक्षा ${q.classLevel} (${q.year}) · ${q.subjectHi}\n\nप्रश्न: ${q.questionHi}\n${opts}\n\n✅ उत्तर: ${q.answerLabel}) ${q.answerHi}\n💡 हल: ${q.solutionHi}\n\nऔर अभ्यास करें: https://jnvtimes.in/jnvst-prep`
      : `📘 JNVST Class ${q.classLevel} (${q.year}) · ${q.subject}\n\nQ: ${q.questionEn}\n${opts}\n\n✅ Answer: ${q.answerLabel}) ${q.answerEn}\n💡 Solution: ${q.solutionEn}\n\nPractice more: https://jnvtimes.in/jnvst-prep`;
  };

  const handleCopy = async (q: JnvstPyqQA) => {
    try {
      await navigator.clipboard.writeText(buildCardText(q));
      setCopiedId(q.id);
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <section className="glass flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="panel-title">
              <BookOpenCheck size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
              {isHi ? 'पिछले वर्ष के प्रश्न-उत्तर (PYQ Q&A)' : 'PYQ Q&A Solver'}
            </h2>
            <p className="panel-desc">
              {isHi
                ? 'कक्षा, वर्ष और विषय से फ़िल्टर करें — एक क्लिक में सभी उत्तर या एक-एक हल देखें।'
                : 'Filter by Class, Year, and Subject—toggle step-by-step solutions individually or reveal all at once.'}
            </p>
          </div>
          <button type="button" onClick={toggleRevealAll} className="btn btn-amber btn-sm">
            {revealAll ? <EyeOff size={14} /> : <Eye size={14} />}
            {revealAll
              ? isHi
                ? 'सभी उत्तर छिपाएँ'
                : 'Hide All Answers'
              : isHi
                ? 'सभी उत्तर देखें'
                : 'Reveal All Answers'}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <select
            className="control-select"
            value={cls}
            onChange={(e) => {
              setCls(e.target.value as 'All' | '6' | '9');
              setSubject('All');
            }}
          >
            <option value="All">{isHi ? 'सभी कक्षाएँ (6 व 9)' : 'All Classes (6 & 9)'}</option>
            <option value="6">{isHi ? 'कक्षा 6 (JNVST)' : 'Class 6 (JNVST)'}</option>
            <option value="9">{isHi ? 'कक्षा 9 (LEST)' : 'Class 9 (LEST)'}</option>
          </select>

          <select className="control-select" value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="All">{isHi ? 'सभी वर्ष' : 'All Years'}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select className="control-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="All">{isHi ? 'सभी विषय' : 'All Subjects'}</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {filtered.length ? (
          filtered.map((q, idx) => {
            const isOpen = Boolean(revealedIds[q.id]);
            const opts = isHi ? q.optionsHi : q.optionsEn;
            const shareMsg = buildCardText(q);

            return (
              <article key={q.id} className="panel-card glass" style={{ gap: 12 }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="badge badge-new">
                      Q{idx + 1} · {isHi ? `कक्षा ${q.classLevel}` : `Class ${q.classLevel}`}
                    </span>
                    <span className="badge badge-amber">{q.year}</span>
                    <span className="badge badge-neutral">
                      {isHi ? q.subjectHi : q.subject}
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-bold leading-snug">
                  {isHi ? q.questionHi : q.questionEn}
                </h3>

                <div className="grid gap-2 sm:grid-cols-2">
                  {opts.map((opt) => {
                    const isAns = opt.startsWith(`${q.answerLabel})`);
                    return (
                      <div
                        key={opt}
                        className="rounded-xl border px-3.5 py-2 text-sm font-medium"
                        style={{
                          borderColor: isOpen && isAns ? 'var(--verified-border)' : 'var(--border-subtle)',
                          background: isOpen && isAns ? 'var(--verified-soft)' : 'var(--bg-input)',
                          color: isOpen && isAns ? 'var(--verified)' : 'var(--text-primary)'
                        }}
                      >
                        {opt}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggleOne(q.id)}
                    className={`btn btn-sm ${isOpen ? 'btn-ghost' : 'btn-primary'}`}
                  >
                    {isOpen ? <EyeOff size={14} /> : <Eye size={14} />}
                    {isOpen
                      ? isHi
                        ? 'हल छिपाएँ'
                        : 'Hide Solution'
                      : isHi
                        ? 'उत्तर और हल देखें'
                        : 'Show Answer & Solution'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(q)}
                    className="btn btn-ghost btn-sm"
                  >
                    {copiedId === q.id ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === q.id
                      ? isHi
                        ? 'कॉपी हुआ'
                        : 'Copied'
                      : isHi
                        ? 'WhatsApp/TG कार्ड कॉपी'
                        : 'Copy Study Card'}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(shareMsg)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-sm"
                  >
                    <Share2 size={14} />
                    WhatsApp
                  </a>
                </div>

                {isOpen ? (
                  <div className="eligibility-result eligible">
                    <strong>
                      {isHi ? 'सही उत्तर:' : 'Answer:'} {q.answerLabel}) {isHi ? q.answerHi : q.answerEn}
                    </strong>
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      <strong>{isHi ? 'हल:' : 'Solution:'}</strong> {isHi ? q.solutionHi : q.solutionEn}
                    </span>
                  </div>
                ) : null}
              </article>
            );
          })
        ) : (
          <div className="empty-state">
            {isHi
              ? 'इस फ़िल्टर से कोई प्रश्न-उत्तर नहीं मिला।'
              : 'No PYQ Q&As matched your selected filters.'}
          </div>
        )}
      </div>
    </div>
  );
}
