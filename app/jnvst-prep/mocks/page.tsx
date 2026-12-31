import type { Metadata } from 'next';
import { PrepMocksClient } from '../../../components/PrepMocksClient';

export const metadata: Metadata = {
  title: 'Interactive JNVST Mock Tests & PYQs',
  description: 'Timer-based Class 6 and Class 9 JNVST mock tests with instant scorecards and printable A4 support.',
  alternates: { canonical: 'https://jnvtimes.in/jnvst-prep/mocks' }
};

export default function PrepMocksPage() {
  return <main className="page-shell"><div className="container"><PrepMocksClient /></div></main>;
}
