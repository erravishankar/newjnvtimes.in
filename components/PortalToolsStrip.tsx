'use client';

import Link from 'next/link';
import { ArrowRight, Wrench } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';

interface PortalToolsStripProps {
  variant: 'student' | 'teacher';
}

const STUDENT_LINKS = [
  { href: '/tools/jnvst-age-calculator', en: 'JNVST Age Checker', hi: 'JNVST आयु जांच' },
  { href: '/tools/exam-age-calculator', en: 'SSC/BPSC Age Calc', hi: 'SSC/BPSC आयु गणना' },
  { href: '/tools/photo-resizer', en: 'Photo Resizer (20–50 KB)', hi: 'फोटो रिसाइज़र' },
  { href: '/tools/omr-score-calculator', en: 'OMR Score Calc', hi: 'OMR स्कोर कैलकुलेटर' },
  { href: '/tools/cgpa-percentage-converter', en: 'CGPA Converter', hi: 'CGPA कन्वर्टर' }
];

const TEACHER_LINKS = [
  { href: '/tools/quiz-generator', en: 'MCQ Worksheet Generator', hi: 'MCQ वर्कशीट जनरेटर' },
  { href: '/tools/flashcards', en: 'Flashcard Maker', hi: 'फ्लैशकार्ड मेकर' },
  { href: '/tools/pdf-studio', en: 'Image-to-PDF Combiner', hi: 'इमेज-टू-PDF कंबाइनर' },
  { href: '/tools/omr-score-calculator', en: 'OMR Score Calc', hi: 'OMR स्कोर कैलकुलेटर' },
  { href: '/tools/cgpa-percentage-converter', en: 'Marks/CGPA Calc', hi: 'अंक/CGPA कैलकुलेटर' }
];

export function PortalToolsStrip({ variant }: PortalToolsStripProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const links = variant === 'teacher' ? TEACHER_LINKS : STUDENT_LINKS;

  return (
    <section className="panel-card glass flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wrench size={15} style={{ color: 'var(--cyan-text)' }} />
          <h2 className="text-sm font-extrabold">
            {isHi ? 'निःशुल्क परीक्षा व अध्ययन टूल्स' : 'Free Quick-Access Tools'}
          </h2>
        </div>
        <Link
          href="/tools"
          className="inline-flex items-center gap-1 text-xs font-bold"
          style={{ color: 'var(--cyan-text)' }}
        >
          {isHi ? 'सभी टूल्स देखें' : 'View All Tools'} <ArrowRight size={12} />
        </Link>
      </div>
      <div className="flex flex-wrap gap-2">
        {links.map((item) => (
          <Link key={item.href} href={item.href} className="btn btn-ghost btn-sm text-xs">
            {isHi ? item.hi : item.en}
          </Link>
        ))}
      </div>
    </section>
  );
}
