'use client';

import Link from 'next/link';
import { Award, Compass, Flag, Flame, Globe, GraduationCap, Trophy, Users } from 'lucide-react';
import { JNV_HOUSES } from '../data/jnv-houses';
import { useLanguage } from '../app/components/LanguageProvider';

export function CampusLifeClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const pillars = [
    {
      Icon: GraduationCap,
      title: isHi ? 'निःशुल्क गुणवत्तापूर्ण शिक्षा' : 'Free Quality Education',
      badge: isHi ? 'कक्षा 6–12 आवासीय' : 'Classes 6–12 Residential',
      desc: isHi
        ? 'शिक्षा, छात्रावास, भोजन, यूनिफ़ॉर्म और किताबें निःशुल्क। कक्षा 9–12 में केवल गैर-छूट वाली श्रेणियों हेतु न्यूनतम VVN शुल्क लागू होता है।'
        : 'Boarding, lodging, uniforms, textbooks, and meals are provided free. Nominal VVN fees apply only to non-exempt categories in Classes 9–12 per NVS norms.'
    },
    {
      Icon: Globe,
      title: isHi ? 'कक्षा 9 माइग्रेशन योजना' : 'Migration Scheme in Class 9',
      badge: isHi ? 'राष्ट्रीय एकता' : 'National Integration',
      desc: isHi
        ? 'लगभग 30% छात्र एक वर्ष के लिए हिन्दी भाषी और अहिन्दी भाषी राज्यों के पेयर JNV में जाकर नई भाषा, संस्कृति और मित्रता का अनुभव करते हैं।'
        : 'Up to 30% of Class 9 students spend one academic year in a linked JNV in a different linguistic region, fostering harmony and cultural exchange.'
    },
    {
      Icon: Trophy,
      title: isHi ? 'खेल / NCC / स्काउट्स & गाइड्स' : 'Sports, NCC & Scouts & Guides',
      badge: isHi ? 'शाम 5 बजे मैदान सत्र' : 'Evening 5 PM Ground',
      desc: isHi
        ? 'खो-खो, कबड्डी, वॉलीबॉल, एथलेटिक्स, योग, NCC परेड और स्काउटिंग कैम्प के माध्यम से नेतृत्व, अनुशासन और फिटनेस का विकास।'
        : 'Cluster, Regional, and SGFI national sports pathways alongside NCC parades, NSS outreach, and Scouts & Guides programmes.'
    },
    {
      Icon: Users,
      title: isHi ? 'मेस और छात्रावास समुदाय' : 'Mess & Hostel Community',
      badge: isHi ? 'जीवन भर की मित्रता' : 'Shared Brotherhood',
      desc: isHi
        ? 'साझा डाइनिंग हॉल भोजन, प्रातः पीटी, प्रार्थना सभा, इंटर-हाउस प्रतियोगिताएँ और रात्रि अध्ययन समय नवोदय को एक परिवार बनाते हैं।'
        : 'Shared dining hall meals, morning PT, assembly, inter-house competitions, and supervised night prep forge lifelong bonds across batches.'
    }
  ];

  const schedule = [
    { time: '05:30 AM', en: 'Wake-up & Morning PT / Yoga', hi: 'जागरण एवं प्रातः पीटी / योग' },
    { time: '07:45 AM', en: 'Morning Assembly & Thought of the Day', hi: 'प्रार्थना सभा एवं आज का विचार' },
    { time: '08:15 AM', en: 'Academic Sessions & Lab Practicals', hi: 'कक्षाएँ एवं प्रयोगशाला अभ्यास' },
    { time: '01:45 PM', en: 'Dining Hall Lunch & Short Rest', hi: 'भोजनालय में दोपहर का भोजन व विश्राम' },
    { time: '04:30 PM', en: 'Evening Sports, NCC & Clubs', hi: 'सांयकालीन खेल, NCC व क्लब गतिविधियाँ' },
    { time: '06:30 PM', en: 'Supervised Evening Prep Study', hi: 'सांयकालीन नियंत्रित अध्ययन समय' },
    { time: '08:30 PM', en: 'Dinner, Night Study & Lights Out', hi: 'रात्रि भोजन, स्वाध्याय व विश्राम' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-new w-fit">
          <Compass size={12} />
          {isHi ? 'नवोदय जीवन की झलक' : 'Inside Navodaya Life'}
        </span>
        <h1 className="page-title">
          {isHi ? (
            <>
              JNV <span className="text-gradient">कैंपस जीवन</span> व चार सदन
            </>
          ) : (
            <>
              JNV <span className="text-gradient">Campus Life</span> &amp; 4 Houses
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'अरावली, नीलगिरि, शिवालिक और उदयगिरि सदनों की परंपरा, कक्षा 9 माइग्रेशन योजना, खेल/NCC और आवासीय हॉस्टल समुदाय का विस्तृत परिचय।'
            : 'Explore the 4 iconic JNV Houses (Aravalli, Nilgiri, Shivalik, Udaigiri), free residential education, the Class 9 Migration Scheme, sports/NCC, and mess & hostel community.'}
        </p>
      </header>

      {/* Four Houses System */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Flame size={20} style={{ color: 'var(--amber-text)' }} />
          <h2 className="text-2xl font-bold">
            {isHi ? 'चार सदन प्रणाली (Four-House System)' : 'The 4 Iconic JNV Houses'}
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {JNV_HOUSES.map((house) => (
            <article
              key={house.id}
              className="panel-card glass glass-interactive"
              style={{
                borderTop: `3px solid ${house.accentHex}`
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide"
                  style={{
                    borderColor: `${house.accentHex}66`,
                    background: `${house.accentHex}1F`,
                    color: 'var(--text-primary)'
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '999px',
                      background: house.accentHex
                    }}
                  />
                  {isHi ? house.colorNameHi : house.colorNameEn}
                </span>
                <Flag size={16} style={{ color: house.accentHex }} />
              </div>
              <h3 className="text-lg font-bold">
                {isHi ? house.nameHi : house.nameEn}
              </h3>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {isHi ? house.inspirationHi : house.inspirationEn}
              </p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {isHi ? house.descriptionHi : house.descriptionEn}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Core Campus Highlights */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Award size={20} style={{ color: 'var(--cyan-text)' }} />
          <h2 className="text-2xl font-bold">
            {isHi ? 'आवासीय जीवन की प्रमुख विशेषताएँ' : 'Highlights of JNV Residential Life'}
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {pillars.map(({ Icon, title, badge, desc }) => (
            <article key={title} className="panel-card glass glass-interactive">
              <div className="flex items-center justify-between gap-2">
                <span className="badge badge-new">{badge}</span>
                <Icon size={18} style={{ color: 'var(--cyan-text)' }} />
              </div>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Typical Daily Schedule */}
      <section className="panel-card glass">
        <h2 className="panel-title">
          {isHi ? 'सामान्य आवासीय दिनचर्या' : 'Typical Residential Day'}
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {schedule.map((row) => (
            <div key={row.time} className="modal-info-box flex items-center gap-3">
              <span className="badge badge-amber shrink-0 font-mono">{row.time}</span>
              <strong style={{ fontSize: '0.88rem' }}>{isHi ? row.hi : row.en}</strong>
            </div>
          ))}
        </div>
        <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
          {isHi
            ? 'नोट: समय-सारिणी सर्दी/गर्मी और संबंधित विद्यालय के अनुसार थोड़ी भिन्न हो सकती है।'
            : 'Note: Exact bell timings vary slightly between summer-bound and winter-bound JNVs.'}
        </p>
      </section>

      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/directory" className="btn btn-primary">
          {isHi ? '650 नवोदय विद्यालय देखें' : 'Explore 650 JNVs'}
        </Link>
        <Link href="/faq" className="btn btn-amber">
          {isHi ? 'FAQ पढ़ें' : 'Read FAQs'}
        </Link>
        <Link href="/contribute" className="btn btn-ghost">
          {isHi ? 'अपनी कैंपस कहानी भेजें' : 'Share Your Campus Story'}
        </Link>
      </div>
    </div>
  );
}
