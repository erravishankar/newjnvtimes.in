'use client';

import Link from 'next/link';
import { useLanguage } from '../app/components/LanguageProvider';

export function AboutClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <article className="article-body glass">
      <span className="badge badge-new" style={{ width: 'fit-content' }}>
        {isHi ? 'हमारे बारे में' : 'About Us'}
      </span>
      <h1 className="page-title">{isHi ? 'JNV Times के बारे में' : 'About JNV Times'}</h1>
      <p>
        {isHi ? (
          <>
            <strong>JNV Times (jnvtimes.in)</strong> भारत के सभी 8 NVS क्षेत्रीय कार्यालयों में जवाहर नवोदय विद्यालय (JNV) के छात्रों, पूर्व छात्रों, शिक्षकों, अभिभावकों और JNVST अभ्यर्थियों के लिए निर्मित एक स्वतंत्र डिजिटल मंच है।
          </>
        ) : (
          <>
            <strong>JNV Times (jnvtimes.in)</strong> is an independent, community-first digital hub dedicated to Jawahar Navodaya Vidyalaya (JNV) students, alumni, teachers, parents, and JNVST aspirants across all 8 NVS Regional Offices in India.
          </>
        )}
      </p>
      <p>
        {isHi
          ? 'हमारा उद्देश्य नवोदय से जुड़ी शैक्षणिक जानकारी को हर मोबाइल नेटवर्क पर स्पष्ट, सटीक और तेज़ बनाना है — JNVST कक्षा 6, 9 व 11 प्रवेश, आधिकारिक PYQ लिंक, 650 विद्यालयों की डायरेक्टरी, दैनिक क्विज़ और पूर्व छात्र मार्गदर्शन एक ही स्थान पर।'
          : 'Our goal is to make Navodaya-related educational information clear, accurate, and fast to access on every mobile network—organizing JNVST Class 6, 9, and 11 admission timelines, official PYQ links, a 650-school directory, daily practice quizzes, and verified alumni mentorship in one structured platform.'}
      </p>
      <h2 className="panel-title">
        {isHi ? 'संपादकीय मानक व स्वतंत्रता' : 'Editorial Standards & Independence'}
      </h2>
      <p>
        {isHi ? (
          <>
            हमारी सभी मार्गदर्शिकाएँ सार्वजनिक शैक्षणिक सूचनाओं के आधार पर जाँची जाती हैं। JNV Times नवोदय विद्यालय समिति (NVS), CBSE या शिक्षा मंत्रालय (भारत सरकार) से <strong>संबद्ध नहीं</strong> है।
          </>
        ) : (
          <>
            Every guide, exam tracker, and school summary published on jnvtimes.in is reviewed against publicly available academic circulars before publication. JNV Times is <strong>not</strong> affiliated with, endorsed by, or operated by Navodaya Vidyalaya Samiti (NVS), CBSE, or the Ministry of Education, Government of India.
          </>
        )}
      </p>
      <div className="modal-info-grid">
        <div className="modal-info-box">
          <span>{isHi ? 'कवरेज' : 'Coverage'}</span>
          <strong>{isHi ? '8 NVS रीजन · 650 JNV' : '8 NVS Regions · 650 JNVs'}</strong>
        </div>
        <div className="modal-info-box">
          <span>{isHi ? 'भाषाएँ' : 'Languages'}</span>
          <strong>{isHi ? 'अंग्रेज़ी व हिन्दी (EN | हिं)' : 'English & Hindi (EN | हिं)'}</strong>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Link href="/contact" className="btn btn-primary btn-sm">
          {isHi ? 'संपादकीय डेस्क से संपर्क' : 'Contact Editorial Desk'}
        </Link>
        <Link href="/disclaimer" className="btn btn-ghost btn-sm">
          {isHi ? 'पूर्ण अस्वीकरण पढ़ें' : 'Read Full Disclaimer'}
        </Link>
        <Link href="/privacy-policy" className="btn btn-ghost btn-sm">
          {isHi ? 'गोपनीयता नीति' : 'Privacy Policy'}
        </Link>
      </div>
    </article>
  );
}

export function ContactClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <article className="article-body glass">
      <span className="badge badge-amber" style={{ width: 'fit-content' }}>
        {isHi ? 'संपर्क' : 'Contact'}
      </span>
      <h1 className="page-title">{isHi ? 'JNV Times से संपर्क करें' : 'Contact JNV Times'}</h1>
      <p>
        {isHi
          ? 'सुधार, कैंपस कहानी, पूर्व छात्र छात्रवृत्ति पहल या विज्ञापन पूछताछ के लिए हमारे संपादकीय डेस्क से सीधे संपर्क करें:'
          : 'Have a correction, campus story, alumni scholarship drive, or advertising inquiry? Reach our editorial desk directly:'}
      </p>
      <div className="modal-info-grid">
        <div className="modal-info-box">
          <span>{isHi ? 'संपादकीय व सुधार' : 'Editorial & Corrections'}</span>
          <strong>hello@jnvtimes.in</strong>
        </div>
        <div className="modal-info-box">
          <span>{isHi ? 'प्रतिक्रिया समय' : 'Typical Response'}</span>
          <strong>{isHi ? '24–48 घंटों के भीतर' : 'Within 24–48 hours'}</strong>
        </div>
      </div>
      <p>
        {isHi
          ? 'छात्र, शिक्षक और पूर्व छात्र हमारे मॉडरेटेड सबमिशन फ़ॉर्म के माध्यम से भी कैंपस समाचार साझा कर सकते हैं।'
          : 'Students, teachers, and alumni can also share campus news directly through our moderated submissions form.'}
      </p>
      <Link href="/contribute" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
        {isHi ? 'कैंपस समाचार भेजें →' : 'Submit Campus News →'}
      </Link>
    </article>
  );
}

export function PrivacyPolicyClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <article className="article-body glass">
      <span className="badge badge-verified" style={{ width: 'fit-content' }}>
        {isHi ? 'कानूनी व गोपनीयता' : 'Legal & Privacy'}
      </span>
      <h1 className="page-title">{isHi ? 'गोपनीयता नीति' : 'Privacy Policy'}</h1>
      <p>
        <strong>{isHi ? 'प्रभावी तिथि:' : 'Effective Date:'}</strong>{' '}
        {isHi ? '30 दिसंबर 2026' : 'December 30, 2026'}
      </p>
      <p>
        {isHi
          ? 'JNV Times (jnvtimes.in) पर हम आपकी गोपनीयता का सम्मान करते हैं और डेटा संग्रह को न्यूनतम व पारदर्शी रखते हैं।'
          : 'At JNV Times (jnvtimes.in), we respect visitor privacy and keep data collection minimal, transparent, and compliant with standard Google AdSense and analytics requirements.'}
      </p>
      <h2 className="panel-title">
        {isHi ? '1. लोकल ब्राउज़र स्टोरेज' : '1. Local Browser Storage'}
      </h2>
      <p>
        {isHi
          ? 'डार्क/लाइट थीम, अंग्रेज़ी/हिन्दी भाषा विकल्प, रीडिंग लिस्ट बुकमार्क, दैनिक क्विज़ स्ट्रीक और दस्तावेज़ चेकलिस्ट केवल आपके ब्राउज़र के localStorage में सेव होती हैं। हम यह डेटा कभी बेचते या साझा नहीं करते।'
          : 'Preferences such as dark/light theme, English/Hindi language selection, saved Reading List bookmarks, daily quiz streak count, and your JNVST document checklist are stored exclusively inside your browser’s localStorage. We do not sell, rent, or trade this data.'}
      </p>
      <h2 className="panel-title">2. Google Analytics 4</h2>
      <p>
        {isHi
          ? 'हम समग्र ट्रैफ़िक रुझानों को समझने के लिए IP गुमनामीकरण सक्षम Google Analytics 4 का उपयोग करते हैं।'
          : 'We use Google Analytics 4 with IP anonymization enabled to measure aggregate traffic trends so we can improve educational content for students across India.'}
      </p>
      <h2 className="panel-title">
        {isHi ? '3. Google AdSense एवं विज्ञापन कुकीज़' : '3. Google AdSense & Advertising Cookies'}
      </h2>
      <p>
        {isHi ? (
          <>
            Google सहित तृतीय-पक्ष विक्रेता पिछली विज़िट के आधार पर विज्ञापन दिखाने के लिए कुकीज़ का उपयोग करते हैं। आप{' '}
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              Google Ads Settings
            </a>{' '}
            पर जाकर व्यक्तिगत विज्ञापनों से ऑप्ट-आउट कर सकते हैं।
          </>
        ) : (
          <>
            Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites. Users may opt out of personalized advertising by visiting{' '}
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              Google Ads Settings
            </a>{' '}
            or{' '}
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              aboutads.info
            </a>.
          </>
        )}
      </p>
      <h2 className="panel-title">
        {isHi ? '4. सामुदायिक सबमिशन' : '4. Community Submissions'}
      </h2>
      <p>
        {isHi
          ? '/contribute या /alumni के माध्यम से भेजे गए सुझाव प्रकाशन से पहले मैन्युअल रूप से जाँचे जाते हैं। कृपया निजी फोन नंबर या पता साझा न करें। हटाने के अनुरोध हेतु hello@jnvtimes.in पर ईमेल करें।'
          : 'Stories, tips, and alumni profiles submitted via /contribute or /alumni are reviewed manually before appearing publicly. Please avoid submitting personal phone numbers, home addresses, or confidential student records. Email hello@jnvtimes.in to request removal.'}
      </p>
    </article>
  );
}

export function DisclaimerClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <article className="article-body glass">
      <span className="badge badge-urgent" style={{ width: 'fit-content' }}>
        {isHi ? 'महत्वपूर्ण सूचना' : 'Important Notice'}
      </span>
      <h1 className="page-title">{isHi ? 'अस्वीकरण (Disclaimer)' : 'Disclaimer'}</h1>
      <p>
        {isHi ? (
          <>
            <strong>JNV Times (jnvtimes.in)</strong> एक <strong>स्वतंत्र</strong> डिजिटल पोर्टल है। यह नवोदय विद्यालय समिति (NVS), CBSE या भारत सरकार के शिक्षा मंत्रालय की आधिकारिक वेबसाइट <strong>नहीं</strong> है।
          </>
        ) : (
          <>
            <strong>JNV Times (jnvtimes.in)</strong> is an <strong>independent</strong> digital portal created for Jawahar Navodaya Vidyalaya (JNV) students, alumni, teachers, and aspirants. It is <strong>not</strong> an official website of Navodaya Vidyalaya Samiti (NVS), CBSE, or the Ministry of Education, Government of India.
          </>
        )}
      </p>
      <p>
        {isHi ? (
          <>
            अंतिम प्रवेश पत्र, सीट मैट्रिक्स, परिणाम और भर्ती परिपत्रों की पुष्टि सदैव सीधे{' '}
            <a href="https://navodaya.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              navodaya.gov.in
            </a>{' '}
            और{' '}
            <a href="https://www.cbse.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              cbse.gov.in
            </a>{' '}
            पर करें।
          </>
        ) : (
          <>
            Readers must always verify final admit cards, seat matrices, result notifications, and recruitment circulars directly on{' '}
            <a href="https://navodaya.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              navodaya.gov.in
            </a>{' '}
            and{' '}
            <a href="https://www.cbse.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              cbse.gov.in
            </a>.
          </>
        )}
      </p>
    </article>
  );
}

export function TermsClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <article className="article-body glass">
      <span className="badge badge-verified" style={{ width: 'fit-content' }}>
        {isHi ? 'कानूनी · उपयोग की शर्तें' : 'Legal · Terms of Use'}
      </span>
      <h1 className="page-title">{isHi ? 'उपयोग की शर्तें' : 'Terms of Use'}</h1>
      <p>
        <strong>{isHi ? 'प्रभावी तिथि:' : 'Effective Date:'}</strong>{' '}
        {isHi ? '30 दिसंबर 2026' : 'December 30, 2026'}
      </p>
      <p>
        {isHi
          ? 'JNV Times (jnvtimes.in) का उपयोग करके आप इस स्वतंत्र शैक्षणिक पोर्टल का ज़िम्मेदारी और वैध शैक्षणिक उद्देश्यों के लिए उपयोग करने की सहमति देते हैं।'
          : 'By accessing JNV Times (jnvtimes.in), you agree to use this independent educational portal responsibly for lawful academic and informational purposes.'}
      </p>
      <h2 className="panel-title">
        {isHi ? '1. शैक्षणिक उद्देश्य व सत्यापन' : '1. Informational Purpose & Verification'}
      </h2>
      <p>
        {isHi ? (
          <>
            सभी गाइड, अनौपचारिक कटऑफ अनुमान, ट्रैकर व डायरेक्टरी रिकॉर्ड छात्रों की सहायता हेतु हैं। अंतिम पुष्टि सदैव{' '}
            <a href="https://navodaya.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              navodaya.gov.in
            </a>{' '}
            पर करें।
          </>
        ) : (
          <>
            Guides, unofficial cutoff estimators, exam trackers, syllabus summaries, and directory records are compiled to support students, parents, teachers, and alumni. Always verify final circulars directly at{' '}
            <a href="https://navodaya.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan-text)' }}>
              navodaya.gov.in
            </a>.
          </>
        )}
      </p>
      <h2 className="panel-title">
        {isHi ? '2. सामुदायिक सबमिशन' : '2. Community Submissions'}
      </h2>
      <p>
        {isHi
          ? '/contribute या /alumni पर भेजी गई सामग्री शालीन, सटीक और निजी जानकारी से मुक्त होनी चाहिए। प्रकाशन से पहले संपादकीय समीक्षा की जाती है।'
          : 'Content submitted through /contribute or /alumni must be respectful, accurate, and free of personal phone numbers, home addresses, or confidential student records. Submissions are moderated before publication.'}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <Link href="/privacy-policy" className="btn btn-ghost btn-sm">
          {isHi ? 'गोपनीयता नीति' : 'Privacy Policy'}
        </Link>
        <Link href="/disclaimer" className="btn btn-ghost btn-sm">
          {isHi ? 'अस्वीकरण' : 'Disclaimer'}
        </Link>
        <Link href="/contact" className="btn btn-primary btn-sm">
          {isHi ? 'संपर्क करें' : 'Contact Us'}
        </Link>
      </div>
    </article>
  );
}
