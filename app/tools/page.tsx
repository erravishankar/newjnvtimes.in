import type { Metadata } from 'next';
import { ToolsHubClient } from '../../components/ToolsHubClient';

export const metadata: Metadata = {
  title: { absolute: 'Exam Tools Hub — Age, Photo Resizer, OMR, Typing & PDF | JNVTimes' },
  description:
    'Free browser-based tools for JNVST, SSC, BPSC, NEET & JEE: Eligibility, Age Cut-off Calculator, 20-50 KB Photo/Signature Resizer, Image-to-PDF, OMR Simulator, CGPA Converter, Pomodoro, Typing Test, Quiz Generator & Flashcards.',
  alternates: { canonical: 'https://jnvtimes.in/tools' }
};

export default function ToolsHubPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <ToolsHubClient />
      </div>
    </main>
  );
}
