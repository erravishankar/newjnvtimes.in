/* ==========================================================================
   Verified 8 NVS Regional Offices Dataset (/data/nvs-regions.ts)
   - Bilingual EN | HI names, headquarters, covered States/UTs, and official
     NVS reference links.
   - Powers /, /directory, and /directory/[slug] with zero Firestore reads.
   ========================================================================== */

import type { NvsRegion } from '../lib/jnvDirectory';

export interface NvsRegionMeta {
  id: NvsRegion;
  labelEn: string;
  labelHi: string;
  hqCityEn: string;
  hqCityHi: string;
  addressEn: string;
  addressHi: string;
  statesEn: string[];
  statesHi: string[];
  officialUrl: string;
}

export const NVS_REGIONS_META: NvsRegionMeta[] = [
  {
    id: 'Bhopal',
    labelEn: 'Bhopal Region',
    labelHi: 'भोपाल रीजन',
    hqCityEn: 'Bhopal, Madhya Pradesh',
    hqCityHi: 'भोपाल, मध्य प्रदेश',
    addressEn: 'Navodaya Vidyalaya Samiti, A-135 A, Alkapuri, DRM Road, Habibganj, Bhopal – 462024',
    addressHi: 'नवोदय विद्यालय समिति, A-135 A, अलकापुरी, DRM रोड, हबीबगंज, भोपाल – 462024',
    statesEn: ['Chhattisgarh', 'Madhya Pradesh', 'Odisha'],
    statesHi: ['छत्तीसगढ़', 'मध्य प्रदेश', 'ओडिशा'],
    officialUrl: 'https://navodaya.gov.in/nvs/ro/Bhopal/en/home/'
  },
  {
    id: 'Chandigarh',
    labelEn: 'Chandigarh Region',
    labelHi: 'चंडीगढ़ रीजन',
    hqCityEn: 'Chandigarh',
    hqCityHi: 'चंडीगढ़',
    addressEn: 'Navodaya Vidyalaya Samiti, Bay No. 26–27, Sector 31-A, Chandigarh – 160031',
    addressHi: 'नवोदय विद्यालय समिति, बे नं. 26–27, सेक्टर 31-A, चंडीगढ़ – 160031',
    statesEn: ['Chandigarh', 'Himachal Pradesh', 'Jammu & Kashmir', 'Ladakh', 'Punjab'],
    statesHi: ['चंडीगढ़', 'हिमाचल प्रदेश', 'जम्मू और कश्मीर', 'लद्दाख', 'पंजाब'],
    officialUrl: 'https://navodaya.gov.in/nvs/ro/Chandigarh/en/home/'
  },
  {
    id: 'Hyderabad',
    labelEn: 'Hyderabad Region',
    labelHi: 'हैदराबाद रीजन',
    hqCityEn: 'Hyderabad, Telangana',
    hqCityHi: 'हैदराबाद, तेलंगाना',
    addressEn: 'Navodaya Vidyalaya Samiti, Nallagandla Road, Gopanapally, Hyderabad – 500046',
    addressHi: 'नवोदय विद्यालय समिति, नल्लागंडला रोड, गोपनापल्ली, हैदराबाद – 500046',
    statesEn: [
      'Andaman & Nicobar Islands',
      'Andhra Pradesh',
      'Karnataka',
      'Kerala',
      'Lakshadweep',
      'Puducherry',
      'Telangana'
    ],
    statesHi: [
      'अंडमान और निकोबार द्वीप',
      'आंध्र प्रदेश',
      'कर्नाटक',
      'केरल',
      'लक्षद्वीप',
      'पुदुचेरी',
      'तेलंगाना'
    ],
    officialUrl: 'https://navodaya.gov.in/nvs/ro/Hyderabad/en/home/'
  },
  {
    id: 'Jaipur',
    labelEn: 'Jaipur Region',
    labelHi: 'जयपुर रीजन',
    hqCityEn: 'Jaipur, Rajasthan',
    hqCityHi: 'जयपुर, राजस्थान',
    addressEn: 'Navodaya Vidyalaya Samiti, Sector 5, Mansarovar, Jaipur – 302020',
    addressHi: 'नवोदय विद्यालय समिति, सेक्टर 5, मानसरोवर, जयपुर – 302020',
    statesEn: ['Delhi', 'Haryana', 'Rajasthan'],
    statesHi: ['दिल्ली', 'हरियाणा', 'राजस्थान'],
    officialUrl: 'https://navodaya.gov.in/nvs/ro/Jaipur/en/home/'
  },
  {
    id: 'Lucknow',
    labelEn: 'Lucknow Region',
    labelHi: 'लखनऊ रीजन',
    hqCityEn: 'Lucknow, Uttar Pradesh',
    hqCityHi: 'लखनऊ, उत्तर प्रदेश',
    addressEn: 'Navodaya Vidyalaya Samiti, 7/24, Gomti Nagar Vistar, Shaheed Path, Lucknow – 226010',
    addressHi: 'नवोदय विद्यालय समिति, 7/24, गोमती नगर विस्तार, शहीद पथ, लखनऊ – 226010',
    statesEn: ['Uttar Pradesh', 'Uttarakhand'],
    statesHi: ['उत्तर प्रदेश', 'उत्तराखंड'],
    officialUrl: 'https://navodaya.gov.in/nvs/ro/Lucknow/en/home/'
  },
  {
    id: 'Patna',
    labelEn: 'Patna Region',
    labelHi: 'पटना रीजन',
    hqCityEn: 'Patna, Bihar',
    hqCityHi: 'पटना, बिहार',
    addressEn: 'Karpuri Thakur Sadan, Block A & B, 5th Floor, Ashiyana Digha Road, Patna – 800025',
    addressHi: 'कर्पूरी ठाकुर सदन, ब्लॉक A व B, 5वीं मंज़िल, आशियाना दीघा रोड, पटना – 800025',
    statesEn: ['Bihar', 'Jharkhand', 'West Bengal'],
    statesHi: ['बिहार', 'झारखंड', 'पश्चिम बंगाल'],
    officialUrl: 'https://navodaya.gov.in/nvs/ro/Patna/en/home/'
  },
  {
    id: 'Pune',
    labelEn: 'Pune Region',
    labelHi: 'पुणे रीजन',
    hqCityEn: 'Pune, Maharashtra',
    hqCityHi: 'पुणे, महाराष्ट्र',
    addressEn: 'Navodaya Vidyalaya Samiti, BSNL Building, Guru Nanak Nagar, Bhavani Peth, Pune – 411042',
    addressHi: 'नवोदय विद्यालय समिति, BSNL बिल्डिंग, गुरु नानक नगर, भवानी पेठ, पुणे – 411042',
    statesEn: ['Dadra & Nagar Haveli and Daman & Diu', 'Goa', 'Gujarat', 'Maharashtra'],
    statesHi: ['दादरा एवं नगर हवेली और दमन एवं दीव', 'गोवा', 'गुजरात', 'महाराष्ट्र'],
    officialUrl: 'https://navodaya.gov.in/nvs/ro/Pune/en/home/'
  },
  {
    id: 'Shillong',
    labelEn: 'Shillong Region',
    labelHi: 'शिलांग रीजन',
    hqCityEn: 'Shillong, Meghalaya',
    hqCityHi: 'शिलांग, मेघालय',
    addressEn: 'Navodaya Vidyalaya Samiti, Barik Point, Temple Road, Lower Lachumiere, Shillong – 793001',
    addressHi: 'नवोदय विद्यालय समिति, बारिक पॉइंट, टेम्पल रोड, लोअर लाचुमियेर, शिलांग – 793001',
    statesEn: [
      'Arunachal Pradesh',
      'Assam',
      'Manipur',
      'Meghalaya',
      'Mizoram',
      'Nagaland',
      'Sikkim',
      'Tripura'
    ],
    statesHi: [
      'अरुणाचल प्रदेश',
      'असम',
      'मणिपुर',
      'मेघालय',
      'मिज़ोरम',
      'नागालैंड',
      'सिक्किम',
      'त्रिपुरा'
    ],
    officialUrl: 'https://navodaya.gov.in/nvs/ro/Shillong/en/home/'
  }
];

export function getNvsRegionMeta(region: NvsRegion): NvsRegionMeta | undefined {
  return NVS_REGIONS_META.find((r) => r.id === region);
}
