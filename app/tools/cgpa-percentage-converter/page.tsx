import type { Metadata } from 'next';
import PercentageCgpaPage from '../percentage-cgpa/page';

export const metadata: Metadata = {
  title: { absolute: 'CGPA to Percentage Converter (CBSE 9.5x, VTU & State Boards) | JNVTimes' },
  description:
    'Free CBSE 9.5x CGPA to Percentage converter and multi-subject marksheet calculator with division check.',
  alternates: { canonical: 'https://jnvtimes.in/tools/cgpa-percentage-converter' }
};

export default function CgpaPercentageConverterSeoPage() {
  return <PercentageCgpaPage />;
}
