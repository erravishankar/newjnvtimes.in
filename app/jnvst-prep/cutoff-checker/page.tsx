import type { Metadata } from 'next';
import { CutoffCheckerClient } from '../../../components/CutoffCheckerClient';

export const metadata: Metadata = {
  title: 'JNVST Result & Indicative Cutoff Checker',
  description: 'Unofficial category and rural/urban cutoff band estimator for JNVST aspirants.',
  alternates: { canonical: 'https://jnvtimes.in/jnvst-prep/cutoff-checker' }
};

export default function CutoffCheckerPage() {
  return <main className="page-shell"><div className="container"><CutoffCheckerClient /></div></main>;
}
