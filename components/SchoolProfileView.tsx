'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  MessageSquarePlus,
  Printer,
  Share2,
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import type { JnvDirectoryEntry } from '../lib/jnvDirectory';
import type { SubmissionDoc } from '../lib/firestore';
import { getNvsRegionMeta } from '../data/nvs-regions';
import { FAME_CATEGORY_META, getJnvGeoBySlug } from '../data/jnv-geo-directory';

interface SchoolProfileViewProps {
  school: JnvDirectoryEntry;
  extraSummary?: string | null;
  highlights?: string[];
  tips: SubmissionDoc[];
}

export function SchoolProfileView({
  school,
  extraSummary,
  highlights,
  tips
}: SchoolProfileViewProps) {
  const { lang } = useLanguage();
  const geo = getJnvGeoBySlug(school.slug);
  const isHi = lang === 'hi';
  const [copied, setCopied] = useState(false);

  const shareUrl = `https://jnvtimes.in/directory/${school.slug}`;
  const shareText = encodeURIComponent(
    `${school.nameEn} (${school.district}, ${school.state} · ${school.region} RO) — JNV Profile on JNV Times: ${shareUrl}`
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const notListed = isHi ? 'सार्वजनिक रूप से सूचीबद्ध नहीं' : 'Not publicly listed';
  const regionMeta = getNvsRegionMeta(school.region);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Link href="/directory" className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }}>
        <ArrowLeft size={15} />
        {isHi ? 'डायरेक्टरी पर वापस जाएँ' : 'Back to Directory'}
      </Link>

      {/* Main Profile Card */}
      <article className="article-body glass">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-new">
            {regionMeta ? (isHi ? regionMeta.labelHi : regionMeta.labelEn) : `${school.region} RO`}
          </span>
          <span className={`badge ${school.status === 'active' ? 'badge-verified' : 'badge-amber'}`}>
            {school.status === 'active'
              ? isHi
                ? 'सक्रिय'
                : 'Active'
              : isHi
                ? 'प्रस्तावित'
                : 'Pending'}
          </span>
          <span className="badge badge-neutral">
            {isHi ? `सत्यापित: ${school.lastVerified}` : `Verified: ${school.lastVerified}`}
          </span>
        </div>

        <div>
          <h1 className="page-title" style={{ marginBottom: 6 }}>
            {isHi ? school.nameHi : school.nameEn}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={16} style={{ color: 'var(--cyan-text)', flexShrink: 0 }} />
            <span>
              {school.district}, {school.state} · {isHi ? `${school.region} क्षेत्रीय कार्यालय` : `${school.region} Regional Office`}
            </span>
          </p>
        </div>

        <p>
          {extraSummary ||
            (isHi
              ? `${school.nameHi}, ${school.state} में ${school.region} क्षेत्रीय कार्यालय (NVS) के अंतर्गत स्थित एक आवासीय विद्यालय है। प्रवेश, परीक्षा और नवीनतम अपडेट के लिए नीचे दिए गए आधिकारिक संदर्भ और JNVST टूल का उपयोग करें।`
              : `${school.nameEn} is a co-educational residential Jawahar Navodaya Vidyalaya in ${school.district}, ${school.state}, administered under the ${school.region} Regional Office of Navodaya Vidyalaya Samiti (NVS).`)}
        </p>

        {/* Structured Metadata Grid */}
        <div className="modal-info-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div className="modal-info-box">
            <span>{isHi ? 'जिला' : 'District'}</span>
            <strong>{school.district}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'राज्य / केंद्र शासित प्रदेश' : 'State / UT'}</span>
            <strong>{school.state}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'NVS रीजन व मुख्यालय' : 'NVS Region & HQ'}</span>
            <strong>
              {regionMeta ? (isHi ? `${regionMeta.labelHi} (${regionMeta.hqCityHi})` : `${regionMeta.labelEn} (${regionMeta.hqCityEn})`) : `${school.region} RO`}
            </strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'स्थापना वर्ष' : 'Established Year'}</span>
            <strong>{school.establishedYear ?? notListed}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'उपलब्ध स्ट्रीम' : 'Senior Secondary Streams'}</span>
            <strong>{school.stream ?? notListed}</strong>
          </div>
          <div className="modal-info-box">
            <span>{isHi ? 'आधिकारिक स्थिति' : 'Status'}</span>
            <strong>
              {school.status === 'active' ? (isHi ? 'सक्रिय' : 'Active') : isHi ? 'प्रस्तावित' : 'Pending'}
            </strong>
          </div>
        </div>

        {highlights && highlights.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {highlights.map((h) => (
              <span key={h} className="badge badge-neutral">
                {h}
              </span>
            ))}
          </div>
        ) : null}

        {/* Action Links */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 6 }}>
          <a
            href={school.officialWebsite ?? school.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            {school.officialWebsite
              ? isHi
                ? 'आधिकारिक NVS वेबसाइट'
                : 'Official NVS Website'
              : isHi
                ? 'स्रोत संदर्भ देखें'
                : 'View Source Reference'}
            <ExternalLink size={14} />
          </a>
          <a
            href={`https://wa.me/?text=${shareText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm"
          >
            <Share2 size={14} />
            {isHi ? 'WhatsApp पर शेयर करें' : 'Share on WhatsApp'}
          </a>
          <button type="button" onClick={handleCopy} className="btn btn-ghost btn-sm">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? (isHi ? 'लिंक कॉपी हुआ' : 'Link Copied') : isHi ? 'लिंक कॉपी करें' : 'Copy Link'}
          </button>
          <Link href={`/e-jnv?school=${encodeURIComponent(school.slug)}`} className="btn btn-amber btn-sm no-print">
            <Sparkles size={14} />
            {isHi ? 'नवो से पूछें' : 'Ask Navo'}
          </Link>
          <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm no-print">
            <Printer size={14} />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
        </div>

        <p style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', marginTop: 4 }}>
          {isHi
            ? 'नोट: किसी भी प्रकार के पते, फोन नंबर या समन्वय का अनुमान नहीं लगाया गया है। अंतिम प्रवेश विवरण हेतु navodaya.gov.in की जांच करें।'
            : 'Data transparency: Addresses, phone numbers, or coordinates not listed in public NVS sources are omitted rather than estimated. Always verify final admission details at navodaya.gov.in.'}
        </p>
      </article>

      {/* Why It's Known / Famous For & Geo Verification */}
      {geo ? (
        <section className="panel-card glass">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="panel-title">
                {isHi ? 'प्रसिद्ध क्यों है (Highlights & Geography)' : "Why It's Known & Geographical Summary"}
              </h2>
              <p className="panel-desc">
                {isHi ? geo.famousForHi : geo.famousForEn}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="badge badge-new">
                {isHi ? FAME_CATEGORY_META[geo.fameCategory].labelHi : FAME_CATEGORY_META[geo.fameCategory].labelEn}
              </span>
              <span className={`badge ${geo.sourceType === 'official-verified' ? 'badge-verified' : 'badge-amber'}`}>
                {geo.sourceType === 'official-verified'
                  ? isHi ? 'आधिकारिक सत्यापित' : 'Official Verified'
                  : geo.sourceType === 'alumni-reported'
                    ? isHi ? 'पूर्व छात्र रिपोर्टेड' : 'Alumni Reported'
                    : isHi ? 'सत्यापन लंबित' : 'Pending Verification'}
              </span>
            </div>
          </div>

          <div className="grid gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="modal-info-box"><span>{isHi ? 'प्रकार' : 'Hostel Type'}</span><strong>{geo.parentOrHostelType}</strong></div>
            <div className="modal-info-box"><span>{isHi ? 'कक्षाएँ' : 'Classes Offered'}</span><strong>{geo.classesOffered}</strong></div>
            <div className="modal-info-box"><span>{isHi ? 'पिन कोड' : 'PIN Code'}</span><strong>{geo.pincode ?? (isHi ? 'सार्वजनिक सूची में नहीं' : 'Not listed')}</strong></div>
            <div className="modal-info-box"><span>{isHi ? 'निर्देशांक' : 'Coordinates'}</span><strong>{geo.coordinates ? `${geo.coordinates.lat}, ${geo.coordinates.lng}` : (isHi ? 'सत्यापन लंबित' : 'Pending verification')}</strong></div>
          </div>

          <div className="no-print flex flex-wrap gap-2">
            <Link href="/careers#contribute" className="btn btn-ghost btn-sm">
              <MessageSquarePlus size={14} />
              {isHi ? 'विशेषता / पूर्व छात्र नोट भेजें' : 'Submit Fame / Alumni Note'}
            </Link>
            <Link href={`/e-jnv?school=${encodeURIComponent(school.slug)}`} className="btn btn-primary btn-sm">
              <Sparkles size={14} />
              {isHi ? 'इस JNV के बारे में नवो से पूछें' : 'Ask Navo About This JNV'}
            </Link>
            {geo.coordinates ? (
              <a
                href={`https://www.google.com/maps?q=${geo.coordinates.lat},${geo.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm"
              >
                Google Maps <ExternalLink size={12} />
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Admission / JNVST Quick Links */}
      <section className="panel-card glass">
        <h2 className="panel-title">
          {isHi ? 'प्रवेश व JNVST त्वरित लिंक' : 'Admission & JNVST Quick Links'}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <Link href="/tracker" className="modal-info-box glass-interactive" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Calendar size={16} style={{ color: 'var(--cyan-text)' }} />
            <strong>{isHi ? 'JNVST ट्रैकर व पात्रता' : 'JNVST Tracker & Eligibility'}</strong>
            <span>{isHi ? 'आयु गणना व दस्तावेज़ चेकलिस्ट' : 'DOB calculator & checklist'}</span>
          </Link>
          <Link href="/resources" className="modal-info-box glass-interactive" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <BookOpen size={16} style={{ color: 'var(--amber-text)' }} />
            <strong>{isHi ? 'PYQ और स्टडी वॉल्ट' : 'PYQ & Study Vault'}</strong>
            <span>{isHi ? 'कक्षा 6–12 प्रश्न पत्र' : 'Class 6–12 past papers'}</span>
          </Link>
          <Link href="/quiz" className="modal-info-box glass-interactive" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Sparkles size={16} style={{ color: 'var(--verified)' }} />
            <strong>{isHi ? 'दैनिक JNVST क्विज़' : 'Daily JNVST Quiz'}</strong>
            <span>{isHi ? '5 प्रश्नों का अभ्यास सेट' : '5-question practice streak'}</span>
          </Link>
          <Link href="/updates" className="modal-info-box glass-interactive" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <ExternalLink size={16} style={{ color: 'var(--cyan-text)' }} />
            <strong>{isHi ? 'ताज़ा नोटिस और अपडेट्स' : 'Latest Notices & Updates'}</strong>
            <span>{isHi ? 'प्रवेश व परिणाम सूचनाएँ' : 'Admissions & result alerts'}</span>
          </Link>
        </div>
      </section>

      {/* Tips from Seniors & Alumni */}
      <section className="panel-card glass">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <h2 className="panel-title">
              {isHi ? 'सीनियर्स और पूर्व छात्रों के सुझाव' : 'Tips from Seniors & Alumni'}
            </h2>
            <p className="panel-desc">
              {isHi
                ? `${school.nameHi} से जुड़े सत्यापित अनुभव और मार्गदर्शन।`
                : `Verified campus notes and guidance submitted for ${school.nameEn}.`}
            </p>
          </div>
          <Link href="/contribute" className="btn btn-amber btn-sm">
            <MessageSquarePlus size={14} />
            {isHi ? 'सुझाव साझा करें' : 'Share a Tip'}
          </Link>
        </div>

        {tips.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {tips.map((tip) => (
              <div key={tip.id} className="modal-info-box" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  <span className="badge badge-verified">{tip.role}</span>
                  <strong style={{ fontSize: '0.96rem' }}>{tip.title}</strong>
                </div>
                <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                  {tip.message}
                </p>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>
                  — {tip.name} ({tip.schoolName})
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '24px 16px' }}>
            <p style={{ marginBottom: 10 }}>
              {isHi
                ? `अभी तक ${school.district} के लिए कोई सत्यापित सुझाव नहीं है। पहला अनुभव साझा करने वाले सीनियर या पूर्व छात्र बनें!`
                : `No verified tips posted yet for ${school.nameEn}. Be the first senior or alumnus to help incoming Navodayans!`}
            </p>
            <Link href="/contribute" className="btn btn-primary btn-sm">
              {isHi ? 'कैंपस अनुभव भेजें' : 'Submit Campus Tip'}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
