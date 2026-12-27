import type { ActorSpriteId, LocationId, NpcId, TransitionInterlude } from './types';

export interface CharacterSpotlightBio {
  id: NpcId;
  spriteId: ActorSpriteId;
  name: string;
  role: string;
  tagline: string;
  bio: string;
  accentColor: string;
  bgTint: string;
}

export const CHARACTER_SPOTLIGHTS: Record<NpcId, CharacterSpotlightBio> = {
  karto: {
    id: 'karto',
    spriteId: 'karto_solo',
    name: 'MBAH KARTO & SI MPUS',
    role: 'Sesepuh Desa Solo • Penjaga Lumbung Tua',
    tagline: 'Saksi Rahasia Warisan Bapak Joko',
    bio: 'Sesepuh bijak lereng Gunung Lawu yang tahu misteri di balik kematian ayah Joko — ditemani Si Mpus, kucing oren pembawa takdir tak terduga.',
    accentColor: '#fbbf24',
    bgTint: '#2b1b12',
  },
  laras: {
    id: 'laras',
    spriteId: 'laras_blush',
    name: 'LARAS',
    role: 'Pembatik Muda Desa Solo • Belahan Jiwa Joko',
    tagline: 'Janji Setia di Balik Selendang Batik Parang',
    bio: 'Gadis paling tulus di lembah Solo. Di balik senyumnya yang hangat, selendang batik buatannya adalah kompas hati nurani Joko di tengah badai kekuasaan.',
    accentColor: '#fb7185',
    bgTint: '#361326',
  },
  darmi: {
    id: 'darmi',
    spriteId: 'darmi',
    name: 'BU DARMI',
    role: 'Tetangga Solo • Ratu Info Satu Kampung',
    tagline: 'Suara Paling Jujur dari Pagar Sebelah',
    bio: 'Paling cerewet sekaligus paling cepat membantu warga. Kalau Joko sombong, wajan Bu Darmi adalah senjata paling ditakuti se-Solo!',
    accentColor: '#f59e0b',
    bgTint: '#2c1914',
  },
  darmo: {
    id: 'darmo',
    spriteId: 'darmo',
    name: 'KANG DARMO',
    role: 'Sahabat Masa Kecil di Pematang Sawah',
    tagline: 'Antara Saudara Sejati... atau Pengkhianat Terdekat',
    bio: 'Dulu berbagi bekal dan lumpur bersama Joko. Namun himpitan utang dan godaan uang kota siap menguji seberapa kuat kesetiaannya.',
    accentColor: '#a78bfa',
    bgTint: '#1f1636',
  },
  jago: {
    id: 'jago',
    spriteId: 'jago',
    name: 'BANG JAGO',
    role: 'Penguasa Jalanan & Preman Pasar Solo',
    tagline: 'Tangan Besi Pengawal Lapak Pasar',
    bio: 'Bertato, keras, dan ditakuti seluruh pedagang. Pukulan dan belatinya pernah menggores wajah para penantang — namun ia menghormati nyali sejati.',
    accentColor: '#ef4444',
    bgTint: '#321015',
  },
  hendra: {
    id: 'hendra',
    spriteId: 'hendra',
    name: 'PAK HENDRA',
    role: 'Bos Kartel Pangan & Oligarki Jakarta',
    tagline: 'Dalang di Balik Harga Beras Nusantara',
    bio: 'Di balik senyum sopan dan kacamata emasnya, ia mengendalikan jaringan tengkulak, proyek fiktif, hingga kursi kekuasaan di ibu kota.',
    accentColor: '#eab308',
    bgTint: '#1a1523',
  },
  slamet: {
    id: 'slamet',
    spriteId: 'slamet',
    name: 'PAK SLAMET',
    role: 'Oknum PNS Senior Pemda Solo',
    tagline: 'Ahli Stempel, Amplop, & Proyek Fiktif',
    bio: 'Bagi Pak Slamet, semua izin di dunia ini bisa dipercepat asal ada "uang kopi". Hati-hati — ia paling lincah melempar kesalahan saat KPK datang!',
    accentColor: '#84cc16',
    bgTint: '#1a2414',
  },
  dika: {
    id: 'dika',
    spriteId: 'dika',
    name: 'DIKA',
    role: 'Anak Yatim Juara Sekolah Desa Solo',
    tagline: 'Harapan Generasi Baru Tanah Jawa',
    bio: 'Setiap pagi berjalan kaki tiga kilometer demi sekolah. Satu kebaikan tulus kepadanya hari ini bisa menjadi penyelamat Joko di masa depan.',
    accentColor: '#38bdf8',
    bgTint: '#112236',
  },
  raka: {
    id: 'raka',
    spriteId: 'raka',
    name: 'RAKA (KETUA BEM)',
    role: 'Aktivis Mahasiswa • Suara Jalanan',
    tagline: 'Berdiri di Barisan Paling Depan Rakyat',
    bio: 'Berjaket almamater kuning dengan megafon di tangan. Ia siap membela pemimpin yang jujur — atau menggulingkan siapa pun yang mengkhianati rakyat!',
    accentColor: '#facc15',
    bgTint: '#2b2410',
  },
  sari: {
    id: 'sari',
    spriteId: 'sari',
    name: 'MBAK SARI',
    role: 'Jurnalis Investigasi Nasional',
    tagline: 'Kamera & Flashdisk Pemburu Koruptor',
    bio: 'Tak bisa dibeli dan tak takut ancaman. Satu siaran langsung darinya cukup membuat para menteri dan kartel gemetar semalaman.',
    accentColor: '#22d3ee',
    bgTint: '#102530',
  },
  retno: {
    id: 'retno',
    spriteId: 'retno',
    name: 'BU RETNO',
    role: 'Ketua Partai Senior • Ratu Catur Politik',
    tagline: 'Di Politik, Tak Ada Kawan Abadi',
    bio: 'Anggun berkebaya merah, namun dingin menghitung setiap langkah parlemen. Ia bisa mengangkat Joko ke Istana... atau mengetuk palu pemakzulan tengah malam.',
    accentColor: '#f43f5e',
    bgTint: '#330f1d',
  },
  netizen: {
    id: 'netizen',
    spriteId: 'netizen',
    name: 'NETIZEN +62',
    role: 'Jutaan Warganet & Penentu Viralitas',
    tagline: 'Satu Klip Viral Bisa Mengubah Takdir!',
    bio: 'Maha tahu, super cepat, dan tak terduga. Hari ini bisa mengangkatmu jadi pahlawan FYP — besok bisa meng-cancel-mu jika salah langkah.',
    accentColor: '#c084fc',
    bgTint: '#221238',
  },
  trump: {
    id: 'trump',
    spriteId: 'trump',
    name: 'PRESIDEN TRUMP',
    role: 'Presiden Amerika Serikat • Panggung KTT Global',
    tagline: 'Ancaman Tarif Ekspor 200% Mengguncang Dunia!',
    bio: 'Di panggung diplomasi internasional, beras kebanggaan Solo kini berhadapan langsung dengan perang dagang dan tekanan negara adidaya.',
    accentColor: '#fb923c',
    bgTint: '#2d1614',
  },
  xi: {
    id: 'xi',
    spriteId: 'xi',
    name: 'PRESIDEN XI',
    role: 'Presiden Tiongkok • Kekuatan Ekonomi Asia',
    tagline: 'Tawaran Mega-Infrastruktur Triliunan Rupiah',
    bio: 'Datang membawa kontrak kereta pangan dan pelabuhan modern — namun setiap triliunan investasi menyimpan syarat geopolitik yang tajam.',
    accentColor: '#ef4444',
    bgTint: '#2d1016',
  },
  putin: {
    id: 'putin',
    spriteId: 'putin',
    name: 'PRESIDEN PUTIN',
    role: 'Presiden Rusia • Kunci Pupuk & Energi Global',
    tagline: 'Barter Pupuk Murah di Tengah Krisis Dunia',
    bio: 'Menawarkan pasokan pupuk berlimpah demi petani Indonesia di saat dunia dilanda krisis — ujian terbesar politik bebas-aktif Joko!',
    accentColor: '#60a5fa',
    bgTint: '#111b30',
  },
};

export const CARD_TRANSITIONS: Record<string, TransitionInterlude> = {
  act1_s1_warisan_bapak: {
    chapterTag: 'BAB 1 • AKAR DI TANAH SOLO',
    locationLabel: 'SAWAH LERENG GUNUNG LAWU',
    narration: 'Tujuh hari setelah kepergian bapaknya, Joko kembali ke gubuk tua di pematang sawah. Sebuah kotak kaleng lusuh menjadi awal perjalanan panjang seorang anak petani...',
  },
  act1_s4_preman_pasar: {
    chapterTag: 'BAB 1 • LANGKAH PERTAMA KE PASAR',
    locationLabel: 'PASAR TRADISIONAL SOLO',
    narration: 'Hasil panen pertama akhirnya diangkut menuju Pasar Solo. Namun di balik ramainya tawar-menawar pedagang, bayangan preman suruhan kartel sudah menanti.',
  },
  act2_s7_pak_slamet_pns: {
    chapterTag: 'BAB 2 • MENEMBUS BIROKRASI',
    locationLabel: 'KANTOR PEMDA SOLO',
    narration: 'Koperasi petani Joko mulai tumbuh pesat. Untuk membuka jalur distribusi resmi, ia harus berhadapan dengan meja perizinan Pemda yang penuh permainan.',
  },
  act2_s9_konfrontasi_pasar: {
    chapterTag: 'BAB 2 • MALAM PANAS DI PASAR',
    locationLabel: 'GUDANG BERAS PASAR SOLO',
    narration: 'Setelah menolak tunduk pada tengkulak, gerombolan preman suruhan Pak Hendra mengepung gudang gabah warga di tengah malam!',
  },
  act2_s10_dika_sekolah: {
    chapterTag: 'BAB 2 • HARAPAN GENERASI BARU',
    locationLabel: 'SEKOLAH DESA SOLO',
    narration: 'Keesokan paginya, kabar kemenangan Joko di pasar menyebar ke seluruh kampung. Saat melewati sekolah desa yang atapnya bocor, ia melihat seorang anak berlari mengejar bel masuk...',
  },
  act2_s12_nikah_laras: {
    chapterTag: 'BAB 2 • JANJI SEBELUM BADAI',
    locationLabel: 'TERAS KAMPUNG SOLO',
    narration: 'Dukungan warga mengangkat Joko menjadi pemimpin daerah yang dicintai di Solo. Namun sebelum langkahnya ditarik semakin jauh menuju panggung nasional, hatinya pulang kepada Laras.',
  },
  act3_s14_dika_sepeda_panggung: {
    chapterTag: 'BAB 3 • AMANAH PEJABAT SOLO',
    locationLabel: 'HALAMAN SEKOLAH DESA',
    narration: 'Enam bulan setelah dilantik sebagai Pejabat Solo, Joko kembali ke sekolah desa — kali ini untuk memenuhi janjinya kepada Dika dan teman-teman sekolahnya di hadapan sorotan media.',
  },
  act3_s15_raka_mahasiswa: {
    chapterTag: 'BAB 3 • SUARA JALANAN',
    locationLabel: 'ALUN-ALUN & DEPAN PEMDA',
    narration: 'Popularitas Joko memicu kecemburuan kartel. Mereka memotong pasokan beras kota agar harga melonjak — memancing ratusan mahasiswa turun ke jalan menuntut jawaban!',
  },
  act3_s18_deal_gelap_vip: {
    chapterTag: 'BAB 3 • UNDANGAN DARI IBU KOTA',
    locationLabel: 'RUANG VIP HOTEL JAKARTA',
    narration: 'Keberanian Joko meredam demo mahasiswa membuat namanya menggema hingga Jakarta. Atas nama "Proyek Lumbung Nasional", Joko diundang terbang ke ibu kota — tepat ke sarang Pak Hendra.',
  },
  act4_s22_reaksi_bangkit: {
    chapterTag: 'BAB 4 • FAJAR SETELAH BADAI',
    locationLabel: 'SAWAH SOLO • DINI HARI',
    narration: 'Setelah teror malam di Solo berhasil digagalkan dan Laras selamat, seluruh Indonesia menatap ke arah Joko. Di bawah langit fajar kampung halamannya, sebuah sumpah besar diucapkan.',
  },
  act5_s25_skandal_kpk_sari: {
    chapterTag: 'BAB 5 • JEBAKAN DI SENAYAN',
    locationLabel: 'RUANG SIDANG DPR & KPK',
    narration: 'Beberapa minggu kemudian, Pak Hendra membalas lewat jalur politik: ia memaksa Pak Slamet bersaksi palsu dan menyeret Joko ke sidang darurat DPR serta pemeriksaan KPK di depan siaran TV nasional!',
  },
  act5_s30_debat_nasional: {
    chapterTag: 'BAB 5 • PANGGUNG PENENTUAN',
    locationLabel: 'STUDIO DEBAT CAPRES NASIONAL',
    narration: 'Lolos dari jebakan sidang berkat rekaman flashdisk dan dukungan rakyat, Joko resmi melaju ke panggung Debat Nasional — ditonton puluhan juta rakyat Indonesia dari Sabang sampai Merauke!',
  },
  act6_s31_trump_tarif_200: {
    chapterTag: 'BAB 6 • UJIAN PEMIMPIN DUNIA',
    locationLabel: 'AULA KTT GLOBAL',
    narration: 'Anak petani Solo itu akhirnya melangkah sebagai Presiden Republik Indonesia. Belum genap seratus hari, badai geopolitik datang: Trump, Xi, dan Putin menanti di meja diplomasi dunia!',
  },
  act6_s33_kudeta_tengah_malam: {
    chapterTag: 'BAB 6 • PENGKHIANATAN DI ISTANA',
    locationLabel: 'ISTANA MERDEKA • 01:15 WIB',
    narration: 'Keberhasilan Joko menjaga kedaulatan pangan memutus sumber uang haram para oligarki. Di tengah hujan badai pukul satu dini hari, Bu Retno dan Pak Hendra melancarkan langkah terakhir mereka...',
  },
  act6_s36_keputusan_final: {
    chapterTag: 'BAB 6 • GARIS AKHIR TAKDIR',
    locationLabel: 'ISTANA MERDEKA • SENJA',
    narration: 'Fajar baru menyingsing di atas Nusantara. Dari sepetak sawah di Solo hingga puncak negeri, inilah momen penentu warisan abadi Joko.',
  },
};

const FALLBACK_LOCATION_DESC: Record<LocationId, string> = {
  solo_sawah: 'Angin sejuk kembali berembus melintasi hamparan sawah pusaka di kaki Gunung Lawu...',
  kampung_tetangga: 'Langkah Joko kembali menyusuri gang hangat Kampung Solo tempat warga menaruh harapannya...',
  pasar_solo: 'Hiruk-pikuk Pasar Solo kembali menyambut — tempat nasib para petani dan pedagang dipertaruhkan...',
  sekolah_desa: 'Suara bel sekolah desa berdering jernih, mengingatkan Joko untuk siapa masa depan ini dibangun...',
  kantor_pemda: 'Di balik pilar Kantor Pemda Solo, tumpukan berkas dan tarik-menarik kepentingan menanti keputusan...',
  kota_bisnis: 'Lampu-lampu gedung pencakar langit Jakarta berkilau — megah, dingin, dan penuh jebakan...',
  ruang_vip_hotel: 'Di lantai tertinggi hotel mewah Jakarta, senyum ramah menyembunyikan kontrak bernilai miliaran...',
  alun_alun_demo: 'Spanduk dan megafon bergema di alun-alun — rakyat dan mahasiswa menuntut keberpihakan nyata...',
  gedung_parlemen: 'Sorotan kamera media nasional mengarah tajam ke Gedung Parlemen — setiap ucapan jadi sejarah...',
  ruang_sidang_dpr: 'Palu sidang bergema di ruang paripurna DPR — nasib dan kehormatan Joko diuji di depan rakyat...',
  ruang_ktt_global: 'Bendera negara-negara adidaya berkibar di Aula KTT Global — kini Indonesia berbicara sejajar dengan dunia...',
  istana_merdeka: 'Di bawah lambang Garuda Istana Merdeka, setiap keputusan akan mengubah nasib ratusan juta rakyat...',
};

export function getFallbackTransition(
  act: number,
  location: LocationId,
  locationLabel: string,
): TransitionInterlude {
  return {
    chapterTag: `BAB ${act} • PERJALANAN BERLANJUT`,
    locationLabel,
    narration: FALLBACK_LOCATION_DESC[location] ?? 'Langkah Joko berlanjut menuju babak baru...',
  };
}
