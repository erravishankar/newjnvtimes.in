import type { Metadata } from 'next';
import { AlertsPrefsClient } from '../../components/AlertsPrefsClient';

export const metadata: Metadata = {
  title: 'Alert Preferences — Browser, WhatsApp & Telegram',
  description: 'Opt-in alert preferences and official WhatsApp/Telegram channels for JNVST notices and results.',
  alternates: { canonical: 'https://jnvtimes.in/alerts' }
};

export default function AlertsPage() {
  return <main className="page-shell"><div className="container"><AlertsPrefsClient /></div></main>;
}
