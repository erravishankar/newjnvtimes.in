// File: /data/jnv-houses.ts
export interface JnvHouse {
  id: string;
  nameEn: string;
  nameHi: string;
  colorNameEn: string;
  colorNameHi: string;
  accentHex: string;
  inspirationEn: string;
  inspirationHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

export const JNV_HOUSES: JnvHouse[] = [
  {
    id: 'aravalli',
    nameEn: 'Aravalli House',
    nameHi: 'अरावली सदन',
    colorNameEn: 'Blue',
    colorNameHi: 'नीला',
    accentHex: '#2563EB',
    inspirationEn: 'Named after the Aravalli Range—one of the oldest mountain ranges in India.',
    inspirationHi: 'भारत की सबसे प्राचीन पर्वत श्रृंखला अरावली के नाम पर।',
    descriptionEn: 'Represents stability, resilience, and enduring teamwork across academics, sports, and cultural events.',
    descriptionHi: 'यह सदन स्थिरता, धैर्य और टीम भावना का प्रतीक है।'
  },
  {
    id: 'nilgiri',
    nameEn: 'Nilgiri House',
    nameHi: 'नीलगिरि सदन',
    colorNameEn: 'Green',
    colorNameHi: 'हरा',
    accentHex: '#16A34A',
    inspirationEn: 'Named after the Nilgiri Hills of South India, known for lush greenery and biodiversity.',
    inspirationHi: 'दक्षिण भारत की हरी-भरी नीलगिरि पहाड़ियों के नाम पर।',
    descriptionEn: 'Stands for growth, harmony with nature, curiosity, and balanced residential living.',
    descriptionHi: 'यह सदन विकास, प्रकृति से जुड़ाव और संतुलित जीवनशैली का प्रतिनिधित्व करता है।'
  },
  {
    id: 'shivalik',
    nameEn: 'Shivalik House',
    nameHi: 'शिवालिक सदन',
    colorNameEn: 'Red',
    colorNameHi: 'लाल',
    accentHex: '#DC2626',
    inspirationEn: 'Named after the Shivalik Hills of the outer Himalayas.',
    inspirationHi: 'हिमालय की बाहरी पर्वत श्रृंखला शिवालिक के नाम पर।',
    descriptionEn: 'Symbolizes energy, courage, leadership, and determined spirit on the playground and in classrooms.',
    descriptionHi: 'यह सदन ऊर्जा, साहस, नेतृत्व और दृढ़ संकल्प का प्रतीक है।'
  },
  {
    id: 'udaigiri',
    nameEn: 'Udaigiri House',
    nameHi: 'उदयगिरि सदन',
    colorNameEn: 'Yellow / Saffron',
    colorNameHi: 'पीला / केसरिया',
    accentHex: '#CA8A04',
    inspirationEn: 'Named after the Udaigiri Hills associated with sunrise and heritage.',
    inspirationHi: 'सूर्योदय और ऐतिहासिक विरासत से जुड़ी उदयगिरि पहाड़ियों के नाम पर।',
    descriptionEn: 'Embodies knowledge, optimism, creativity, and the spirit of welcoming a bright new beginning.',
    descriptionHi: 'यह सदन ज्ञान, सकारात्मकता और रचनात्मकता का प्रतीक है।'
  }
];
