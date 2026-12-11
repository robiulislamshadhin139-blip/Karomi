import type { CustomerProfile } from './catalog';

export interface BdDistrictEntry {
  city: string;
  zones: string[];
}

export const BD_PROVINCES: Record<string, BdDistrictEntry[]> = {
  Dhaka: [
    {
      city: 'Dhaka',
      zones: [
        'Gulshan',
        'Banani',
        'Baridhara',
        'Bashundhara R/A',
        'Uttara',
        'Mirpur',
        'Dhanmondi',
        'Mohammadpur',
        'Motijheel',
        'Paltan',
        'Tejgaon',
        'Badda',
        'Rampura',
        'Khilgaon',
        'Jatrabari',
        'Wari',
        'Old Dhaka (Lalbagh / Chawkbazar)',
        'Savar',
        'Keraniganj',
        'Dhamrai',
        'Dohar',
        'Nawabganj',
      ],
    },
    { city: 'Gazipur', zones: ['Gazipur Sadar', 'Tongi', 'Kaliakair', 'Kaliganj', 'Kapasia', 'Sreepur'] },
    { city: 'Narayanganj', zones: ['Narayanganj Sadar', 'Fatullah', 'Siddhirganj', 'Bandar', 'Rupganj', 'Sonargaon', 'Araihazar'] },
    { city: 'Narsingdi', zones: ['Narsingdi Sadar', 'Madhabdi', 'Belabo', 'Monohardi', 'Palash', 'Raipura', 'Shibpur'] },
    { city: 'Tangail', zones: ['Tangail Sadar', 'Mirzapur', 'Kalihati', 'Sakhipur', 'Basail', 'Bhuapur', 'Delduar', 'Ghatail', 'Gopalpur', 'Madhupur', 'Nagarpur', 'Dhanbari'] },
    { city: 'Manikganj', zones: ['Manikganj Sadar', 'Saturia', 'Singair', 'Shibalaya', 'Ghior', 'Harirampur', 'Daulatpur'] },
    { city: 'Munshiganj', zones: ['Munshiganj Sadar', 'Sreenagar', 'Sirajdikhan', 'Lohajang', 'Gazaria', 'Tongibari'] },
    { city: 'Kishoreganj', zones: ['Kishoreganj Sadar', 'Bhairab', 'Bajitpur', 'Kuliarchar', 'Hossainpur', 'Karimganj', 'Katiadi', 'Mithamain', 'Nikli', 'Pakundia', 'Tarail', 'Austagram', 'Itna'] },
    { city: 'Faridpur', zones: ['Faridpur Sadar', 'Bhanga', 'Boalmari', 'Alfadanga', 'Charbhadrasan', 'Madhukhali', 'Nagarkanda', 'Sadarpur', 'Saltha'] },
    { city: 'Gopalganj', zones: ['Gopalganj Sadar', 'Kashiani', 'Kotalipara', 'Muksudpur', 'Tungipara'] },
    { city: 'Madaripur', zones: ['Madaripur Sadar', 'Kalkini', 'Rajoir', 'Shibchar'] },
    { city: 'Rajbari', zones: ['Rajbari Sadar', 'Pangsha', 'Baliakandi', 'Goalandaghat', 'Kalukhali'] },
    { city: 'Shariatpur', zones: ['Shariatpur Sadar', 'Bhedarganj', 'Damudya', 'Gosairhat', 'Naria', 'Zajira'] },
  ],
  Sylhet: [
    { city: 'Sylhet', zones: ['Sylhet Sadar', 'Amberkhana', 'Zindabazar', 'Uposhohor', 'South Surma', 'Beanibazar', 'Bishwanath', 'Companiganj', 'Fenchuganj', 'Golapganj', 'Gowainghat', 'Jaintiapur', 'Kanaighat', 'Osmani Nagar', 'Zakiganj'] },
    { city: 'Habiganj', zones: ['Chunarughat', 'Habiganj Sadar', 'Shayestaganj', 'Madhabpur', 'Nabiganj', 'Bahubal', 'Baniachong', 'Lakhai', 'Ajmiriganj'] },
    { city: 'Moulvibazar', zones: ['Moulvibazar Sadar', 'Sreemangal', 'Kamalganj', 'Kulaura', 'Barlekha', 'Juri', 'Rajnagar'] },
    { city: 'Sunamganj', zones: ['Sunamganj Sadar', 'Chhatak', 'Jagannathpur', 'Derai', 'Dowarabazar', 'Tahirpur', 'Jamalganj', 'Bishwamvarpur', 'Dharamapasha', 'Sulla', 'Shantiganj'] },
  ],
  Chattogram: [
    { city: 'Chattogram', zones: ['Kotwali', 'Agrabad', 'GEC Circle', 'Nasirabad', 'Panchlaish', 'Halishahar', 'Patenga', 'Pahartali', 'Chandgaon', 'Bakalia', 'Anwara', 'Banshkhali', 'Boalkhali', 'Chandanaish', 'Fatikchhari', 'Hathazari', 'Lohagara', 'Mirsharai', 'Patiya', 'Rangunia', 'Raozan', 'Sandwip', 'Satkania', 'Sitakunda'] },
    { city: "Cox's Bazar", zones: ["Cox's Bazar Sadar", 'Chakaria', 'Teknaf', 'Ukhiya', 'Ramu', 'Moheshkhali', 'Pekua', 'Kutubdia'] },
    { city: 'Cumilla', zones: ['Cumilla Adarsha Sadar', 'Sadar Dakshin', 'Daudkandi', 'Chandina', 'Chauddagram', 'Debidwar', 'Homna', 'Laksam', 'Muradnagar', 'Nangalkot', 'Barura', 'Brahmanpara', 'Burichang', 'Titas', 'Meghna', 'Monohargonj', 'Lalmai'] },
    { city: 'Feni', zones: ['Feni Sadar', 'Chhagalnaiya', 'Daganbhuiyan', 'Parshuram', 'Fulgazi', 'Sonagazi'] },
    { city: 'Noakhali', zones: ['Noakhali Sadar (Maijdee)', 'Begumganj', 'Chatkhil', 'Companiganj', 'Hatiya', 'Kabirhat', 'Senbagh', 'Sonaimuri', 'Subarnachar'] },
    { city: 'Brahmanbaria', zones: ['Brahmanbaria Sadar', 'Ashuganj', 'Akhaura', 'Bancharampur', 'Bijoynagar', 'Kasba', 'Nabinagar', 'Nasirnagar', 'Sarail'] },
    { city: 'Chandpur', zones: ['Chandpur Sadar', 'Hajiganj', 'Faridganj', 'Matlab Dakshin', 'Matlab Uttar', 'Kachua', 'Shahrasti', 'Haimchar'] },
    { city: 'Lakshmipur', zones: ['Lakshmipur Sadar', 'Raipur', 'Ramganj', 'Ramgati', 'Kamalnagar'] },
    { city: 'Bandarban', zones: ['Bandarban Sadar', 'Lama', 'Thanchi', 'Ruma', 'Rowangchhari', 'Alikadam', 'Naikhongchhari'] },
    { city: 'Rangamati', zones: ['Rangamati Sadar', 'Kaptai', 'Baghaichhari', 'Barkal', 'Kawkhali', 'Belaichhari', 'Juraichhari', 'Langadu', 'Naniarchar', 'Rajasthali'] },
    { city: 'Khagrachhari', zones: ['Khagrachhari Sadar', 'Dighinala', 'Panchhari', 'Mahalchhari', 'Matiranga', 'Manikchhari', 'Ramgarh', 'Lakshmichhari', 'Guimara'] },
  ],
  Rajshahi: [
    { city: 'Rajshahi', zones: ['Boalia', 'Motihar', 'Rajpara', 'Shah Makhdum', 'Paba', 'Bagha', 'Bagmara', 'Charghat', 'Durgapur', 'Godagari', 'Mohanpur', 'Puthia', 'Tanore'] },
    { city: 'Bogura', zones: ['Bogura Sadar', 'Sherpur', 'Shajahanpur', 'Adamdighi', 'Dhunat', 'Dhupchanchia', 'Gabtali', 'Kahaloo', 'Nandigram', 'Sariakandi', 'Shibganj', 'Sonatola'] },
    { city: 'Pabna', zones: ['Pabna Sadar', 'Ishwardi', 'Bera', 'Atgharia', 'Bhangura', 'Chatmohar', 'Faridpur', 'Santhia', 'Sujanagar'] },
    { city: 'Sirajganj', zones: ['Sirajganj Sadar', 'Shahjadpur', 'Ullahpara', 'Belkuchi', 'Chauhali', 'Kamarkhanda', 'Kazipur', 'Raiganj', 'Tarash'] },
    { city: 'Naogaon', zones: ['Naogaon Sadar', 'Atrai', 'Badalgachhi', 'Dhamoirhat', 'Manda', 'Mohadevpur', 'Niamatpur', 'Patnitala', 'Porsha', 'Raninagar', 'Sapahar'] },
    { city: 'Natore', zones: ['Natore Sadar', 'Bagatipara', 'Baraigram', 'Gurudaspur', 'Lalpur', 'Singra', 'Naldanga'] },
    { city: 'Chapainawabganj', zones: ['Chapainawabganj Sadar', 'Shibganj', 'Gomastapur', 'Nachole', 'Bholahat'] },
    { city: 'Joypurhat', zones: ['Joypurhat Sadar', 'Akkelpur', 'Kalai', 'Khetlal', 'Panchbibi'] },
  ],
  Khulna: [
    { city: 'Khulna', zones: ['Khulna Sadar', 'Sonadanga', 'Khalishpur', 'Daulatpur', 'Khan Jahan Ali', 'Batiaghata', 'Dacope', 'Dumuria', 'Dighalia', 'Koyra', 'Paikgachha', 'Phultala', 'Rupsha', 'Terokhada'] },
    { city: 'Jashore', zones: ['Jashore Sadar', 'Benapole / Sharsha', 'Abhaynagar', 'Bagherpara', 'Chaugachha', 'Jhikargachha', 'Keshabpur', 'Manirampur'] },
    { city: 'Kushtia', zones: ['Kushtia Sadar', 'Kumarkhali', 'Bheramara', 'Daulatpur', 'Khoksa', 'Mirpur'] },
    { city: 'Satkhira', zones: ['Satkhira Sadar', 'Assasuni', 'Debhata', 'Kalaroa', 'Kaliganj', 'Shyamnagar', 'Tala'] },
    { city: 'Bagerhat', zones: ['Bagerhat Sadar', 'Mongla', 'Chitalmari', 'Fakirhat', 'Kachua', 'Mollahat', 'Morrelganj', 'Rampal', 'Sarankhola'] },
    { city: 'Jhenaidah', zones: ['Jhenaidah Sadar', 'Kaliganj', 'Kotchandpur', 'Maheshpur', 'Shailkupa', 'Harinakunda'] },
    { city: 'Chuadanga', zones: ['Chuadanga Sadar', 'Alamdanga', 'Damurhuda', 'Jibannagar'] },
    { city: 'Magura', zones: ['Magura Sadar', 'Mohammadpur', 'Shalikha', 'Sreepur'] },
    { city: 'Meherpur', zones: ['Meherpur Sadar', 'Gangni', 'Mujibnagar'] },
    { city: 'Narail', zones: ['Narail Sadar', 'Kalia', 'Lohagara'] },
  ],
  Barishal: [
    { city: 'Barishal', zones: ['Barishal Sadar', 'Agailjhara', 'Babuganj', 'Bakerganj', 'Banaripara', 'Gaurnadi', 'Hizla', 'Mehendiganj', 'Muladi', 'Wazirpur'] },
    { city: 'Patuakhali', zones: ['Patuakhali Sadar', 'Bauphal', 'Dashmina', 'Galachipa', 'Kalapara', 'Mirzaganj', 'Dumki', 'Rangabali'] },
    { city: 'Bhola', zones: ['Bhola Sadar', 'Burhanuddin', 'Char Fasson', 'Daulatkhan', 'Lalmohan', 'Manpura', 'Tazumuddin'] },
    { city: 'Pirojpur', zones: ['Pirojpur Sadar', 'Bhandaria', 'Kawkhali', 'Mathbaria', 'Nazirpur', 'Nesarabad', 'Indurkani'] },
    { city: 'Barguna', zones: ['Barguna Sadar', 'Amtali', 'Bamna', 'Betagi', 'Patharghata', 'Taltali'] },
    { city: 'Jhalokati', zones: ['Jhalokati Sadar', 'Kathalia', 'Nalchity', 'Rajapur'] },
  ],
  Rangpur: [
    { city: 'Rangpur', zones: ['Rangpur Sadar', 'Badarganj', 'Gangachhara', 'Kaunia', 'Mithapukur', 'Pirgachha', 'Pirganj', 'Taraganj'] },
    { city: 'Dinajpur', zones: ['Dinajpur Sadar', 'Birampur', 'Birganj', 'Biral', 'Bochaganj', 'Chirirbandar', 'Fulbari', 'Ghoraghat', 'Hakimpur', 'Kaharole', 'Khansama', 'Nawabganj', 'Parbatipur'] },
    { city: 'Gaibandha', zones: ['Gaibandha Sadar', 'Fulchhari', 'Gobindaganj', 'Palashbari', 'Sadullapur', 'Sughatta', 'Sundarganj'] },
    { city: 'Kurigram', zones: ['Kurigram Sadar', 'Bhurungamari', 'Char Rajibpur', 'Chilmari', 'Phulbari', 'Nageshwari', 'Rajarhat', 'Raomari', 'Ulipur'] },
    { city: 'Lalmonirhat', zones: ['Lalmonirhat Sadar', 'Aditmari', 'Hatibandha', 'Kaliganj', 'Patgram'] },
    { city: 'Nilphamari', zones: ['Nilphamari Sadar', 'Saidpur', 'Dimla', 'Domar', 'Jaldhaka', 'Kishoreganj'] },
    { city: 'Panchagarh', zones: ['Panchagarh Sadar', 'Atwari', 'Boda', 'Debiganj', 'Tetulia'] },
    { city: 'Thakurgaon', zones: ['Thakurgaon Sadar', 'Baliadangi', 'Haripur', 'Pirganj', 'Ranisankail'] },
  ],
  Mymensingh: [
    { city: 'Mymensingh', zones: ['Mymensingh Sadar', 'Bhaluka', 'Trishal', 'Muktagachha', 'Gaffargaon', 'Gauripur', 'Haluaghat', 'Ishwarganj', 'Nandail', 'Phulpur', 'Fulbaria', 'Dhobaura', 'Tarakanda'] },
    { city: 'Jamalpur', zones: ['Jamalpur Sadar', 'Baksiganj', 'Dewanganj', 'Islampur', 'Madarganj', 'Melandaha', 'Sarishabari'] },
    { city: 'Netrokona', zones: ['Netrokona Sadar', 'Atpara', 'Barhatta', 'Durgapur', 'Khaliajuri', 'Kalmakanda', 'Kendua', 'Madan', 'Mohanganj', 'Purbadhala'] },
    { city: 'Sherpur', zones: ['Sherpur Sadar', 'Jhenaigati', 'Nakla', 'Nalitabari', 'Sreebardi'] },
  ],
};

export const PROVINCE_NAMES = Object.keys(BD_PROVINCES);

export function getCitiesForProvince(province: string): string[] {
  return (BD_PROVINCES[province] || []).map((d) => d.city);
}

export function getZonesForCity(province: string, city: string): string[] {
  const entry = (BD_PROVINCES[province] || []).find((d) => d.city === city);
  return entry ? entry.zones : [];
}

export function deriveShippingArea(province?: string, city?: string): 'dhaka' | 'outside' {
  if (
    province?.trim().toLowerCase() === 'dhaka' &&
    city?.trim().toLowerCase() === 'dhaka'
  ) {
    return 'dhaka';
  }
  return 'outside';
}

export function getMissingDeliveryFields(
  profile: Partial<CustomerProfile> | null | undefined
): string[] {
  if (!profile) {
    return [
      'Full Name',
      'Phone Number',
      'Province / Region',
      'City',
      'Zone',
      'Address',
      'Delivery Label (Office / Home)',
    ];
  }
  const missing: string[] = [];
  if (!profile.displayName?.trim() || profile.displayName.trim().length < 2) {
    missing.push('Full Name');
  }
  if (!profile.phone?.trim() || profile.phone.trim().length < 6) {
    missing.push('Phone Number');
  }
  if (!profile.province?.trim()) {
    missing.push('Province / Region');
  }
  if (!profile.city?.trim()) {
    missing.push('City');
  }
  if (!profile.zone?.trim()) {
    missing.push('Zone');
  }
  if (!profile.address?.trim() || profile.address.trim().length < 4) {
    missing.push('Address');
  }
  if (profile.deliveryLabel !== 'OFFICE' && profile.deliveryLabel !== 'HOME') {
    missing.push('Delivery Label (Office / Home)');
  }
  return missing;
}

export function isDeliveryProfileComplete(
  profile: Partial<CustomerProfile> | null | undefined
): boolean {
  return getMissingDeliveryFields(profile).length === 0;
}
