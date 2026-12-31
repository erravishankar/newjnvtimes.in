'use client';

import Link from 'next/link';
import { useLanguage } from '../app/components/LanguageProvider';

interface SupaulSubNavProps {
  active: 'overview' | 'admissions' | 'notices' | 'alumni';
  verificationStatus?: 'verified' | 'needs-review';
}

export function SupaulSubNav({
  active,
  verificationStatus = 'needs-review'
}: SupaulSubNavProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const tabs = [
    { id: 'overview' as const, href: '/jnv/bihar/supaul', en: 'Overview', hi: 'परिचय' },
    { id: 'admissions' as const, href: '/jnv/bihar/supaul/admissions', en: 'Admissions', hi: 'प्रवेश' },
    { id: 'notices' as const, href: '/jnv/bihar/supaul/notices', en: 'Notices', hi: 'सूचनाएँ' },
    { id: 'alumni' as const, href: '/jnv/bihar/supaul/alumni', en: 'Alumni', hi: 'पूर्व छात्र' }
  ];

  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl p-2" style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
      <nav aria-label="JNV Supaul Hub Sections" className="flex flex-wrap gap-1.5">
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={active === tab.id ? 'page' : undefined}
            className={`btn btn-sm ${active === tab.id ? 'btn-primary' : 'btn-ghost'}`}
          >
            {isHi ? tab.hi : tab.en}
          </Link>
        ))}
      </nav>
      <span className={`badge ${verificationStatus === 'verified' ? 'badge-verified' : 'badge-amber'}`}>
        {verificationStatus === 'verified'
          ? isHi ? 'सत्यापित' : 'Verified'
          : isHi ? 'समीक्षा आवश्यक (Needs Review)' : 'Needs Review'}
      </span>
    </div>
  );
}
