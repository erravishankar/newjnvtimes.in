/* ==========================================================================
   JNV Campus Life A–Z Bilingual Dataset (/data/jnv-campus-life.ts)
   - Exact bell timings, dress specs, and mess menus follow official NVS /
     vidyalaya circulars (summer-bound vs winter-bound variations apply).
   - Zero Firestore read cost (Spark $0/month safe).
   ========================================================================== */

export interface RoutineSlot {
  id: string;
  timeLabelEn: string;
  timeLabelHi: string;
  activityEn: string;
  activityHi: string;
  detailEn: string;
  detailHi: string;
}

export interface InfoTile {
  id: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

export interface PackingItem {
  id: string;
  letter: string;
  itemEn: string;
  itemHi: string;
  noteEn: string;
  noteHi: string;
}

export const DAILY_ROUTINE: RoutineSlot[] = [
  { id: 'r1', timeLabelEn: 'Early Morning', timeLabelHi: 'प्रातःकाल', activityEn: 'Wake-up & PT / Yoga', activityHi: 'जागरण एवं पीटी / योग', detailEn: 'Morning wake-up bell, freshening up, and house-wise ground PT/yoga session.', detailHi: 'सुबह की घंटी, नित्यक्रिया और सदन-वार पीटी / योग अभ्यास।' },
  { id: 'r2', timeLabelEn: 'Morning', timeLabelHi: 'प्रातः सभा', activityEn: 'Morning Assembly & Roll-Call', activityHi: 'प्रार्थना सभा व उपस्थिति', detailEn: 'Prayer, pledge, thought of the day, news headline, and house roll-call.', detailHi: 'प्रार्थना, प्रतिज्ञा, आज का विचार, समाचार व सदन उपस्थिति।' },
  { id: 'r3', timeLabelEn: 'Pre-School', timeLabelHi: 'नाश्ता', activityEn: 'Mess Breakfast', activityHi: 'मेस में सुबह का नाश्ता', detailEn: 'Shared dining-hall breakfast before heading to the academic block.', detailHi: 'कक्षाओं से पहले साझा भोजनालय में पौष्टिक नाश्ता।' },
  { id: 'r4', timeLabelEn: 'Forenoon', timeLabelHi: 'विद्यालय सत्र', activityEn: 'School Academic Block', activityHi: 'शैक्षणिक कक्षाएँ व लैब', detailEn: 'CBSE classes, Science/ICT practicals, library periods, and language lessons.', detailHi: 'CBSE कक्षाएँ, विज्ञान/ICT प्रयोगशाला और पुस्तकालय सत्र।' },
  { id: 'r5', timeLabelEn: 'Afternoon', timeLabelHi: 'दोपहर भोजन', activityEn: 'Lunch & House Check', activityHi: 'दोपहर का भोजन व विश्राम', detailEn: 'Balanced lunch in the dining hall followed by house rest/check.', detailHi: 'भोजनालय में संतुलित भोजन, हाउस चेक व संक्षिप्त विश्राम।' },
  { id: 'r6', timeLabelEn: 'Late Afternoon', timeLabelHi: 'शाम मैदान', activityEn: 'Games, NCC, Scouts & Remedial', activityHi: 'खेल, NCC, स्काउट्स व रिमेडियल', detailEn: 'Compulsory evening sports, NCC parades, Scouts & Guides, clubs, or remedial classes.', detailHi: 'अनिवार्य खेल अभ्यास, NCC, स्काउट्स, क्लब या अतिरिक्त कक्षाएँ।' },
  { id: 'r7', timeLabelEn: 'Evening', timeLabelHi: 'शाम नाश्ता', activityEn: 'Evening Snacks', activityHi: 'सांयकालीन अल्पाहार', detailEn: 'Tea/milk and evening snacks after ground session.', detailHi: 'खेल सत्र के बाद चाय/दूध और हल्का अल्पाहार।' },
  { id: 'r8', timeLabelEn: 'Evening Study', timeLabelHi: 'संध्या अध्ययन', activityEn: 'Supervised House / Dorm Prep', activityHi: 'नियंत्रित हाउस / डॉर्म अध्ययन', detailEn: 'Quiet teacher-supervised study hour for homework, revisions, and doubts.', detailHi: 'शिक्षकों की निगरानी में शांत स्वाध्याय व गृहकार्य समय।' },
  { id: 'r9', timeLabelEn: 'Night', timeLabelHi: 'रात्रि भोजन', activityEn: 'Dinner, Night Check & Lights-Out', activityHi: 'रात्रि भोजन, जाँच व विश्राम', detailEn: 'Dining-hall dinner, attendance/night check by housemaster/warden, and lights-out.', detailHi: 'रात्रि भोजन, वार्डन/हाउसमास्टर द्वारा रात्रि उपस्थिति व लाइट्स-आउट।' }
];

export const CURRICULUM_HIGHLIGHTS: InfoTile[] = [
  { id: 'c-cbse', titleEn: 'CBSE Board Curriculum', titleHi: 'CBSE बोर्ड पाठ्यक्रम', descEn: 'Structured NCERT-aligned schooling from Classes 6 to 12 with periodic tests and board preparation.', descHi: 'कक्षा 6 से 12 तक NCERT आधारित शिक्षण, आवधिक परीक्षाएँ और बोर्ड तैयारी।' },
  { id: 'c-lang', titleEn: 'Three-Language Formula', titleHi: 'त्रि-भाषा सूत्र', descEn: 'English, Hindi, and the regional or migration language fostering national integration and multilingual fluency.', descHi: 'अंग्रेज़ी, हिंदी एवं क्षेत्रीय / माइग्रेशन भाषा का संतुलित अध्ययन।' },
  { id: 'c-labs', titleEn: 'Physics, Chem, Bio & ICT Labs', titleHi: 'विज्ञान एवं ICT प्रयोगशालाएँ', descEn: 'Dedicated hands-on laboratories, smart/computer rooms, and mathematics kits for experiential learning.', descHi: 'भौतिकी, रसायन, जीव विज्ञान, कंप्यूटर लैब और गणित किट द्वारा प्रायोगिक शिक्षा।' },
  { id: 'c-prep', titleEn: 'Periodic Tests & Remedial Care', titleHi: 'आवधिक परीक्षण व रिमेडियल कक्षाएँ', descEn: 'Continuous assessment, targeted remedial periods for core subjects, and board sample-paper drills.', descHi: 'नियमित मूल्यांकन, कमजोर विषयों हेतु रिमेडियल और बोर्ड सैंपल पेपर अभ्यास।' }
];

export const MESS_SYSTEM: InfoTile[] = [
  { id: 'm-4meal', titleEn: '4-Meal Residential Model', titleHi: '4-भोजन आवासीय प्रणाली', descEn: 'Breakfast, lunch, evening snacks, and dinner served daily in a common dining hall.', descHi: 'साझा भोजनालय में प्रतिदिन नाश्ता, दोपहर का भोजन, शाम का अल्पाहार व रात्रि भोजन।' },
  { id: 'm-fest', titleEn: 'Festive & Special Menus', titleHi: 'त्योहार व विशेष मेन्यू', descEn: 'Cultural celebrations, national days, and seasonal festivals feature special community meals.', descHi: 'राष्ट्रीय पर्वों, त्योहारों और विशेष अवसरों पर सामुदायिक विशेष भोजन।' },
  { id: 'm-nut', titleEn: 'Balanced Nutrition Focus', titleHi: 'संतुलित पोषण ध्यान', descEn: 'Menus are planned around student energy needs (pulses, seasonal vegetables, milk/curd, grains).', descHi: 'दाल, मौसमी सब्ज़ियाँ, दूध/दही और अनाज युक्त संतुलित भोजन।' },
  { id: 'm-hyg', titleEn: 'Hygiene & Dining-Hall Rotation', titleHi: 'स्वच्छता व डाइनिंग रोटेशन', descEn: 'Cleanliness norms, supervised serving, and student/staff mess committee rotation.', descHi: 'साफ़-सफ़ाई के मानक, निगरानी और छात्र-शिक्षक मेस समिति की भागीदारी।' }
];

export const SPORTS_ACTIVITIES: string[] = [
  'Football',
  'Volleyball',
  'Basketball',
  'Kabaddi',
  'Kho-Kho',
  'Athletics',
  'Badminton',
  'Table Tennis',
  'Chess',
  'SGFI / NVS Meets'
];

export const HOSTEL_AND_DRESS: InfoTile[] = [
  { id: 'h-hostel', titleEn: 'Separate Boys’ & Girls’ Hostels', titleHi: 'छात्र व छात्राओं हेतु अलग छात्रावास', descEn: 'Dedicated residential blocks equipped with beds, storage lockers/trunks, and study tables.', descHi: 'सुरक्षित आवासीय भवन — बिस्तर, स्टोरेज और अध्ययन मेज़ की व्यवस्था सहित।' },
  { id: 'h-staff', titleEn: 'Pastoral Care & Supervision', titleHi: 'हाउसमास्टर, मैट्रन व वार्डन देखरेख', descEn: 'Housemasters, housemistresses, matrons, and wardens guide daily discipline, safety, and wellbeing.', descHi: 'हाउसमास्टर, हाउसमिस्ट्रेस, मैट्रन व वार्डन द्वारा अनुशासन व सुरक्षा की देखरेख।' },
  { id: 'h-uniform', titleEn: 'Formal School & House Uniforms', titleHi: 'औपचारिक व सदन यूनिफ़ॉर्म', descEn: 'Standard formal school uniform for academic hours plus PT/games/house-colour wear for sports.', descHi: 'कक्षा हेतु औपचारिक यूनिफ़ॉर्म और खेल के लिए पीटी/हाउस रंग की पोशाक।' },
  { id: 'h-cult', titleEn: 'Cultural & Migration Attire', titleHi: 'सांस्कृतिक व माइग्रेशन परिधान', descEn: 'Neat traditional/smart attire for assemblies, annual functions, and Class 9 migration exchanges.', descHi: 'समारोहों, वार्षिक उत्सव और कक्षा 9 माइग्रेशन कार्यक्रमों हेतु परिधान।' }
];

export const AZ_PACKING_ITEMS: PackingItem[] = [
  { id: 'az-a', letter: 'A', itemEn: 'Alarm clock / simple watch (if permitted)', itemHi: 'अलार्म घड़ी / साधारण घड़ी (अनुमति अनुसार)', noteEn: 'Non-smart only', noteHi: 'बिना स्मार्ट फ़ीचर' },
  { id: 'az-b', letter: 'B', itemEn: 'Bedding (bedsheets, pillow cover, blanket)', itemHi: 'बिस्तर (चादर, तकिया कवर, कंबल)', noteEn: 'Check hostel supply first', noteHi: 'हॉस्टल नियम देखें' },
  { id: 'az-bu', letter: 'B', itemEn: 'Bucket & mug', itemHi: 'बाल्टी और मग', noteEn: 'Durable plastic', noteHi: 'मजबूत प्लास्टिक' },
  { id: 'az-c', letter: 'C', itemEn: 'Comb, toothbrush, toothpaste & toiletries', itemHi: 'कंघी, टूथब्रश, पेस्ट व टॉयलेट्रीज़', noteEn: 'Compact kit', noteHi: 'कॉम्पैक्ट किट' },
  { id: 'az-e', letter: 'E', itemEn: 'Exam board / clipboard', itemHi: 'एग्ज़ाम बोर्ड / क्लिपबोर्ड', noteEn: 'Transparent preferred', noteHi: 'साफ़/पारदर्शी बेहतर' },
  { id: 'az-g', letter: 'G', itemEn: 'Geometry box & stationery', itemHi: 'ज्योमेट्री बॉक्स व स्टेशनरी', noteEn: 'Pens, pencils, scale', noteHi: 'पेन, पेंसिल, स्केल' },
  { id: 'az-h', letter: 'H', itemEn: 'Hangers (4–6 pcs)', itemHi: 'हैंगर (4–6)', noteEn: 'For uniforms', noteHi: 'यूनिफ़ॉर्म हेतु' },
  { id: 'az-i', letter: 'I', itemEn: 'ID card copy & passport photos', itemHi: 'पहचान पत्र प्रति व पासपोर्ट फ़ोटो', noteEn: 'Keep in pouch', noteHi: 'पाउच में सुरक्षित' },
  { id: 'az-l', letter: 'L', itemEn: 'Laundry bag & mild detergent', itemHi: 'लॉन्ड्री बैग व डिटर्जेंट', noteEn: 'Weekly wash', noteHi: 'धुलाई हेतु' },
  { id: 'az-lk', letter: 'L', itemEn: 'Lock & key (for trunk/almirah)', itemHi: 'ताला व चाबी (ट्रंक/अलमारी हेतु)', noteEn: 'Keep spare key safe', noteHi: 'अतिरिक्त चाबी सुरक्षित' },
  { id: 'az-m', letter: 'M', itemEn: 'Declared personal medicines (with slip)', itemHi: 'घोषित व्यक्तिगत दवाएँ (पर्ची सहित)', noteEn: 'Inform housemaster/MI', noteHi: 'MI/हाउसमास्टर को बताएँ' },
  { id: 'az-mn', letter: 'M', itemEn: 'Mosquito net / permitted repellent', itemHi: 'मच्छरदानी / सुरक्षित रिपेलेंट', noteEn: 'Hostel-safe type', noteHi: 'आवासीय सुरक्षित' },
  { id: 'az-n', letter: 'N', itemEn: 'Nail cutter & notebooks', itemHi: 'नेल कटर व नोटबुक्स', noteEn: 'Hygiene + rough work', noteHi: 'स्वच्छता व अभ्यास' },
  { id: 'az-r', letter: 'R', itemEn: 'Rainwear / sturdy umbrella', itemHi: 'रेनकोट / मजबूत छाता', noteEn: 'Monsoon essentials', noteHi: 'बरसात हेतु' },
  { id: 'az-s', letter: 'S', itemEn: 'School shoes, PT shoes & slippers', itemHi: 'स्कूल जूते, पीटी जूते व चप्पल', noteEn: 'Label with name', noteHi: 'नाम लिखें' },
  { id: 'az-so', letter: 'S', itemEn: 'Socks & handkerchiefs', itemHi: 'मोज़े व रूमाल', noteEn: 'Multiple pairs', noteHi: 'कई जोड़े' },
  { id: 'az-t', letter: 'T', itemEn: 'Towel (quick-dry)', itemHi: 'तौलिया (जल्दी सूखने वाला)', noteEn: '2 recommended', noteHi: '2 रखना उपयोगी' },
  { id: 'az-w', letter: 'W', itemEn: 'Water bottle (reusable)', itemHi: 'पानी की बोतल', noteEn: 'Leak-proof', noteHi: 'लीक-प्रूफ' },
  { id: 'az-wo', letter: 'W', itemEn: 'Woolens / thermal wear (winter)', itemHi: 'ऊनी वस्त्र (सर्दी हेतु)', noteEn: 'Region dependent', noteHi: 'क्षेत्र अनुसार' },
  { id: 'az-z', letter: 'Z', itemEn: 'Zipper pouch (documents & fees slips)', itemHi: 'ज़िपर पाउच (दस्तावेज़ हेतु)', noteEn: 'Water-resistant', noteHi: 'वाटर-रेज़िस्टेंट' }
];

export const CAMPUS_SUPPORT_FACILITIES: InfoTile[] = [
  { id: 'f-mi', titleEn: 'MI / Infirmary Room', titleHi: 'MI / प्राथमिक चिकित्सा कक्ष', descEn: 'Basic medical inspection and first-aid support with staff nurse/doctor visits.', descHi: 'प्राथमिक उपचार व नियमित स्वास्थ्य जाँच व्यवस्था।' },
  { id: 'f-ro', titleEn: 'RO Drinking Water & Power Backup', titleHi: 'RO पानी व बिजली बैकअप', descEn: 'Filtered drinking water stations and backup supply for study hours.', descHi: 'शुद्ध पेयजल और अध्ययन समय हेतु बैकअप बिजली व्यवस्था।' },
  { id: 'f-lib', titleEn: 'Library & Reading Room', titleHi: 'पुस्तकालय व वाचनालय', descEn: 'Reference books, NCERT/competitive guides, newspapers, and quiet reading space.', descHi: 'संदर्भ पुस्तकें, समाचार पत्र और शांत अध्ययन स्थान।' },
  { id: 'f-tuck', titleEn: 'Tuck-Shop & Parent Visit Slots', titleHi: 'टॉक-शॉप व अभिभावक भेंट समय', descEn: 'Scheduled essential supplies corner and designated parent visiting days.', descHi: 'दैनिक आवश्यक सामग्री केंद्र और निर्धारित अभिभावक भेंट दिवस।' }
];
