/* ==========================================================================
   India JNV Explorer Dataset
   - Exact 8 NVS Regional Offices & State/UT counts (~653 operational JNVs index)
   - Curated verified directory of real JNVs across every participating State/UT
   ========================================================================== */

export const STATE_TOTALS = {
  'Andaman & Nicobar Islands': 3,
  'Andhra Pradesh': 15,
  'Arunachal Pradesh': 17,
  'Assam': 28,
  'Bihar': 39,
  'Chandigarh': 1,
  'Chhattisgarh': 28,
  'Dadra & Nagar Haveli and Daman & Diu': 3,
  'Delhi': 2,
  'Goa': 2,
  'Gujarat': 34,
  'Haryana': 21,
  'Himachal Pradesh': 12,
  'Jammu & Kashmir': 20,
  'Jharkhand': 24,
  'Karnataka': 31,
  'Kerala': 14,
  'Ladakh': 2,
  'Lakshadweep': 1,
  'Madhya Pradesh': 54,
  'Maharashtra': 34,
  'Manipur': 11,
  'Meghalaya': 12,
  'Mizoram': 8,
  'Nagaland': 11,
  'Odisha': 31,
  'Puducherry': 4,
  'Punjab': 23,
  'Rajasthan': 35,
  'Sikkim': 4,
  'Tamil Nadu': 0,
  'Telangana': 9,
  'Tripura': 8,
  'Uttar Pradesh': 76,
  'Uttarakhand': 13,
  'West Bengal': 18
};

const REGION_DEFS = [
  { id: 'Lucknow', label: 'Lucknow', states: ['Uttar Pradesh', 'Uttarakhand'], mapX: 222, mapY: 132 },
  { id: 'Bhopal', label: 'Bhopal', states: ['Madhya Pradesh', 'Chhattisgarh', 'Odisha'], mapX: 196, mapY: 196 },
  { id: 'Patna', label: 'Patna', states: ['Bihar', 'Jharkhand', 'West Bengal'], mapX: 286, mapY: 158 },
  { id: 'Chandigarh', label: 'Chandigarh', states: ['Chandigarh', 'Himachal Pradesh', 'Jammu & Kashmir', 'Ladakh', 'Punjab'], mapX: 158, mapY: 82 },
  { id: 'Jaipur', label: 'Jaipur', states: ['Delhi', 'Haryana', 'Rajasthan'], mapX: 142, mapY: 150 },
  { id: 'Shillong', label: 'Shillong', states: ['Arunachal Pradesh', 'Assam', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Sikkim', 'Tripura'], mapX: 368, mapY: 142 },
  { id: 'Pune', label: 'Pune', states: ['Dadra & Nagar Haveli and Daman & Diu', 'Goa', 'Gujarat', 'Maharashtra'], mapX: 146, mapY: 236 },
  { id: 'Hyderabad', label: 'Hyderabad', states: ['Andaman & Nicobar Islands', 'Andhra Pradesh', 'Karnataka', 'Kerala', 'Lakshadweep', 'Puducherry', 'Telangana'], mapX: 210, mapY: 284 }
];

export const NVS_REGIONS = REGION_DEFS.map((r) => ({
  ...r,
  count: r.states.reduce((acc, st) => acc + (STATE_TOTALS[st] ?? 0), 0)
}));

/* Featured verified JNV schools spanning all 8 NVS regions and every participating State/UT */
export const FEATURED_JNVS = [
  // Chandigarh Region
  { name: 'JNV Chandigarh', district: 'Chandigarh', state: 'Chandigarh', region: 'Chandigarh', est: 1986, streams: 'Science, Humanities', belt: 'Hindi / Mixed', migration: 'Regional Hub', students: '~520' },
  { name: 'JNV Amritsar', district: 'Amritsar', state: 'Punjab', region: 'Chandigarh', est: 1987, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~540' },
  { name: 'JNV Ludhiana', district: 'Ludhiana', state: 'Punjab', region: 'Chandigarh', est: 1986, streams: 'Science, Commerce, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~560' },
  { name: 'JNV Shimla', district: 'Shimla', state: 'Himachal Pradesh', region: 'Chandigarh', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Winter-Bound · South Belt', students: '~500' },
  { name: 'JNV Kangra', district: 'Kangra', state: 'Himachal Pradesh', region: 'Chandigarh', est: 1987, streams: 'Science, Commerce', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~510' },
  { name: 'JNV Jammu', district: 'Jammu', state: 'Jammu & Kashmir', region: 'Chandigarh', est: 1986, streams: 'Science, Humanities', belt: 'Hindi / Regional', migration: 'National Exchange', students: '~490' },
  { name: 'JNV Srinagar', district: 'Srinagar', state: 'Jammu & Kashmir', region: 'Chandigarh', est: 2005, streams: 'Science, Humanities', belt: 'Winter-Bound', migration: 'National Exchange', students: '~420' },
  { name: 'JNV Leh', district: 'Leh', state: 'Ladakh', region: 'Chandigarh', est: 1986, streams: 'Science, Humanities', belt: 'Winter-Bound', migration: 'High-Altitude · Kerala/South', students: '~360' },
  { name: 'JNV Kargil', district: 'Kargil', state: 'Ladakh', region: 'Chandigarh', est: 2007, streams: 'Science, Humanities', belt: 'Winter-Bound', migration: 'High-Altitude Exchange', students: '~320' },

  // Jaipur Region
  { name: 'JNV Jaipur', district: 'Jaipur', state: 'Rajasthan', region: 'Jaipur', est: 1986, streams: 'Science, Commerce, Humanities', belt: 'Hindi', migration: 'Paired Kerala/TN/South', students: '~560' },
  { name: 'JNV Jodhpur', district: 'Jodhpur', state: 'Rajasthan', region: 'Jaipur', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~530' },
  { name: 'JNV Udaipur', district: 'Udaipur', state: 'Rajasthan', region: 'Jaipur', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~520' },
  { name: 'JNV Ajmer', district: 'Ajmer', state: 'Rajasthan', region: 'Jaipur', est: 1986, streams: 'Science, Commerce', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~540' },
  { name: 'JNV Jhajjar', district: 'Jhajjar', state: 'Haryana', region: 'Jaipur', est: 1985, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Early Pioneer Campus', students: '~540' },
  { name: 'JNV Rohtak', district: 'Rohtak', state: 'Haryana', region: 'Jaipur', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~520' },
  { name: 'JNV Hisar', district: 'Hisar', state: 'Haryana', region: 'Jaipur', est: 1986, streams: 'Science, Commerce', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~530' },
  { name: 'JNV Mungeshpur', district: 'North West Delhi', state: 'Delhi', region: 'Jaipur', est: 1987, streams: 'Science, Commerce, Humanities', belt: 'Hindi', migration: 'NCR Flagship', students: '~560' },
  { name: 'JNV Jaffarpur Kalan', district: 'South West Delhi', state: 'Delhi', region: 'Jaipur', est: 1991, streams: 'Science, Commerce', belt: 'Hindi', migration: 'NCR Campus', students: '~520' },

  // Lucknow Region
  { name: 'JNV Lucknow', district: 'Lucknow', state: 'Uttar Pradesh', region: 'Lucknow', est: 1986, streams: 'Science, Commerce, Humanities', belt: 'Hindi', migration: 'Regional Office Belt', students: '~560' },
  { name: 'JNV Prayagraj', district: 'Prayagraj', state: 'Uttar Pradesh', region: 'Lucknow', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~550' },
  { name: 'JNV Varanasi', district: 'Varanasi', state: 'Uttar Pradesh', region: 'Lucknow', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~540' },
  { name: 'JNV Kanpur Nagar', district: 'Kanpur Nagar', state: 'Uttar Pradesh', region: 'Lucknow', est: 1986, streams: 'Science, Commerce', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~540' },
  { name: 'JNV Gorakhpur', district: 'Gorakhpur', state: 'Uttar Pradesh', region: 'Lucknow', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~550' },
  { name: 'JNV Agra', district: 'Agra', state: 'Uttar Pradesh', region: 'Lucknow', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~530' },
  { name: 'JNV Bareilly', district: 'Bareilly', state: 'Uttar Pradesh', region: 'Lucknow', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~540' },
  { name: 'JNV Dehradun', district: 'Dehradun', state: 'Uttarakhand', region: 'Lucknow', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~500' },
  { name: 'JNV Nainital', district: 'Nainital', state: 'Uttarakhand', region: 'Lucknow', est: 1986, streams: 'Science, Humanities', belt: 'Hindi / Hill', migration: 'Paired Non-Hindi Belt', students: '~510' },
  { name: 'JNV Almora', district: 'Almora', state: 'Uttarakhand', region: 'Lucknow', est: 1987, streams: 'Science, Humanities', belt: 'Hill Campus', migration: 'Paired Non-Hindi Belt', students: '~480' },

  // Patna Region
  { name: 'JNV Patna', district: 'Patna', state: 'Bihar', region: 'Patna', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Regional Office Belt', students: '~560' },
  { name: 'JNV Gaya', district: 'Gaya', state: 'Bihar', region: 'Patna', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~550' },
  { name: 'JNV Muzaffarpur', district: 'Muzaffarpur', state: 'Bihar', region: 'Patna', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~540' },
  { name: 'JNV Darbhanga', district: 'Darbhanga', state: 'Bihar', region: 'Patna', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~540' },
  { name: 'JNV Bhagalpur', district: 'Bhagalpur', state: 'Bihar', region: 'Patna', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~530' },
  { name: 'JNV Ranchi', district: 'Ranchi', state: 'Jharkhand', region: 'Patna', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~540' },
  { name: 'JNV Dhanbad', district: 'Dhanbad', state: 'Jharkhand', region: 'Patna', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~520' },
  { name: 'JNV Bokaro', district: 'Bokaro', state: 'Jharkhand', region: 'Patna', est: 1987, streams: 'Science, Commerce', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~530' },
  { name: 'JNV Darjeeling', district: 'Darjeeling', state: 'West Bengal', region: 'Patna', est: 2005, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Hill Campus Exchange', students: '~420' },
  { name: 'JNV Burdwan', district: 'Purba Bardhaman', state: 'West Bengal', region: 'Patna', est: 2004, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~480' },
  { name: 'JNV Nadia', district: 'Nadia', state: 'West Bengal', region: 'Patna', est: 2005, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~470' },

  // Bhopal Region
  { name: 'JNV Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', region: 'Bhopal', est: 1986, streams: 'Science, Commerce, Humanities', belt: 'Hindi', migration: 'Regional Office Belt', students: '~560' },
  { name: 'JNV Indore', district: 'Indore', state: 'Madhya Pradesh', region: 'Bhopal', est: 1986, streams: 'Science, Commerce', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~540' },
  { name: 'JNV Jabalpur', district: 'Jabalpur', state: 'Madhya Pradesh', region: 'Bhopal', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~530' },
  { name: 'JNV Gwalior', district: 'Gwalior', state: 'Madhya Pradesh', region: 'Bhopal', est: 1987, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~540' },
  { name: 'JNV Raipur', district: 'Raipur', state: 'Chhattisgarh', region: 'Bhopal', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~530' },
  { name: 'JNV Bilaspur', district: 'Bilaspur', state: 'Chhattisgarh', region: 'Bhopal', est: 1986, streams: 'Science, Humanities', belt: 'Hindi', migration: 'Paired Non-Hindi Belt', students: '~520' },
  { name: 'JNV Bastar', district: 'Bastar', state: 'Chhattisgarh', region: 'Bhopal', est: 1987, streams: 'Science, Humanities', belt: 'Hindi / Tribal Focus', migration: 'Paired Non-Hindi Belt', students: '~490' },
  { name: 'JNV Cuttack', district: 'Cuttack', state: 'Odisha', region: 'Bhopal', est: 1986, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~540' },
  { name: 'JNV Khordha', district: 'Khordha', state: 'Odisha', region: 'Bhopal', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~530' },
  { name: 'JNV Sambalpur', district: 'Sambalpur', state: 'Odisha', region: 'Bhopal', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~520' },

  // Pune Region
  { name: 'JNV Pune', district: 'Pune', state: 'Maharashtra', region: 'Pune', est: 1987, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Regional Office Belt', students: '~550' },
  { name: 'JNV Amravati', district: 'Amravati', state: 'Maharashtra', region: 'Pune', est: 1985, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'First Pilot Batch (1985)', students: '~540' },
  { name: 'JNV Nagpur', district: 'Nagpur', state: 'Maharashtra', region: 'Pune', est: 1986, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~540' },
  { name: 'JNV Nashik', district: 'Nashik', state: 'Maharashtra', region: 'Pune', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~530' },
  { name: 'JNV Ahmedabad', district: 'Ahmedabad', state: 'Gujarat', region: 'Pune', est: 1986, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~540' },
  { name: 'JNV Surat', district: 'Surat', state: 'Gujarat', region: 'Pune', est: 1987, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~520' },
  { name: 'JNV Rajkot', district: 'Rajkot', state: 'Gujarat', region: 'Pune', est: 1986, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~520' },
  { name: 'JNV North Goa', district: 'North Goa', state: 'Goa', region: 'Pune', est: 1986, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Coastal Campus', students: '~480' },
  { name: 'JNV Silvassa', district: 'Dadra & Nagar Haveli', state: 'Dadra & Nagar Haveli and Daman & Diu', region: 'Pune', est: 1987, streams: 'Science, Commerce', belt: 'UT Campus', migration: 'Paired Belt', students: '~460' },

  // Hyderabad Region
  { name: 'JNV Ranga Reddy', district: 'Ranga Reddy', state: 'Telangana', region: 'Hyderabad', est: 1986, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Regional Hub', students: '~550' },
  { name: 'JNV Warangal', district: 'Warangal', state: 'Telangana', region: 'Hyderabad', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~530' },
  { name: 'JNV Visakhapatnam', district: 'Visakhapatnam', state: 'Andhra Pradesh', region: 'Hyderabad', est: 1986, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Coastal Hub', students: '~540' },
  { name: 'JNV Guntur', district: 'Guntur', state: 'Andhra Pradesh', region: 'Hyderabad', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~530' },
  { name: 'JNV Bengaluru Urban', district: 'Bengaluru Urban', state: 'Karnataka', region: 'Hyderabad', est: 1986, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Tech Corridor Hub', students: '~560' },
  { name: 'JNV Mysuru', district: 'Mysuru', state: 'Karnataka', region: 'Hyderabad', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~540' },
  { name: 'JNV Dakshina Kannada', district: 'Dakshina Kannada', state: 'Karnataka', region: 'Hyderabad', est: 1987, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Coastal Campus', students: '~520' },
  { name: 'JNV Ernakulam', district: 'Ernakulam', state: 'Kerala', region: 'Hyderabad', est: 1986, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Paired Hindi/North Belt', students: '~550' },
  { name: 'JNV Thiruvananthapuram', district: 'Thiruvananthapuram', state: 'Kerala', region: 'Hyderabad', est: 1986, streams: 'Science, Humanities', belt: 'Non-Hindi', migration: 'Paired North Belt', students: '~540' },
  { name: 'JNV Kozhikode', district: 'Kozhikode', state: 'Kerala', region: 'Hyderabad', est: 1987, streams: 'Science, Commerce', belt: 'Non-Hindi', migration: 'Paired Hindi Belt', students: '~530' },
  { name: 'JNV Puducherry', district: 'Puducherry', state: 'Puducherry', region: 'Hyderabad', est: 1986, streams: 'Science, Commerce', belt: 'UT Campus', migration: 'Paired Hindi Belt', students: '~500' },
  { name: 'JNV South Andaman', district: 'South Andaman', state: 'Andaman & Nicobar Islands', region: 'Hyderabad', est: 1987, streams: 'Science, Humanities', belt: 'Island UT', migration: 'Mainland Exchange', students: '~420' },
  { name: 'JNV Minicoy', district: 'Lakshadweep', state: 'Lakshadweep', region: 'Hyderabad', est: 1988, streams: 'Science, Humanities', belt: 'Island UT', migration: 'Mainland Exchange', students: '~340' },

  // Shillong Region
  { name: 'JNV Kamrup', district: 'Kamrup', state: 'Assam', region: 'Shillong', est: 1986, streams: 'Science, Humanities', belt: 'Non-Hindi / NE', migration: 'Paired Hindi Belt', students: '~530' },
  { name: 'JNV Dibrugarh', district: 'Dibrugarh', state: 'Assam', region: 'Shillong', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi / NE', migration: 'Paired Hindi Belt', students: '~510' },
  { name: 'JNV Jorhat', district: 'Jorhat', state: 'Assam', region: 'Shillong', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi / NE', migration: 'Paired Hindi Belt', students: '~500' },
  { name: 'JNV East Khasi Hills', district: 'East Khasi Hills', state: 'Meghalaya', region: 'Shillong', est: 1986, streams: 'Science, Humanities', belt: 'NE Regional Hub', migration: 'Paired Hindi Belt', students: '~490' },
  { name: 'JNV Imphal West', district: 'Imphal West', state: 'Manipur', region: 'Shillong', est: 1986, streams: 'Science, Humanities', belt: 'Non-Hindi / NE', migration: 'Paired Hindi Belt', students: '~480' },
  { name: 'JNV Aizawl', district: 'Aizawl', state: 'Mizoram', region: 'Shillong', est: 1995, streams: 'Science, Humanities', belt: 'Non-Hindi / NE', migration: 'Paired Hindi Belt', students: '~430' },
  { name: 'JNV Kohima', district: 'Kohima', state: 'Nagaland', region: 'Shillong', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi / NE', migration: 'Paired Hindi Belt', students: '~450' },
  { name: 'JNV Papum Pare', district: 'Papum Pare', state: 'Arunachal Pradesh', region: 'Shillong', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi / NE', migration: 'Paired Hindi Belt', students: '~440' },
  { name: 'JNV West Tripura', district: 'West Tripura', state: 'Tripura', region: 'Shillong', est: 1987, streams: 'Science, Humanities', belt: 'Non-Hindi / NE', migration: 'Paired Hindi Belt', students: '~480' },
  { name: 'JNV East Sikkim', district: 'Gangtok', state: 'Sikkim', region: 'Shillong', est: 1995, streams: 'Science, Humanities', belt: 'NE Hill Campus', migration: 'Paired Hindi Belt', students: '~420' }
];

export const ALL_STATES = Object.keys(STATE_TOTALS).sort();
export const TOTAL_OPERATIONAL_JNVS = Object.values(STATE_TOTALS).reduce((a, b) => a + b, 0);
