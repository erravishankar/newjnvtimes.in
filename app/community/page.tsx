import type { Metadata } from 'next';
import { CommunityClient } from '../../components/CommunityClient';

export const metadata: Metadata = {
  title: 'Community Q&A — Hostel, Mess, Migration & Exams',
  description: 'Moderated bilingual Q&A for JNV students and parents with instant Navo AI fallback.',
  alternates: { canonical: 'https://jnvtimes.in/community' }
};

export default function CommunityPage() {
  return <main className="page-shell"><div className="container"><CommunityClient /></div></main>;
}
