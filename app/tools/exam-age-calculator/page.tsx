import type { Metadata } from 'next';
import AgeCalculatorPage from '../age-calculator/page';

export const metadata: Metadata = {
  title: { absolute: 'Exam Age Calculator (SSC, BPSC, UPSC, Railway Cut-Off) | JNVTimes' },
  description:
    'Calculate exact age in years, months, and days on official SSC, BPSC, UPSC, Railway, and NEET cut-off dates with category relaxation.',
  alternates: { canonical: 'https://jnvtimes.in/tools/exam-age-calculator' }
};

export default function ExamAgeCalculatorSeoPage() {
  return <AgeCalculatorPage />;
}
