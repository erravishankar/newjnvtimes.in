'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Award } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { ALUMNI_STORIES, type AlumniStoryItem } from '../data/jnv-high-traffic';

const TRACKS: ('All' | AlumniStoryItem['track'])[] = ['All', 'IIT / NIT', 'NEET / Medical', 'UPSC / State PCS', 'Startups'];

export function AlumniStoriesClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [track, setTrack] = useState<'All' | AlumniStoryItem['track']>('All');

  const stories = ALUMNI_STORIES.filter((s) => track === 'All' || s.track === track);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="no-print flex flex-wrap gap-2">
        <Link href="/alumni" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /> {isHi ? 'पूर्व छात्र डायरेक्टरी' : 'Alumni Directory'}</Link>
        <Link href="/contribute" className="btn btn-amber btn-sm">{isHi ? 'अपनी कहानी साझा करें' : 'Submit Your Story'}</Link>
      </div>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit"><Award size={12} /> {isHi ? 'प्रेरणादायक यात्राएँ' : 'Navodayan Journeys'}</span>
        <h1 className="page-title">{isHi ? 'सफलता की कहानियाँ व अनुभव' : 'Success Stories & Interviews'}</h1>
        <p className="page-subtitle">
          {isHi
            ? 'IIT/NIT, NEET/मेडिकल, UPSC/राज्य PCS और स्टार्टअप क्षेत्रों से नवोदयन सीख व अनुभव (निजी संपर्क रहित)।'
            : 'Representative learning journeys across IIT/NIT, Medical, UPSC/PCS, and Startups (privacy-safe, zero raw contacts).'}
        </p>
      </header>

      <div className="no-print flex flex-wrap gap-2">
        {TRACKS.map((t) => (
          <button key={t} type="button" onClick={() => setTrack(t)} className={`btn btn-sm ${track === t ? 'btn-primary' : 'btn-ghost'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {stories.map((st) => (
          <article key={st.id} className="panel-card glass flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="badge badge-amber">{st.track}</span>
              <span style={{ color: 'var(--text-subtle)' }}>{st.region}</span>
            </div>
            <h2 className="text-lg font-bold">{isHi ? st.titleHi : st.titleEn}</h2>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{isHi ? st.summaryHi : st.summaryEn}</p>
            <div className="modal-info-box text-xs">
              <span>{isHi ? 'मुख्य सीख' : 'Key Takeaway'}</span>
              <strong>{isHi ? st.takeawayHi : st.takeawayEn}</strong>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
