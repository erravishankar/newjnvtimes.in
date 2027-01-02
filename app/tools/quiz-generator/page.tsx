'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

interface McqItem {
  id: string;
  question: string;
  options: [string, string, string, string];
  answerIdx: number;
}

const SAMPLE_QUESTIONS: McqItem[] = [
  {
    id: 'q1',
    question: 'What is the LCM of 12, 18, and 24?',
    options: ['36', '48', '72', '144'],
    answerIdx: 2
  },
  {
    id: 'q2',
    question: 'Which constitutional amendment introduced Fundamental Duties in India?',
    options: ['42nd Amendment', '44th Amendment', '73rd Amendment', '86th Amendment'],
    answerIdx: 0
  }
];

export default function QuizGeneratorPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [title, setTitle] = useState('JNVTimes Practice Worksheet — Set A');
  const [questions, setQuestions] = useState<McqItem[]>(SAMPLE_QUESTIONS);
  const [showKey, setShowKey] = useState(true);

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
      {
        id: `q-${Date.now()}`,
        question: qText.trim(),
        options: [optA.trim(), optB.trim(), optC.trim() || 'None of these', optD.trim() || 'All of these'],
        answerIdx: ans
      }
    ]);
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
  };

  return (
    <main className="page-shell">
      <div className="container max-w-4xl flex flex-col gap-5">
        <div className="print:hidden flex flex-col gap-4">
          <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
            <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
          </Link>

          <header className="page-hero" style={{ marginBottom: 0 }}>
            <span className="badge badge-new w-fit inline-flex items-center gap-1">
              <FileSpreadsheet size={12} /> Teachers &amp; Creators
            </span>
            <h1 className="page-title">
              {isHi ? 'क्विक क्विज़ व MCQ वर्कशीट जनरेटर' : 'Quick Quiz & MCQ Worksheet Generator'}
            </h1>
            <p className="page-subtitle">
              {isHi
                ? 'प्रश्न जोड़ें और तुरंत प्रिंटेबल A4 PDF वर्कशीट (उत्तर कुंजी सहित) डाउनलोड करें।'
                : 'Build clean A4 printable MCQ worksheets with optional answer keys and save as PDF.'}
            </p>
          </header>

          <section className="panel-card glass flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'वर्कशीट शीर्षक' : 'Worksheet Title'}</span>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="control-input text-sm" />
            </label>

            <form onSubmit={addQuestion} className="grid gap-2.5 sm:grid-cols-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <input
                type="text"
                required
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder={isHi ? 'प्रश्न लिखें...' : 'Enter question...'}
                className="control-input text-sm sm:col-span-2"
              />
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
                <Plus size={14} /> {isHi ? 'प्रश्न जोड़ें' : 'Add Question'}
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" checked={showKey} onChange={(e) => setShowKey(e.target.checked)} />
                <span>{isHi ? 'प्रिंट में उत्तर कुंजी शामिल करें' : 'Include Answer Key in Print/PDF'}</span>
              </label>
              <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm inline-flex items-center gap-1.5">
                <Printer size={14} /> {isHi ? 'प्रिंट / Save as PDF' : 'Print / Save as PDF'}
              </button>
            </div>
          </section>
        </div>

        {/* Printable Worksheet Preview */}
        <section className="panel-card glass flex flex-col gap-4 print:border-0 print:shadow-none">
          <div className="border-b pb-3 flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <h2 className="text-lg font-extrabold">{title}</h2>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                jnvtimes.in · Total Questions: {questions.length}
              </div>
            </div>
          </div>

          <ol className="flex flex-col gap-4">
            {questions.map((q, idx) => (
              <li key={q.id} className="rounded-xl border p-3 flex flex-col gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-bold">
                    Q{idx + 1}. {q.question}
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuestions((prev) => prev.filter((item) => item.id !== q.id))}
                    className="print:hidden text-red-400 hover:text-red-300"
                    aria-label="Delete question"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2 text-xs">
                  {q.options.map((opt, oi) => (
                    <div key={oi}>
                      ({String.fromCharCode(65 + oi)}) {opt}
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>

          {showKey && questions.length > 0 ? (
            <div className="border-t pt-3 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              <strong>Answer Key:</strong>{' '}
              {questions.map((q, i) => `Q${i + 1}: ${String.fromCharCode(65 + q.answerIdx)}`).join(' · ')}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
