import type { Metadata } from 'next';
import { NvsJobsClient } from '../../../components/NvsJobsClient';

export const metadata: Metadata = {
  title: 'NVS Teacher & Staff Jobs (TGT/PGT/Principal)',
  description: 'Exam patterns, eligibility guides, and official NVS recruitment links for TGT, PGT, Principal & staff posts.',
  alternates: { canonical: 'https://jnvtimes.in/careers/nvs-jobs' }
};

export default function NvsJobsPage() {
  return <main className="page-shell"><div className="container"><NvsJobsClient /></div></main>;
}
