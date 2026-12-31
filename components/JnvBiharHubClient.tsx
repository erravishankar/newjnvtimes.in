'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CalendarCheck,
  ChevronDown,
  FileCheck2,
  ShieldAlert,
  Sparkles,
  Star
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  BIHAR_HUB_FAQS,
  type BiharDistrictSummary
} from '../data/bihar-jnv-districts';
import { BiharDistrictDirectory } from './BiharDistrictDirectory';

interface JnvBiharHubClientProps {
  districts: readonly BiharDistrictSummary[];
}

const STATUS_BADGE = {
  verified: { en: 'Verified', hi: 'सत्यापित', cls: 'badge-verified' },
  'needs-review': { en: 'Needs Review', hi: 'समीक्षा आवश्यक', cls: 'badge-amber' },
  'pending-verification': { en: 'Pending Verification', hi: 'सत्यापन लंबित', cls: 'badge-neutral' }
} as const;

export function JnvBiharHubClient({ districts }: JnvBiharHubClientProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featured = districts.find((d) => d.featured) ?? districts[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
        <Link href="/" className="hover:underline">{isHi ? 'होम' : 'Home'}</Link>
        <span>/</span>
        <Link href="/directory" className="hover:underline">JNV</Link>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
          {isHi ? 'बिहार (पटना रीजन)' : 'Bihar'}
        </span>
      </nav>

      {/* Hero & Region Context */}
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <div className="flex flex-wrap gap-2">
          <span className="badge badge-new">{isHi ? 'NVS पटना रीजन' : 'NVS Patna Region'}</span>
          <span className="badge badge-neutral">{districts.length} {isHi ? 'JNV परिसर' : 'JNV Campuses'}</span>
          <span className="badge badge-neutral">CBSE · {isHi ? 'सह-शिक्षा आवासीय' : 'Co-ed Residential'}</span>
        </div>
        <h1 className="page-title">
          {isHi
            ? 'बिहार जवाहर नवोदय विद्यालय (JNV) डायरेक्टरी हब'
            : 'Bihar Jawahar Navodaya Vidyalaya (JNV) State Hub'}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'प्रमंडल अनुसार बिहार के सभी 39 JNV परिसर खोजें। सुपौल (प्रमुख हब) सहित प्रत्येक जिले की प्रवेश पात्रता, सूचनाएँ और दस्तावेज़ गाइड देखें।'
            : 'Explore all 39 JNV campuses across Bihar by regional division — starting with our featured Supaul Hub, eligibility snapshot, notices, and document checklists.'}
        </p>

        {/* Disclaimer */}
        <div
          className="flex items-start gap-2 rounded-lg p-3 text-xs"
          style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)' }}
        >
          <ShieldAlert size={14} style={{ flexShrink: 0, color: '#f59e0b', marginTop: 1 }} />
          <span>
            {isHi
              ? 'अस्वीकरण: navodaya.gov.in पर जारी आधिकारिक अधिसूचनाएँ व प्रॉस्पेक्टस ही अंतिम मान्य हैं।'
              : 'Disclaimer: Official NVS notifications and the annual prospectus are always the final authority.'}
          </span>
        </div>

        {/* Quick Tools Bar */}
        <div className="flex flex-wrap gap-2 no-print pt-1">
          <Link href="/jnvst-prep/eligibility" className="btn btn-primary btn-sm min-h-[44px]">
            <CalendarCheck size={14} /> {isHi ? 'पात्रता कैलकुलेटर' : 'Eligibility Calculator'}
          </Link>
          <Link href="/jnv/bihar/supaul/admissions" className="btn btn-ghost btn-sm min-h-[44px]">
            <FileCheck2 size={14} /> {isHi ? 'सुपौल प्रवेश व दस्तावेज़' : 'Supaul Admissions'}
          </Link>
          <Link href="/jnv/bihar/supaul/notices" className="btn btn-ghost btn-sm min-h-[44px]">
            <Bell size={14} /> {isHi ? 'सुपौल सूचनाएँ' : 'Supaul Notices'}
          </Link>
          <Link href="/e-jnv?state=bihar" className="btn btn-ghost btn-sm min-h-[44px]">
            <Sparkles size={14} /> {isHi ? 'नवो (बिहार गाइड)' : 'Ask e-JNV (Bihar)'}
          </Link>
        </div>
      </header>

      {/* Featured Spoke Card: JNV Supaul */}
      {featured && (
        <section
          className="panel-card glass"
          style={{ borderColor: 'rgba(0, 240, 255, 0.4)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-new inline-flex items-center gap-1">
                <Star size={11} /> {isHi ? 'प्रमुख स्कूल हब' : 'Featured Hub Spoke'}
              </span>
              <span className="badge badge-amber">{isHi ? STATUS_BADGE[featured.verificationStatus].hi : STATUS_BADGE[featured.verificationStatus].en}</span>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {isHi ? `सत्यापित: ${featured.lastVerifiedAt}` : `Last verified: ${featured.lastVerifiedAt}`}
              </span>
            </div>
            <span className="badge badge-neutral">{featured.division}</span>
          </div>
          <div>
            <h2 className="text-lg font-bold">
              {isHi ? `JNV ${featured.districtNameHi}, बिहार (पिन 852131)` : `JNV ${featured.districtName}, Bihar (PIN 852131)`}
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {isHi
                ? 'संपूर्ण परिचय, इनलाइन DOB पात्रता कैलकुलेटर, दस्तावेज़ चेकलिस्ट, सूचनाएँ और पूर्व छात्र मेंटरशिप वॉल।'
                : 'Complete school hub with inline DOB eligibility calculator, document checklist, notices feed, and mentorship wall.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/jnv/bihar/supaul" className="btn btn-primary btn-sm">
              {isHi ? 'सुपौल हब खोलें →' : 'Open Supaul Hub →'}
            </Link>
            <Link href="/jnv/bihar/supaul/admissions" className="btn btn-ghost btn-sm">{isHi ? 'प्रवेश' : 'Admissions'}</Link>
            <Link href="/jnv/bihar/supaul/notices" className="btn btn-ghost btn-sm">{isHi ? 'सूचनाएँ' : 'Notices'}</Link>
            <Link href="/jnv/bihar/supaul/alumni" className="btn btn-ghost btn-sm">{isHi ? 'पूर्व छात्र' : 'Alumni'}</Link>
          </div>
        </section>
      )}

      {/* Searchable & Division-Filterable District Grid */}
      <BiharDistrictDirectory districts={districts} />

      {/* Bilingual FAQ Accordion */}
      <section className="panel-card glass">
        <h2 className="text-lg font-bold">
          {isHi ? 'बिहार JNV — अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Bihar JNV — Frequently Asked Questions'}
        </h2>
        <div className="flex flex-col gap-2">
          {BIHAR_HUB_FAQS.map((faq, idx) => {
            const expanded = openFaq === idx;
            return (
              <div
                key={faq.qEn}
                className="rounded-xl overflow-hidden"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold"
                >
                  <span>{isHi ? faq.qHi : faq.qEn}</span>
                  <ChevronDown
                    size={16}
                    style={{
                      flexShrink: 0,
                      transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease'
                    }}
                  />
                </button>
                {expanded && (
                  <div className="px-4 pb-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {isHi ? faq.aHi : faq.aEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
