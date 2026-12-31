'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, CalendarCheck, MapPin, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import type { JnvSchoolDoc, JnvStateSummary } from '../data/jnv-schools';

interface JnvStateHubClientProps {
  stateSummary: JnvStateSummary;
  schools: JnvSchoolDoc[];
  otherStates: JnvStateSummary[];
}

export function JnvStateHubClient({
  stateSummary,
  schools,
  otherStates
}: JnvStateHubClientProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return schools;
    return schools.filter((s) =>
      `${s.nameEn} ${s.nameHi} ${s.district} ${s.districtHi} ${s.nvsRegion}`
        .toLowerCase()
        .includes(q)
    );
  }, [query, schools]);

  // Count how many entries share a district slug so multi-campus entries link directly to /[slug]
  const districtCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of schools) {
      m.set(s.districtSlug, (m.get(s.districtSlug) || 0) + 1);
    }
    return m;
  }, [schools]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <nav aria-label="Breadcrumb" className="no-print flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Link href="/" className="hover:underline">{isHi ? 'होम' : 'Home'}</Link>
          <span>/</span>
          <Link href="/directory" className="hover:underline">{isHi ? 'डायरेक्टरी' : 'Directory'}</Link>
          <span>/</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            {isHi ? stateSummary.stateNameHi : stateSummary.stateName}
          </span>
        </div>
        <Link href="/directory" className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} /> {isHi ? 'अखिल भारतीय डायरेक्टरी' : 'All-India Directory'}
        </Link>
      </nav>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <div className="flex flex-wrap gap-2">
          <span className="badge badge-new">
            {schools.length} {isHi ? 'विद्यालय' : 'JNVs'}
          </span>
          {stateSummary.regions.map((reg) => (
            <span key={reg} className="badge badge-neutral">
              {reg} RO
            </span>
          ))}
        </div>
        <h1 className="page-title">
          {isHi
            ? `${stateSummary.stateNameHi} के सभी जवाहर नवोदय विद्यालय (JNV)`
            : `All Jawahar Navodaya Vidyalayas (JNVs) in ${stateSummary.stateName}`}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? `${stateSummary.stateNameHi} के जिलेवार JNV पृष्ठों पर प्रवेश पात्रता, संदर्भ कटऑफ, मैप कार्ड, दस्तावेज़ चेकलिस्ट और आधिकारिक NVS लिंक देखें।`
            : `Browse district-wise JNV guides across ${stateSummary.stateName} for admission snapshots, cutoff context, Google Maps links, and document checklists.`}
        </p>

        <div className="flex flex-wrap gap-2 no-print">
          <Link href="/jnvst-prep/eligibility" className="btn btn-primary btn-sm">
            <CalendarCheck size={14} /> {isHi ? 'पात्रता कैलकुलेटर' : 'Eligibility Calculator'}
          </Link>
          <Link href="/jnvst-prep" className="btn btn-ghost btn-sm">
            <BookOpen size={14} /> {isHi ? 'PYQ लाइब्रेरी' : 'PYQ Library'}
          </Link>
          <Link href={`/e-jnv?q=${encodeURIComponent(`JNV schools in ${stateSummary.stateName}`)}`} className="btn btn-ghost btn-sm">
            <Sparkles size={14} /> {isHi ? 'नवो से पूछें' : 'Ask Navo'}
          </Link>
        </div>
      </header>

      <section className="panel-card glass">
        <div className="relative">
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isHi
                ? `${stateSummary.stateNameHi} में जिला या JNV खोजें...`
                : `Search district or JNV in ${stateSummary.stateName}...`
            }
            className="control-input"
            style={{ paddingLeft: 36 }}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const isMulti = (districtCounts.get(s.districtSlug) || 0) > 1;
            const href = isMulti
              ? `/jnv/${s.stateSlug}/${s.districtSlug}/${s.slug}`
              : `/jnv/${s.stateSlug}/${s.districtSlug}`;
            return (
              <Link
                key={s.slug}
                href={href}
                className="flex flex-col gap-1.5 rounded-xl p-4 transition hover:border-cyan-400"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                    {isHi ? s.nameHi : s.nameEn}
                  </span>
                  <span className="badge badge-neutral text-[10px]">{s.nvsRegion}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <MapPin size={12} /> {isHi ? s.districtHi : s.district}, {isHi ? s.stateHi : s.state}
                </span>
                <span className="text-xs font-medium" style={{ color: 'var(--cyan-text)' }}>
                  {isHi ? 'जिला गाइड खोलें →' : 'Open District Guide →'}
                </span>
              </Link>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <p className="text-sm text-center py-6" style={{ color: 'var(--text-muted)' }}>
            {isHi ? 'कोई मिलान वाला जिला नहीं मिला।' : 'No matching district found.'}
          </p>
        )}
      </section>

      <section className="panel-card glass no-print">
        <h2 className="text-base font-bold">
          {isHi ? 'अन्य राज्य / केंद्र शासित प्रदेश' : 'Explore Other States & UTs'}
        </h2>
        <div className="flex flex-wrap gap-2">
          {otherStates.slice(0, 14).map((st) => (
            <Link
              key={st.stateSlug}
              href={`/jnv/${st.stateSlug}`}
              className="btn btn-ghost btn-sm"
            >
              {isHi ? st.stateNameHi : st.stateName} ({st.count})
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
