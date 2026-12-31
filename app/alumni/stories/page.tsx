import type { Metadata } from 'next';
import { AlumniStoriesClient } from '../../../components/AlumniStoriesClient';

export const metadata: Metadata = {
  title: 'Navodayan Success Stories & Journeys',
  description: 'Privacy-safe journeys of JNV alumni across IIT/NIT, NEET/Medical, UPSC/State PCS, and Startups.',
  alternates: { canonical: 'https://jnvtimes.in/alumni/stories' }
};

export default function AlumniStoriesPage() {
  return <main className="page-shell"><div className="container"><AlumniStoriesClient /></div></main>;
}
