'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, FileSpreadsheet, Play, Plus, Printer, Trash2, Upload } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

interface McqItem {
  id: string;
  question: string;
  options: [string, string, string, string];
  answerIdx: number;
}

const SAMPLE_QUESTIONS: McqItem[] = [
  { id: 'q1', question: 'What is the LCM of 12, 18, and 24?', options: ['36', '48', '72', '144'], answerIdx: 2 },
  { id: 'q2', question: 'Which constitutional amendment introduced Fundamental Duties in India?', options: ['42nd Amendment', '44th Amendment', '73rd Amendment', '86th Amendment'], answerIdx: 0 }
];

function parseBulkMcqs(raw: string): McqItem[] {
  const blocks = raw.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const parsed: McqItem[] = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const qLine = lines.find((l) => /^Q[:.\s]/i.test(l)) || lines[0];
    const optA = lines.find((l) => /^A[:.)\s]/i.test(l));
    const optB = lines.find((l) => /^B[:.)\s]/i.test(l));
    const optC = lines.find((l) => /^C[:.)\s]/i.test(l));
    const optD = lines.find((l) => /^D[:.)\s]/i.test(l));
    const ansLine = lines.find((l) => /^ANS[:.\s]/i.test(l));
    if (qLine && optA && optB) {
      const letter = (ansLine?.replace(/^ANS[:.\s]*/i, '').trim()[0] || 'A').toUpperCase();
      const answerIdx = Math.max(0, Math.min(3, letter.charCodeAt(0) - 65));
      parsed.push({
        id: `b-${Date.now()}-${parsed.length}`,
        question: qLine.replace(/^Q[:.\s]*/i, '').trim(),
        options: [
          optA.replace(/^A[:.)\s]*/i, '').trim(),
          optB.replace(/^B[:.)\s]*/i, '').trim(),
          optC ? optC.replace(/^C[:.)\s]*/i, '').trim() : 'None',
          optD ? optD.replace(/^D[:.)\s]*/i, '').trim() : 'All'
        ],
        answerIdx
      });
    }
  }
  return parsed;
}

export default function QuizGeneratorPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [mode, setMode] = useState<'print' | 'live'>('print');
  const [title, setTitle] = useState('JNVTimes Practice Worksheet — Set A');
  const [questions, setQuestions] = useState<McqItem[]>(SAMPLE_QUESTIONS);
  const [showKey, setShowKey] = useState(true);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  // Live Quiz State
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [ans, setAns] = useState(0);

  const addQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || !optA.trim() || !optB.trim()) return;
    setQuestions((prev) => [
      ...prev,
      { id: `q-${Date.now()}`, question: qText.trim(), options: [optA.trim(), optB.trim(), optC.trim() || 'None', optD.trim() || 'All'], answerIdx: ans }
    ]);
    setQText(''); setOptA(''); setOptB(''); setOptC(''); setOptD('');
  };

  const handleBulkImport = () => {
    const items = parseBulkMcqs(bulkText);
    if (items.length > 0) {
      setQuestions((prev) => [...prev, ...items]);
      setBulkText('');
      setBulkOpen(false);
    }
  };

  const score = questions.reduce((acc, q) => (answers[q.id] === q.answerIdx ? acc + 1 : acc), 0);

  return (
    <main className="page-shell">
      <div className="container max-w-4xl flex flex-col gap-5">
        <div className="print:hidden flex flex-col gap-4">
          <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
            <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
          </Link>

          <header className="page-hero" style={{ marginBottom: 0 }}>
            <span className="badge badge-new w-fit inline-flex items-center gap-1">
              <FileSpreadsheet size={12} /> Bulk Paste · Printable A4 PDF · Live Quiz Mode
            </span>
            <h1 className="page-title">
              {isHi ? 'क्विक क्विज़ व MCQ वर्कशीट जनरेटर' : 'Quick Quiz & MCQ Worksheet Generator'}
            </h1>
            <p className="page-subtitle">
              {isHi
                ? 'बल्क पेस्ट करके प्रिंटेबल PDF वर्कशीट या इंटरैक्टिव लाइव टेस्ट मिनटों में बनाएं।'
                : 'Add or bulk-paste MCQs to generate printable A4 PDF worksheets or take an interactive quiz live.'}
            </p>
          </header>

          <section className="panel-card glass flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button type="button" onClick={() => setMode('print')} className={`btn btn-sm text-xs inline-flex items-center gap-1 ${mode === 'print' ? 'btn-primary' : 'btn-ghost'}`}>
                  <Printer size={13} /> Printable Worksheet
                </button>
                <button type="button" onClick={() => { setMode('live'); setSubmitted(false); }} className={`btn btn-sm text-xs inline-flex items-center gap-1 ${mode === 'live' ? 'btn-primary' : 'btn-ghost'}`}>
                  <Play size={13} /> Interactive Quiz Mode
                </button>
              </div>
              <button type="button" onClick={() => setBulkOpen((v) => !v)} className="btn btn-ghost btn-sm text-xs inline-flex items-center gap-1">
                <Upload size={13} /> Bulk Paste Import
              </button>
            </div>

            {bulkOpen ? (
              <div className="flex flex-col gap-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <textarea
                  rows={5}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={'Q: Capital of Bihar?\nA: Gaya\nB: Patna\nC: Muzaffarpur\nD: Bhagalpur\nANS: B'}
                  className="control-input text-xs font-mono"
                />
                <button type="button" onClick={handleBulkImport} className="btn btn-primary btn-sm w-fit">Parse &amp; Import Questions</button>
              </div>
            ) : null}

            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="control-input text-sm" placeholder="Worksheet title..." />

            <form onSubmit={addQuestion} className="grid gap-2.5 sm:grid-cols-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <input type="text" required value={qText} onChange={(e) => setQText(e.target.value)} placeholder="Enter question..." className="control-input text-sm sm:col-span-2" />
              <input type="text" required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="control-input text-sm" />
              <input type="text" required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="control-input text-sm" />
              <input type="text" value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="control-input text-sm" />
              <input type="text" value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="control-input text-sm" />
              <select value={ans} onChange={(e) => setAns(Number(e.target.value))} className="control-input text-sm">
                <option value={0}>Correct: Option A</option>
                <option value={1}>Correct: Option B</option>
                <option value={2}>Correct: Option C</option>
                <option value={3}>Correct: Option D</option>
              </select>
              <button type="submit" className="btn btn-primary btn-sm inline-flex items-center justify-center gap-1.5">
                <Plus size={14} /> Add Question
              </button>
            </form>

            {mode === 'print' ? (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" checked={showKey} onChange={(e) => setShowKey(e.target.checked)} />
                  <span>Include Answer Key in Print/PDF</span>
                </label>
                <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm inline-flex items-center gap-1.5">
                  <Printer size={14} /> Print / Save as PDF
                </button>
              </div>
            ) : null}
          </section>
        </div>

        <section className="panel-card glass flex flex-col gap-4 print:border-0 print:shadow-none">
          <div className="border-b pb-3 flex flex-wrap items-center justify-between gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <h2 className="text-lg font-extrabold">{title}</h2>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>jnvtimes.in · Questions: {questions.length}</div>
            </div>
            <div className="hidden print:block text-xs">Name: ________________  Roll: _______  Date: _________</div>
          </div>

          <ol className="flex flex-col gap-3">
            {questions.map((q, idx) => (
              <li key={q.id} className="rounded-xl border p-3 flex flex-col gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-bold">Q{idx + 1}. {q.question}</div>
                  {mode === 'print' ? (
                    <button type="button" onClick={() => setQuestions((prev) => prev.filter((item) => item.id !== q.id))} className="print:hidden text-red-400" aria-label="Delete">
                      <Trash2 size={14} />
                    </button>
                  ) : null}
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2 text-xs">
                  {q.options.map((opt, oi) => {
                    const selected = answers[q.id] === oi;
                    const isCorrect = submitted && oi === q.answerIdx;
                    const isWrong = submitted && selected && oi !== q.answerIdx;
                    if (mode === 'live') {
                      return (
                        <button
                          key={oi}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                          className="rounded-lg border px-2.5 py-2 text-left transition"
                          style={{
                            borderColor: isCorrect ? '#34d399' : isWrong ? '#f87171' : selected ? 'var(--cyan-text)' : 'var(--border-subtle)',
                            background: isCorrect ? 'rgba(16,185,129,0.14)' : isWrong ? 'rgba(248,113,113,0.14)' : selected ? 'rgba(34,211,238,0.12)' : 'transparent'
                          }}
                        >
                          ({String.fromCharCode(65 + oi)}) {opt}
                        </button>
                      );
                    }
                    return <div key={oi}>({String.fromCharCode(65 + oi)}) {opt}</div>;
                  })}
                </div>
              </li>
            ))}
          </ol>

          {mode === 'live' ? (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              {submitted ? (
                <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--verified)' }}>
                  <CheckCircle2 size={16} /> Score: {score} / {questions.length} ({Math.round((score / Math.max(1, questions.length)) * 100)}%)
                </div>
              ) : (
                <button type="button" onClick={() => setSubmitted(true)} className="btn btn-primary btn-sm">Submit Live Quiz</button>
              )}
              {submitted ? (
                <button type="button" onClick={() => { setAnswers({}); setSubmitted(false); }} className="btn btn-ghost btn-sm">Retake Quiz</button>
              ) : null}
            </div>
          ) : showKey && questions.length > 0 ? (
            <div className="border-t pt-3 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              <strong>Answer Key:</strong> {questions.map((q, i) => `Q${i + 1}: ${String.fromCharCode(65 + q.answerIdx)}`).join(' · ')}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
