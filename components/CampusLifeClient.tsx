'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  Flag,
  Flame,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  Utensils
} from 'lucide-react';
import { JNV_HOUSES } from '../data/jnv-houses';
import {
  AZ_PACKING_ITEMS,
  CAMPUS_SUPPORT_FACILITIES,
  CURRICULUM_HIGHLIGHTS,
  DAILY_ROUTINE,
  HOSTEL_AND_DRESS,
  MESS_SYSTEM,
  SPORTS_ACTIVITIES
} from '../data/jnv-campus-life';
import { useLanguage } from '../app/components/LanguageProvider';

type SectionFilter = 'all' | 'routine' | 'academics' | 'mess' | 'sports' | 'hostel' | 'az';
const PACK_KEY = 'jnvtimes-campus-packing-v1';
const MAX_PACKED = 20;

export function CampusLifeClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [section, setSection] = useState<SectionFilter>('all');
  const [search, setSearch] = useState('');
  const [packed, setPacked] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PACK_KEY) || '[]');
      if (Array.isArray(saved)) setPacked(saved.slice(0, MAX_PACKED));
    } catch {
      // ignore
    }
  }, []);

  const togglePacked = (id: string) => {
    setPacked((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [id, ...prev].slice(0, MAX_PACKED);
      try {
        localStorage.setItem(PACK_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const resetPacked = () => {
    setPacked([]);
    try {
      localStorage.removeItem(PACK_KEY);
    } catch {
      // ignore
    }
  };

  const q = search.trim().toLowerCase();

  const filteredRoutine = useMemo(
    () =>
      DAILY_ROUTINE.filter(
        (r) =>
          !q ||
          `${r.timeLabelEn} ${r.timeLabelHi} ${r.activityEn} ${r.activityHi} ${r.detailEn}`
            .toLowerCase()
            .includes(q)
      ),
    [q]
  );

  const filteredPacking = useMemo(
    () =>
      AZ_PACKING_ITEMS.filter(
        (p) =>
          !q ||
          `${p.letter} ${p.itemEn} ${p.itemHi} ${p.noteEn} ${p.noteHi}`.toLowerCase().includes(q)
      ),
    [q]
  );

  const show = (id: SectionFilter) => section === 'all' || section === id;

  const filterTabs: { id: SectionFilter; en: string; hi: string }[] = [
    { id: 'all', en: 'All Sections', hi: 'सभी अनुभाग' },
    { id: 'routine', en: 'Routine', hi: 'दिनचर्या' },
    { id: 'academics', en: 'Academics', hi: 'शिक्षा' },
    { id: 'mess', en: 'Food & Mess', hi: 'भोजन व मेस' },
    { id: 'sports', en: 'Sports & Houses', hi: 'खेल व सदन' },
    { id: 'hostel', en: 'Hostel & Dress', hi: 'हॉस्टल व ड्रेस' },
    { id: 'az', en: 'A–Z Checklist', hi: 'A–Z चेकलिस्ट' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <Compass size={12} />
          {isHi ? 'JNV कैंपस जीवन A–Z' : 'JNV Campus Life A–Z'}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              JNV <span className="text-gradient">कैंपस जीवन A–Z</span> व 4 सदन
            </>
          ) : (
            <>
              JNV <span className="text-gradient">Campus Life A–Z</span> &amp; 4 Houses
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'सुबह से रात की दिनचर्या, CBSE व त्रि-भाषा पाठ्यक्रम, 4-भोजन मेस प्रणाली, खेल/NCC, छात्रावास व ड्रेस कोड और प्रिंटेबल A–Z पैकिंग सूची।'
            : 'Morning-to-night routine, CBSE three-language curriculum, 4-meal mess model, sports & 4 Houses, hostel/dress code, and printable A–Z packing checklist.'}
        </p>

        <div className="no-print mt-2 flex flex-wrap gap-2">
          <Link href="/e-jnv?topic=campus-life" className="btn btn-primary btn-sm">
            <Sparkles size={14} /> {isHi ? 'नवो (Navo) से पूछें' : 'Ask Navo'}
          </Link>
          <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
            <Printer size={14} /> {isHi ? 'A4 दिनचर्या व सूची प्रिंट' : 'Print A4 Sheet'}
          </button>
          <Link href="/directory" className="btn btn-ghost btn-sm">
            {isHi ? '652 JNV डायरेक्टरी' : '652 JNV Directory'}
          </Link>
        </div>
      </header>

      {/* Official Variance Notice */}
      <div className="eligibility-result verify text-xs leading-relaxed">
        <strong>{isHi ? 'आधिकारिक सूचना नोट' : 'Important Circular Note'}</strong>
        <span>
          {isHi
            ? 'सटीक घंटी समय (bell timings), यूनिफ़ॉर्म विवरण और मेस मेन्यू संबंधित NVS / विद्यालय परिपत्र के अनुसार बदल सकते हैं।'
            : 'Exact bell timings, dress specifications, and mess menus follow official NVS / vidyalaya circulars (summer-bound and winter-bound schedules vary).'}
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="no-print glass flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          {filterTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`btn btn-sm ${section === t.id ? 'btn-primary' : 'btn-ghost'}`}
            >
              {isHi ? t.hi : t.en}
            </button>
          ))}
        </div>
        <label className="relative flex items-center">
          <Search size={14} className="pointer-events-none absolute left-3" style={{ color: 'var(--text-subtle)' }} />
          <input
            type="search"
            className="control-input"
            style={{ paddingLeft: 32, minWidth: 210 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isHi ? 'दिनचर्या या सामान खोजें…' : 'Search routine or item…'}
          />
        </label>
      </div>

      {/* Morning-to-Night Routine */}
      {show('routine') ? (
        <section className="panel-card glass">
          <h2 className="panel-title">
            <Clock size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
            {isHi ? 'सुबह से रात की दिनचर्या' : 'Morning-to-Night Residential Routine'}
          </h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredRoutine.map((r) => (
              <div key={r.id} className="modal-info-box flex flex-col gap-1">
                <span className="badge badge-amber w-fit">{isHi ? r.timeLabelHi : r.timeLabelEn}</span>
                <strong>{isHi ? r.activityHi : r.activityEn}</strong>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? r.detailHi : r.detailEn}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Curriculum & Academics */}
      {show('academics') ? (
        <section className="panel-card glass">
          <h2 className="panel-title">
            <BookOpen size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
            {isHi ? 'पाठ्यक्रम व शिक्षा (CBSE)' : 'Curriculum & Academics'}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {CURRICULUM_HIGHLIGHTS.map((item) => (
              <div key={item.id} className="modal-info-box flex flex-col gap-1">
                <strong style={{ color: 'var(--cyan-text)' }}>{isHi ? item.titleHi : item.titleEn}</strong>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? item.descHi : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Food & Mess System */}
      {show('mess') ? (
        <section className="panel-card glass">
          <h2 className="panel-title">
            <Utensils size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--amber-text)' }} />
            {isHi ? 'भोजन व मेस प्रणाली (4-भोजन मॉडल)' : 'Food & Mess System (4-Meal Model)'}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {MESS_SYSTEM.map((m) => (
              <div key={m.id} className="modal-info-box flex flex-col gap-1">
                <strong style={{ color: 'var(--amber-text)' }}>{isHi ? m.titleHi : m.titleEn}</strong>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? m.descHi : m.descEn}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* 4 Houses & Sports */}
      {show('sports') ? (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="flex items-center gap-2">
            <Flame size={20} style={{ color: 'var(--amber-text)' }} />
            <h2 className="text-2xl font-bold">
              {isHi ? 'चार सदन प्रणाली व खेलकूद' : '4 Iconic Houses & Sports'}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JNV_HOUSES.map((house) => (
              <article
                key={house.id}
                className="panel-card glass glass-interactive"
                style={{ borderTop: `3px solid ${house.accentHex}` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase"
                    style={{ borderColor: `${house.accentHex}66`, background: `${house.accentHex}1F` }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: house.accentHex }} />
                    {isHi ? house.colorNameHi : house.colorNameEn}
                  </span>
                  <Flag size={16} style={{ color: house.accentHex }} />
                </div>
                <h3 className="text-lg font-bold">{isHi ? house.nameHi : house.nameEn}</h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {isHi ? house.inspirationHi : house.inspirationEn}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? house.descriptionHi : house.descriptionEn}
                </p>
              </article>
            ))}
          </div>

          <div className="panel-card glass">
            <h3 className="panel-title">
              <Trophy size={16} style={{ display: 'inline', marginRight: 6, color: 'var(--verified)' }} />
              {isHi ? 'प्रमुख खेल एवं प्रतियोगिताएँ (क्षेत्रीय भिन्नताएँ संभव)' : 'Major Sports & SGFI / NVS Meets'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {SPORTS_ACTIVITIES.map((sp) => (
                <span key={sp} className="badge badge-new">{sp}</span>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Hostel, School & Dress Code + Campus Support */}
      {show('hostel') ? (
        <section className="panel-card glass">
          <h2 className="panel-title">
            {isHi ? 'छात्रावास, ड्रेस कोड एवं परिसर सुविधाएँ' : 'Hostel, Dress Code & Campus Support'}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[...HOSTEL_AND_DRESS, ...CAMPUS_SUPPORT_FACILITIES].map((item) => (
              <div key={item.id} className="modal-info-box flex flex-col gap-1">
                <strong>{isHi ? item.titleHi : item.titleEn}</strong>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {isHi ? item.descHi : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Interactive A–Z Daily-Use Packing Checklist */}
      {show('az') ? (
        <section className="panel-card glass">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="panel-title">
                <CheckSquare size={18} style={{ display: 'inline', marginRight: 6, color: 'var(--cyan-text)' }} />
                {isHi
                  ? `A–Z दैनिक उपयोग पैकिंग चेकलिस्ट (${packed.length}/${MAX_PACKED})`
                  : `A–Z Daily-Use Packing Checklist (${packed.length}/${MAX_PACKED})`}
              </h2>
              <p className="panel-desc">
                {isHi
                  ? 'आपके ब्राउज़र (localStorage) में सहेजी जाती है — 0 Firestore राइट।'
                  : 'Persisted locally in your browser (max 20 items, 0 Firestore writes).'}
              </p>
            </div>
            <div className="no-print flex gap-2">
              <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
                <Printer size={13} /> {isHi ? 'A4 प्रिंट' : 'Print A4'}
              </button>
              <button type="button" onClick={resetPacked} className="btn btn-ghost btn-sm">
                <RotateCcw size={13} /> {isHi ? 'रीसेट' : 'Reset'}
              </button>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPacking.map((p) => {
              const checked = packed.includes(p.id);
              return (
                <label
                  key={p.id}
                  className="flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs"
                  style={{
                    borderColor: checked ? 'var(--verified-border)' : 'var(--border-subtle)',
                    background: checked ? 'var(--verified-soft)' : 'var(--bg-input)'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePacked(p.id)}
                    className="mt-0.5 h-4 w-4 accent-cyan-400"
                  />
                  <span className="flex-1">
                    <strong className="block">
                      [{p.letter}] {isHi ? p.itemHi : p.itemEn}
                    </strong>
                    <span style={{ color: 'var(--text-subtle)' }}>
                      {isHi ? p.noteHi : p.noteEn}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      ) : null}

      <div className="no-print flex flex-wrap justify-center gap-3">
        <Link href="/e-jnv?topic=campus-life" className="btn btn-primary">
          <Sparkles size={15} /> {isHi ? 'कैंपस जीवन पर नवो से पूछें' : 'Ask Navo About Campus Life'}
        </Link>
        <Link href="/directory" className="btn btn-ghost">
          {isHi ? '652 नवोदय विद्यालय' : '652 JNVs Directory'}
        </Link>
        <Link href="/faq" className="btn btn-amber">
          {isHi ? 'FAQ पढ़ें' : 'Read FAQs'}
        </Link>
        <Link href="/careers#contribute" className="btn btn-ghost">
          {isHi ? 'कैंपस अनुभव साझा करें' : 'Share Campus Story'}
        </Link>
      </div>
    </div>
  );
}
