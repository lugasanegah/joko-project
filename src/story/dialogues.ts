import type { CardDialogueScript, DialogueBeat } from './types';

function b(
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat {
  return { speakerId, speakerName, speakerRole, line, heroPose, isWhisper };
}

/**
 * Full multi-beat Indonesian storytelling scripts (A Space for the Unbound pacing)
 * for all 36 sections + boomerang cards.
 * Every card plays `intro` on the bright 2.5D stage BEFORE the 2 closed Tarot Cards rise,
 * then plays `afterLeft` or `afterRight` IMMEDIATELY AFTER the winning Tarot Card flips!
 */
export const CARD_DIALOGUES: Record<string, CardDialogueScript> = {
  // =========================================================================
  // BAB 1 (SECTION 1–6): AKAR DI TANAH SOLO
  // =========================================================================
  act1_s1_warisan_bapak: {
    intro: [
      b('karto', 'Mbah Karto', 'Sesepuh Desa Solo', 'Pagi, Ko... Sawah Pusaka bapakmu sekarang resmi di tanganmu. Jangan lupa baca buku catatan lusuh peninggalannya itu.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Di buku bapak ada peta aneh melingkari desa kita, Mbah... Eh, tunggu — suara kucing dari mana itu?', 'walk'),
      b('karto', 'Mbah Karto & Si Mpus', 'Kucing Oren Keramat', 'Meonggg! Itu Si Mpus, kucing oren yang suka tidur di lumbung. Kalau kamu rawat, katanya hidupmu bakal penuh kejutan gila!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Sini, Mpus... makan ikan asin dulu ya. Aku juga harus jaga catatan bapak ini baik-baik.', 'cheer'),
      b('karto', 'Mbah Karto', 'Sesepuh Desa Solo', 'Hehehe... Kalung loncengnya langsung bunyi! Percaya omongan Mbah, kucing ini nanti bakal bikin heboh satu kota!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Maaf Mpus, nanti sore ya. Padi sudah menguning — aku harus panen cepat sebelum hujan turun!', 'walk'),
      b('darmo', 'Kang Darmo', 'Sahabat Lama', 'Mantap, Ko! Semangatmu persis almarhum bapakmu. Ayo kita angkut karung pertama bareng!', 'cheer'),
    ],
  },

  act1_s2_bu_darmi_beras: {
    intro: [
      b('darmi', 'Bu Darmi', 'Tetangga Joko di Solo', 'Mas Joko!! Maaf banget ganggu pagi-pagi... Anakku demam tinggi semalaman, dapurku benar-benar kosong melompong.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Waduh, sudah dibawa ke puskesmas, Bu? Stok berasku tinggal sedikit buat bayar pupuk minggu depan...', 'shock'),
      b('darmi', 'Bu Darmi', 'Tetangga Joko di Solo', 'Cuma pinjam satu karung dulu, Mas. Kalau sudah ada rezeki pasti Ibu ganti... tolong ya, Nak.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Ambil saja sekarung, Bu Darmi. Nggak usah diganti — yang penting adek cepat sembuh!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Tetangga Joko di Solo', 'Ya Allah, Mas Joko... terima kasih banyak! Nanti Ibu ceritakan ke satu gang betapa baiknya kamu!', 'cheer'),
      b('laras', 'Laras', 'Dari Teras Sebelah', '(Tersenyum hangat dari balik pagar) Mas Joko memang tidak pernah berubah... selalu mendahulukan orang lain.', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Aduh, maaf banget Bu Darmi... kalau pupuk telat dibayar, panen bulan depan bisa gagal semua.', 'idle'),
      b('darmi', 'Bu Darmi', 'Tetangga Joko di Solo', 'Oh... ya sudah, Mas. Maaf sudah merepotkan orang yang mau jadi juragan besar.', 'idle'),
      b('darmi', 'Bu Darmi', 'Di Depan Gang', '(Berbisik ke tetangga) Catat ya... baru pegang sawah sepetak aja Joko sudah mulai pelit sama tetangga!', 'shock', true),
    ],
  },

  act1_s3_laras_senja: {
    intro: [
      b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Langit Gunung Lawu sore ini bagus banget ya, Mas Joko. Aku bikin selendang batik ini khusus buat kamu.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Wah, motif parangnya halus banget, Ras! Kamu begadang bikin ini ya?', 'cheer'),
      b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Mas... dengar-dengar ada orang kaya dari Jakarta mau borong tanah desa kita. Kamu sebenarnya mau ke mana setelah ini?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Aku nggak akan biarkan siapa pun merampas tanah ini, Ras. Aku bakal jaga desa... dan jaga kamu.', 'cheer'),
      b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Simpan selendang ini baik-baik ya, Mas. Kalau suatu hari dunia terasa terlalu keras, ingat selalu ada rumah di sini.', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Selama kita cuma jadi petani kecil, orang kota bakal terus menginjak kita, Ras! Aku harus naik jauh lebih tinggi!', 'walk'),
      b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Aku tahu matamu punya api besar, Mas... Pakai selendang ini biar kamu tetap ingat siapa dirimu nanti.', 'idle'),
    ],
  },

  act1_s4_preman_pasar: {
    intro: [
      b('jago', 'Bang Jago', 'Preman Pasar Solo', 'WOI!! Berhenti dulu, petani baru! Enak banget bawa gerobak gabah masuk Pasar Solo tanpa "salam tempel"!', 'shock'),
      b('joko', 'Joko', 'Petani Solo', 'Lho, saya sudah bayar retribusi resmi pasar, Bang! Kok masih dimintai Rp 500 ribu lagi?', 'shock'),
      b('jago', 'Bang Jago', 'Preman Pasar Solo', 'Hahaha, retribusi itu buat pemerintah! Uang keamanan itu buat GUA! Pilih: bayar, atau berasmu kutumpahin ke got!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Tumpahin aja kalau berani! Ini lagi LIVE di HP-ku — biar satu Indonesia lihat kelakuan preman pasar!', 'shock'),
      b('jago', 'Bang Jago', 'Preman Pasar Solo', 'Sialan!! Matiin HP itu!! Awas lu ya petani sok jago, urusan kita belum selesai!', 'shock'),
      b('netizen', 'Netizen +62', 'Komentar Viral', '"GILA BERANI BANGET PETANI SOLO INI!! UP TERUS BIAR POLISI LIHAT!! 🔥🔥🔥"', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Santai, Bang Jago. Jangan berantem pagi-pagi — ayo ngopi di warung, beras ini kita bagi jatah buat abang jaga lapakku!', 'cheer'),
      b('jago', 'Bang Jago', 'Preman Pasar Solo', 'Weh... nyali lu gede juga, Ko! Boleh! Mulai hari ini, siapa pun ganggu lapak Joko berurusan sama gua!', 'cheer'),
      b('sari', 'Mbak Sari', 'Jurnalis Solo', '(Memotret dari kejauhan) Menarik... petani muda ini ternyata bisa menaklukkan preman pasar tanpa pukul-pukulan.', 'idle', true),
    ],
  },

  act1_s5_hendra_modal: {
    intro: [
      b('hendra', 'Pak Hendra', 'Tengkulak & Investor Jakarta', 'Selamat sore, Mas Joko. Namamu cepat sekali terdengar sampai mejaku. Anak muda cerdas memang sayang kalau cuma main lumpur.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Pak Hendra... bukannya Bapak yang bikin harga gabah di desa anjlok minggu ini?', 'shock'),
      b('hendra', 'Pak Hendra', 'Tengkulak & Investor Jakarta', 'Haha, itu cuma hukum pasar, Nak. Ini koper isi Rp 200 juta tunai. Ambil sekarang, bangun gudangmu — asal seluruh gabah desa lewat pintuku.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Baik, Pak Hendra. Saya butuh modal untuk bergerak cepat... tapi saya tidak akan membiarkan petani rugi.', 'walk'),
      b('hendra', 'Pak Hendra', 'Tengkulak & Investor Jakarta', 'Tentu, tentu... (menutup koper) Selamat datang di liga besar, Joko. Utang budi pertama sudah tercatat.', 'idle'),
      b('darmo', 'Kang Darmo', 'Dari Balik Gudang', '(Mengintip dengan tatapan iri) Enak bener si Joko... tiba-tiba pegang uang ratusan juta, sementara aku masih pusing cari obat ibu...', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Bawa pulang koper Bapak! Kami petani Solo lebih baik patungan bikin koperasi sendiri daripada jadi budak kartel!', 'cheer'),
      b('hendra', 'Pak Hendra', 'Tengkulak & Investor Jakarta', 'Begitu ya? (membetulkan kacamata emas) Idealisme itu mahal, Nak. Jangan kaget kalau orang terdekatmu sendiri yang menjualmu.', 'shock'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Luar biasa, Mas Joko! Kalau butuh media untuk melawan kartel Pak Hendra, aku siap berdiri di pihakmu!', 'cheer', true),
    ],
  },

  act1_s6_dilema_darmo_klimaks: {
    intro: [
      b('darmo', 'Kang Darmo', 'Sahabat Masa Kecil', 'Ko!! Tolong aku, Ko!! Ibu barusan pingsan di rumah, dokter minta Rp 50 juta malam ini buat operasi darurat!', 'shock'),
      b('joko', 'Joko', 'Petani Solo', 'Astaga, Mo! Uang pribadiku nggak sampai segitu... yang ada malam ini cuma uang kas koperasi petani warga!', 'shock'),
      b('darmo', 'Kang Darmo', 'Sahabat Masa Kecil', 'Pinjami aku dari kas itu, Ko! Aku mohon! Kalau kamu tolak... Pak Hendra sudah menawariku Rp 50 juta buat salinan sertifikat sawahmu!!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Jangan lakukan itu, Mo! Ambil uang kas ini sekarang, selamatkan ibumu — nanti kita cari cara menggantinya sebelum rapat warga!', 'shock'),
      b('darmo', 'Kang Darmo', 'Sahabat Masa Kecil', 'Joko... (menangis tersedu) Kamu masih percaya padaku meski aku hampir mengkhianatimu... Aku bersumpah setia sampai mati!', 'cheer'),
      b('sari', 'Mbak Sari', 'Di Balik Tiang Listrik', '(Menulis di buku catatan) Ada uang kas Rp 50 juta keluar malam-malam tanpa kuitansi... Joko, apa yang sedang kamu lakukan?', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Maaf, Mo... uang itu keringat puluhan petani miskin. Aku tidak bisa mencuri amanah warga, bahkan untuk sahabatku sendiri.', 'idle'),
      b('darmo', 'Kang Darmo', 'Sahabat Masa Kecil', 'Keringat warga?! Terus nyawa ibuku nggak ada artinya buatmu, Ko?!', 'shock'),
      b('darmo', 'Kang Darmo', 'Berjalan Menjauh', 'Baik! Pegang terus kejujuranmu itu — dan lihat siapa yang pegang sertifikat sawahmu besok pagi!!', 'shock'),
    ],
  },

  // =========================================================================
  // BAB 2 (SECTION 7–12): IZIN, PASAR, & CINTA
  // =========================================================================
  act2_s7_pak_slamet_pns: {
    intro: [
      b('slamet', 'Pak Slamet', 'PNS Pemda Solo', 'Hmm... berkas izin usaha atas nama Mas Joko ya? Wah, mejanya lagi penuh banget nih, bisa nunggu enam bulan lho.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Enam bulan, Pak?! Semua persyaratan kan sudah lengkap sesuai aturan resmi!', 'shock'),
      b('slamet', 'Pak Slamet', 'PNS Pemda Solo', 'Hehehe... aturan itu fleksibel, Mas. Selipkan saja "uang kopi" Rp 15 juta di bawah map ini, besok pagi stempel basah langsung jadi!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Ini amplopnya, Pak Slamet. Tolong izinnya keluar besok pagi tanpa drama lagi.', 'walk'),
      b('slamet', 'Pak Slamet', 'PNS Pemda Solo', 'Nahhh, gitu dong! Anak muda yang ngerti "adat birokrasi"! Besok kalau ada proyek gede, kita bagi-bagi ya!', 'idle'),
      b('sari', 'Mbak Sari', 'Di Lorong Kantor', '(Mengambil foto diam-diam) Amplop tebal di ruang Pak Slamet... catatan merah pertama untuk Joko.', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Maaf Pak Slamet, percakapan barusan sudah terekam jelas di flashdisk saya! Mbak Sari, silakan masuk!', 'cheer'),
      b('slamet', 'Pak Slamet', 'PNS Pemda Solo', 'HEH?! KAMERA?! Matikan!! Dasar petani kurang ajar — kamu bakal menyesal cari musuh di kantor Pemda!!', 'shock'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Bagus, Joko! Simpan flashdisk bukti ini baik-baik — suatu hari rekaman ini bisa menyelamatkan lehermu!', 'cheer', true),
    ],
  },

  act2_s8_bang_jago_terluka: {
    intro: [
      b('jago', 'Bang Jago', 'Preman Pasar Solo', 'Ugh... Ko... tolong... gua dikeroyok anak buah baru kiriman Pak Hendra gara-gara nolak bakar gudang warga...', 'shock'),
      b('laras', 'Laras', 'Di Pintu Rumah', 'Ya ampun, Mas Joko! Bajunya penuh darah di tengah hujan deras! Tapi kalau kita tolong, nanti kita ikut diincar nggak?', 'shock'),
      b('jago', 'Bang Jago', 'Preman Pasar Solo', 'Gua nggak minta belas kasihan... tapi kalau gua ketangkep mereka malam ini, tamat riwayat gua...', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Masuk cepat, Bang! Laras, tolong ambil air hangat dan perban! Kita nggak akan biarkan orang mati di depan pintu!', 'cheer'),
      b('jago', 'Bang Jago', 'Preman Pasar Solo', 'Simpan lencana geng gua ini, Ko... Mulai malam ini, nyawa gua milik keluarga lu. Siapa sentuh Laras, berhadapan sama gua!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Maaf, Bang, ini terlalu bahaya buat Laras! Aku sudah telepon polisi biar mereka yang mengurus ini.', 'idle'),
      b('jago', 'Bang Jago', 'Diseret Polisi', 'Hahaha... oke, Ko! Inget muka gua baik-baik ya! Begitu Pak Hendra bebasin gua, rumah ini yang pertama gua datengin!', 'shock'),
    ],
  },

  act2_s9_konfrontasi_pasar: {
    intro: [
      b('hendra', 'Pak Hendra', 'Dari Dalam Mobil Hitam', 'Malam yang indah untuk menyalakan api unggun, bukan? Dua puluh ton gabah di gudangmu bisa jadi abu dalam lima menit.', 'shock'),
      b('joko', 'Joko', 'Petani Solo', 'Pak Hendra!! Ini sudah keterlaluan! Itu hasil jerih payah seratus keluarga petani Solo!', 'shock'),
      b('hendra', 'Pak Hendra', 'Tengkulak & Oligarki', 'Tenang saja. Beri aku jatah 20% keuntungan gudangmu, dan orang-orangku pulang dengan damai. Atau mau uji nyali malam ini?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Pukul kentongan, Bu Darmi!! Biar satu pasar bangun dan lihat siapa mafia beras sebenarnya!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Tetangga Solo', 'MAJU SEMUA!! Jangan kasih ampun preman bayaran Jakarta!!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Tahan obornya! Saya setuju bagi 20% — asal jangan sentuh sehelai pun padi warga malam ini!', 'idle'),
      b('hendra', 'Pak Hendra', 'Tengkulak & Oligarki', 'Pintar... pelan-pelan kamu mulai paham cara bertahan hidup di negara ini, Joko.', 'idle'),
    ],
  },

  act2_s10_dika_sekolah: {
    intro: [
      b('dika', 'Dika', 'Anak Sekolah Desa (12 thn)', 'Permisi, Mas Joko... sepeda tua peninggalan bapakku rantainya putus, padahal besok pagi aku ikut olimpiade sains di kota.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Wah, keren banget kamu masuk olimpiade, Dik! Terus kamu ke sini mau apa?', 'cheer'),
      b('dika', 'Dika', 'Anak Sekolah Desa', 'Boleh nggak Dika bantu angkut karung gabah sepulang sekolah? Upahnya mau Dika tabung buat benerin sepeda...', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Nggak usah angkut karung, Dik! Tugasmu cuma belajar yang pintar. Besok pagi Mas Joko belikan sepeda baru + beasiswa buatmu!', 'cheer'),
      b('dika', 'Dika', 'Anak Sekolah Desa', 'Beneran, Mas Joko?! Makasih banyak!! Dika janji nggak bakal ngecewain Mas Joko seumur hidup!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Nih ambil ongkos ojek dulu buat besok ujian ya, Dik. Mas Joko lagi butuh semua modal buat lawan tengkulak.', 'idle'),
      b('dika', 'Dika', 'Anak Sekolah Desa', 'Iya, Mas... makasih banyak ongkosnya! Dika berangkat belajar dulu ya!', 'idle'),
    ],
  },

  act2_s11_persimpangan_karir: {
    intro: [
      b('retno', 'Bu Retno', 'Ketua Partai Senior', 'Selamat sore, Nak Joko. Namamu sudah melampaui batas desa — rakyat Solo memuja keberanianmu, dan pasar modal mulai melirikmu.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Bu Retno... ketua partai besar langsung datang ke Solo? Pasti ada tawaran besar.', 'shock'),
      b('retno', 'Bu Retno', 'Ketua Partai Senior', 'Kamu berdiri di persimpangan sejarah: bangun kerajaan bisnis beras nasional, atau pakai kendaraan partaiku untuk maju jadi Pejabat / Bupati Solo!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Saya pilih jalur mandiri, Bu! Saya akan dirikan PT Lumbung Beras Solo dan kalahkan kartel di lapangan bisnis!', 'cheer'),
      b('retno', 'Bu Retno', 'Ketua Partai Senior', 'Pilihan menarik... Tapi ingat, di negeri ini pengusaha sebesar apa pun akhirnya akan bertemu politik lagi.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Kalau aturannya busuk, saya harus masuk mengubah aturan itu sendiri! Saya siap maju jadi Pejabat Solo!', 'cheer'),
      b('retno', 'Bu Retno', 'Ketua Partai Senior', 'Hahaha, sempurna! Siapkan kemeja putihmu, Joko — mesin partai akan mengantarmu naik panggung besok pagi!', 'cheer'),
    ],
  },

  act2_s12_nikah_laras: {
    intro: [
      b('laras', 'Laras', 'Calon Istri Joko', 'Mas Joko... sekarang ponselmu nggak pernah berhenti berdering. Wartawan, pejabat, investor semua mencarimu.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Maaf ya, Ras... dunia tiba-tiba bergerak cepat banget. Tapi kamu tetap orang pertama yang selalu ingin kucari.', 'idle'),
      b('laras', 'Laras', 'Calon Istri Joko', 'Sebelum kamu terbang terlalu tinggi ke Jakarta... maukah kita menikah sederhana di kampung ini minggu ini?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Ayo kita menikah minggu ini, Ras! Cukup janur kuning, tumpeng Bu Darmi, dan doa warga Solo — itu sudah paling mewah bagiku!', 'cheer'),
      b('laras', 'Laras', 'Istri Joko', 'Terima kasih, Mas Joko... Mulai hari ini, badai apa pun yang datang, kita hadapi berdua!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Tunggu sebentar lagi ya, Ras... musuh-musuhku lagi mengincar. Aku ingin menikahi kamu saat kita benar-benar aman.', 'walk'),
      b('laras', 'Laras', 'Calon Istri Joko', 'Aku mengerti, Mas... (tersenyum lembut) Jangan sampai lupa pulang saat kamu sudah di atas sana ya.', 'idle'),
    ],
  },

  // =========================================================================
  // BAB 3 (SECTION 13–18): NAIKNYA SANG BINTANG
  // =========================================================================
  act3_s13_netizen_viral: {
    intro: [
      b('netizen', 'Netizen +62', 'Trending Topic TikTok', 'WOY BANG JOKO!! Video abang makan nasi kucing di pinggir jalan tembus 15 JUTA VIEWS! Orang-orang bilang abang humble banget!!', 'cheer'),
      b('joko', 'Joko', 'Naik Daun', 'Lho?! Aku kan cuma lapar habis keliling gudang, kok malah jadi trending nomor satu?!', 'shock'),
      b('netizen', 'Netizen +62', 'Live Chat Membludak', 'Rakyat minta abang bikin "Joget Panen" sambil bagi beras LIVE sekarang! Mau ikut arus viral atau jaga wibawa serius?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Viral Nasional', 'Hahaha ya sudah gas!! Asal warga senang dan beras petani lokal makin laku, ayo kita joget panen bareng!', 'cheer'),
      b('netizen', 'Netizen +62', 'Kolom Komentar Pecah', '"FIX INI PEMIMPIN PALING ASIK SE-INDONESIA!! GAS JADI PRESIDEN BANG JOKO!! 🔥😂"', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tampil Formal', 'Terima kasih apresiasinya, tapi saya ingin dikenal lewat kerja nyata dan angka kesejahteraan petani — bukan sekadar joget.', 'idle'),
      b('retno', 'Bu Retno', 'Memantau dari Jakarta', '(Mengangguk puas) Disiplin dan berwibawa. Anak petani ini benar-benar punya bahan untuk kursi Istana.', 'idle', true),
    ],
  },

  act3_s14_dika_sepeda_panggung: {
    intro: [
      b('dika', 'Dika', 'Juara Olimpiade Desa', 'Pak Joko!! Dika menang juara satu kabupaten!! Semua teman-teman sekolah menunggu Bapak datang ke halaman!', 'cheer'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Puluhan kamera televisi nasional ikut meliput kunjunganmu hari ini, Joko. Rakyat ingin lihat apakah kamu benar-benar peduli.', 'idle'),
      b('slamet', 'Pak Slamet', 'Berbisik di Belakang', '(Bisik pelan) Pak Joko... foto 5 menit saja biar irit, sisa dana sekolahnya bisa kita geser ke proyek kota biar cepat kaya...', 'shock', true),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Di Panggung Sekolah', 'Ini sepeda barumu, Dika! Dan mulai bulan depan, kita bangun perpustakaan desa tanpa potongan satu rupiah pun!', 'cheer'),
      b('dika', 'Dika', 'Menangis Haru', 'Terima kasih, Pak Joko!! Foto sepeda ini akan Dika simpan selamanya!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Setelah Kamera Mati', 'Oke, fotonya sudah cukup bagus. Pak Slamet, bereskan propertinya — kita langsung ke rapat kota.', 'idle'),
      b('dika', 'Dika', 'Menatap Sedih', 'Lho... sepedanya nggak jadi buat Dika, Pak...? Tadi di depan kamera katanya...', 'shock'),
    ],
  },

  act3_s15_raka_mahasiswa: {
    intro: [
      b('raka', 'Raka (Ketua BEM)', 'Aktivis Mahasiswa Solo', 'TES... TES... HIDUP MAHASISWA!! Kami datang membawa 500 mahasiswa menuntut transparansi harga pupuk dan nasib petani!', 'shock'),
      b('joko', 'Joko', 'Di Depan Gedung', 'Wah, Raka dan anak-anak kampus sudah memenuhi halaman. Petugas keamanan sudah siap membubarkan mereka...', 'shock'),
      b('raka', 'Raka (Ketua BEM)', 'Memegang Megafon', 'Tunjukkan siapa dirimu sebenarnya, Joko! Mau duduk lesehan buka data bersama kami, atau bersembunyi di balik tameng aparat?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Duduk Lesehan', 'Turunkan tameng kalian! Sini, Raka — kita duduk di aspal bareng, ini seluruh buku anggaran silakan mahasiswa audit sendiri!', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Mengangkat Megafon', 'KAWAN-KAWAN!! Baru kali ini pejabat mau duduk bareng rakyat! Mulai hari ini, BEM siap mengawal Joko sampai puncak!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Dari Dalam Kantor', 'Aksi ini mengganggu jalan umum. Petugas, tolong tertibkan kerumunan sekarang juga.', 'idle'),
      b('raka', 'Raka (Ketua BEM)', 'Terdorong Barikade', 'CATAT HARI INI, JOKO!! Begitu berkuasa kamu lupa suara rakyat! Mahasiswa tidak akan pernah diam!!', 'shock'),
    ],
  },

  act3_s16_karto_kripto_gabah: {
    intro: [
      b('karto', 'Mbah Karto & Si Mpus', 'Kejadian Chaotic!', 'Joko!! Gawat tapi lucu — anak-anak muda desa bikin koin kripto "$GABAH" pakai foto Si Mpus dan mukamu! Harganya naik 800% barusan!!', 'shock'),
      b('netizen', 'Netizen +62', 'Grup Trader Meledak', 'TO THE MOON!! $GABAH MENYALIP BITCOIN!! BANG JOKO RESMIKAN SEKARANG BIAR KITA SEMUA BELI LAMBO!! 🚀🌾', 'cheer'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Hati-hati, Joko! Kalau itu skema gorengan bandar dan besok anjlok, nama baikmu bisa hancur!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Gas Chaotic!', 'Waduh... sekalian aja kita jadikan token resmi ekspor beras Solo! Biar petani ikut merasakan era digital!', 'cheer'),
      b('karto', 'Mbah Karto', 'Terkekeh', 'Hahaha! Si Mpus sekarang nilai pasarnya lebih tinggi dari gedung kecamatan, Ko!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Klarifikasi Tegas', 'Saya tegaskan $GABAH bukan proyek resmi saya! Jangan sampai tabungan petani habis digoreng bandar!', 'idle'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Langkah dewasa, Joko. Netizen sempat kecewa, tapi kamu baru saja menyelamatkan ratusan keluarga dari kebangkrutan.', 'cheer'),
    ],
  },

  act3_s17_darmi_lupa_daratan: {
    intro: [
      b('darmi', 'Bu Darmi', 'Tetangga Solo', 'Ealah... Mas Joko! Akhirnya kelihatan juga batang hidungnya. Mobilnya makin mengkilap nih sekarang!', 'idle'),
      b('joko', 'Joko', 'Pulang Sebentar ke Gang', 'Halo Bu Darmi, maaf ya belakangan jadwal rapat padat banget sampai jarang mampir.', 'idle'),
      b('darmi', 'Bu Darmi', 'Tetangga Solo', 'Warga pos ronda bilang Mas Joko udah lupa rasa wedang ronde kampung... Malam ini mampir nggak, atau cuma lewat doang?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Di Pos Ronda Solo', 'Mana mungkin lupa, Bu! Malam ini saya traktir satu gerobak angkringan & wedang ronde buat seluruh RT!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Tertawa Lebar', 'Nah ini baru Joko yang kami kenal! Awas kalau ada yang berani jelek-jelekin Joko di kampung ini!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menutup Kaca Mobil', 'Lain kali ya, Bu... saya harus kejar rapat proyek miliaran malam ini. Nggak sempat nongkrong.', 'idle'),
      b('darmi', 'Bu Darmi', 'Menatap Tajam', 'Hmph! Kacang lupa kulitnya! Lihat saja nanti kalau suatu hari jatuh dari kursi empukmu itu!', 'shock'),
    ],
  },

  act3_s18_deal_gelap_vip: {
    intro: [
      b('hendra', 'Pak Hendra', 'Ruang VIP Hotel Jakarta', 'Tutup pintunya, Slamet. Selamat datang di puncak piramida, Joko. Di atas meja ini ada kontrak Proyek Lumbung Nasional senilai Rp 50 Miliar.', 'idle'),
      b('slamet', 'Pak Slamet', 'PNS Korup', 'Jatah 30% langsung masuk rekening rahasiamu malam ini, Bos Joko! Cukup buat membiayai langkahmu sampai Istana Merdeka!', 'idle'),
      b('hendra', 'Pak Hendra', 'Menyodorkan Pena Emas', 'Tanda tangani sekarang dan kita berdua menguasai Nusantara... atau sobek kertas ini dan rasakan perang habis-habisan denganku.', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menandatangani Kontrak', 'Baik, Pak Hendra. Saya butuh kekuatan sebesar ini untuk melangkah ke Jakarta...', 'walk'),
      b('hendra', 'Pak Hendra', 'Tersenyum Dingin', 'Cerdas. Bersulang untuk masa depan kita — dan ingat, sekarang aku memegang kunci lehermu.', 'idle'),
      b('sari', 'Mbak Sari', 'Mendapat Bocoran Pelayan', '(Melihat foto kontrak di HP) Tidak... Joko benar-benar menandatangani kontrak kartel?! Aku tidak punya pilihan selain bawa ini ke KPK!', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menyobek Kontrak!', 'KRAAAK!! Ini jawaban saya, Pak Hendra! Saya tidak akan menjual perut rakyat Indonesia di meja makan kalian!', 'shock'),
      b('hendra', 'Pak Hendra', 'Wajah Membeku', 'Kamu baru saja menandatangani surat perang, Joko. Malam besok... pastikan pintu rumahmu di Solo terkunci rapat.', 'shock'),
    ],
  },

  // =========================================================================
  // BAB 4 (SECTION 19–24): DARAH, PENGKHIANATAN, & API
  // =========================================================================
  act4_s19_twist_catatan_bapak: {
    intro: [
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Joko!! Aku baru mencocokkan Buku Catatan Almarhum Bapakmu dengan arsip rahasia di Jakarta — tanganku sampai gemetar!', 'shock'),
      b('joko', 'Joko', 'Terkejut', 'Tunggu... peta di buku bapak itu ternyata bukan cuma proyek jalan biasa?!', 'shock'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Bukan! Pak Hendra cuma eksekutor! Di atasnya ada nama besar: Bu Retno dan konsorsium asing! Bahkan wafatnya bapakmu dulu penuh kejanggalan!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menarik Napas Dalam', 'Jangan terburu-buru, Sari. Simpan berkas ini rapat-rapat — kita jatuhkan mereka semua sekaligus di babak akhir!', 'idle'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Oke, tapi jaga dirimu dan Laras baik-baik. Mereka bukan lawan main-main.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Berani Terbuka', 'Bocorkan sebagian ke publik malam ini juga! Biar mereka panik dan mulai membuat kesalahan!', 'cheer'),
      b('retno', 'Bu Retno', 'Di Ruang Kerja Gelap', '(Melempar cangkir teh) Berani-beraninya anak petani itu mengorek berkas lama?! Siapkan rencana darurat sekarang!!', 'shock', true),
    ],
  },

  act4_s20_pengkhianatan_darmo_atau_slamet: {
    intro: [
      b('darmo', 'Kang Darmo', 'Di Tengah Hujan', 'Ko! Ada kebocoran parah! Seluruh jadwal pribadimu dan data gudang sudah menyebar ke kubu Pak Hendra!', 'shock'),
      b('joko', 'Joko', 'Memeriksa Berkas', 'Cuma segelintir orang di ruang ini yang tahu jadwal itu... Artinya ada pengkhianat berdiri tepat di sebelahku!', 'shock'),
      b('slamet', 'Pak Slamet', 'Berkeringat Dingin', 'E-eh jangan lihat saya dong, Bos! Siapa tahu justru orang lama dari desa yang tergiur duit?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Tegas', 'Cukup! Semua akses kubekukan malam ini — siapa pun yang bermain dua kaki akan langsung kuseret ke penjara!', 'shock'),
      b('slamet', 'Pak Slamet', 'Di Toilet Umum', '(Menelepon panik) Halo penyidik KPK? Saya mau daftar jadi saksi kunci... saya punya semua bukti soal Joko!', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tenang & Strategis', 'Aku pasang umpan palsu dan bicara empat mata dulu. Aku mau tahu siapa yang benar-benar masih punya hati nurani.', 'walk'),
      b('darmo', 'Kang Darmo', 'Berbisik Cepat', 'Ko... dengar baik-baik! Aku dengar anak buah Pak Hendra bergerak ke rumahmu di Solo besok malam! Jaga Laras!!', 'shock'),
    ],
  },

  act4_s21_malam_teror_laras: {
    intro: [
      b('laras', 'Laras', 'Telepon Darurat — Hujan Badai', 'MAS JOKO!! Lampu rumah mati semua... ada belasan preman bawa kayu dan golok mengepung pagar rumah kita di Solo!!', 'shock'),
      b('joko', 'Joko', 'Panik di Jakarta', 'LARAS!! Kunci semua pintu, sembunyi di kamar belakang!! Aku masih di rapat penentuan suara Jakarta — kalau aku pergi sekarang, karierku tamat!', 'shock'),
      b('laras', 'Laras', 'Suara Kaca Pecah!!', 'PRAAANG!! Mas... mereka mendobrak pintu depan!! Tolong aku, Mas Joko!!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Berlari Menerobos Hujan!', 'PERSETAN DENGAN KURSI JAKARTA!! Hidupku nggak ada artinya tanpa Laras!! BANG JAGO, WARGA, KEPUNG RUMAHKU SEKARANG!!', 'shock'),
      b('laras', 'Laras', 'Memeluk Erat', 'Mas Joko... kamu beneran pulang buat aku! Terima kasih sudah memilihku di atas segalanya...', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tangan Gemetar', 'Tahan sebentar, Ras! Aku kirim satpam bayaran sekarang — aku nggak bisa tinggalkan rapat penentuan ini...', 'shock'),
      b('narrator', 'Kabar Duka dari Solo', '15 Menit Kemudian...', 'Telepon berbunyi lagi. Bukan suara Laras... melainkan tangis Bu Darmi. Di teras rumah yang basah, hanya tersisa Selendang Batik Laras.', 'shock'),
      b('joko', 'Joko', 'Mata Menghitam Dingin', '...Pak Hendra. Bang Jago. Kalian baru saja membangunkan iblis yang salah.', 'shock'),
    ],
  },

  act4_s22_reaksi_bangkit: {
    intro: [
      b('joko', 'Joko', 'Di Pematang Sawah Malam', 'Angin Solo malam ini terasa sangat dingin... Semua orang menunggu langkahku berikutnya setelah malam badai kemarin.', 'idle'),
      b('raka', 'Raka (Ketua BEM)', 'Membawa Lilin Solidaritas', 'Bang Joko! Ribuan mahasiswa dan rakyat menunggu satu kata darimu — apakah kamu tetap berjuang di jalan rakyat, atau berubah menjadi seperti mereka?', 'idle'),
      b('hendra', 'Bayangan Pak Hendra', 'Suara di Kepala Joko', 'Ayo, Joko... tunjukkan taringmu. Di negara ini, orang baik selalu jadi korban!', 'shock', true),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Suara Bulat & Tegas', 'Aku tidak akan pernah berubah menjadi monster seperti Pak Hendra! Aku akan naik ke puncak tertinggi lewat hukum dan suara rakyat!', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Bersorak', 'RIBUAN LILIN MENYALA!! Kami bersamamu sampai Istana, Bang Joko!!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Mengikat Selendang Batik', 'Cukup sudah bermain sopan! Mulai malam ini, tak ada lagi kompromi — siapa pun yang menghalangiku akan kubungkam dengan Tangan Besi!', 'shock'),
      b('dika', 'Dika', 'Menonton TV di Desa', 'Bu Darmi... kenapa tatapan mata Pak Joko di TV jadi menakutkan sekali...?', 'shock', true),
    ],
  },

  act4_s23_serangan_buzzer: {
    intro: [
      b('netizen', 'Netizen +62', 'Breaking News Hoaks!', 'PARAH!! 10.000 akun bodong serentak menyebar video editan AI yang menuduh Joko menimbun beras rakyat!! Lini masa langsung terbakar!!', 'shock'),
      b('hendra', 'Pak Hendra', 'Tertawa di Balik Layar', 'Di zaman media sosial, kebenaran tidak penting — yang penting siapa yang paling kencang berteriak!', 'shock', true),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Reputasimu bisa tamat sebelum matahari terbit, Joko! Kamu mau klarifikasi jujur tanpa skrip atau balas pakai pasukan buzzer?', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Live dari Sawah Solo', 'Lihat sendiri gudangku malam ini — ini semua nota asli! Jangan biarkan buzzer bayaran membodohi kita semua!', 'cheer'),
      b('netizen', 'Netizen +62', 'Berbalik Arah!', '"WKWK KETAHUAN AKUN BUZZERNYA COPY-PASTE SEMUA!! GAS BANTAI BUZZER HENDRA!! #SaveJokoPetani"', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Perang Informasi', 'Api dilawan api! Kerahkan pasukan medsos tandingan dan tenggelamkan semua akun lawan malam ini!', 'walk'),
      b('sari', 'Mbak Sari', 'Menggeleng Kecewa', 'Joko... kalau kamu pakai cara kotor yang sama, apa bedanya kamu dengan kartel itu?', 'shock'),
    ],
  },

  act4_s24_kucing_viral_chaotic: {
    intro: [
      b('karto', 'Mbah Karto', 'Di Belakang Podium', 'Waduh, Ko!! Si Mpus lepas dari keranjang dan lari langsung naik ke atas meja mikrofon konferensi pers nasional!!', 'shock'),
      b('netizen', 'Netizen +62', 'Live TV Nasional', 'MEONGGG!! ANJIR KUCING ORENNYA NGEJAWAB PERTANYAAN WARTAWAN!! BIKIN PETISI SI MPUS FOR WALIKOTA SEKARANG!! 😂🐈', 'cheer'),
      b('retno', 'Bu Retno', 'Panik di Samping Panggung', 'Joko!! Cepat usir kucing itu dari podium sebelum wibawa acara kita hancur — atau kamu mau ikut main gila dengan netizen?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengangkat Si Mpus', 'Hadirin sekalian, perkenalkan Juru Bicara resmi kami yang paling jujur dan anti-korupsi: Si Mpus!', 'cheer'),
      b('karto', 'Mbah Karto', 'Terkekeh', 'Hahaha! Hati-hati, Ko... kalau rakyat makin cinta kucing ini, nanti dia beneran menang pemilu!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Mengusir Cepat', 'Tolong petugas amankan kucing ini. Kita kembali ke agenda negara yang serius.', 'idle'),
      b('netizen', 'Netizen +62', 'Komentar Kecewa', '"YAHHH KOK SI MPUS DIUSIR?! UNFOLLOW SEMENTARA 5 MENIT!! 😾"', 'idle'),
    ],
  },

  // =========================================================================
  // BAB 5 (SECTION 25–30): BADAI NASIONAL & DIPLOMASI
  // =========================================================================
  act5_s25_skandal_kpk_sari: {
    intro: [
      b('sari', 'Mbak Sari', 'Di Depan Gedung Parlemen', 'Joko!! Lampu sirene KPK sudah menyala di gerbang! Pak Slamet baru saja membuat kesaksian menyeret namamu dalam kasus proyek pangan!', 'shock'),
      b('slamet', 'Pak Slamet', 'Di Kerumunan Wartawan', 'Saya cuma disuruh atasan, Pak Penyidik!! Tanya saja sama Mas Joko — dia yang pegang semua berkasnya!', 'shock'),
      b('sari', 'Mbak Sari', 'Menatap Lurus Matamu', 'Ini saat pembuktian terakhir, Joko. Buka seluruh rekeningmu live di depan rakyat, atau minta Bu Retno menutup kasus ini diam-diam?', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Membuka Semua Berkas', 'Silakan periksa setiap rupiah di rekening saya! Dan Pak Penyidik — putar flashdisk rekaman asli suara Pak Slamet ini!', 'cheer'),
      b('slamet', 'Pak Slamet', 'Wajah Pucat Pasi', 'L-LHO?! KOK REKAMAN ITU MASIH ADA?! AMPUN PAK, BUKAN SAYA—!!', 'shock'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menelpon Bu Retno', 'Bu Retno, tahan beritanya malam ini. Dan kasih dana tutup mulut biar Pak Slamet cabut ucapannya!', 'walk'),
      b('sari', 'Mbak Sari', 'Menutup Buku Catatan', 'Baiklah, Joko... aku sudah melihat jawabanmu. Jangan salahkan aku jika nanti kebenaran meledak di wajahmu sendiri.', 'shock'),
    ],
  },

  act5_s26_demo_mahasiswa_raka: {
    intro: [
      b('raka', 'Raka (Ketua BEM)', 'Di Atas Mobil Komando', 'LAUTAN ALMAMATER MEMENUHI JALAN!! Sepuluh ribu mahasiswa menuntut harga beras turun dan mafia tanah diadili hari ini juga!!', 'shock'),
      b('joko', 'Joko', 'Melihat dari Balkon', 'Suara mereka sampai menggetarkan kaca gedung... Komandan keamanan bertanya apakah kita harus menyemprotkan gas air mata.', 'shock'),
      b('raka', 'Raka (Ketua BEM)', 'Berteriak ke Arahmu', 'TURUN KE JALAN, JOKO!! Tunjukkan kamu masih berdiri bersama rakyat atau sudah jadi bagian dari penguasa tuli!!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Naik ke Mobil Komando!', 'Sini megafonnya, Raka! Saya tanda tangani Pakta Rakyat hari ini — siapa pun mafia pangan, kita lawan bersama!', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Bersorak Bergemuruh', 'ALLAHU AKBAR!! HIDUP RAKYAT!! KAWAL TERUS JOKO SAMPAI MENANG!!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menarik Tirai', 'Keamanan ibu kota prioritas utama. Tahan massa di luar gerbang dan bubarkan bila melewati batas.', 'idle'),
      b('raka', 'Raka (Ketua BEM)', 'Di Tengah Asap', 'Kamu memilih tembok tinggi dibanding rakyatmu sendiri, Joko... Sejarah akan mencatat hari ini!', 'shock'),
    ],
  },

  act5_s27_boomerang_dika_atau_darmi: {
    intro: [
      b('dika', 'Dika & Warga Solo', 'Panggilan Video dari Desa', 'Pak Joko! Di TV Jakarta beritanya seram-seram banget... tapi warga di Solo semua sedang berkumpul di balai desa mendoakan Bapak!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Melambaikan Tangan', 'Pulang sebentar dong, Mas Joko! Cukup sehari saja biar kampung ini nggak merasa ditinggal sendirian!', 'idle'),
      b('retno', 'Bu Retno', 'Mengingatkan Jadwal', 'Jangan sentimentil, Joko — malam ini para konglomerat Jakarta sudah menunggumu di jamuan makan malam!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Pulang ke Solo', 'Batalkan jamuan hotel malam ini! Aku pulang naik kereta sore ke Solo — kekuatanku lahir dari tanah ini!', 'cheer'),
      b('dika', 'Dika', 'Memeluk Joko', 'Tuh kan, Bu Darmi! Dika bilang juga apa — Pak Joko nggak akan pernah lupa desa kita!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Di Ruang Lobi Jakarta', 'Maaf, Dik, Bu Darmi... Bapak harus bereskan lobi besar dulu di Jakarta. Nanti kalau sudah menang, Bapak pulang.', 'walk'),
      b('retno', 'Bu Retno', 'Tersenyum Puas', 'Begitu cara kerja pemain besar. Emosi desa tidak akan memenangkan kursi Istana.', 'idle'),
    ],
  },

  act5_s28_tawaran_capres_atau_konglomerat: {
    intro: [
      b('retno', 'Bu Retno', 'Ketua Partai Koalisi Besar', 'Survei nasional baru saja keluar, Joko. Namamu mengalahkan semua politisi senior — rakyat ingin wajah baru dari sawah!', 'cheer'),
      b('joko', 'Joko', 'Tertegun', 'Tunggu... Ibu serius menawariku maju sebagai Calon Presiden Republik Indonesia?!', 'shock'),
      b('retno', 'Bu Retno', 'Menyodorkan Surat Rekomendasi', 'Pintu Istana Merdeka terbuka malam ini. Ambil tiket Capres ini — atau tolak politik dan jadilah Raja Konglomerat Pangan nomor satu!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengenakan Peci Hitam', 'Bismillah! Anak petani dari Solo tidak akan mundur! Saya terima amanah ini — kita menuju Istana Merdeka!', 'cheer'),
      b('netizen', 'Netizen +62', 'Heboh Se-Nusantara!', '"MERINDING!! DARI CAPING BAMBU KE PECI PRESIDEN!! INI BARU PLOT TWIST TERGILA!! 🇮🇩🔥"', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menolak Surat Partai', 'Maaf, Bu Retno. Saya tidak mau terikat permainan partai — saya akan membangun kekuatan pangan dari jalur mandiri!', 'walk'),
      b('laras', 'Laras', 'Tersenyum Lega', 'Apa pun jalan yang kamu pilih, Mas, aku jauh lebih tenang melihatmu tetap bebas menjadi dirimu sendiri.', 'cheer'),
    ],
  },

  act5_s29_kontak_global_awal: {
    intro: [
      b('xi', 'Presiden Xi (Tiongkok)', 'Sambungan Diplomatik Beijing', 'Salam hangat dari Beijing, Tuan Joko. Kisah lumbung pangan Solo sampai ke meja kami. Kami menawarkan pinjaman mega-proyek & kereta cepat langsung ke sawah!', 'idle'),
      b('joko', 'Joko', 'Terkejut', 'Kereta cepat langsung dari lumbung padi Solo ke pelabuhan ekspor?! Tapi syarat utangnya pasti sangat besar...', 'shock'),
      b('xi', 'Presiden Xi (Tiongkok)', 'Tersenyum Diplomatis', 'Kecepatan membangun masa depan, Tuan Joko. Terima kerja sama strategis ini, atau pilih berjalan lambat sendirian?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menjabat Tangan Utusan', 'Kita ambil peluang percepatan ini! Tapi seluruh pengerjaan harus melibatkan tenaga kerja lokal!', 'walk'),
      b('trump', 'Presiden Trump (AS)', 'Dari Gedung Putih', '(Cuitan mendadak) "Indonesia makin dekat dengan Beijing? Menarik... Siap-siap dengar telepon dariku, Joko!"', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tegas & Sopan', 'Terima kasih tawarannya, Yang Mulia. Tapi Indonesia ingin membangun kedaulatan pangannya tanpa jerat utang asing.', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Memuji di Media', 'SALUT!! Pemimpin yang berani berkata tidak pada jebakan utang asing!', 'cheer'),
    ],
  },

  act5_s30_debat_nasional: {
    intro: [
      b('netizen', 'Studio Debat TV Nasional', '150 Juta Penonton Live', 'Lampu sorot menyala! Lawan debatmu baru saja menyindir pedas di depan seluruh Indonesia: "Mana mungkin petani bau lumpur paham ekonomi global?!"', 'shock'),
      b('joko', 'Joko', 'Di Balik Podium', 'Satu studio terdiam. Jutaan warga Solo, Dika, Laras, dan Netizen +62 sedang menahan napas menunggu balasanku...', 'idle'),
      b('netizen', 'Netizen +62', 'Kolom Live Chat', '"SIKAT BANG JOKO!! MAU SKAKMAT ELEGAN ATAU ROASTING BIKIN DIA KENA MENTAL?!"', 'cheer'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Berbicara Lantang', 'Justru karena saya pernah mencium lumpur sawah, saya tahu harga sebutir nasi — sementara kalian cuma sibuk menghitung komisi di ruang AC!', 'cheer'),
      b('netizen', 'Netizen +62', 'Standing Ovation!', '"MERINDING!! KALIMAT PALING TELAK SEPANJANG SEJARAH DEBAT!! 🇮🇩👏"', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tersenyum Jahil', 'Bapak ngejek bau lumpur, padahal tadi di ruang rias Bapak nambah nasi uduk dua piring dari beras Solo saya, lho! Hehehe!', 'cheer'),
      b('netizen', 'Netizen +62', 'Studio Ngakak Gila!', '"WKWKWKWK LAWANNYA LANGSUNG KERINGET DINGIN!! FIX VIRAL 200 JUTA VIEWS!! 😂🔥"', 'cheer'),
    ],
  },

  // =========================================================================
  // BAB 6 (SECTION 31–36): PUNCAK TAKDIR & DUNIA
  // =========================================================================
  act6_s31_trump_tarif_200: {
    intro: [
      b('trump', 'Presiden Trump (AS)', 'Hotline Gedung Putih', 'Listen, Joko! Beras organik Solo-mu terlalu laku di Amerika — petani kami protes! Aku pasang TARIF 200% besok pagi, kecuali kamu kasih kesepakatan spesial buat kami!', 'shock'),
      b('joko', 'Joko', 'Di Meja Istana', 'Tarif 200%?! Itu jelas ingin menekan posisi tawar petani Indonesia di pasar dunia!', 'shock'),
      b('trump', 'Presiden Trump (AS)', 'Menunjuk Kamera', 'Come on, farmer boy! Let’s make a deal — atau mau perang dagang sama Amerika?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Tegas di Konferensi Pers', 'Silakan naikkan tarif 200%! Besok juga seluruh ekspor beras kita dialihkan ke Eropa & Asia — Indonesia tidak bisa didikte!', 'cheer'),
      b('trump', 'Presiden Trump (AS)', 'Terkekeh Kaget', '"Whoa, tough farmer from Solo! Very stubborn — I actually respect that guy!"', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Diplomasi Cerdas', 'Oke, Tuan Trump — mari lakukan "Art of the Deal": nol tarif untuk beras Solo, dan kami beli teknologi traktor pintar buatan pabrik Anda!', 'cheer'),
      b('trump', 'Presiden Trump (AS)', 'Berjabat Tangan Keras', '"TREMENDOUS! Best rice, best tractors, best deal in history! You’re a natural, Joko!"', 'cheer'),
    ],
  },

  act6_s32_putin_barter_pupuk: {
    intro: [
      b('putin', 'Presiden Putin (Rusia)', 'Panggilan Khusus Moskow', 'Selamat sore, Tuan Joko. Krisis pupuk melanda dunia. Rusia siap mengirim sepuluh kapal pupuk murah secara barter langsung — tanpa perantara Barat.', 'idle'),
      b('joko', 'Joko', 'Berpikir Keras', 'Sepuluh kapal pupuk bisa menurunkan harga tanam petani kita 60%... tapi Washington dan Eropa pasti langsung menjatuhkan tekanan keras!', 'shock'),
      b('putin', 'Presiden Putin (Rusia)', 'Menatap Dingin', 'Pemimpin sejati memilih perut rakyatnya di atas ketakutan pada negara lain. Apa keputusanmu?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Demi Petani Nusantara', 'Rakyat saya butuh makan dan pupuk murah! Kirim kapalnya ke Tanjung Mas — Indonesia berdagang dengan siapa pun demi rakyat!', 'cheer'),
      b('putin', 'Presiden Putin (Rusia)', 'Mengangguk Singkat', 'Keputusan berani. Kapal berangkat malam ini.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Politik Bebas Aktif', 'Terima kasih, Yang Mulia. Indonesia memilih jalan bebas aktif — kami akan membangun pabrik pupuk organik mandiri bersama petani sendiri.', 'idle'),
      b('sari', 'Mbak Sari', 'Laporan Internasional', 'Dunia internasional memuji ketenangan Joko menjaga keseimbangan di antara tiga negara adidaya!', 'cheer'),
    ],
  },

  act6_s33_kudeta_tengah_malam: {
    intro: [
      b('retno', 'Bu Retno', 'Malam Badai di Istana', 'Kejutan tengah malam, Joko! Sidang darurat sudah kuorum — Pak Hendra dan faksi parlemen sepakat menggulingkanmu malam ini juga!', 'shock'),
      b('hendra', 'Pak Hendra', 'Berdiri di Samping Retno', 'Dari awal kamu cuma petani yang kami pinjami panggung. Sekarang waktunya turun sebelum hujan reda!', 'shock'),
      b('joko', 'Joko', 'Di Gerbang Istana', 'Di luar gerbang, ribuan suara mahasiswa Raka dan rakyat mulai bergema! Panggil rakyat membuka gerbang, atau kerahkan kekuatan penuh menangkap mereka semua?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Membuka Gerbang Istana!', 'BUKA GERBANGNYA!! Biar seluruh rakyat, mahasiswa Raka, dan kamera Mbak Sari masuk melihat siapa pengkhianat bangsa malam ini!!', 'cheer'),
      b('retno', 'Bu Retno', 'Mundur Ketakutan', 'Mustahil!! Ribuan orang benar-benar berdiri di tengah hujan hanya untuk membela seorang anak petani?!', 'shock'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tatapan Dingin', 'Kalian lupa siapa yang sekarang memegang komando tertinggi. Tangkap Pak Hendra dan seluruh komplotan kudeta malam ini juga!', 'shock'),
      b('hendra', 'Pak Hendra', 'Diborgol Aparat', 'Joko... kamu benar-benar sudah berubah menjadi penguasa paling mengerikan yang pernah kami ciptakan...', 'shock'),
    ],
  },

  act6_s34_pengampunan_darmo: {
    intro: [
      b('darmo', 'Kang Darmo', 'Berlutut di Sawah Solo', 'Ko... setelah semua badai ini selesai, aku cuma mau mengembalikan ini: sertifikat asli Sawah Pusaka bapakmu.', 'idle'),
      b('joko', 'Joko', 'Menatap Sahabat Lama', 'Darmo... semua luka yang terjadi sejak Bab 1 berawal dari malam senja di tempat ini juga.', 'idle'),
      b('darmo', 'Kang Darmo', 'Mata Sembab', 'Kalau kamu mau penjarakan aku sekarang, aku siap, Ko. Aku nggak pantas lagi memanggilmu sahabat...', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengangkat Bahu Darmo', 'Berdiri, Mo. Terlalu banyak kebencian di dunia ini — ayo kita kubur masa lalu dan bangun lagi tanah Solo bersama.', 'cheer'),
      b('darmo', 'Kang Darmo', 'Menangis Lega', 'Terima kasih, Ko... kamu benar-benar tidak pernah kehilangan hatimu!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Mengambil Sertifikat', 'Aku sudah tidak membencimu, Mo... tapi keadilan harus tetap berjalan. Pertanggungjawabkan perbuatanmu di pengadilan.', 'idle'),
      b('darmo', 'Kang Darmo', 'Menunduk Pasrah', 'Aku mengerti, Ko. Semoga jalanmu di puncak selalu lurus.', 'idle'),
    ],
  },

  act6_s35_pilihan_hati_laras: {
    intro: [
      b('laras', 'Laras (atau Kenangan Laras)', 'Senja Terakhir di Solo', 'Mas Joko... lihatlah sejauh apa langkahmu dari sepetak sawah kecil sampai membuat dunia menoleh.', 'idle'),
      b('joko', 'Joko', 'Menggenggam Selendang Batik', 'Di tangan kiri ada Pin Garuda dan kekuasaan tertinggi. Di tangan kanan ada Selendang Batikmu dan ketenangan senja Solo...', 'idle'),
      b('laras', 'Laras', 'Tersenyum Hangat', 'Apa pun yang kamu pilih di ujung perjalanan ini — mundur untuk hidup damai, atau menuntaskan takdirmu di puncak — aku bangga padamu, Mas.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Meletakkan Pin Kekuasaan', 'Cukup sudah semua perang ini. Aku memilih pulang — menjaga hati, cinta, dan tanah Solo dengan damai.', 'cheer'),
      b('laras', 'Laras', 'Tersenyum Haru', 'Selamat datang kembali di rumah, Mas Joko...', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menatap Cakrawala Emas', 'Tanggung jawabku belum selesai. Aku akan melangkah sampai garis akhir — menuntaskan sejarah Sang Petani Solo!', 'walk'),
      b('netizen', 'Netizen +62', 'Menahan Napas!', '"SATU SECTION TERAKHIR (36/36)!! ENDING MANA YANG BAKAL TERBUKA MALAM INI?!"', 'cheer'),
    ],
  },

  act6_s36_keputusan_final: {
    intro: [
      b('narrator', 'BABAK PAMUNGKAS (36/36)', 'Langit Emas Nusantara', 'Tiga puluh enam langkah telah dilalui — dari lumpur sawah Solo, pengkhianatan, cinta, hingga meja para pemimpin dunia.', 'idle'),
      b('joko', 'Joko', 'Menatap Penonton', 'Kini tinggal satu pilihan terakhir yang akan mengunci warisan hidupku selamanya... Penonton TikTok LIVE, tentukan akhir ceritaku!', 'cheer'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Suara Tenang & Lantang', 'Biarlah sejarah mengingat bahwa seorang petani dari Solo berdiri tegak tanpa pernah menjual hati nuraninya!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tatapan Tajam ke Langit', 'Tak ada aturan yang bisa membatasi takdirku lagi... Saksikan akhir yang paling tak terduga!', 'shock'),
    ],
  },

  // =========================================================================
  // BOOMERANG CARDS
  // =========================================================================
  boomerang_bu_darmi_tv: {
    intro: [
      b('darmi', 'Bu Darmi', 'LIVE TV Nasional!!', 'IYA MBAK WARTAWAN!! Dulu anak saya demam, Mas Joko itu pelit banget — pinjam sekarung beras aja ditolak mentah-mentah!!', 'shock'),
      b('netizen', 'Netizen +62', 'Geger Se-Indonesia!', 'WADUH BUMERANG BAB 1!! TETANGGANYA SENDIRI BONGKAR AIB DI TV NASIONAL!! 😱🔥', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Live Permintaan Maaf', 'Bu Darmi, saya minta maaf tulus atas sikap kaku saya dulu. Hari ini juga saya tanggung seluruh biaya sekolah anak Ibu!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Menangis Haru di TV', 'Ya ampun Mas Joko... Ibu juga salah kebawa emosi. Maafin Ibu ya, Nak!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Membantah Keras', 'Itu cuma drama murahan yang sengaja diangkat lawan politik menjelang babak akhir!', 'shock'),
      b('darmi', 'Bu Darmi', 'Makin Murka!', 'OH DRAMA?! Ayo emak-emak Solo, keluarkan panci kalian — kita bikin tren #JokoPelit sampai ke Istana!!', 'shock'),
    ],
  },

  boomerang_dika_viral_rescue: {
    intro: [
      b('dika', 'Dika', 'Video Viral 100 Juta Views!', 'Halo kakak-kakak netizen... jangan percaya fitnah tentang Pak Joko! Lihat sepeda merah ini — gara-gara Pak Joko, Dika bisa juara olimpiade!', 'cheer'),
      b('netizen', 'Netizen +62', 'Air Mata Banjir di Chat!', '"YA ALLAH ANAK SEKOLAHNYA BELAIN PAK JOKO TULUS BANGET!! AUTO MENANGIS 😭🚲 #SepedaUntukJoko"', 'cheer'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mata Berkaca-Kaca', 'Terima kasih, Dika... Mulai hari ini kita perluas program sepeda dan beasiswa untuk seribu anak petani di seluruh negeri!', 'cheer'),
      b('dika', 'Dika', 'Melompat Bahagia', 'HOREEE!! Hidup Pak Joko!!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tersenyum Hangat', 'Terima kasih banyak, Dik. Tapi Bapak nggak mau kamu ikut terseret keributan politik — fokus belajar saja ya, Nak.', 'idle'),
      b('laras', 'Laras', 'Tersenyum Bangga', 'Kebaikan tulus yang tidak dipamerkan selalu menemukan jalannya sendiri untuk menyelamatkan kita.', 'cheer'),
    ],
  },
};
