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
    name: 'MBAH KARTO',
    role: 'Sesepuh Kampung Solo',
    tagline: '',
    bio: 'Kalau matahari baru naik, Mbah Karto biasanya sudah menyusuri pematang dengan tongkat dan termos kecilnya.',
    accentColor: '#fbbf24',
    bgTint: '#2b1b12',
  },
  laras: {
    id: 'laras',
    spriteId: 'laras_blush',
    name: 'LARAS',
    role: 'Pembatik dari Kampung Solo',
    tagline: 'Janji Setia di Balik Selendang Batik Parang',
    bio: 'Laras membatik di teras rumahnya. Ia hafal pesanan satu kampung, tetapi selalu membuat teh terlalu banyak untuk diminum sendiri.',
    accentColor: '#fb7185',
    bgTint: '#361326',
  },
  darmi: {
    id: 'darmi',
    spriteId: 'darmi',
    name: 'BU DARMI',
    role: 'Tetangga Solo • Ratu Info Satu Kampung',
    tagline: 'Suara Paling Jujur dari Pagar Sebelah',
    bio: 'Tetangga yang paling cepat tahu kalau ada tamu. Pintu dapurnya hampir selalu terbuka.',
    accentColor: '#f59e0b',
    bgTint: '#2c1914',
  },
  darmo: {
    id: 'darmo',
    spriteId: 'darmo',
    name: 'KANG DARMO',
    role: 'Sahabat Masa Kecil di Pematang Sawah',
    tagline: 'Antara Saudara Sejati... atau Pengkhianat Terdekat',
    bio: 'Sejak kecil Kang Darmo dan Joko sering membawa satu rantang untuk dimakan berdua di pematang.',
    accentColor: '#a78bfa',
    bgTint: '#1f1636',
  },
  jago: {
    id: 'jago',
    spriteId: 'jago',
    name: 'BANG SURA',
    role: 'Orang Lama di Pasar Solo',
    tagline: 'Tangan Besi Pengawal Lapak Pasar',
    bio: 'Bang Sura jarang perlu meninggikan suara. Pedagang di lorong beras biasanya berhenti menawar begitu dia lewat.',
    accentColor: '#ef4444',
    bgTint: '#321015',
  },
  hendra: {
    id: 'hendra',
    spriteId: 'hendra',
    name: 'PAK HENDRA',
    role: 'Pembeli Gabah dari Jakarta',
    tagline: 'Dalang di Balik Harga Beras Nusantara',
    bio: 'Pak Hendra mengenakan kacamata berbingkai emas. Ia lebih suka melihat angka di buku timbang daripada mendengar janji.',
    accentColor: '#eab308',
    bgTint: '#1a1523',
  },
  slamet: {
    id: 'slamet',
    spriteId: 'slamet',
    name: 'PAK SLAMET',
    role: 'Petugas Perizinan Pemda Solo',
    tagline: 'Ahli Stempel, Amplop, & Proyek Fiktif',
    bio: 'Mejanya menghadap pintu masuk. Ia ingat betul siapa yang pernah duduk di kursi depannya.',
    accentColor: '#84cc16',
    bgTint: '#1a2414',
  },
  dika: {
    id: 'dika',
    spriteId: 'dika',
    name: 'DIKA',
    role: 'Murid Sekolah Desa',
    tagline: 'Harapan Generasi Baru Tanah Jawa',
    bio: 'Dika membawa buku bersampul koran yang dilipatnya sendiri. Di halaman belakang, ia suka menggambar sepeda.',
    accentColor: '#38bdf8',
    bgTint: '#112236',
  },
  raka: {
    id: 'raka',
    spriteId: 'raka',
    name: 'RAKA (KETUA BEM)',
    role: 'Aktivis Mahasiswa • Suara Jalanan',
    tagline: 'Berdiri di Barisan Paling Depan Rakyat',
    bio: 'Raka datang bersama teman-temannya dengan catatan harga pupuk dari beberapa desa.',
    accentColor: '#facc15',
    bgTint: '#2b2410',
  },
  sari: {
    id: 'sari',
    spriteId: 'sari',
    name: 'MBAK SARI',
    role: 'Wartawan Media Lokal',
    tagline: 'Kamera & Flashdisk Pemburu Koruptor',
    bio: 'Sari selalu bawa buku kecil dan kamera. Ia terbiasa mengecek satu keterangan dari lebih dari satu orang.',
    accentColor: '#22d3ee',
    bgTint: '#102530',
  },
  retno: {
    id: 'retno',
    spriteId: 'retno',
    name: 'BU RETNO',
    role: 'Ketua Partai Senior • Ratu Catur Politik',
    tagline: 'Di Politik, Tak Ada Kawan Abadi',
    bio: 'Anggun berkebaya merah, Bu Retno membiarkan orang lain menghabiskan kata-katanya dulu. Ia mendengar sampai selesai sebelum menjawab.',
    accentColor: '#f43f5e',
    bgTint: '#330f1d',
  },
  ratih: {
    id: 'ratih', spriteId: 'ratih', name: 'BU RATIH', role: 'Pendamping Warga', tagline: '',
    bio: 'Bu Ratih mendampingi warga yang berselisih soal tanah dan izin dagang. Ke mana-mana ia membawa salinan berkasnya sendiri.',
    accentColor: '#5eead4', bgTint: '#122a29',
  },
  netizen: {
    id: 'netizen',
    spriteId: 'netizen',
    name: 'NETIZEN +62',
    role: 'Jutaan Warganet & Penentu Viralitas',
    tagline: 'Satu Klip Viral Bisa Mengubah Takdir!',
    bio: 'Komentar dari berbagai penonton yang sedang mengikuti kabar Joko di ponsel masing-masing.',
    accentColor: '#c084fc',
    bgTint: '#221238',
  },
  trump: {
    id: 'trump',
    spriteId: 'trump',
    name: 'PRESIDEN TRUMP',
    role: 'Presiden Amerika Serikat • Panggung KTT Global',
    tagline: 'Ancaman Tarif Ekspor 200% Mengguncang Dunia!',
    bio: 'Presiden Amerika Serikat datang bersama delegasi perdagangan.',
    accentColor: '#fb923c',
    bgTint: '#2d1614',
  },
  xi: {
    id: 'xi',
    spriteId: 'xi',
    name: 'PRESIDEN XI',
    role: 'Presiden Tiongkok • Kekuatan Ekonomi Asia',
    tagline: 'Tawaran Mega-Infrastruktur Triliunan Rupiah',
    bio: 'Presiden Tiongkok bertemu delegasi Indonesia untuk membicarakan kerja sama ekonomi.',
    accentColor: '#ef4444',
    bgTint: '#2d1016',
  },
  putin: {
    id: 'putin',
    spriteId: 'putin',
    name: 'PRESIDEN PUTIN',
    role: 'Presiden Rusia • Kunci Pupuk & Energi Global',
    tagline: 'Barter Pupuk Murah di Tengah Krisis Dunia',
    bio: 'Presiden Rusia memimpin delegasi yang membawa pembahasan pangan dan pupuk.',
    accentColor: '#60a5fa',
    bgTint: '#111b30',
  },
};

export const CARD_TRANSITIONS: Record<string, TransitionInterlude> = {
  act1_s1_warisan_bapak: {
    chapterTag: 'BAB 1 • AKAR DI TANAH SOLO',
    locationLabel: 'SAWAH LERENG GUNUNG LAWU',
    narration: 'Sejak bapaknya meninggal, Joko belum kembali menanam. Pagi ini ia membawa bibit sendiri ke pematang.',
  },
  act1_s4_preman_pasar: {
    chapterTag: 'BAB 1 • LANGKAH PERTAMA KE PASAR',
    locationLabel: 'PASAR TRADISIONAL SOLO',
    narration: 'Setelah padi dijemur, Joko mengangkut gabahnya ke Pasar Solo. Ia menyalin harga yang tertera di pintu masuk ke buku bapaknya.',
  },
  act2_s7_pak_slamet_pns: {
    chapterTag: 'BAB 2 • MENEMBUS BIROKRASI',
    locationLabel: 'KANTOR PEMDA SOLO',
    narration: 'Untuk mengurus izin distribusi, Joko bolak-balik membawa berkas yang sama. Hari ini ia membawa semua tanda terima kunjungannya.',
  },
  act2_s9_konfrontasi_pasar: {
    chapterTag: 'BAB 2 • MALAM PANAS DI PASAR',
    locationLabel: 'GUDANG BERAS PASAR SOLO',
    narration: 'Seusai pasar tutup, Joko masih menghitung karung titipan. Lampu sedan berhenti di luar pintu gudang.',
  },
  act2_s10_dika_sekolah: {
    chapterTag: 'BAB 2 • HARAPAN GENERASI BARU',
    locationLabel: 'SEKOLAH DESA SOLO',
    narration: 'Beberapa hari kemudian, dapur sekolah memesan beras untuk makan siang. Joko mengantar pesanan itu sendiri.',
  },
  act2_s12_nikah_laras: {
    chapterTag: 'BAB 2 • JANJI SEBELUM BADAI',
    locationLabel: 'TERAS KAMPUNG SOLO',
    narration: 'Urusan di pendopo bisa menunggu sampai besok. Malam ini Joko berbelok ke rumah Laras dengan sesuatu di saku bajunya.',
  },
  act3_s14_dika_sepeda_panggung: {
    chapterTag: 'BAB 3 • AMANAH PEJABAT SOLO',
    locationLabel: 'HALAMAN SEKOLAH DESA',
    narration: 'Beberapa bulan setelah pertemuan pertama mereka, Joko menerima kabar dari sekolah Dika. Ia sudah menyiapkan sesuatu sejak panen berikutnya.',
  },
  act3_s15_raka_mahasiswa: {
    chapterTag: 'BAB 3 • SUARA JALANAN',
    locationLabel: 'ALUN-ALUN & DEPAN PEMDA',
    narration: 'Harga pupuk naik di beberapa desa. Mahasiswa membawa kuitansi dan meminta bertemu orang yang bisa membuka anggaran.',
  },
  act3_s18_deal_gelap_vip: {
    chapterTag: 'BAB 3 • UNDANGAN DARI IBU KOTA',
    locationLabel: 'RUANG VIP HOTEL JAKARTA',
    narration: 'Koperasi mendapat undangan ke pertemuan pemasok pangan nasional. Setelah acara berakhir, Hendra mengundang Joko ke lantai atas hotel.',
  },
  act4_s22_reaksi_bangkit: {
    chapterTag: 'BAB 4 • FAJAR SETELAH BADAI',
    locationLabel: 'SAWAH SOLO • DINI HARI',
    narration: 'Ancaman di Solo ternyata bukan yang pertama. Catatan warga dari kampung lain mulai dikumpulkan di alun-alun.',
  },
  act5_s25_skandal_kpk_sari: {
    chapterTag: 'BAB 5 • JEBAKAN DI SENAYAN',
    locationLabel: 'KANTOR KPK',
    narration: 'Sari sudah meminta jadwal penerimaan laporan. Joko membawa daftar proyek yang akan mereka cocokkan dengan dokumen aslinya.',
  },
  act5_s30_debat_nasional: {
    chapterTag: 'BAB 5 • PANGGUNG PENENTUAN',
    locationLabel: 'STUDIO DEBAT CAPRES NASIONAL',
    narration: 'Masa kampanye memasuki pekan terakhir. Di Solo, sejumlah penonton membuka ponsel sambil menunggu acara dimulai.',
  },
  act6_s31_trump_tarif_200: {
    chapterTag: 'BAB 6 • UJIAN PEMIMPIN DUNIA',
    locationLabel: 'AULA KTT GLOBAL',
    narration: 'Delegasi perdagangan dari tiga negara telah tiba. Sebelum pintu aula dibuka, Joko membaca ulang catatan tentang harga beras di Solo.',
  },
  act6_s33_kudeta_tengah_malam: {
    chapterTag: 'BAB 6 • PENGKHIANATAN DI ISTANA',
    locationLabel: 'ISTANA MERDEKA • 01:15 WIB',
    narration: 'Istana belum mematikan lampu aula. Bu Retno datang lewat pintu samping dengan selembar surat yang belum pernah dilihat Joko.',
  },
  act6_s36_keputusan_final: {
    chapterTag: 'BAB 6 • GARIS AKHIR TAKDIR',
    locationLabel: 'ISTANA MERDEKA • SENJA',
    narration: 'Kembali di Jakarta, Joko memenuhi janjinya untuk menjawab pertanyaan tentang daftar pemasok.',
  },
};

const FALLBACK_LOCATION_DESC: Record<LocationId, string> = {
  solo_sawah: 'Angin sejuk kembali berembus melintasi hamparan sawah pusaka di kaki Gunung Lawu...',
  sawah_garap: 'Di bawah Gunung Lawu, Joko kembali mengikuti waktu yang ditentukan tanah dan air.',
  sawah_senja: 'Cahaya terakhir sore jatuh di pematang Solo.',
  kampung_tetangga: 'Langkah Joko kembali menyusuri gang hangat Kampung Solo tempat warga menaruh harapannya...',
  pasar_solo: 'Hiruk-pikuk Pasar Solo kembali menyambut — tempat nasib para petani dan pedagang dipertaruhkan...',
  gudang_gabah: 'Pasar sudah tutup. Hanya lampu gudang yang masih menyala.',
  sekolah_desa: 'Suara bel sekolah desa berdering jernih, mengingatkan Joko untuk siapa masa depan ini dibangun...',
  kantor_pemda: 'Di balik pilar Kantor Pemda Solo, tumpukan berkas dan tarik-menarik kepentingan menanti keputusan...',
  ruang_slamet: 'Petugas memanggil Joko ke ruang Pak Slamet.',
  ruang_pelantikan: 'Para tamu menunggu pembacaan sumpah jabatan.',
  studio_debat: 'Kamera dan mikrofon disiapkan sebelum siaran nasional.',
  kota_bisnis: 'Lampu-lampu gedung pencakar langit Jakarta berkilau — megah, dingin, dan penuh jebakan...',
  ruang_vip_hotel: 'Di lantai tertinggi hotel mewah Jakarta, senyum ramah menyembunyikan kontrak bernilai miliaran...',
  kantor_panggilan: 'Rapat belum bubar ketika telepon Joko bergetar.',
  kantor_kpk: 'Sari menunggu di dekat meja pengaduan.',
  posko_warga: 'Lampu posko masih menyala setelah jalan-jalan mulai sepi.',
  dunia_maya: 'Ada kabar yang bergerak lebih cepat di layar ponsel daripada di jalan.',
  alun_alun_demo: 'Spanduk dan megafon bergema di alun-alun — rakyat dan mahasiswa menuntut keberpihakan nyata...',
  gedung_parlemen: 'Sorotan kamera media nasional mengarah tajam ke Gedung Parlemen — setiap ucapan jadi sejarah...',
  ruang_sidang_dpr: 'Palu sidang bergema di ruang paripurna DPR — nasib dan kehormatan Joko diuji di depan rakyat...',
  ruang_ktt_global: 'Bendera negara-negara adidaya berkibar di Aula KTT Global — kini Indonesia berbicara sejajar dengan dunia...',
  istana_merdeka: 'Di bawah lambang Garuda Istana Merdeka, setiap keputusan akan mengubah nasib ratusan juta rakyat...',
};

export function getFallbackTransition(
  _act: number,
  location: LocationId,
  locationLabel: string,
): TransitionInterlude {
  return {
    chapterTag: 'PERJALANAN BERLANJUT',
    locationLabel,
    narration: FALLBACK_LOCATION_DESC[location] ?? 'Langkah Joko berlanjut menuju babak baru...',
  };
}
