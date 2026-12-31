'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarCheck,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileCheck2,
  MapPin,
  MessageCircle,
  Printer,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  buildGoogleMapsUrl,
  getDistrictFaqs,
  type JnvSchoolDoc
} from '../data/jnv-schools';
import type { JnvSchoolProfile } from '../data/jnv-supaul';
import { getNvsRegionMeta } from '../data/nvs-regions';
import { WHATSAPP_CHANNEL_URL } from '../lib/constants';
import { JnvEligibilityCalculator } from './JnvEligibilityCalculator';
import { SupaulSubNav } from './SupaulSubNav';
import { NearbyDistrictsCard } from './NearbyDistrictsCard';
import type { JnvDistrictLinkDoc } from '../types/jnv';

interface JnvDistrictViewProps {
  school: JnvSchoolDoc;
  siblings: JnvSchoolDoc[];
  nearbyDistricts: JnvSchoolDoc[];
  nearbyBiharCards?: JnvDistrictLinkDoc[];
  canonicalPath: string;
  profile?: JnvSchoolProfile | null;
}

const VERIFICATION_LABELS = {
  'official-verified': {
    en: 'Official Verified',
    hi: 'आधिकारिक सत्यापित',
    cls: 'badge-verified'
  },
  'alumni-reported': {
    en: 'Alumni Reported',
    hi: 'पूर्व छात्र द्वारा साझा',
    cls: 'badge-new'
  },
  'pending-verification': {
    en: 'Pending Verification',
    hi: 'सत्यापन लंबित',
    cls: 'badge-amber'
  }
} as const;

export function JnvDistrictView({
  school,
  siblings,
  nearbyDistricts,
  nearbyBiharCards,
  canonicalPath,
  profile
}: JnvDistrictViewProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedBatch, setSelectedBatch] = useState('All');

  const regionMeta = getNvsRegionMeta(school.nvsRegion);
  const mapsUrl = profile
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.mapsQuery)}`
    : buildGoogleMapsUrl(school);
  const faqs = profile ? profile.faqs : getDistrictFaqs(school);
  const effectiveId = profile ? profile.id : school.id;
  const effectiveEstYear = profile?.establishedYear ?? school.establishmentYear;
  const effectivePin = profile?.pinCode ?? school.pincode;
  const effectiveBadge = profile
    ? profile.verificationStatus === 'verified'
      ? VERIFICATION_LABELS['official-verified']
      : VERIFICATION_LABELS['pending-verification']
    : VERIFICATION_LABELS[school.verificationStatus];
  const canonicalUrl = `https://jnvtimes.in${canonicalPath}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Breadcrumb & Quick Actions */}
      {profile?.id === 'bihar-supaul' && (
        <SupaulSubNav active="overview" verificationStatus={profile.verificationStatus} />
      )}
      <nav aria-label="Breadcrumb" className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Link href="/" className="hover:underline">{isHi ? 'होम' : 'Home'}</Link>
          <span>/</span>
          <Link href="/directory" className="hover:underline">{isHi ? 'डायरेक्टरी' : 'Directory'}</Link>
          <span>/</span>
          <Link href={`/jnv/${school.stateSlug}`} className="hover:underline">
            {isHi ? school.stateHi : school.state}
          </Link>
          <span>/</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            {isHi ? school.districtHi : school.district}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/jnv/${school.stateSlug}`} className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> {isHi ? school.stateHi : school.state}
          </Link>
          <button type="button" onClick={handleCopy} className="btn btn-ghost btn-sm">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? (isHi ? 'कॉपी हुआ' : 'Copied') : (isHi ? 'लिंक कॉपी' : 'Copy Link')}
          </button>
          <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
            <Printer size={14} /> {isHi ? 'प्रिंट' : 'Print'}
          </button>
        </div>
      </nav>

      {/* Hero Header */}
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <div className="flex flex-wrap gap-2 items-center">
          <span className="badge badge-new">
            {regionMeta ? (isHi ? regionMeta.labelHi : regionMeta.labelEn) : `${school.nvsRegion} RO`}
          </span>
          <span className={`badge ${effectiveBadge.cls}`}>{isHi ? effectiveBadge.hi : effectiveBadge.en}</span>
          <span className="badge badge-neutral">{school.affiliation} · {isHi ? 'आवासीय' : 'Residential'}</span>
        </div>

        <h1 className="page-title">
          {isHi ? school.nameHi : school.nameEn}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? `${school.districtHi}, ${school.stateHi} — प्रवेश पात्रता, संदर्भ कटऑफ, पता मार्गदर्शन, दस्तावेज़ चेकलिस्ट और आधिकारिक NVS लिंक।`
            : `${school.district}, ${school.state} — Admission snapshot, reference cutoff context, location & map card, document checklist, and official NVS links.`}
        </p>

        <div className="flex flex-wrap gap-2 no-print" style={{ marginTop: 6 }}>
          <Link
            href={`/e-jnv?school=${encodeURIComponent(effectiveId)}`}
            className="btn btn-primary btn-sm"
          >
            <Sparkles size={14} />
            {isHi ? 'नवो (e-JNV ट्यूटर) से पूछें' : 'Ask Navo (e-JNV Tutor)'}
          </Link>
          <a
            href={profile?.officialWebsiteUrl || school.officialPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
          >
            <ExternalLink size={14} />
            {isHi ? 'आधिकारिक NVS पोर्टल' : 'Official NVS Portal'}
          </a>
        </div>

        {/* Section Jump Tabs */}
        <nav aria-label="Page sections" className="no-print flex flex-wrap gap-1.5 pt-2">
          {[
            { id: 'overview', en: 'Overview', hi: 'परिचय' },
            { id: 'admissions', en: 'Admissions', hi: 'प्रवेश' },
            { id: 'cutoff', en: 'Cutoff', hi: 'कटऑफ' },
            { id: 'academics', en: 'Campus', hi: 'परिसर' },
            ...(profile ? [{ id: 'notices', en: 'Notices', hi: 'सूचनाएँ' }, { id: 'alumni', en: 'Alumni', hi: 'पूर्व छात्र' }] : []),
            { id: 'faqs', en: 'FAQs', hi: 'FAQ' }
          ].map((tab) => (
            <a key={tab.id} href={`#${tab.id}`} className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>
              {isHi ? tab.hi : tab.en}
            </a>
          ))}
        </nav>
      </header>

      {/* Multi-campus switcher when a district has >1 entry */}
      {siblings.length > 1 && (
        <section className="panel-card glass">
          <strong className="text-sm">
            {isHi
              ? `${school.districtHi} जिले में एकाधिक JNV परिसर`
              : `Multiple JNV Campuses Listed in ${school.district}`}
          </strong>
          <div className="flex flex-wrap gap-2">
            {siblings.map((sib) => {
              const active = sib.slug === school.slug;
              return (
                <Link
                  key={sib.slug}
                  href={`/jnv/${sib.stateSlug}/${sib.districtSlug}/${sib.slug}`}
                  className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {isHi ? sib.nameHi : sib.nameEn}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 1: Quick Facts Box */}
      <section id="overview" className="panel-card glass" aria-labelledby="quick-facts-heading">
        <div className="flex items-center gap-2">
          <Building2 size={18} style={{ color: 'var(--cyan-text)' }} />
          <h2 id="quick-facts-heading" className="text-lg font-bold">
            {isHi ? '1. त्वरित तथ्य (Quick Facts)' : '1. Quick Facts Box'}
          </h2>
        </div>

        <div className="modal-info-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div className="modal-info-box">
            <span>{isHi ? 'विद्यालय का नाम' : 'School Name'}</span>
            <strong>{isHi ? school.nameHi : school.nameEn}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'स्थापना वर्ष' : 'Establishment Year'}</span>
            <strong>
              {effectiveEstYear
                ? `${effectiveEstYear}${profile ? ' (~ref.)' : ''}`
                : isHi ? 'सत्यापन लंबित' : 'Pending verification'}
            </strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'बोर्ड संबद्धता' : 'Board Affiliation'}</span>
            <strong>{profile ? profile.affiliationNo : `${school.affiliation} (${school.classesOffered})`}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'परिसर प्रकार व माध्यम' : 'Campus Type & Medium'}</span>
            <strong>{profile ? (isHi ? profile.mediumHi : profile.mediumEn) : school.campusType}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'NVS रीजन' : 'NVS Region'}</span>
            <strong>
              {profile
                ? (isHi ? profile.regionHi : profile.region)
                : regionMeta
                  ? isHi ? `${regionMeta.labelHi} (${regionMeta.hqCityHi})` : `${regionMeta.labelEn} (${regionMeta.hqCityEn})`
                  : `${school.nvsRegion} RO`}
            </strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'संदर्भ / UDISE व सत्यापन' : 'UDISE / Verified'}</span>
            <strong className="text-xs font-medium">
              {profile ? `${profile.udiseNote} · ${profile.lastVerifiedAt}` : school.lastVerified}
            </strong>
          </div>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {profile ? profile.sourceNote : isHi
            ? 'गोपनीयता व सुरक्षा: JNVTimes असत्यापित व्यक्तिगत फ़ोन नंबर या ईमेल प्रकाशित नहीं करता। आधिकारिक संपर्क के लिए हमेशा NVS पोर्टल देखें।'
            : 'Accuracy note: JNVTimes never publishes unverified personal phone numbers or emails. Use the official NVS portal for verified contact notices.'}
        </p>
      </section>

      {/* Section 2: Location & Map Card */}
      <section className="panel-card glass" aria-labelledby="location-map-heading">
        <div className="flex items-center gap-2">
          <MapPin size={18} style={{ color: 'var(--cyan-text)' }} />
          <h2 id="location-map-heading" className="text-lg font-bold">
            {isHi ? '2. स्थान और मैप कार्ड' : '2. Location & Map Card'}
          </h2>
        </div>

        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {profile ? (isHi ? profile.addressDisplayHi : profile.addressDisplay) : (isHi ? school.addressNoteHi : school.addressNoteEn)}
        </p>

        <div className="modal-info-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          <div className="modal-info-box">
            <span>{isHi ? 'जिला / राज्य' : 'District / State'}</span>
            <strong>{isHi ? `${school.districtHi}, ${school.stateHi}` : `${school.district}, ${school.state}`}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'पिन कोड' : 'PIN Code'}</span>
            <strong>{effectivePin ?? (isHi ? 'सत्यापन लंबित' : 'Pending verification')}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'निकटतम परिवहन' : 'Nearest Transit Notes'}</span>
            <strong className="text-xs font-medium">{isHi ? school.transitNoteHi : school.transitNoteEn}</strong>
          </div>
        </div>

        <div
          className="rounded-xl p-4"
          style={{
            background: 'rgba(0, 240, 255, 0.06)',
            border: '1px solid rgba(0, 240, 255, 0.18)'
          }}
        >
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cyan-text)' }}>
            {isHi ? 'विशेषता / क्यों प्रसिद्ध है' : 'Campus Highlights / Famous For'}
          </span>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-primary)' }}>
            {isHi ? school.famousForHi : school.famousForEn}
          </p>
          {school.highlightsTags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {school.highlightsTags.map((tag) => (
                <span key={tag} className="badge badge-neutral">{tag}</span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            <MapPin size={14} />
            {school.coordinates
              ? (isHi ? 'Google Maps (सत्यापित निर्देशांक)' : 'Open Coordinates on Google Maps')
              : (isHi ? 'Google Maps पर खोजें' : 'Search on Google Maps')}
          </a>
          <Link href="/contribute" className="btn btn-ghost btn-sm">
            {isHi ? 'सटीक पता / अपडेट सुझाएँ' : 'Suggest Verified Update'}
          </Link>
        </div>
      </section>

      {/* Section 3: Admission & Eligibility Snapshot */}
      <section id="admissions" className="panel-card glass" aria-labelledby="admission-snapshot-heading">
        <div className="flex items-center gap-2">
          <CalendarCheck size={18} style={{ color: 'var(--cyan-text)' }} />
          <h2 id="admission-snapshot-heading" className="text-lg font-bold">
            {isHi ? '3. प्रवेश व आयु पात्रता झलक' : '3. Admission & Eligibility Snapshot'}
          </h2>
        </div>

        <JnvEligibilityCalculator defaultDistrict={school.district} />

        <div className="modal-info-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          <div className="modal-info-box">
            <span>{isHi ? 'कक्षा 6 (JNVST)' : 'Class 6 (JNVST)'}</span>
            <strong>{isHi ? '1 मई 2015 – 31 जुलाई 2017 (संदर्भ)' : 'May 1, 2015 – Jul 31, 2017 (ref.)'}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'कक्षा 9 (लेटरल एंट्री)' : 'Class 9 (Lateral Entry)'}</span>
            <strong>{isHi ? '1 मई 2012 – 31 जुलाई 2014 (संदर्भ)' : 'May 1, 2012 – Jul 31, 2014 (ref.)'}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'कक्षा 11 (लेटरल एंट्री)' : 'Class 11 (Lateral Entry)'}</span>
            <strong>{isHi ? '1 जून 2010 – 31 जुलाई 2012 (संदर्भ)' : 'Jun 1, 2010 – Jul 31, 2012 (ref.)'}</strong>
          </div>
        </div>

        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {isHi
            ? 'ये तिथियाँ संदर्भ हेतु हैं; प्रत्येक प्रवेश चक्र के आधिकारिक NVS प्रॉस्पेक्टस से जन्मतिथि की पुष्टि अनिवार्य है।'
            : 'These windows are reference guidelines only — verify exact annual DOB cutoffs in the official NVS prospectus.'}
        </p>

        <div className="flex flex-wrap gap-2 no-print">
          <Link
            href={`/jnvst-prep/eligibility?district=${encodeURIComponent(school.district)}`}
            className="btn btn-primary btn-sm"
          >
            <CalendarCheck size={14} />
            {isHi ? 'DOB पात्रता कैलकुलेटर खोलें' : 'Check Eligibility Calculator'}
          </Link>
          <Link href="/jnvst-prep/alerts" className="btn btn-ghost btn-sm">
            {isHi ? 'फॉर्म व एडमिट कार्ड अलर्ट' : 'Form & Admit Card Alerts'}
          </Link>
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm"
          >
            <MessageCircle size={13} />
            {isHi ? 'WhatsApp अलर्ट' : 'WhatsApp Alerts'}
          </a>
        </div>
      </section>

      {/* Section 4: Cutoff & Seat Context */}
      <section id="cutoff" className="panel-card glass" aria-labelledby="cutoff-seat-heading">
        <div className="flex items-center gap-2">
          <TrendingUp size={18} style={{ color: 'var(--cyan-text)' }} />
          <h2 id="cutoff-seat-heading" className="text-lg font-bold">
            {isHi ? '4. कटऑफ व सीट आरक्षण संदर्भ' : '4. Cutoff & Seat Context'}
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="modal-info-box">
            <span>{isHi ? 'ग्रामीण कोटा (Rural)' : 'Rural Quota'}</span>
            <strong className="text-xs font-medium">
              {isHi
                ? 'सामान्यतः जिले की ≥75% सीटें पात्र ग्रामीण छात्रों के लिए आरक्षित।'
                : 'At least 75% of district seats are typically reserved for rural candidates.'}
            </strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'शहरी कोटा (Urban)' : 'Urban Quota'}</span>
            <strong className="text-xs font-medium">
              {isHi
                ? 'शेष सीटें (अधिकतम 25%) शहरी/मिश्रित पात्रता श्रेणी के लिए।'
                : 'Remaining seats (up to 25%) are filled by urban/eligible district candidates.'}
            </strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'आरक्षण (Category & Girls)' : 'Category & Girls Quota'}</span>
            <strong className="text-xs font-medium">
              {isHi
                ? 'SC/ST/OBC (NCL), दिव्यांग व 1/3 छात्राओं हेतु NVS नियमों के अनुसार आरक्षण।'
                : 'SC/ST/OBC (NCL), Divyang, and 1/3 seats for girls as per NVS norms.'}
            </strong>
          </div>
        </div>

        <div
          className="flex items-start gap-2 rounded-lg p-3 text-xs"
          style={{
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            color: 'var(--text-primary)'
          }}
        >
          <ShieldAlert size={15} style={{ flexShrink: 0, marginTop: 1, color: '#f59e0b' }} />
          <span>
            <strong>{isHi ? 'अस्वीकरण:' : 'Disclaimer:'}</strong>{' '}
            {isHi
              ? 'आधिकारिक NVS मेरिट सूची के अधीन। जिलेवार कटऑफ आवेदकों की संख्या, प्रश्नपत्र के स्तर और श्रेणी सीटों के अनुसार हर वर्ष बदलता है।'
              : 'Subject to NVS official merit list. District-wise cutoffs vary every cycle depending on applicant count, paper difficulty, and category seats.'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          <Link href="/jnvst-prep/cutoff-checker" className="btn btn-ghost btn-sm">
            <TrendingUp size={14} />
            {isHi ? 'कटऑफ अनुमानक देखें' : 'Open Cutoff Checker'}
          </Link>
          <Link href="/jnvst-prep" className="btn btn-ghost btn-sm">
            <BookOpen size={14} />
            {isHi ? 'PYQ व सिलेबस लाइब्रेरी' : 'PYQ & Syllabus Library'}
          </Link>
        </div>
      </section>

      {/* Academics & Campus Highlights */}
      <section id="academics" className="panel-card glass">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            {isHi ? 'शैक्षणिक व परिसर विशेषताएँ' : 'Academics & Campus Highlights'}
          </h2>
          <Link href="/campus-life" className="btn btn-ghost btn-sm no-print">
            {isHi ? 'JNV कैंपस लाइफ →' : 'JNV Campus Life →'}
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(profile?.highlights ?? []).map((h) => (
            <div key={h.titleEn} className="modal-info-box">
              <strong>{isHi ? h.titleHi : h.titleEn}</strong>
              <span className="text-xs">{isHi ? h.detailHi : h.detailEn}</span>
            </div>
          ))}
          {(profile?.academics ?? [
            {
              titleEn: 'CBSE Residential Academics (Classes 6–12)',
              titleHi: 'CBSE आवासीय शिक्षा (कक्षा 6–12)',
              detailEn: 'Standard NVS three-language curriculum with science/computer labs and residential house mentoring.',
              detailHi: 'मानक NVS त्रिभाषा पाठ्यक्रम, प्रयोगशालाएँ और आवासीय हाउस मार्गदर्शन।'
            },
            {
              titleEn: 'Sports, NCC & Annual Calendar',
              titleHi: 'खेल, NCC व वार्षिक कैलेंडर',
              detailEn: 'Co-curricular events spanning NVS cluster/regional sports, Scouts & Guides, and cultural meets.',
              detailHi: 'क्लस्टर/क्षेत्रीय खेल, स्काउट्स एवं गाइड्स और सांस्कृतिक गतिविधियाँ।'
            }
          ]).map((a) => (
            <div key={a.titleEn} className="modal-info-box">
              <strong>{isHi ? a.titleHi : a.titleEn}</strong>
              <span className="text-xs">{isHi ? a.detailHi : a.detailEn}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Supaul / Profile-Specific Notices & Circulars */}
      {profile && profile.notices.length > 0 && (
        <section id="notices" className="panel-card glass">
          <h2 className="text-lg font-bold">
            {isHi ? 'सूचनाएँ, TC व परिपत्र' : 'Notices, TC & Circulars'}
          </h2>
          <div className="grid gap-2.5">
            {profile.notices.map((n) => (
              <div
                key={n.id}
                className="flex flex-col gap-1.5 rounded-xl p-3 sm:flex-row sm:items-center sm:justify-between"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
              >
                <div>
                  <div className="flex flex-wrap gap-2 items-center mb-1">
                    <span className="badge badge-new text-[10px]">{isHi ? n.tagHi : n.tagEn}</span>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{n.date}</span>
                  </div>
                  <strong className="text-sm">{isHi ? n.titleHi : n.titleEn}</strong>
                </div>
                <a href={n.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm shrink-0">
                  navodaya.gov.in <ExternalLink size={12} />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Alumni & Mentorship Wall */}
      {profile && (
        <section id="alumni" className="panel-card glass">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold">
              <Users size={18} style={{ color: 'var(--cyan-text)' }} />
              {isHi ? 'पूर्व छात्र व मेंटरशिप वॉल' : 'Alumni & Mentorship Wall'}
            </h2>
            <span className="badge badge-neutral">JNV {school.district}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 no-print">
            {profile.alumniBatches.map((batch) => (
              <button
                key={batch}
                type="button"
                onClick={() => setSelectedBatch(batch)}
                className={`btn btn-sm ${selectedBatch === batch ? 'btn-primary' : 'btn-ghost'}`}
              >
                {batch}
              </button>
            ))}
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isHi
              ? `बैच "${selectedBatch}" के लिए कोई व्यक्तिगत नाम बिना पूर्व छात्र सहमति के प्रकाशित नहीं किया गया है। अपनी कहानी या मार्गदर्शन साझा करें!`
              : `No unverified individual names are listed for batch "${selectedBatch}". Verified alumni can submit profiles and mentorship tips anytime.`}
          </p>
          <div className="flex flex-wrap gap-2 no-print">
            <Link href="/alumni" className="btn btn-ghost btn-sm">{isHi ? 'पूर्व छात्र डायरेक्टरी' : 'Alumni Directory'}</Link>
            <Link href="/careers" className="btn btn-ghost btn-sm">{isHi ? 'करियर मार्गदर्शन' : 'Career Guidance'}</Link>
            <Link href="/contribute" className="btn btn-primary btn-sm">{isHi ? 'अपना बैच प्रोफ़ाइल भेजें' : 'Submit Alumni Note'}</Link>
          </div>
        </section>
      )}

      {/* Section 5: Document Checklist & FAQs */}
      <section id="faqs" className="panel-card glass" aria-labelledby="docs-faq-heading">
        <div className="flex items-center gap-2">
          <FileCheck2 size={18} style={{ color: 'var(--cyan-text)' }} />
          <h2 id="docs-faq-heading" className="text-lg font-bold">
            {isHi ? '5. दस्तावेज़ चेकलिस्ट व अक्सर पूछे जाने वाले प्रश्न (FAQ)' : '5. Document Checklist & FAQs'}
          </h2>
        </div>

        <ul className="grid gap-2 sm:grid-cols-2 text-sm" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {(isHi
            ? [
                'जिले का निवास प्रमाणपत्र (District Domicile / Residence Proof)',
                'ग्रामीण क्षेत्र अध्ययन प्रमाणपत्र (यदि ग्रामीण कोटा लागू हो)',
                'जन्म प्रमाणपत्र (Date of Birth Proof)',
                'जाति / श्रेणी प्रमाणपत्र (SC / ST / OBC-NCL, यदि लागू हो)',
                'प्रधानाध्यापक द्वारा सत्यापित अध्ययन प्रमाणपत्र (कक्षा 3–5 / वर्तमान कक्षा)',
                'मेडिकल फिटनेस व हालिया पासपोर्ट फ़ोटो'
              ]
            : [
                'District Domicile / Residence Proof',
                'Rural Area Study Certificate (if claiming rural quota)',
                'Valid Date of Birth (DOB) Proof',
                'Category Certificate (SC / ST / OBC-NCL, if applicable)',
                'Headmaster-verified Study Certificate (Classes 3–5 / current)',
                'Medical Fitness Certificate & recent passport photographs'
              ]
          ).map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 rounded-lg p-2.5"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}
            >
              <Check size={14} style={{ color: 'var(--cyan-text)', marginTop: 3, flexShrink: 0 }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2 no-print">
          <Link href="/resources/admission-documents" className="btn btn-primary btn-sm">
            <FileCheck2 size={14} />
            {isHi ? 'पूर्ण दस्तावेज़ चेकलिस्ट' : 'Full Document Checklist'}
          </Link>
          <Link href={`/e-jnv?school=${encodeURIComponent(effectiveId)}`} className="btn btn-ghost btn-sm">
            <Sparkles size={14} />
            {isHi ? 'इस JNV के बारे में नवो से पूछें' : 'Ask e-JNV Tutor'}
          </Link>
        </div>

        {/* Bilingual FAQ Accordion */}
        <div className="mt-2 flex flex-col gap-2">
          {faqs.map((faq, idx) => {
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
                  style={{ color: 'var(--text-primary)' }}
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

      {/* Nearby Districts Internal Linking Loop */}
      {nearbyBiharCards && nearbyBiharCards.length > 0 ? (
        <NearbyDistrictsCard
          districts={nearbyBiharCards}
          currentDistrictName={school.district}
        />
      ) : nearbyDistricts.length > 0 && (
        <section className="panel-card glass no-print" aria-labelledby="nearby-districts-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="nearby-districts-heading" className="text-base font-bold">
              {isHi
                ? `${school.stateHi} के अन्य जिले (Nearby Districts)`
                : `Nearby Districts in ${school.state}`}
            </h2>
            <Link href={`/jnv/${school.stateSlug}`} className="text-xs font-semibold underline" style={{ color: 'var(--cyan-text)' }}>
              {isHi ? 'पूरा राज्य हब देखें →' : 'View All in State →'}
            </Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
            {nearbyDistricts.map((nb) => (
              <Link
                key={nb.slug}
                href={`/jnv/${nb.stateSlug}/${nb.districtSlug}`}
                className="rounded-xl p-3 text-sm transition hover:border-cyan-400"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}
              >
                <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {isHi ? nb.nameHi : nb.nameEn}
                </div>
                <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {isHi ? nb.districtHi : nb.district} · {nb.nvsRegion} RO
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
