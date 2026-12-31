import type { Metadata } from 'next';
import { EligibilityCalcClient } from '../../../components/EligibilityCalcClient';

export const metadata: Metadata = {
  title: 'JNVST Eligibility Calculator (Class 6, 9 & 11)',
  description: 'Check Date of Birth against reference JNVST eligibility windows for Class 6, 9, and 11.',
  alternates: { canonical: 'https://jnvtimes.in/jnvst-prep/eligibility' }
};

export default function EligibilityCalcPage() {
  return <main className="page-shell"><div className="container"><EligibilityCalcClient /></div></main>;
}
