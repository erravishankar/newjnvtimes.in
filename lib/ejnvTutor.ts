/* ==========================================================================
   Navo (e-JNV Tutor) — Grounded Bilingual Local Engine (/lib/ejnvTutor.ts)
   - Zero hallucinated dates, cutoffs, or contact numbers.
   - Zero Firestore read/write cost.
   - Pulls directly from verified local datasets in /data/*.
   ========================================================================== */

import { JNVST_EXAM_PATTERNS, ADMISSION_DOCUMENTS } from '../data/jnv-syllabus';
import { JNV_FAQS } from '../data/jnv-faq';
import { JNV_HOUSES } from '../data/jnv-houses';
import { JNVST_PYQ_QA } from '../data/jnvst-pyq-qa';
import { JNVST_ALL_QUESTIONS } from '../data/jnvst-prep';
import { NVS_REGIONS_META } from '../data/nvs-regions';
import { filterDirectorySchools, getAllDirectorySchools } from './jnvDirectory';

export interface TutorLink {
  labelEn: string;
  labelHi: string;
  href: string;
  external?: boolean;
}

export interface TutorReply {
  textEn: string;
  textHi: string;
  links: TutorLink[];
}

const OFFICIAL_LINK: TutorLink = {
  labelEn: 'Verify at navodaya.gov.in',
  labelHi: 'navodaya.gov.in पर सत्यापित करें',
  href: 'https://navodaya.gov.in',
  external: true
};

export function answerWithNavo(rawQuery: string): TutorReply {
  const q = rawQuery.trim().toLowerCase();

  // 1. Guardrail: Official dates / phone / address / guaranteed cutoff
  if (/phone|contact number|email of jnv|address of jnv|exact date|result date|official cutoff|cut off marks guaranteed/.test(q)) {
    return {
      textEn:
        'I cannot verify or invent official exam dates, final cutoff scores, or individual JNV phone numbers/street addresses. Always check official notifications and school portals directly at navodaya.gov.in. You can use our unofficial trend estimator on /tracker for practice planning.',
      textHi:
        'मैं आधिकारिक परीक्षा तिथियाँ, अंतिम कटऑफ अंक या किसी JNV के फोन नंबर/पते का अनुमान नहीं लगाता। कृपया सदैव navodaya.gov.in पर आधिकारिक सूचनाएँ जांचें। तैयारी योजना के लिए /tracker का अनौपचारिक अनुमान देख सकते हैं।',
      links: [
        { labelEn: 'Exam Tracker', labelHi: 'एग्ज़ाम ट्रैकर', href: '/tracker' },
        { labelEn: 'JNV Directory', labelHi: 'JNV डायरेक्टरी', href: '/directory' },
        OFFICIAL_LINK
      ]
    };
  }

  // 2. Class 6 / Class 9 Pattern & Syllabus
  if (/class 6.*pattern|6 pattern|syllabus|exam pattern|marking scheme|class 9.*pattern|lest/.test(q)) {
    const isC9 = /class 9|9 pattern|lest|lateral/.test(q);
    const p = isC9 ? JNVST_EXAM_PATTERNS[1] : JNVST_EXAM_PATTERNS[0];
    const secEn = p.sections.map((s) => `• ${s.subjectEn}: ${s.questions} Qs (${s.marks} marks)`).join('\n');
    const secHi = p.sections.map((s) => `• ${s.subjectHi}: ${s.questions} प्रश्न (${s.marks} अंक)`).join('\n');
    return {
      textEn: `${p.titleEn}\n• Total: ${p.totalQuestions} Questions, ${p.totalMarks} Marks, ${p.durationMinutes} mins\n• ${p.negativeMarkingEn}\n\nSections:\n${secEn}`,
      textHi: `${p.titleHi}\n• कुल: ${p.totalQuestions} प्रश्न, ${p.totalMarks} अंक, ${p.durationMinutes} मिनट\n• ${p.negativeMarkingHi}\n\nविषय विभाजन:\n${secHi}`,
      links: [
        { labelEn: 'JNVST Prep Hub', labelHi: 'JNVST तैयारी हब', href: '/jnvst-prep' },
        { labelEn: 'Syllabus & PYQs', labelHi: 'सिलेबस व PYQ', href: '/resources' },
        OFFICIAL_LINK
      ]
    };
  }

  // 3. Rural Quota / Reservation / Eligibility
  if (/rural|urban|quota|reservation|75%|eligibility|age|dob/.test(q)) {
    const faq = JNV_FAQS.find((f) => f.id === 'jnv-rural-reservation');
    if (faq) {
      return {
        textEn: `${faq.questionEn}\n\n${faq.answerEn}\n\nCheck your exact DOB window in /tracker (always confirm final dates in the official annual prospectus).`,
        textHi: `${faq.questionHi}\n\n${faq.answerHi}\n\nअपनी जन्मतिथि पात्रता जांचने के लिए /tracker खोलें (अंतिम पुष्टि आधिकारिक प्रॉस्पेक्टस से करें)।`,
        links: [
          { labelEn: 'DOB Eligibility Checker', labelHi: 'आयु पात्रता जाँच', href: '/tracker' },
          { labelEn: 'Read Full FAQ', labelHi: 'सभी FAQ पढ़ें', href: '/faq' },
          OFFICIAL_LINK
        ]
      };
    }
  }

  // 4. Admission Document Checklist
  if (/document|certificate|checklist|tc|transfer|aadhaar|proof|paperwork/.test(q)) {
    const enList = ADMISSION_DOCUMENTS.map((d) => `• ${d.labelEn} (${d.requiredForEn})`).join('\n');
    const hiList = ADMISSION_DOCUMENTS.map((d) => `• ${d.labelHi} (${d.requiredForHi})`).join('\n');
    return {
      textEn: `Mandatory Admission Verification Documents:\n${enList}\n\nTip: Tick them off and print your checklist inside /tracker.`,
      textHi: `प्रवेश सत्यापन के लिए आवश्यक दस्तावेज़:\n${hiList}\n\nटिप: /tracker में इन्हें टिक करके प्रिंट भी कर सकते हैं।`,
      links: [
        { labelEn: 'Printable Checklist', labelHi: 'दस्तावेज़ चेकलिस्ट', href: '/tracker' },
        { labelEn: 'Read Admission FAQs', labelHi: 'प्रवेश FAQ', href: '/faq' },
        OFFICIAL_LINK
      ]
    };
  }

  // 5. Solve a MAT / Arithmetic / Language / Science / PYQ Question
  if (/solve|mat|question|series|example|practice|pyq|sample/.test(q)) {
    const target = /science|curd|lacto/.test(q)
      ? JNVST_PYQ_QA.find((x) => x.subject === 'Science')
      : /class 9|equation|2x/.test(q)
        ? JNVST_PYQ_QA.find((x) => x.subject === 'Maths')
        : /arith|train|smallest/.test(q)
          ? JNVST_PYQ_QA.find((x) => x.subject === 'Arithmetic')
          : JNVST_PYQ_QA[0];

    if (target) {
      return {
        textEn: `Here is a Class ${target.classLevel} (${target.year}) ${target.subject} question:\n\nQ: ${target.questionEn}\n${target.optionsEn.join('  |  ')}\n\n✅ Answer: ${target.answerLabel}) ${target.answerEn}\n💡 Solution: ${target.solutionEn}\n\nWe have ${JNVST_ALL_QUESTIONS.length} interactive bilingual questions inside /jnvst-prep!`,
        textHi: `कक्षा ${target.classLevel} (${target.year}) ${target.subjectHi} का एक प्रश्न:\n\nप्रश्न: ${target.questionHi}\n${target.optionsHi.join('  |  ')}\n\n✅ उत्तर: ${target.answerLabel}) ${target.answerHi}\n💡 हल: ${target.solutionHi}\n\n/jnvst-prep में ${JNVST_ALL_QUESTIONS.length} द्विभाषी प्रश्न अभ्यास हेतु उपलब्ध हैं!`,
        links: [
          { labelEn: 'Open JNVST Prep Hub', labelHi: 'JNVST तैयारी हब खोलें', href: '/jnvst-prep' },
          { labelEn: 'Daily Quiz', labelHi: 'दैनिक क्विज़', href: '/quiz' }
        ]
      };
    }
  }

  // 6. House System / Campus Life / Migration / Hostel / Fees
  if (/house|aravalli|nilgiri|shivalik|udaigiri|hostel|mess|migration|campus|fee|free/.test(q)) {
    const housesEn = JNV_HOUSES.map((h) => `• ${h.nameEn} (${h.colorNameEn})`).join('\n');
    const housesHi = JNV_HOUSES.map((h) => `• ${h.nameHi} (${h.colorNameHi})`).join('\n');
    return {
      textEn: `Every JNV is a co-educational, fully residential CBSE school following the 4-house system:\n${housesEn}\n\nEducation, boarding, lodging, uniforms, and textbooks are free up to Class 8 (SC/ST, girls & BPL exempted in Classes 9–12 per NVS norms). Up to 30% of Class 9 students also join the Migration Scheme.`,
      textHi: `प्रत्येक JNV एक CBSE आवासीय सह-शिक्षा विद्यालय है जिसमें चार सदन होते हैं:\n${housesHi}\n\nकक्षा 8 तक शिक्षा, छात्रावास, भोजन, यूनिफ़ॉर्म और किताबें निःशुल्क हैं। कक्षा 9 में लगभग 30% छात्र माइग्रेशन योजना में भाग लेते हैं।`,
      links: [
        { labelEn: 'Explore Campus Life', labelHi: 'कैंपस जीवन देखें', href: '/campus-life' },
        { labelEn: 'Campus & Fee FAQs', labelHi: 'हॉस्टल व शुल्क FAQ', href: '/faq' }
      ]
    };
  }

  // 6b. Alumni mentorship & senior tips across all 8 NVS regions
  if (/alumni|mentor|senior|guidance|experience|hostel tip/.test(q)) {
    const regionsEn = NVS_REGIONS_META.map((r) => r.id).join(', ');
    const regionsHi = NVS_REGIONS_META.map((r) => r.labelHi).join(', ');
    return {
      textEn: `Approved JNV alumni mentorship notes and senior study tips cover all 8 NVS regions (${regionsEn}). For privacy and accuracy, we never publish unverified personal phone numbers or private addresses. Browse verified stories on /alumni or submit your own mentorship note via /contribute (moderated in /admin).`,
      textHi: `सत्यापित JNV पूर्व छात्र मार्गदर्शन और सीनियर्स के अध्ययन सुझाव सभी 8 NVS रीजन (${regionsHi}) को कवर करते हैं। गोपनीयता व सटीकता हेतु हम असत्यापित व्यक्तिगत फोन नंबर या पते प्रकाशित नहीं करते। /alumni पर कहानियाँ पढ़ें या /contribute के माध्यम से अपना सुझाव भेजें।`,
      links: [
        { labelEn: 'Alumni Spotlight', labelHi: 'पूर्व छात्र मार्गदर्शन', href: '/alumni' },
        { labelEn: 'Share a Tip', labelHi: 'सुझाव साझा करें', href: '/contribute' },
        { labelEn: '8-Region Directory', labelHi: '8-रीजन डायरेक्टरी', href: '/directory' }
      ]
    };
  }

  // 6c. Dakshana Foundation ecosystem reference (independent informational guide)
  if (/dakshana|jdst|iit-jee|jee.*jnv|neet.*jnv|dakshana valley/.test(q)) {
    return {
      textEn:
        'Dakshana Foundation supports meritorious JNV scholars (typically Class 10 & Class 12) with free residential IIT-JEE/NEET coaching. Exact JDST dates, income criteria, and cutoffs change yearly and are governed solely by official notifications on dakshana.org. Note: jnvtimes.in has no official or commercial tie-up with Dakshana—our guide is an independent informational reference.',
      textHi:
        'दक्षिणा फाउंडेशन मेधावी JNV छात्रों (आमतौर पर कक्षा 10 व 12) को निःशुल्क आवासीय IIT-JEE/NEET कोचिंग छात्रवृत्ति प्रदान करता है। JDST की सटीक तिथियाँ, आय मानदंड व कटऑफ हर वर्ष केवल dakshana.org के आधिकारिक परिपत्र से तय होते हैं। नोट: यह jnvtimes.in की एक स्वतंत्र सूचनात्मक मार्गदर्शिका है।',
      links: [
        { labelEn: 'Dakshana Guide', labelHi: 'दक्षिणा गाइड', href: '/partners/dakshana' },
        { labelEn: 'JNVST Prep Hub', labelHi: 'तैयारी हब', href: '/jnvst-prep' },
        {
          labelEn: 'dakshana.org',
          labelHi: 'dakshana.org',
          href: 'https://www.dakshana.org/',
          external: true
        }
      ]
    };
  }

  // 7. Find My JNV / Region lookup
  if (/find|jnv|school|region|district|patna|lucknow|bhopal|jaipur|pune|shillong|chandigarh|hyderabad|bihar|jharkhand|west bengal/.test(q)) {
    const total = getAllDirectorySchools().length;
    const regionHit = NVS_REGIONS_META.find((r) => q.includes(r.id.toLowerCase()));
    const matches = filterDirectorySchools({ query: q.replace(/find my jnv|find|jnv|school|search/g, '').trim() }).slice(0, 4);

    if (regionHit) {
      return {
        textEn: `${regionHit.labelEn} (HQ: ${regionHit.hqCityEn})\nCovers: ${regionHit.statesEn.join(', ')}.\n\nBrowse all ${total} indexed JNVs on /directory.`,
        textHi: `${regionHit.labelHi} (मुख्यालय: ${regionHit.hqCityHi})\nशामिल राज्य/केंद्र शासित प्रदेश: ${regionHit.statesHi.join(', ')}।\n\n/directory पर सभी ${total} JNV देखें।`,
        links: [
          { labelEn: 'Open JNV Directory', labelHi: 'JNV डायरेक्टरी खोलें', href: '/directory' },
          { labelEn: 'Alumni Tips', labelHi: 'पूर्व छात्र मार्गदर्शन', href: '/alumni' },
          { labelEn: `${regionHit.id} RO Portal`, labelHi: `${regionHit.labelHi} पोर्टल`, href: regionHit.officialUrl, external: true }
        ]
      };
    }

    if (matches.length > 0 && q.length > 10) {
      const listEn = matches.map((m) => `• ${m.nameEn} (${m.state} · ${m.region} RO)`).join('\n');
      const listHi = matches.map((m) => `• ${m.nameHi} (${m.state} · ${m.region} RO)`).join('\n');
      return {
        textEn: `Matching JNVs in our ${total}-school directory:\n${listEn}`,
        textHi: `हमारी ${total} विद्यालयों की डायरेक्टरी में मिलते-जुलते JNV:\n${listHi}`,
        links: matches.slice(0, 3).map((m) => ({
          labelEn: m.district,
          labelHi: m.district,
          href: `/directory/${m.slug}`
        }))
      };
    }

    return {
      textEn: `Our All-India JNV Directory currently indexes ${total} Jawahar Navodaya Vidyalayas across all 8 NVS regions (Bhopal, Chandigarh, Hyderabad, Jaipur, Lucknow, Patna, Pune, Shillong). Filter by Region, State, or District on /directory!`,
      textHi: `हमारी अखिल भारतीय डायरेक्टरी में सभी 8 NVS रीजन के ${total} जवाहर नवोदय विद्यालय सूचीबद्ध हैं। रीजन, राज्य या जिले के अनुसार /directory पर खोजें!`,
      links: [
        { labelEn: 'Open JNV Directory', labelHi: 'JNV डायरेक्टरी खोलें', href: '/directory' },
        OFFICIAL_LINK
      ]
    };
  }

  // 8. Default helpful overview
  return {
    textEn:
      "Namaste! I'm Navo. I can help with:\n• Class 6 & Class 9 exam patterns & syllabus\n• Rural quota (75%) & eligibility guidance\n• Mandatory admission document checklist\n• Step-by-step MAT / Arithmetic / Science Q&As\n• Finding your JNV across all 8 NVS regions\n• Campus life & the 4 Houses",
    textHi:
      'नमस्ते! मैं नवो हूँ। मैं आपकी मदद कर सकता हूँ:\n• कक्षा 6 व कक्षा 9 परीक्षा पैटर्न और पाठ्यक्रम\n• 75% ग्रामीण आरक्षण और पात्रता मार्गदर्शन\n• आवश्यक प्रवेश दस्तावेज़ चेकलिस्ट\n• MAT / अंकगणित / विज्ञान के प्रश्न-उत्तर\n• सभी 8 NVS रीजन में अपना JNV खोजना\n• कैंपस जीवन और चार सदन प्रणाली',
    links: [
      { labelEn: 'JNVST Prep Hub', labelHi: 'JNVST तैयारी हब', href: '/jnvst-prep' },
      { labelEn: 'JNV Directory', labelHi: 'JNV डायरेक्टरी', href: '/directory' },
      { labelEn: 'Exam Tracker', labelHi: 'एग्ज़ाम ट्रैकर', href: '/tracker' },
      { labelEn: 'FAQ Hub', labelHi: 'FAQ हब', href: '/faq' }
    ]
  };
}
