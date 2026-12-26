import type { EndingDefinition, GameStoryState } from './types';

export const ENDINGS: EndingDefinition[] = [
  // =========================================================================
  // G. ULTIMATE SECRET ENDINGS (Checked highest priority first!)
  // =========================================================================
  {
    id: 'end_36_meta_tiktok',
    number: 36,
    category: 'rahasia',
    rarity: 'secret',
    priority: 100,
    title: 'Dalang di Balik Layar',
    subtitle: 'META ENDING • TIKTOK LIVE',
    cutsceneId: 'cs12_ending_epic',
    epilogue:
      'Di puncak kekacauan, Joko tiba-tiba berhenti dan menatap lurus menembus layar. Ia tersenyum sambil menyebut nama penonton TikTok LIVE yang selama ini mengendalikan seluruh takdirnya.',
    condition: (s) => Boolean(s.flags.giftPatronName) && s.stats.chaos >= 65 && s.section >= 34,
  },
  {
    id: 'end_35_true_golden',
    number: 35,
    category: 'rahasia',
    rarity: 'secret',
    priority: 98,
    title: 'Sang Legenda Nusantara',
    subtitle: 'TRUE GOLDEN ENDING',
    cutsceneId: 'cs12_ending_epic',
    epilogue:
      'Puncak paling sempurna: Joko berdiri sebagai Presiden yang adil, Laras tersenyum di sisinya, Dika tumbuh memimpin generasi baru, dan Kartel Pangan tinggal sejarah. Nama Petani Solo abadi selamanya.',
    condition: (s) =>
      s.career === 'presiden' &&
      s.flags.larasAlive &&
      s.flags.helpedDika &&
      s.stats.uang >= 80 &&
      s.stats.rakyat >= 80 &&
      s.stats.kuasa >= 80 &&
      s.flags.dirtyDeals === 0,
  },
  {
    id: 'end_34_aliansi_jurnalis',
    number: 34,
    category: 'rahasia',
    rarity: 'secret',
    priority: 94,
    title: 'Aliansi Jurnalis Bersih',
    subtitle: 'SECRET ENDING • BONGKAR KARTEL',
    cutsceneId: 'cs09_skandal_kpk',
    epilogue:
      'Siaran dokumenter live bersama Mbak Sari mengguncang seluruh negeri. Pak Hendra dan Pak Slamet diborgol di malam yang sama — rakyat bersorak di jalanan Solo!',
    condition: (s) => s.npcs.sari.trust >= 75 && s.flags.dirtyDeals === 0 && s.stats.rakyat >= 65,
  },
  {
    id: 'end_33_persaudaraan_sejati',
    number: 33,
    category: 'rahasia',
    rarity: 'secret',
    priority: 92,
    title: 'Persaudaraan Sejati',
    subtitle: 'SECRET ENDING • PENGAMPUNAN',
    cutsceneId: 'cs01_laras_senja',
    epilogue:
      'Kang Darmo bersujud menangis di pematang sawah. Joko memeluk sahabat lamanya, membakar kontrak gelap Pak Hendra bersama Laras, dan membangun koperasi desa dari nol.',
    condition: (s) => s.npcs.darmo.trust >= 70 && s.flags.savedVillage && s.flags.larasAlive,
  },

  // =========================================================================
  // A. JALUR CINTA, KELUARGA, & TRAGEDI LARAS (#01–#06)
  // =========================================================================
  {
    id: 'end_03_tiran_berdarah',
    number: 3,
    category: 'cinta',
    rarity: 'secret',
    priority: 90,
    title: 'Tiran Berdarah (Dendam Laras)',
    subtitle: 'DARK ENDING • VENGEANCE',
    cutsceneId: 'cs08_joko_bangkit',
    epilogue:
      'Setelah kepergian Laras, Joko tak lagi mengenal ampun. Markas Bang Jago dan kerajaan bisnis Pak Hendra diratakan dalam semalam — dan Joko memerintah negeri sebagai diktator dingin yang ditakuti.',
    condition: (s) => !s.flags.larasAlive && s.flags.vengeanceMode && s.stats.kuasa >= 75,
  },
  {
    id: 'end_04_presiden_gila',
    number: 4,
    category: 'cinta',
    rarity: 'rare',
    priority: 88,
    title: 'Presiden Gila di Istana Kosong',
    subtitle: 'DARK ENDING • KEHILANGAN AKAL',
    cutsceneId: 'cs11_kudeta_malam',
    epilogue:
      'Joko memenangkan segalanya, namun kewarasannya hancur. Setiap tengah malam ia berbicara dengan kursi kosong di Istana Merdeka sambil menggenggam selendang batik milik Laras.',
    condition: (s) => !s.flags.larasAlive && s.flags.vengeanceMode && s.stats.chaos >= 65,
  },
  {
    id: 'end_06_janji_makam_senja',
    number: 6,
    category: 'cinta',
    rarity: 'secret',
    priority: 86,
    title: 'Janji di Makam Senja',
    subtitle: 'BITTERSWEET ENDING • PENGAMPUNAN',
    cutsceneId: 'cs01_laras_senja',
    epilogue:
      'Alih-alih menjadi monster, Joko memilih menghentikan siklus dendam. Di lereng Solo ia mendirikan Yayasan Pendidikan & Lumbung Pangan atas nama Laras bersama Dika.',
    condition: (s) => !s.flags.larasAlive && s.stats.rakyat >= 60 && !s.flags.vengeanceMode,
  },
  {
    id: 'end_05_balas_dendam_jalanan',
    number: 5,
    category: 'cinta',
    rarity: 'rare',
    priority: 84,
    title: 'Balas Dendam di Jalanan Solo',
    subtitle: 'VIGILANTE ENDING',
    cutsceneId: 'cs03_preman_pasar',
    epilogue:
      'Joko menghilang dari berita politik. Setiap malam hujan, satu per satu markas preman dan mafia tanah di Jawa Tengah tumbang oleh sosok bertopi caping misterius.',
    condition: (s) => !s.flags.larasAlive,
  },
  {
    id: 'end_02_mundur_demi_cinta',
    number: 2,
    category: 'cinta',
    rarity: 'secret',
    priority: 82,
    title: 'Mundur Demi Cinta (Damai Berdua)',
    subtitle: 'ROMANTIC ENDING',
    cutsceneId: 'cs04_nikah_laras',
    epilogue:
      'Di puncak jabatan, Joko meletakkan palu kekuasaan di hadapan kamera: "Kursi bisa dicari lagi, tapi senyum Laras cuma satu." Mereka pulang ke Solo hidup tenang selamanya.',
    condition: (s) =>
      s.flags.larasAlive &&
      s.flags.larasMarried &&
      s.npcs.laras.trust >= 80 &&
      s.history.includes('step_down_for_laras'),
  },
  {
    id: 'end_01_bahagia_selamanya_laras',
    number: 1,
    category: 'cinta',
    rarity: 'epic',
    priority: 79,
    title: 'Bahagia Selamanya Bersama Laras',
    subtitle: 'ROMANTIC EPIC ENDING',
    cutsceneId: 'cs04_nikah_laras',
    epilogue:
      'Joko meraih sukses tanpa kehilangan hati nuraninya. Di teras rumah Solo yang hangat, Joko dan Laras menua bersama ditemani tawa Bu Darmi dan seluruh warga kampung.',
    condition: (s) =>
      s.flags.larasAlive &&
      s.flags.larasMarried &&
      s.npcs.laras.trust >= 75 &&
      s.flags.dirtyDeals <= 1 &&
      s.stats.rakyat >= 65,
  },

  // =========================================================================
  // F. CHAOTIC & ABSURD VIRAL (#29–#32)
  // =========================================================================
  {
    id: 'end_29_ufo_panen',
    number: 29,
    category: 'chaotic',
    rarity: 'secret',
    priority: 95,
    title: 'Diculik UFO Saat Panen Raya',
    subtitle: 'SECRET CHAOTIC ENDING',
    cutsceneId: 'cs12_ending_epic',
    epilogue:
      'Cahaya hijau menyinari sawah Solo tengah malam! Ternyata alien dari galaksi lain jauh-jauh datang hanya untuk mengincar resep bibit padi pusaka milik Joko!',
    condition: (s) => s.stats.chaos >= 95 && s.location === 'solo_sawah',
  },
  {
    id: 'end_31_walikota_kucing',
    number: 31,
    category: 'chaotic',
    rarity: 'secret',
    priority: 87,
    title: 'Wali Kota Kucing Oren (Si Mpus)',
    subtitle: 'SECRET CHAOTIC ENDING',
    cutsceneId: 'cs10_debat_nasional',
    epilogue:
      'Gara-gara lelucon Netizen +62, nama Si Mpus masuk surat suara dan menang telak 78%! Kucing oren itu resmi dilantik jadi Wali Kota Solo — dan Joko menjadi asisten pribadinya.',
    condition: (s) => s.flags.adoptedCat && s.stats.chaos >= 70 && s.stats.kuasa < 65,
  },
  {
    id: 'end_32_time_loop',
    number: 32,
    category: 'chaotic',
    rarity: 'secret',
    priority: 85,
    title: 'Time Loop: Andai Angin Mengulang',
    subtitle: 'SECRET UNBOUND ENDING',
    cutsceneId: 'cs12_ending_epic',
    epilogue:
      'Langit Solo pecah menjadi lautan bintang. Mbah Karto tersenyum sambil memutar jam saku tua — angin berembus mundur, dan Joko terbangun lagi di hari pertama di sawah dengan seluruh ingatannya utuh.',
    condition: (s) => s.npcs.karto.trust >= 50 && s.stats.chaos >= 78,
  },
  {
    id: 'end_30_sekte_padi_emas',
    number: 30,
    category: 'chaotic',
    rarity: 'rare',
    priority: 78,
    title: 'Pemimpin Sekte Padi Emas',
    subtitle: 'CHAOTIC ENDING',
    cutsceneId: 'cs12_ending_epic',
    epilogue:
      'Karena lolos dari pengkhianatan, hama, dan skandal berkali-kali secara ajaib, ribuan warga menganggap Joko utusan langit pembawa panen abadi!',
    condition: (s) => s.stats.rakyat >= 80 && s.stats.chaos >= 80,
  },

  // =========================================================================
  // E. EARLY / HARD COLLAPSE TRAGEDIES (#24–#28) & NPC SOLO (#19–#23)
  // =========================================================================
  {
    id: 'end_22_ott_kpk_slamet',
    number: 22,
    category: 'solo_npc',
    rarity: 'common',
    priority: 89,
    title: 'Dikhianati PNS Korup (OTT KPK)',
    subtitle: 'TRAGIC ENDING • ROMPI ORANYE',
    cutsceneId: 'cs09_skandal_kpk',
    epilogue:
      'Pak Slamet menyelamatkan dirinya sendiri sebagai saksi kunci, sementara Mbak Sari menayangkan rekaman transaksimu live! Joko resmi mengenakan rompi oranye di depan kamera.',
    condition: (s) => s.flags.dirtyDeals >= 3 && (s.npcs.sari.status === 'rival' || s.npcs.slamet.status === 'betrayed'),
  },
  {
    id: 'end_23_diusir_bu_darmi',
    number: 23,
    category: 'solo_npc',
    rarity: 'common',
    priority: 83,
    title: 'Diusir Emak-Emak Kampung',
    subtitle: 'SOLO ENDING • BU DARMI',
    cutsceneId: 'cs09_skandal_kpk',
    epilogue:
      'Karena lupa daratan dan sombong pada kampung sendiri, Bu Darmi memimpin ratusan emak-emak Solo mengepung rumah mewah Joko dengan panci dan spanduk sindiran viral!',
    condition: (s) => s.npcs.darmi.trust <= -25 && s.stats.rakyat <= 25,
  },
  {
    id: 'end_25_revolusi_rakyat',
    number: 25,
    category: 'tragedi',
    rarity: 'common',
    priority: 81,
    title: 'Revolusi Rakyat & Mahasiswa',
    subtitle: 'COLLAPSE ENDING • RAKYAT = 0',
    cutsceneId: 'cs11_kudeta_malam',
    epilogue:
      'Raka memimpin puluhan ribu mahasiswa dan warga membanjiri alun-alun. Pagar istana jebol — kekuasaan Joko runtuh ditelan amarah rakyat sendiri.',
    condition: (s) => s.stats.rakyat <= 0,
  },
  {
    id: 'end_26_utang_pinjol',
    number: 26,
    category: 'tragedi',
    rarity: 'common',
    priority: 80,
    title: 'Tenggelam Utang Pinjol',
    subtitle: 'COLLAPSE ENDING • UANG = 0',
    cutsceneId: 'cs02_betrayal_darmo',
    epilogue:
      'Kas benar-benar habis tak tersisa. Traktor disita, sawah digadai, dan penagih utang lintas provinsi mengetuk pintu rumah Joko setiap fajar.',
    condition: (s) => s.stats.uang <= 0,
  },
  {
    id: 'end_19_warisan_dika',
    number: 19,
    category: 'solo_npc',
    rarity: 'epic',
    priority: 77,
    title: 'Pahlawan Anak Sekolah (Warisan Dika)',
    subtitle: 'INSPIRING ENDING',
    cutsceneId: 'cs05_hadiah_dika',
    epilogue:
      'Lima belas tahun kemudian, Dika — anak yatim yang dulu kau beri sepeda dan beasiswa — lulus sebagai insinyur pertanian dan berdiri menggantikan Joko memimpin gerakan pangan bersih!',
    condition: (s) => s.flags.helpedDika && s.npcs.dika.trust >= 65 && s.stats.rakyat >= 70 && s.flags.dirtyDeals <= 1,
  },
  {
    id: 'end_20_bos_pasar_preman',
    number: 20,
    category: 'solo_npc',
    rarity: 'rare',
    priority: 75,
    title: 'Bos Besar Pasar & Preman Solo',
    subtitle: 'UNDERWORLD ENDING • BANG JAGO',
    cutsceneId: 'cs03_preman_pasar',
    epilogue:
      'Joko dan Bang Jago menguasai seluruh jalur logistik pasar Jawa Tengah. Ditakuti para tengkulak besar, tapi pedagang kecil tak pernah lagi dipalak!',
    condition: (s) => s.flags.premanAllied && s.npcs.jago.trust >= 50 && s.stats.kuasa >= 55,
  },
  {
    id: 'end_21_kartel_birokrat',
    number: 21,
    category: 'solo_npc',
    rarity: 'common',
    priority: 74,
    title: 'Kartel Birokrat (Duo Pak Slamet)',
    subtitle: 'CORRUPT ENDING',
    cutsceneId: 'cs06_deal_hendra',
    epilogue:
      'Bersama Pak Slamet, Joko membangun kerajaan proyek fiktif paling rapi se-Jawa. Dompet mereka menebal tiap bulan, sementara rakyat hanya bisa menghela napas.',
    condition: (s) => s.flags.dirtyDeals >= 4 && s.npcs.slamet.trust >= 30,
  },

  // =========================================================================
  // B. POLITIK & PRESIDEN (#07–#12)
  // =========================================================================
  {
    id: 'end_07_sang_ratu_adil',
    number: 7,
    category: 'politik',
    rarity: 'epic',
    priority: 76,
    title: 'Sang Ratu Adil (Presiden Legendaris)',
    subtitle: 'POLITICAL EPIC ENDING',
    cutsceneId: 'cs12_ending_epic',
    epilogue:
      'Dari petani Solo menjadi Presiden paling dicintai dalam sejarah. Kartel Pangan dibubarkan, petani berdaulat, dan Trump, Xi, serta Putin menghormati ketegasan Indonesia.',
    condition: (s) => (s.career === 'presiden' || s.career === 'pejabat') && s.stats.rakyat >= 75 && s.stats.kuasa >= 65 && s.flags.dirtyDeals <= 1,
  },
  {
    id: 'end_10_kudeta_tengah_malam',
    number: 10,
    category: 'politik',
    rarity: 'rare',
    priority: 73,
    title: 'Kudeta Tengah Malam',
    subtitle: 'POLITICAL BETRAYAL ENDING',
    cutsceneId: 'cs11_kudeta_malam',
    epilogue:
      'Baru 100 hari menjabat, Bu Retno dan koalisi parlemen mengetuk palu pemakzulan di tengah hujan deras. "Di politik, Joko, tak ada kawan abadi."',
    condition: (s) => (s.career === 'presiden' || s.career === 'pejabat') && (s.npcs.retno.status === 'scheming' || s.npcs.retno.status === 'rival') && s.stats.rakyat < 55,
  },
  {
    id: 'end_08_presiden_tangan_besi',
    number: 8,
    category: 'politik',
    rarity: 'rare',
    priority: 72,
    title: 'Presiden Tangan Besi',
    subtitle: 'AUTHORITARIAN ENDING',
    cutsceneId: 'cs08_joko_bangkit',
    epilogue:
      'Joko memenangkan kursi Istana dengan tangan besi. Demo mahasiswa Raka dibubarkan dan kritik dibungkam — negara "tenang", tapi warga Solo tak lagi mengenalinya.',
    condition: (s) => (s.career === 'presiden' || s.career === 'tangan_besi') && s.stats.kuasa >= 80 && s.stats.rakyat < 45,
  },
  {
    id: 'end_09_boneka_oligarki',
    number: 9,
    category: 'politik',
    rarity: 'common',
    priority: 71,
    title: 'Presiden Boneka Oligarki',
    subtitle: 'POLITICAL ENDING',
    cutsceneId: 'cs06_deal_hendra',
    epilogue:
      'Joko tersenyum di foto resmi Istana Merdeka. Namun setiap kali palu kebijakan diketuk, Pak Hendra-lah yang menuliskan naskahnya dari balik tirai.',
    condition: (s) => (s.career === 'presiden' || s.career === 'pejabat') && s.flags.hendraDebt >= 2,
  },
  {
    id: 'end_11_presiden_viral',
    number: 11,
    category: 'politik',
    rarity: 'rare',
    priority: 70,
    title: 'Presiden Viral TikTok',
    subtitle: 'VIRAL POLITICAL ENDING',
    cutsceneId: 'cs10_debat_nasional',
    epilogue:
      'Netizen +62 mengantarkan Joko ke Istana bukan lewat pidato kaku, melainkan tren joget panen dan balasan debat paling ikonik se-Nusantara!',
    condition: (s) => s.stats.chaos >= 70 && s.stats.rakyat >= 55 && (s.career === 'presiden' || s.career === 'chaotic'),
  },
  {
    id: 'end_12_bupati_abadi_solo',
    number: 12,
    category: 'politik',
    rarity: 'common',
    priority: 68,
    title: 'Bupati Abadi Solo',
    subtitle: 'REGIONAL HERO ENDING',
    cutsceneId: 'cs05_hadiah_dika',
    epilogue:
      'Joko menolak godaan Jakarta dan memilih tetap memimpin Solo. Kota kelahirannya tumbuh menjadi surga pangan modern yang dicintai warga seumur hidup.',
    condition: (s) => s.career === 'pejabat' && s.stats.rakyat >= 60,
  },

  // =========================================================================
  // C. PENGUSAHA & KONGLOMERAT (#13–#18)
  // =========================================================================
  {
    id: 'end_13_raja_pangan',
    number: 13,
    category: 'bisnis',
    rarity: 'epic',
    priority: 67,
    title: 'Raja Pangan Nusantara',
    subtitle: 'BUSINESS EPIC ENDING',
    cutsceneId: 'cs12_ending_epic',
    epilogue:
      'Beras organik Solo diekspor ke 50 negara meski sempat dihantam tarif global! Para petani desa ikut memegang saham perusahaan dan hidup makmur bersama.',
    condition: (s) => s.career === 'pengusaha' && s.stats.uang >= 75 && s.stats.rakyat >= 60,
  },
  {
    id: 'end_14_oligarki_bayangan',
    number: 14,
    category: 'bisnis',
    rarity: 'rare',
    priority: 66,
    title: 'Oligarki Bayangan',
    subtitle: 'SHADOW TYCOON ENDING',
    cutsceneId: 'cs06_deal_hendra',
    epilogue:
      'Joko tak perlu repot jadi Presiden — seluruh menteri, ketua partai, dan pejabat justru antre di ruang VIP menaranya untuk meminta restu!',
    condition: (s) => s.career === 'pengusaha' && s.stats.uang >= 80 && s.stats.kuasa >= 65,
  },
  {
    id: 'end_15_kripto_gabah',
    number: 15,
    category: 'bisnis',
    rarity: 'rare',
    priority: 65,
    title: 'Miliarder Kripto $GABAH',
    subtitle: 'CHAOTIC TYCOON ENDING',
    cutsceneId: 'cs10_debat_nasional',
    epilogue:
      'Ide iseng tokenisasi gabah Solo meledak di pasar global berkat Netizen +62! Satu kampung Bu Darmi mendadak membeli mobil sport warna hijau padi.',
    condition: (s) => s.stats.uang >= 65 && s.stats.chaos >= 70,
  },
  {
    id: 'end_18_kaisar_angkringan',
    number: 18,
    category: 'bisnis',
    rarity: 'rare',
    priority: 64,
    title: 'Kaisar Angkringan Eropa',
    subtitle: 'PLOT TWIST BUSINESS ENDING',
    cutsceneId: 'cs01_laras_senja',
    epilogue:
      'Plot twist bisnis paling absurd: ekspor beras terhambat, tapi nasi kucing dan wedang jahe Solo malah meledak! Joko membuka 10.000 cabang Angkringan dari Paris hingga Tokyo.',
    condition: (s) => s.stats.chaos >= 55 && s.stats.uang >= 50,
  },
  {
    id: 'end_16_buronan_interpol',
    number: 16,
    category: 'bisnis',
    rarity: 'common',
    priority: 62,
    title: 'Buronan Interpol (Rugpull)',
    subtitle: 'BUSINESS BETRAYAL ENDING',
    cutsceneId: 'cs02_betrayal_darmo',
    epilogue:
      'Partner bisnismu kabur membawa dana IPO triliunan rupiah. Joko dijadikan kambing hitam dan terpaksa menghilang lewat pelabuhan malam.',
    condition: (s) => s.career === 'pengusaha' && (s.npcs.darmo.status === 'betrayed' || s.npcs.hendra.status === 'rival') && s.stats.uang < 45,
  },
  {
    id: 'end_17_pabrik_disita',
    number: 17,
    category: 'bisnis',
    rarity: 'common',
    priority: 61,
    title: 'Pabrik Disita Bank',
    subtitle: 'BANKRUPT ENDING',
    cutsceneId: 'cs06_deal_hendra',
    epilogue:
      'Utang ekspansi ke Pak Hendra menjerat leher. Gudang beras Solo resmi dipasangi papan sitaan bank di bawah hujan sore.',
    condition: (s) => s.flags.hendraDebt >= 2 && s.stats.uang <= 35,
  },

  // =========================================================================
  // E. REMAINING TRAGEDIES & FALLBACK ENDINGS (#24, #27, #28)
  // =========================================================================
  {
    id: 'end_24_ditusuk_sahabat',
    number: 24,
    category: 'tragedi',
    rarity: 'common',
    priority: 55,
    title: 'Ditusuk Sahabat Sendiri',
    subtitle: 'BETRAYAL ENDING',
    cutsceneId: 'cs02_betrayal_darmo',
    epilogue:
      'Kang Darmo yang dulu berbagi bekal di pematang sawah kini duduk di kursimu sambil memegang sertifikat Sawah Pusaka Solo.',
    condition: (s) => s.npcs.darmo.status === 'betrayed' || s.npcs.darmo.trust <= -30,
  },
  {
    id: 'end_27_fitnah_buzzer',
    number: 27,
    category: 'tragedi',
    rarity: 'common',
    priority: 50,
    title: 'Hancur oleh Fitnah Buzzer',
    subtitle: 'CANCEL CULTURE ENDING',
    cutsceneId: 'cs09_skandal_kpk',
    epilogue:
      'Video fitnah buatan buzzer Pak Hendra menembus 60 juta views di Netizen +62. Tanpa pembelaan Mbak Sari maupun Dika, karier Joko tamat dalam semalam.',
    condition: (s) => s.npcs.hendra.status === 'rival' && s.stats.rakyat <= 35,
  },
  {
    id: 'end_28_pertapa_lawu',
    number: 28,
    category: 'tragedi',
    rarity: 'rare',
    priority: 1, // Graceful universal fallback if no higher-priority ending matched!
    title: 'Pertapa Lereng Gunung Lawu',
    subtitle: 'SOLITUDE ENDING',
    cutsceneId: 'cs01_laras_senja',
    epilogue:
      'Setelah semua badai pengkhianatan, politik, dan ambisi berlalu, Joko meletakkan semuanya dan menghilang ke kabut sunyi lereng Gunung Lawu — menjadi legenda lisan rakyat Solo.',
    condition: () => true,
  },
];

export function resolveEnding(state: GameStoryState): EndingDefinition {
  const sorted = [...ENDINGS].sort((a, b) => b.priority - a.priority);
  for (const ending of sorted) {
    if (ending.condition(state)) {
      return ending;
    }
  }
  return ENDINGS[ENDINGS.length - 1];
}
