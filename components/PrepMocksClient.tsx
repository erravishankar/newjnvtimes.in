'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { PrepMockTestTab } from './prep/PrepMockTestTab';
import type { PrepAttemptRecord } from '../data/jnvst-types';

const HIST_KEY = 'jnvtimes-prep-history-v1';

export function PrepMocksClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = (record: PrepAttemptRecord) => {
    try {
      const prev = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');
      const next = [record, ...(Array.isArray(prev) ? prev : [])].slice(0, 20);
      localStorage.setItem(HIST_KEY, JSON.stringify(next));
      setSavedMsg(isHi ? 'स्कोरकार्ड लोकल इतिहास में सहेजा गया।' : 'Scorecard saved locally (max 20 attempts).');
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <Link href="/jnvst-prep" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /> {isHi ? 'तैयारी हब' : 'JNVST Prep'}</Link>
          <Link href="/jnvst-prep/omr" className="btn btn-amber btn-sm">{isHi ? 'OMR + गलती नोटबुक' : 'OMR + Mistake Notebook'}</Link>
        </div>
        <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
          <Printer size={13} /> {isHi ? 'A4 प्रिंट' : 'Print A4'}
        </button>
      </div>
      {savedMsg ? <p className="text-xs" style={{ color: 'var(--verified)' }}>{savedMsg}</p> : null}
      <PrepMockTestTab onSaveAttempt={handleSave} />
    </div>
  );
}
