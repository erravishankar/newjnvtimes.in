import type { Metadata } from 'next';
import { AdmissionDocsClient } from '../../../components/AdmissionDocsClient';

export const metadata: Metadata = {
  title: 'Admission Document Checklist (Printable A4)',
  description: 'Privacy-safe interactive JNVST document verification checklist with printable A4 layout.',
  alternates: { canonical: 'https://jnvtimes.in/resources/admission-documents' }
};

export default function AdmissionDocsPage() {
  return <main className="page-shell"><div className="container"><AdmissionDocsClient /></div></main>;
}
