import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

export const ACT1_DIALOGUES: Record<string, CardDialogueScript> = {
  act1_s1_warisan_bapak: {
    intro: [
      b('narrator', 'Desa Solo • Pagi Hari', 'Awal Perjalanan', 'Kabut tipis turun di lereng Gunung Lawu. Di gubuk kayu pinggir sawah, Joko membuka kotak kaleng tua warisan almarhum bapaknya.', 'idle'),
      b('karto', 'Mbah Karto', 'Sesepuh Desa Solo', 'Pagi, Ko... Hari ini sawah pusaka ini resmi di pundakmu. Sudah kamu buka buku catatan lusuh peninggalan bapakmu itu?', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Sudah, Mbah... anehnya di halaman belakang ada peta lingkar merah mengelilingi sawah desa kita. Ada tulisan "Jalur Lumbung Nasional".', 'walk'),
      b('karto', 'Mbah Karto', 'Sesepuh Desa Solo', 'Hush, pelankan suaramu! Bapakmu dulu meninggal tepat seminggu setelah menolak menjual tanah ini ke orang Jakarta...', 'shock'),
      b('karto', 'Si Mpus', 'Kucing Oren di Lumbung', 'MEONGGG!! Seekor kucing oren kurus tiba-tiba melompat dari tumpukan jerami, menggesekkan kepalanya ke kaki Joko sambil menatap lapar.', 'cheer'),
      b('karto', 'Mbah Karto', 'Sesepuh Desa Solo', 'Hehehe, itu Si Mpus! Katanya siapa yang merawatnya bakal kena takdir gila — tapi padi di petak belakang juga sudah minta cepat dipanen!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Sini, Mpus... makan ikan pindang bekalku dulu ya. Kucing kurus begini masa tega dibiarkan kelaparan.', 'cheer'),
      b('karto', 'Si Mpus', 'Kucing Oren Keramat', 'PRRRR... MEONG! Si Mpus langsung melompat naik ke pundak Joko dan kalung lonceng kecilnya berdenting nyaring!', 'cheer'),
      b('joko', 'Joko', 'Petani Solo', 'Aku juga akan simpan Buku Catatan Bapak baik-baik di saku dalam. Suatu hari aku harus tahu siapa yang mengincar tanah ini.', 'idle'),
      b('karto', 'Mbah Karto', 'Sesepuh Desa Solo', 'Bagus, Le! Simpan kalung lonceng itu baik-baik — percaya omongan Mbah, kucing ini nanti bakal bikin geger satu kota Solo!', 'cheer'),
      b('darmo', 'Kang Darmo', 'Dari Pematang Sebelah', '(Terkekeh dari jauh) Eh si Joko malah ngobrol sama kucing pagi-pagi! Tapi syukurlah, senyumnya akhirnya balik lagi setelah bapaknya wafat.', 'idle', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Maaf ya, Mpus, nanti sore aku kasih makan. Sekarang langit mendung, aku harus buru-buru panen sebelum gabah rusak kena hujan!', 'walk'),
      b('darmo', 'Kang Darmo', 'Sahabat Lama', 'Nah, ini baru semangat pejuang sawah! Sini aku bantu ikat karungnya, Ko — kalau cepat kering, besok bisa langsung kita bawa ke pasar!', 'cheer'),
      b('joko', 'Joko', 'Petani Solo', 'Makasih, Mo! Kalau panen pertama ini laku bagus, kita bisa beli bibit unggul dan nggak perlu utang ke tengkulak lagi.', 'cheer'),
      b('darmo', 'Kang Darmo', 'Sahabat Lama', 'Aamiin, Ko... jujur aku juga lagi butuh tambahan cepat buat nebus obat ibuku di klinik.', 'idle'),
      b('karto', 'Mbah Karto', 'Menatap dari Gubuk', '(Mengelus Si Mpus) Anak itu rajin dan fokus... tapi semoga ia tidak lupa menoleh saat badai besar datang dari Jakarta.', 'idle', true),
    ],
  },

  act1_s2_bu_darmi_beras: {
    intro: [
      b('darmi', 'Bu Darmi', 'Tetangga Joko di Solo', 'Mas Joko!! Mas Joko!! Ya ampun, syukurlah kamu masih di rumah belum berangkat ke sawah!', 'shock'),
      b('joko', 'Joko', 'Petani Solo', 'Eh, ada apa Bu Darmi? Kok lari-lari sampai napasnya terengah-engah begitu?', 'shock'),
      b('darmi', 'Bu Darmi', 'Tetangga Joko di Solo', 'Anak bungsuku demam tinggi semalaman, Nak... uang di laci habis buat beli obat warung, di dapur benar-benar nggak ada sebutir beras pun!', 'shock'),
      b('joko', 'Joko', 'Petani Solo', 'Aduh, kasihan banget adek... Tapi jujur, Bu, stok berasku di gudang juga pas-pasan banget buat nutup biaya pupuk minggu depan.', 'idle'),
      b('darmi', 'Bu Darmi', 'Tetangga Joko di Solo', 'Ibu cuma pinjam satu karung saja, Mas Joko... Begitu bapaknya dapat kerjaan bangunan, pasti Ibu kembalikan. Tolong ya, Nak...', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Petani Solo', 'Sudah, Bu Darmi, angkat saja sekarung ini! Nggak usah dianggap utang — yang penting adek cepat makan bubur dan sembuh!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Tetangga Joko di Solo', 'Ya Allah, Mas Joko... (menangis haru) Almarhum bapakmu pasti bangga banget lihat hatimu sebersih ini!', 'cheer'),
      b('joko', 'Joko', 'Petani Solo', 'Rezeki petani kan datang dari doa tetangga juga, Bu. Pupuk nanti bisa kucari akal lagi.', 'cheer'),
      b('darmi', 'Bu Darmi', 'Berjalan Cepat ke Gang', 'Tunggu ya, Mas! Sebentar lagi satu kampung bakal tahu betapa dermawannya Mas Joko! Doa emak-emak satu RT bersamamu!', 'cheer'),
      b('laras', 'Laras', 'Dari Teras Rumah Sebelah', '(Tersenyum lembut dari balik pagar batik) Mas Joko memang tidak pernah berubah... selalu mengorbankan dirinya demi orang lain.', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Petani Solo', 'Maaf banget, Bu Darmi... bukan saya pelit, tapi kalau uang pupuk meleset bulan ini, satu musim panen saya bisa bangkrut.', 'idle'),
      b('darmi', 'Bu Darmi', 'Tetangga Joko di Solo', 'Oh... begitu ya, Mas Joko. Iya, Ibu ngerti kok... orang yang mau jadi juragan besar memang hitungannya harus ketat.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Nanti kalau panen berikutnya lancar, saya pasti bantu, Bu...', 'idle'),
      b('darmi', 'Bu Darmi', 'Berbalik dengan Tangan Kosong', 'Nggak usah, Mas. Ibu cari pinjaman ke warung ujung saja. Maaf sudah ganggu pagi-pagi.', 'idle'),
      b('darmi', 'Bu Darmi', 'Di Depan Gang Kampung', '(Berbisik tajam ke ibu-ibu sekitar) Catat ya, Bu! Baru pegang warisan sawah sepetak aja si Joko sudah tega nolak tetangga kesusahan!', 'shock', true),
    ],
  },

  act1_s3_laras_senja: {
    intro: [
      b('narrator', 'Pematang Sawah Solo • Senja', 'Momen Hangat', 'Langit berubah jingga keunguan. Di tepi pematang sawah, Laras duduk menunggu sambil melipat sehelai kain batik Solo.', 'idle'),
      b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Capek ya hari ini, Mas Joko? Nih aku bawakan teh tubruk hangat sama selendang batik parang yang kubikin sendiri buat kamu.', 'cheer'),
      b('joko', 'Joko', 'Petani Solo', 'Wah, motifnya rapi banget, Ras! Kamu begadang ngerjain canting ini ya? Bau lilin batiknya masih hangat...', 'cheer'),
      b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Mas... tadi di pasar aku dengar bisik-bisik kalau ada bos besar dari Jakarta mau memborong semua tanah di lembah ini.', 'idle'),
      b('laras', 'Laras', 'Menatap Mata Joko', 'Jujur sama aku, Mas Joko... Kamu mau tetap bertahan menjaga sawah desa ini, atau diam-diam punya mimpi pergi mengejar kekuasaan yang lebih besar?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menggenggam Tangan Laras', 'Dengar baik-baik, Ras. Sawah ini adalah hidup kita. Aku nggak akan biarkan mafia mana pun merampas desa ini — dan aku nggak akan meninggalkanmu.', 'cheer'),
      b('laras', 'Laras', 'Wajah Bersemu Hangat', 'Mas Joko... kamu selalu bikin hatiku tenang di tengah kabar seram kayak gini.', 'cheer'),
      b('joko', 'Joko', 'Mengalungkan Selendang', 'Selendang batik ini akan selalu kubawa ke mana pun aku pergi. Jadi pengingat kalau rumahku selalu ada di Solo.', 'cheer'),
      b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Kalau begitu, aku juga janji akan selalu berdiri di sampingmu — mau saat panen raya atau saat hujan badai datang.', 'cheer'),
      b('narrator', 'Benda Pusaka Diperoleh', 'Selendang Batik Laras', 'Selendang Batik Laras kini tersimpan di slot Pusaka! Ikatan batin Joko & Laras menguat.', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menatap Cakrawala Jingga', 'Maaf, Ras... tapi selama kita cuma jadi petani kecil yang pasrah, orang-orang kota itu akan terus menginjak leher kita!', 'walk'),
      b('laras', 'Laras', 'Terkejut Pelan', 'Maksud kamu... kamu mau ikut masuk ke dunia mereka di kota, Mas?', 'shock'),
      b('joko', 'Joko', 'Mata Menyala Ambisi', 'Kalau perlu, aku akan jadi pengusaha terbesar atau pejabat paling berkuasa di negeri ini — biar aku sendiri yang mengubah aturannya!', 'walk'),
      b('laras', 'Laras', 'Menyerahkan Selendang', 'Tatapan matamu barusan bikin aku sedikit takut, Mas... Pakai selendang ini ya, supaya sejauh apa pun kamu terbang, hatimu nggak ikut berubah.', 'idle'),
      b('hendra', 'Mata-Mata Pak Hendra', 'Dari Kejauhan', '(Menelepon) Lapor Bos Hendra... petani muda bernama Joko ini ternyata punya ambisi besar. Sangat cocok untuk kita dekati.', 'idle', true),
    ],
  },

  act1_s4_preman_pasar: {
    intro: [
      b('jago', 'Bang Jago', 'Preman Pasar Solo', 'WOIII!! Rem dulu gerobakmu, bocah sawah! Enak bener masuk lapak Pasar Solo tanpa setor salam tempel ke gua!', 'shock'),
      b('joko', 'Joko', 'Petani Solo', 'Tunggu dulu, Bang! Saya kan sudah bayar karcis retribusi resmi di gerbang depan tadi!', 'shock'),
      b('jago', 'Bang Jago', 'Menepuk Karung Beras', 'Hahaha, polos amat lu! Karcis itu buat kantor dinas! Uang keamanan Rp 500 ribu ini buat "Penguasa Pasar" — alias GUA!', 'shock'),
      b('darmi', 'Bu Darmi', 'Berbisik dari Kios Sebelah', '(Bisik panik) Mas Joko, jangan dilawan! Bang Jago itu anak buah orang Jakarta — kemarin pedagang sayur sampai ditendang gerobaknya!', 'shock', true),
      b('jago', 'Bang Jago', 'Mengangkat Kayu', 'Gimana, petani? Mau setor baik-baik, atau karung gabahmu ini kutumpahin ke selokan sekarang juga?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengangkat HP Menyala', 'Tumpahin saja kalau berani, Bang! Kamera ini lagi LIVE — delapan puluh ribu orang sedang lihat muka Abang malak petani kecil!', 'shock'),
      b('jago', 'Bang Jago', 'Kaget & Panik', 'HEH?! APA-APAAN LU REKAM-REKAM?! Matiin HP itu sebelum gua banting!!', 'shock'),
      b('joko', 'Joko', 'Berteriak ke Pedagang', 'Ayo Bapak-Ibu pedagang! Jangan mau terus dipalak! Rekam semua mukanya biar langsung viral!', 'cheer'),
      b('jago', 'Bang Jago', 'Mundur Sambil Meludah', 'Sialan!! Awas lu ya, Joko!! Lu bikin malu gua di depan satu pasar — tunggu pembalasan gua malam-malam nanti!!', 'shock'),
      b('netizen', 'Netizen +62', 'Trending Lokal Solo', '"GILA NYALINYA GEDE BANGET PETANI SOLO INI!! UP TERUS BIAR POLISI TANGKAP PREMAN PASAR!! 🔥📱"', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tersenyum Santai', 'Waduh, pagi-pagi otot tegang terus nanti cepat tua, Bang. Gimana kalau kita ngopi dulu di warung Mbak Yu — saya traktir!', 'cheer'),
      b('jago', 'Bang Jago', 'Melongo Heran', 'Hah?! Lu... lu malah ngajak gua ngopi?! Nggak takut digebukin?', 'shock'),
      b('joko', 'Joko', 'Menepuk Bahu Bang Jago', 'Ngapain berantem sesama wong cilik, Bang? Ini dua karung beras buat Abang sama anak buah — tapi lapak saya sama pedagang sini dijaga aman ya!', 'cheer'),
      b('jago', 'Bang Jago', 'Tertawa Keras', 'HAHAHA! Baru seumur hidup ada petani berani ngerangkul gua! Deal, Ko! Mulai hari ini siapa sentuh lapakmu berurusan sama Bang Jago!', 'cheer'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', '(Memotret dari sudut pasar) Menarik sekali... anak petani ini punya insting politik jalanan yang tajam. Tapi apa ini tidak berbahaya nanti?', 'idle', true),
    ],
  },

  act1_s5_hendra_modal: {
    intro: [
      b('narrator', 'Pasar Solo • Sore Hari', 'Tamu dari Ibu Kota', 'Sebuah sedan hitam mengkilap berhenti tepat di depan gudang kecil Joko. Seorang pria berkacamata emas turun dengan senyum ramah.', 'idle'),
      b('hendra', 'Pak Hendra', 'Tengkulak & Investor Jakarta', 'Selamat sore, Mas Joko. Perkenalkan, saya Hendra. Namamu cepat sekali terdengar sampai mejaku di Jakarta.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Pak Hendra... bukannya perusahaan Bapak yang minggu ini memborong gabah murah dan bikin petani desa kami merugi?', 'shock'),
      b('hendra', 'Pak Hendra', 'Membuka Koper Kulit', 'Haha, bisnis memang begitu, Nak — yang kuat memakan yang lambat. Lihat isi koper ini: Rp 200 juta tunai, tanpa agunan.', 'idle'),
      b('hendra', 'Pak Hendra', 'Menatap Tajam', 'Ambil modal ini, jadilah mitra mudaku di Solo — syaratnya cuma satu: seluruh hasil panen desamu harus lewat pintuku. Bagaimana?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menghela Napas Panjang', 'Baik, Pak Hendra. Saya butuh modal cepat supaya petani di sini punya alat modern. Saya terima kerja sama ini.', 'walk'),
      b('hendra', 'Pak Hendra', 'Menjabat Tangan Erat', 'Keputusan paling cerdas yang pernah kamu buat, Joko! Besok truk-trukku mulai masuk ke gudangmu.', 'idle'),
      b('joko', 'Joko', 'Dalam Hati', 'Semoga aku tidak salah melangkah... aku hanya meminjam tangga mereka untuk naik lebih tinggi.', 'idle'),
      b('darmo', 'Kang Darmo', 'Mengintip dari Balik Karung', '(Rahang mengeras) Enak bener Joko... baru kemarin kita makan nasi bungkus bareng, sekarang dia sudah salaman koper ratusan juta sama bos Jakarta...', 'shock', true),
      b('sari', 'Mbak Sari', 'Di Seberang Jalan', '(Menjepret kamera) Klik! Bukti pertama aliran dana Pak Hendra ke Joko. Aku harus terus mengawasi anak ini.', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menutup Koper Pak Hendra', 'Tutup lagi koper Bapak! Kami petani Solo lebih baik patungan seribu-dua ribu bikin koperasi mandiri daripada menjual nasib desa ke kartel!', 'cheer'),
      b('hendra', 'Pak Hendra', 'Senyumnya Hilang Seketika', 'Menarik... Persis seperti jawaban keras kepala almarhum bapakmu dulu sebelum tanahnya bermasalah.', 'shock'),
      b('joko', 'Joko', 'Kaget', 'Tunggu!! Apa maksud Bapak menyebut almarhum bapak saya barusan?!', 'shock'),
      b('hendra', 'Pak Hendra', 'Masuk ke Mobil Hitam', 'Tidak ada apa-apa, Nak. Selamat berjuang dengan koperasi kecilmu... kita lihat siapa di sekelilingmu yang benar-benar setia saat lapar.', 'shock'),
      b('sari', 'Mbak Sari', 'Menghampiri Joko', 'Hebat, Mas Joko! Ayahku dulu juga korban mafia tanah Pak Hendra. Mulai hari ini, kalau kamu butuh media, aku ada di pihakmu!', 'cheer', true),
    ],
  },

  act1_s6_dilema_darmo_klimaks: {
    intro: [
      b('darmo', 'Kang Darmo', 'Berlari Panik di Senja Solo', 'KO!! JOKO!! TOLONG AKU, KO!! Ibuku barusan pingsan muntah darah di rumah, sekarang di IGD!', 'shock'),
      b('joko', 'Joko', 'Menangkap Bahu Darmo', 'Astaga, Mo!! Tenang dulu, napas! Dokter bilang gimana?! Aku antar ke rumah sakit sekarang!', 'shock'),
      b('darmo', 'Kang Darmo', 'Air Mata Bercucuran', 'Dokter minta uang muka operasi Rp 50 juta MALAM INI JUGA, Ko! Kalau nggak dibayar sebelum jam 10, ibuku nggak bisa dioperasi!!', 'shock'),
      b('joko', 'Joko', 'Memeriksa Dompet & Buku Kas', 'Ya Tuhan... uang pribadiku nggak sampai seperlimanya, Mo! Satu-satunya uang Rp 50 juta di rumah ini cuma uang kas koperasi patungan 40 petani!', 'shock'),
      b('darmo', 'Kang Darmo', 'Berlutut Memegang Kaki Joko', 'Pinjami aku dari kas itu malam ini, Ko!! Aku mohon! Karena tadi di parkiran RS... Pak Hendra sudah menawariku Rp 50 juta tunai asal aku serahkan salinan Sertifikat Sawahmu!!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Tangan Gemetar Membuka Kotak Kas', 'Jangan pernah sentuh uang setan Pak Hendra, Mo! Ambil Rp 50 juta dari kotak kas ini SEKARANG — lari ke rumah sakit, selamatkan ibumu!!', 'shock'),
      b('darmo', 'Kang Darmo', 'Menangis Tersedu-Sedu', 'Joko... padahal aku hampir menjual tanah warisan bapakmu... tapi kamu masih menyelamatkan ibuku?!', 'cheer'),
      b('joko', 'Joko', 'Memeluk Sahabatnya', 'Uang bisa kita cari lagi mati-matian sebelum rapat audit warga bulan depan! Nyawa ibumu cuma satu, cepat berangkat!', 'cheer'),
      b('darmo', 'Kang Darmo', 'Bersumpah di Hadapan Senja', 'Utang nyawa ini akan kubayar sampai mati, Ko! Aku nggak akan pernah mengkhianatimu lagi seumur hidup!', 'cheer'),
      b('sari', 'Mbak Sari', 'Dari Balik Tiang Listrik', '(Mencatat tajam) Rp 50 juta uang kas koperasi warga diambil tanpa kuitansi di malam hari... Joko, niat baikmu bisa jadi peluru KPK nanti.', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menutup Kotak Kas dengan Berat', 'Maafkan aku, Mo... uang di kotak ini keringat empat puluh keluarga miskin. Aku nggak boleh mencuri amanah warga, bahkan demi sahabatku sendiri.', 'idle'),
      b('darmo', 'Kang Darmo', 'Matanya Membelalak Tak Percaya', 'Mencuri?! Jadi buat kamu... aturan di buku kas lebih berharga daripada nyawa ibuku yang sedang sekarat di IGD?!', 'shock'),
      b('joko', 'Joko', 'Suara Bergetar', 'Kita cari pinjaman ke tetangga sama-sama, Mo! Aku jual motorku besok pagi—', 'shock'),
      b('darmo', 'Kang Darmo', 'Menepis Tangan Joko Keras', 'TERLAMBAT, KO!! Besok pagi ibuku sudah nggak ada!! Simpan terus gelar "orang suci"-mu itu!', 'shock'),
      b('darmo', 'Kang Darmo', 'Berlari ke Mobil Pak Hendra', 'Jangan salahkan aku kalau mulai malam ini Sertifikat Sawah Pusakamu berpindah tangan!!', 'shock'),
    ],
  },
};
