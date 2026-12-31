import type { Metadata } from 'next';
import { PrepAlertsClient } from '../../../components/PrepAlertsClient';

export const metadata: Metadata = {
  title: 'JNVST Form & Admit Card Alerts',
  description: 'Tentative registration countdowns and official NVS links for Class 6, 9, and 11 lateral entry.',
  alternates: { canonical: 'https://jnvtimes.in/jnvst-prep/alerts' }
};

export default function PrepAlertsPage() {
  return <main className="page-shell"><div className="container"><PrepAlertsClient /></div></main>;
}
