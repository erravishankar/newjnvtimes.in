import type { Metadata } from 'next';
import { NoticesBoardClient } from '../../components/NoticesBoardClient';

export const metadata: Metadata = {
  title: 'Academic Calendar & Notice Board',
  description: 'Spark-safe static calendar for JNV holidays, Class 9 migration schedules, and CBSE/NVS updates.',
  alternates: { canonical: 'https://jnvtimes.in/notices' }
};

export default function NoticesBoardPage() {
  return <main className="page-shell"><div className="container"><NoticesBoardClient /></div></main>;
}
