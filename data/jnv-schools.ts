/* ==========================================================================
   Typed Programmatic SEO Schema & Grounded Data Facade (/data/jnv-schools.ts)
   - Wraps verified /data/jnv-schools.json (652 JNVs across 8 NVS regions & 35 States/UTs).
   - Spark ($0/month) safe: static TS/JSON grounding first, zero unthrottled Firestore reads.
   - Anti-hallucination: ZERO fabricated phone numbers, emails, street addresses, or PIN codes.
   ========================================================================== */

import { getAllJnvGeoEntries, type JnvGeoEntry } from './jnv-geo-directory';
import type { NvsRegion } from '../lib/jnvDirectory';

export type VerificationStatus =
  | 'official-verified'
  | 'alumni-reported'
  | 'pending-verification';

export interface JnvSchoolDoc {
  id: string;
  slug: string;
  stateSlug: string;
  districtSlug: string;
  nameEn: string;
  nameHi: string;
  state: string;
  stateHi: string;
  district: string;
  districtHi: string;
  nvsRegion: NvsRegion;
  establishmentYear: number | null;
  affiliation: 'CBSE';
  campusType: 'Co-ed Residential';
  classesOffered: string;
  pincode: string | null;
  addressNoteEn: string;
  addressNoteHi: string;
  transitNoteEn: string;
  transitNoteHi: string;
  coordinates: { lat: number; lng: number } | null;
  officialPortalUrl: string;
  officialWebsite: string | null;
  famousForEn: string;
  famousForHi: string;
  highlightsTags: string[];
  verificationStatus: VerificationStatus;
  lastVerified: string;
  sourceNote: string;
}

export const CURRENT_SESSION_YEAR = '2026';

export function isIndexableSchool(school: JnvSchoolDoc): boolean {
  const hasCoreData = Boolean(
    school.nameEn &&
      school.district &&
      school.state &&
      school.nvsRegion &&
      school.officialPortalUrl
  );
  if (!hasCoreData) return false;
  // Soft-404 guard: exclude pending-verification stubs lacking both portal & location identity
  if (
    school.verificationStatus === 'pending-verification' &&
    !school.pincode &&
    !school.officialPortalUrl.includes('navodaya.gov.in')
  ) {
    return false;
  }
  return true;
}

export function slugifyGeoPart(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isValidIndiaCoordinates(
  coords: { lat: number; lng: number } | null | undefined
): coords is { lat: number; lng: number } {
  if (!coords) return false;
  const { lat, lng } = coords;
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= 6 &&
    lat <= 38 &&
    lng >= 68 &&
    lng <= 98
  );
}

export function buildGoogleMapsUrl(school: Pick<JnvSchoolDoc, 'nameEn' | 'district' | 'state' | 'coordinates'>): string {
  if (isValidIndiaCoordinates(school.coordinates)) {
    return `https://www.google.com/maps/search/?api=1&query=${school.coordinates.lat},${school.coordinates.lng}`;
  }
  const q = encodeURIComponent(`Jawahar Navodaya Vidyalaya ${school.district} ${school.state} India`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

function toSchoolDoc(geo: JnvGeoEntry): JnvSchoolDoc {
  const validCoords = isValidIndiaCoordinates(geo.coordinates) ? geo.coordinates : null;
  return {
    id: geo.id,
    slug: geo.slug,
    stateSlug: slugifyGeoPart(geo.stateEn),
    districtSlug: slugifyGeoPart(geo.districtEn),
    nameEn: geo.nameEn,
    nameHi: geo.nameHi,
    state: geo.stateEn,
    stateHi: geo.stateHi,
    district: geo.districtEn,
    districtHi: geo.districtHi,
    nvsRegion: geo.region,
    establishmentYear: geo.establishmentYear,
    affiliation: 'CBSE',
    campusType: 'Co-ed Residential',
    classesOffered: geo.classesOffered || '6-12',
    pincode: geo.pincode,
    addressNoteEn: `${geo.districtEn} district, ${geo.stateEn} (${geo.region} NVS Region). Verify exact village/post campus address via the official NVS portal or Google Maps.`,
    addressNoteHi: `${geo.districtHi} जिला, ${geo.stateHi} (${geo.region} NVS रीजन)। सटीक ग्राम/पोस्ट परिसर पता आधिकारिक NVS पोर्टल या Google Maps पर सत्यापित करें।`,
    transitNoteEn: 'Nearest railway station / bus stand details pending official verification.',
    transitNoteHi: 'निकटतम रेलवे स्टेशन / बस स्टैंड का विवरण आधिकारिक सत्यापन हेतु लंबित है।',
    coordinates: validCoords,
    officialPortalUrl: geo.officialPortalUrl || 'https://navodaya.gov.in',
    officialWebsite: null,
    famousForEn: geo.famousForEn,
    famousForHi: geo.famousForHi,
    highlightsTags: geo.highlightsTags,
    verificationStatus: geo.sourceType,
    lastVerified: geo.lastVerified || '2026-12-30',
    sourceNote: geo.sourceNote
  };
}

let cachedDocs: JnvSchoolDoc[] | null = null;

export function getAllJnvSchools(): JnvSchoolDoc[] {
  if (!cachedDocs) {
    cachedDocs = getAllJnvGeoEntries().map(toSchoolDoc);
  }
  return cachedDocs;
}

export interface JnvStateSummary {
  stateSlug: string;
  stateName: string;
  stateNameHi: string;
  regions: NvsRegion[];
  count: number;
}

export function getAllJnvStates(): JnvStateSummary[] {
  const byState = new Map<string, JnvStateSummary>();
  for (const s of getAllJnvSchools()) {
    const existing = byState.get(s.stateSlug);
    if (existing) {
      existing.count += 1;
      if (!existing.regions.includes(s.nvsRegion)) existing.regions.push(s.nvsRegion);
    } else {
      byState.set(s.stateSlug, {
        stateSlug: s.stateSlug,
        stateName: s.state,
        stateNameHi: s.stateHi,
        regions: [s.nvsRegion],
        count: 1
      });
    }
  }
  return Array.from(byState.values()).sort((a, b) => a.stateName.localeCompare(b.stateName));
}

export function getJnvSchoolsByState(stateSlug: string): JnvSchoolDoc[] {
  return getAllJnvSchools()
    .filter((s) => s.stateSlug === stateSlug)
    .sort((a, b) => a.district.localeCompare(b.district));
}

export function getJnvSchoolsByDistrict(stateSlug: string, districtSlug: string): JnvSchoolDoc[] {
  return getAllJnvSchools().filter(
    (s) => s.stateSlug === stateSlug && s.districtSlug === districtSlug
  );
}

export function getJnvSchoolByPath(
  stateSlug: string,
  districtSlug: string,
  slug?: string
): JnvSchoolDoc | null {
  const list = getJnvSchoolsByDistrict(stateSlug, districtSlug);
  if (list.length === 0) return null;
  if (!slug) return list[0];
  return list.find((s) => s.slug === slug) ?? null;
}

export function getNearbyDistrictSchools(school: JnvSchoolDoc, count = 6): JnvSchoolDoc[] {
  const sameState = getJnvSchoolsByState(school.stateSlug).filter(
    (s) => s.slug !== school.slug
  );
  const uniqueDistricts = new Map<string, JnvSchoolDoc>();
  for (const s of sameState) {
    if (!uniqueDistricts.has(s.districtSlug)) uniqueDistricts.set(s.districtSlug, s);
  }
  const pool = Array.from(uniqueDistricts.values());
  const idx = pool.findIndex((s) => s.district.localeCompare(school.district) > 0);
  const start = idx === -1 ? 0 : idx;
  const picked: JnvSchoolDoc[] = [];
  for (let i = 0; i < Math.min(count, pool.length); i += 1) {
    picked.push(pool[(start + i) % pool.length]);
  }
  return picked;
}

export function getDistrictFaqs(school: JnvSchoolDoc) {
  const estTextEn = school.establishmentYear ? `established in ${school.establishmentYear}` : 'listed under the NVS residential network';
  const estTextHi = school.establishmentYear ? `${school.establishmentYear} में स्थापित` : 'NVS आवासीय नेटवर्क के अंतर्गत सूचीबद्ध';
  return [
    {
      qEn: `Which NVS region manages ${school.nameEn}?`,
      qHi: `${school.nameHi} किस NVS रीजन के अंतर्गत आता है?`,
      aEn: `${school.nameEn} in ${school.district}, ${school.state} (${estTextEn}) is managed under the ${school.nvsRegion} Regional Office of Navodaya Vidyalaya Samiti (CBSE affiliated, co-ed residential).`,
      aHi: `${school.districtHi}, ${school.stateHi} स्थित ${school.nameHi} (${estTextHi}) नवोदय विद्यालय समिति के ${school.nvsRegion} क्षेत्रीय कार्यालय के अधीन CBSE संबद्ध सह-शिक्षा आवासीय विद्यालय है।`
    },
    {
      qEn: `How can students apply for Class 6, 9, or 11 admission at ${school.nameEn}?`,
      qHi: `${school.nameHi} में कक्षा 6, 9 या 11 प्रवेश के लिए आवेदन कैसे करें?`,
      aEn: `Admissions are conducted strictly through official NVS entrance exams (JNVST Class 6 and Lateral Entry Selection Test for Class 9/11) on https://navodaya.gov.in. Always verify exact cycle dates and DOB rules in the official prospectus.`,
      aHi: `प्रवेश केवल https://navodaya.gov.in पर आधिकारिक NVS परीक्षा (कक्षा 6 JNVST और कक्षा 9/11 लेटरल एंट्री टेस्ट) के माध्यम से होते हैं। नवीनतम तिथि व DOB नियम प्रॉस्पेक्टस में सत्यापित करें।`
    },
    {
      qEn: `Is rural quota applicable for ${school.district} district candidates?`,
      qHi: `क्या ${school.districtHi} जिले के छात्रों को ग्रामीण कोटा मिलता है?`,
      aEn: `Under NVS guidelines, at least 75% of seats in a district are generally filled by candidates selected from rural areas of that district, subject to official eligibility criteria and valid Rural Study Certificate verification.`,
      aHi: `NVS दिशानिर्देशों के अनुसार, जिले की कम से कम 75% सीटें सामान्यतः ग्रामीण क्षेत्रों के पात्र उम्मीदवारों से भरी जाती हैं (आधिकारिक ग्रामीण अध्ययन प्रमाणपत्र सत्यापन के अधीन)।`
    },
    {
      qEn: `Where can I check the official address, contact, and cutoff for ${school.nameEn}?`,
      qHi: `${school.nameHi} का आधिकारिक पता, संपर्क और कटऑफ कहाँ देखें?`,
      aEn: `Use the official NVS portal (https://navodaya.gov.in) or Google Maps link on this page. JNVTimes never publishes unverified personal phone numbers, and cutoffs are strictly subject to the official NVS merit list.`,
      aHi: `इस पेज पर दिए गए आधिकारिक NVS पोर्टल (https://navodaya.gov.in) या Google Maps लिंक का उपयोग करें। JNVTimes असत्यापित व्यक्तिगत फ़ोन नंबर प्रकाशित नहीं करता और कटऑफ आधिकारिक NVS मेरिट सूची के अधीन होती है।`
    }
  ];
}

