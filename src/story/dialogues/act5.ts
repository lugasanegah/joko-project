import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

export const ACT5_DIALOGUES: Record<string, CardDialogueScript> = {
  act5_s25_skandal_kpk_sari: {
    intro: [
      b('narrator', 'Gedung Parlemen • Malam Hari', 'Kilatan Kamera & Sirene', 'Lampu biru-merah sirene KPK berputar di halaman gedung! Puluhan wartawan berlarian mengepung pintu keluar saat Joko melangkah keluar.', 'shock'),
      b('slamet', 'Pak Slamet', 'Berteriak di Depan Kamera TV', 'SAYA CUMA KORBAN, PAK PENYIDIK!! Semua anggaran proyek pangan itu atas perintah Bos Joko — periksa rekeningnya sekarang juga!!', 'shock'),
      b('joko', 'Joko', 'Terkejut oleh Fitnah', 'Pak Slamet?! Bapak yang dari dulu minta uang pelicin dan main proyek fiktif — sekarang Bapak melempar semuanya ke pundak saya?!', 'shock'),
      b('sari', 'Mbak Sari', 'Menghadang Tepat di Depanmu', 'Joko, berhenti! Seluruh Indonesia sedang menonton live! Aku tahu sebagian ceritanya — sekarang tunjukkan padaku siapa dirimu sebenarnya!', 'shock'),
      b('sari', 'Mbak Sari', 'Mengangkat Mikrofon Pers', 'Mau membuka seluruh rekening & barang bukti live di depan penyidik sekarang, atau menelepon Bu Retno untuk menutup kasus ini diam-diam?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menyerahkan Ponsel & Buku Rekening', 'Silakan audit setiap rupiah kekayaan saya di depan kamera! Dan Pak Penyidik — tolong putar Flashdisk rekaman asli suara Pak Slamet ini!', 'cheer'),
      b('slamet', 'Pak Slamet', 'Lutut Langsung Lemas', 'L-LHO?! REKAMAN SUARA SAYA DI KANTOR PEMDA DULU MASIH DISIMPAN?! T-TIDAK, ITU BUKAN SUARA SAYA—!!', 'shock'),
      b('sari', 'Mbak Sari', 'Menyorot Wajah Pak Slamet Live', 'Seluruh Indonesia mendengar sendiri siapa biang kerok korupsinya! Kerja bagus, Joko — kamu membuktikan dirimu berani diuji!', 'cheer'),
      b('narrator', 'Breaking News!', 'Pak Slamet Diborgol!', 'Penyidik KPK langsung mengalihkan borgol ke tangan Pak Slamet. (Catatan: jika jejak suapmu di bab lalu terlalu banyak, bayangan KPK masih mengintai di akhir!)', 'cheer'),
      b('netizen', 'Netizen +62', 'Sorak Sorai di Media Sosial', '"PLOT TWIST TERKEREN!! PAK SLAMET SENJATA MAKAN TUAN!! #BersihkanKorupsi 🚔🔥"', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Berbisik di Telepon Belakang Panggung', 'Bu Retno, tolong redam siaran malam ini lewat koneksi redaksi! Dan kirim dana darurat supaya Pak Slamet mencabut ucapannya besok pagi!', 'walk'),
      b('slamet', 'Pak Slamet', 'Tersenyum Licik Setelah Menerima SMS', 'Eh... maaf teman-teman wartawan, tadi saya salah sebut nama karena kecapekan... hehehe, Mas Joko orang baik kok!', 'idle'),
      b('sari', 'Mbak Sari', 'Menatapmu dengan Mata Kecewa Berat', 'Hebat sekali caramu membungkam berita dalam sepuluh menit, Joko... Sekarang aku yakin 100% kamu sudah jadi bagian dari mereka.', 'shock'),
      b('joko', 'Joko', 'Menghindari Tatapan Sari', 'Aku tidak punya pilihan, Sari — kalau aku jatuh malam ini, Pak Hendra yang akan menguasai negeri ini.', 'idle'),
      b('sari', 'Mbak Sari', 'Mengantongi Bukti Cadangan', '(Berbisik dingin) Nikmati malam tenangmu, Joko. Begitu bukti cadanganku lengkap, rompi oranye itu tetap akan menunggumu di garis akhir.', 'shock', true),
    ],
  },

  act5_s26_demo_mahasiswa_raka: {
    intro: [
      b('narrator', 'Jalan Raya Parlemen • Senja', 'Gelombang Almamater', 'Suara ribuan langkah kaki dan nyanyian perjuangan menggema di jalan protokol! Sepuluh ribu mahasiswa mengepung pagar besi parlemen!', 'shock'),
      b('raka', 'Raka (Ketua BEM)', 'Berdiri di Atas Mobil Komando', 'KAWAN-KAWAN!! Harga pangan dipermainkan kartel, rakyat kecil tercekik, dan para elit cuma sibuk bagi-bagi kursi!!', 'shock'),
      b('joko', 'Joko', 'Melihat Lautan Massa dari Balkon', 'Komandan pengamanan bilang pagar depan hampir jebol... Mereka menunggu perintahku apakah harus menembakkan gas air mata atau tidak.', 'shock'),
      b('raka', 'Raka (Ketua BEM)', 'Mengarahkan Megafon ke Arahmu', 'JOKO!! ANAK PETANI SOLO!! Kalau kamu masih punya hati nurani, turun ke jalan dan tanda tangani Pakta Rakyat di depan sepuluh ribu mahasiswa sekarang!!', 'shock'),
      b('hendra', 'Pak Hendra', 'Menelepon dari Ruang Aman', '(Di telepon) Jangan bodoh, Joko! Kalau kamu tunduk pada demonstran hari ini, semua investor besar akan kabur besok pagi!', 'shock', true),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Membuka Gerbang & Berjalan Sendirian', 'Jangan ada satu pun aparat yang menembak! Buka gerbangnya — saya mau naik ke mobil komando bersama Raka sekarang juga!', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Menarik Tangan Joko Naik ke Mobil', 'LIHAT KAWAN-KAWAN!! Dia benar-benar turun menemui kita tanpa pengawal!! Ini Pakta Kedaulatan Pangan Rakyat!', 'cheer'),
      b('joko', 'Joko', 'Menandatangani Pakta di Hadapan Massa', 'Saya Joko, anak petani Solo, bersumpah di depan mahasiswa dan langit sore ini: Kartel Pangan akan kita bubarkan sampai ke akar-akarnya!', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Sorak Massa Menggema', 'HIDUP RAKYAT!! HIDUP PETANI!! Mulai malam ini, seluruh kampus di Indonesia berdiri di belakang Joko!!', 'cheer'),
      b('hendra', 'Pak Hendra', 'Menutup Telepon dengan Tangan Gemetar', 'Sialan... kekuatan jalanan dan rakyat kini menyatu di tangannya. Posisi kami benar-benar terancam!', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menutup Tirai Balkon', 'Komandan, stabilitas ekonomi nasional tidak boleh disandera kerusuhan. Tahan pagar dan bubarkan massa dengan barikade.', 'idle'),
      b('narrator', 'Asap Gas Air Mata', 'Bentrok di Senja Hari', 'Suara letupan terdengar di gerbang depan. Mahasiswa berlarian sambil menutup mata dengan pasta gigi dan air mineral.', 'shock'),
      b('raka', 'Raka (Ketua BEM)', 'Batuk di Tengah Asap Sambil Berteriak', 'PENGKHIANAT RAKYAT!! Dulu kamu mengaku petani kecil — sekarang kamu menembaki suara rakyatmu sendiri!!', 'shock'),
      b('netizen', 'Netizen +62', 'Video Bentrok Viral!', '"HATI HANCUR LIHAT VIDEO INI... JOKO SUDAH LUPA ASAL-USULNYA!! #TolakPenguasaTuli"', 'shock', true),
      b('joko', 'Joko', 'Menatap Tangannya Sendiri', 'Jalan kembali sunyi... tapi untuk pertama kalinya, keheningan itu terasa sangat mengerikan.', 'shock'),
    ],
  },

  act5_s27_boomerang_dika_atau_darmi: {
    intro: [
      b('narrator', 'Jakarta • Pagi Hari', 'Panggilan dari Kampung Halaman', 'Di tengah jadwal padat dan perang berita ibu kota, layar ponsel Joko menyala menampilkan panggilan video dari Balai Desa Solo.', 'idle'),
      b('dika', 'Dika', 'Melambai di Depan Kamera HP', 'Halo Pak Joko!! Di TV Jakarta beritanya seram-seram banget... tapi di sini Dika, Bu Darmi, dan semua petani lagi doa bersama buat Bapak!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Menyembul ke Layar', 'Pulang sebentar dong, Mas Joko! Sehari saja makan nasi liwet di kampung biar pikiranmu adem dan warga nggak merasa ditinggal!', 'idle'),
      b('retno', 'Bu Retno', 'Mengetuk Jam Tangan Emas', 'Jangan buang waktu ke kampung, Joko! Malam ini 20 konglomerat terbesar berkumpul di ballroom hotel — satu malam di sana menentukan dana logistik kita!', 'idle'),
      b('joko', 'Joko', 'Menatap Layar HP & Undangan Ballroom', 'Dua dunia memanggil di hari yang sama: akar kampung halamanku di Solo, atau ruang penuh uang & kekuasaan di Jakarta...', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Memesan Tiket Kereta Sore', 'Maaf, Bu Retno, batalkan jamuan hotel malam ini! Aku pulang ke Solo — semua kekuatanku lahir dari doa orang-orang di kampung itu!', 'cheer'),
      b('dika', 'Dika', 'Berlari Memeluk Joko di Stasiun', 'PAK JOKOOO!! Dika tahu Bapak pasti pulang!! Ayo lihat, perpustakaan dan sawah kita sekarang makin hijau!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Menyajikan Nasi Liwet Hangat', 'Makan yang banyak, Mas! Biar kuat menghadapi orang-orang licik di Jakarta sana!', 'cheer'),
      b('netizen', 'Netizen +62', 'Foto Joko di Kereta Ekonomi Viral!', '"BATALKAN JAMUAN KONGLOMERAT DEMI PULANG MAKAN NASI LIWET SAMA WARGA DESA!! AUTO NANGIS 😭🌾"', 'cheer', true),
      b('joko', 'Joko', 'Tersenyum Damai', 'Ternyata pulang sehari ke Solo jauh lebih menguatkan daripada seratus rapat di gedung kaca.', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Merapikan Dasi di Depan Cermin', 'Maaf ya, Dik, Bu Darmi... Bapak benar-benar harus menghadiri pertemuan strategis malam ini di Jakarta. Nanti kalau semua sudah menang, Bapak pulang lama.', 'walk'),
      b('dika', 'Dika', 'Tersenyum Kecil Meski Kecewa', 'Iya, Pak... nggak apa-apa kok. Semangat terus ya, Pak Joko...', 'idle'),
      b('retno', 'Bu Retno', 'Mengajak Masuk Ballroom Mewah', 'Keputusan profesional, Joko! Lihat — dua puluh taipan terbesar sudah berdiri menyambutmu. Dana kampanye dan ekspansi malam ini aman 100%!', 'cheer'),
      b('joko', 'Joko', 'Mengangkat Gelas di Ballroom', 'Modal raksasa kini di tangan... tapi entah kenapa, ruang mewah ini terasa begitu dingin.', 'idle'),
      b('darmi', 'Bu Darmi', 'Mematikan Panggilan Video', '(Menghela napas) Nasi liwetnya sudah dingin, Dik... kayaknya Mas Joko kita sekarang sudah jadi milik Jakarta.', 'idle', true),
    ],
  },

  act5_s28_tawaran_capres_atau_konglomerat: {
    intro: [
      b('narrator', 'Gedung Parlemen • Malam Penentuan', 'Puncak Ambisi', 'Ruang rapat utama penuh dengan pimpinan partai dan tokoh nasional. Di layar raksasa, grafik survei nama JOKO melonjak menembus puncak tertinggi!', 'cheer'),
      b('retno', 'Bu Retno', 'Berdiri Membuka Map Merah-Putih', 'Selamat malam, Joko. Sejarah tidak pernah datang dua kali. Elektabilitasmu barusan menyalip semua jenderal, gubernur, dan politisi kawakan!', 'cheer'),
      b('joko', 'Joko', 'Jantung Berdegup Kencang', 'Bu Retno... jangan bilang map merah-putih di tangan Ibu itu adalah...', 'shock'),
      b('retno', 'Bu Retno', 'Menyodorkan Tiket Resmi Pilpres', 'Benar! Koalisi besar resmi meminangmu maju sebagai CALON PRESIDEN REPUBLIK INDONESIA! Dari pematang sawah Solo langsung menuju Istana Merdeka!', 'cheer'),
      b('laras', 'Suara Hati / Laras', 'Di Ingatan Joko', 'Mas... kalau kamu ambil kursi Presiden, seluruh hidup kita akan jadi milik negara. Tapi kalau kamu tolak, kamu bisa tetap bebas membangun kerajaan pangan sendiri...', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengenakan Peci Hitam dengan Mantap', 'Bismillahirrahmanirrahim! Anak petani dari Solo tidak akan lari dari panggilan sejarah! Saya terima amanah ini — kita menuju Istana Merdeka!', 'cheer'),
      b('retno', 'Bu Retno', 'Bertepuk Tangan Riuh', 'DEKLARASI RESMI!! Sematkan Pin Garuda di jasnya — malam ini negeri ini menyambut calon pemimpin baru!', 'cheer'),
      b('netizen', 'Netizen +62', 'Server Media Sosial Sempat Down!', '"MERINDING DISKO!! DARI CAPING BAMBU KE PECI CALON PRESIDEN!! KAWAL TERUS JOKO SAMPAI ISTANA!! 🇮🇩🔥"', 'cheer'),
      b('darmo', 'Kang Darmo', 'Menatap TV dengan Mata Basah', 'Siapa sangka, Ko... bocah yang dulu bareng aku cari belut di sawah Solo sekarang maju jadi Calon Presiden...', 'cheer', true),
      b('narrator', 'Evolusi Puncak + Pusaka!', 'JOKO: CALON PRESIDEN RI + PIN GARUDA', 'Pin Garuda kini tersemat! Panggung diplomasi dunia dan ujian Istana Merdeka menanti di Bab 6!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menutup Map Merah-Putih Pelan', 'Terima kasih atas kehormatan sebesar ini, Bu Retno. Tapi saya memilih menolak tiket Capres — saya tidak ingin tangan saya diikat transaksi partai.', 'walk'),
      b('retno', 'Bu Retno', 'Tertegun Tak Percaya', 'Kamu... menolak kursi paling berkuasa di Republik ini?! Kamu yakin tidak akan menyesal, Joko?!', 'shock'),
      b('joko', 'Joko', 'Tersenyum Tenang', 'Untuk menyejahterakan rakyat, tidak semua orang harus duduk di Istana. Saya akan menguasai jalur pangan nasional sebagai pengusaha mandiri!', 'cheer'),
      b('laras', 'Laras', 'Bernapas Lega', 'Kamu tetap bebas, Mas... kita tidak perlu hidup di bawah bayang-bayang intrik partai Jakarta!', 'cheer'),
      b('retno', 'Bu Retno', 'Menatap Punggung Joko Tajam', '(Berbisik dingin) Menolak tahta artinya siap berhadapan dengan penguasa berikutnya. Kita lihat seberapa kuat kerajaan bisnismu.', 'shock', true),
    ],
  },

  act5_s29_kontak_global_awal: {
    intro: [
      b('narrator', 'Ruang Diplomasi Internasional • Malam', 'Panggung Asia', 'Keberhasilan lumbung pangan Solo menarik perhatian negara adidaya! Sebuah saluran video terenkripsi langsung tersambung dari Beijing!', 'idle'),
      b('xi', 'Presiden Xi (Tiongkok)', 'Layar Diplomasi Beijing', 'Salam hangat dari Beijing, Tuan Joko. Dunia sedang memantau kebangkitan pertanian modern yang Anda pimpin di Jawa.', 'idle'),
      b('joko', 'Joko', 'Menyambut Sopan', 'Suatu kehormatan, Yang Mulia Presiden Xi. Kami hanya berusaha memastikan rakyat kami tidak kelaparan.', 'idle'),
      b('xi', 'Presiden Xi (Tiongkok)', 'Menampilkan Cetak Biru Raksasa', 'Kami menawarkan paket mega-infrastruktur triliunan rupiah: Kereta Cepat Lumbung Pangan langsung dari Solo ke pelabuhan ekspor — cair dalam 30 hari!', 'idle'),
      b('raka', 'Raka (Ketua BEM)', 'Mengirim Pesan Peringatan', '(Pesan masuk) Hati-hati, Bang Joko! Pinjaman raksasa memang bikin ekonomi ngebut, tapi kalau syaratnya mengikat aset negara, kedaulatan kita bisa tergadai!', 'shock', true),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menandatangani Nota Kesepahaman', 'Indonesia terbuka untuk kemajuan teknologi! Kita ambil kerja sama mega-proyek ini — dengan syarat mutlak pekerja dan petani lokal jadi tuan rumah!', 'walk'),
      b('xi', 'Presiden Xi (Tiongkok)', 'Tersenyum Diplomatis', 'Keputusan visioner, Tuan Joko. Dalam satu tahun, hasil panen Solo akan tiba di pasar Asia tiga kali lebih cepat!', 'cheer'),
      b('joko', 'Joko', 'Melihat Grafik Ekonomi Meroket', 'Kas pembangunan langsung melimpah ruah... tapi aku tahu langkah ini pasti memancing reaksi dari negara Barat.', 'walk'),
      b('trump', 'Presiden Trump (AS)', 'Dari Gedung Putih', '(Cuitan panas tengah malam) "Joko membuat deal kereta cepat dengan Beijing? Sangat menarik... Siap-siap terima telepon dariku soal tarif besok pagi!"', 'shock', true),
      b('raka', 'Raka (Ketua BEM)', 'Mencatat dengan Kritis', 'Kami akan mengawasi setiap pasal kontrak utang ini agar tidak membebani rakyat kecil!', 'idle', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menangkupkan Tangan dengan Hormat', 'Terima kasih atas tawaran megahnya, Yang Mulia. Namun Indonesia memilih membangun jalur pangan ini dengan modal dan keringat anak bangsa sendiri.', 'cheer'),
      b('xi', 'Presiden Xi (Tiongkok)', 'Mengangguk Tenang', 'Pemimpin yang berprinsip selalu patut dihormati. Pintu perdagangan Tiongkok tetap terbuka bagi beras Solo kapan pun Anda siap.', 'idle'),
      b('raka', 'Raka (Ketua BEM)', 'Bersorak di Media Sosial', 'INI BARU JIWA BERDIKARI!! Menolak jebakan utang raksasa demi kedaulatan generasi depan!! 🇮🇩', 'cheer'),
      b('joko', 'Joko', 'Menatap Peta Nusantara', 'Memang jalannya lebih berat dan kas lebih ketat... tapi tidak ada negara mana pun yang bisa mendikte tanah ini!', 'cheer'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Media internasional memuji ketenangan diplomasi anak petani Solo di hadapan raksasa ekonomi Asia!', 'cheer', true),
    ],
  },

  act5_s30_debat_nasional: {
    intro: [
      b('narrator', 'Studio Debat TV Nasional • Prime Time', '150 Juta Mata Menonton', 'Lampu sorot biru-emas menyala terang! Seluruh Indonesia — dari warung kopi di Solo sampai gedung pencakar langit — terpaku pada layar kaca!', 'cheer'),
      b('netizen', 'Moderator & Lawan Debat', 'Sindiran Pedas Live TV', 'Lawan debatmu tersenyum meremehkan: "Hadirin, mana mungkin seorang petani kampung bau lumpur sanggup mengatur ekonomi global?! Jangan bikin negara ini jadi bahan tertawaan!"', 'shock'),
      b('joko', 'Joko', 'Memegang Podium Erat', 'Satu studio mendadak hening... Di layar sebelah, grafik komentar Netizen +62 meledak menunggu satu balasan dariku!', 'shock'),
      b('dika', 'Dika & Bu Darmi', 'Menonton di TV Kampung Solo', '(Berteriak depan TV) "BALAS PAK JOKO!! TUNJUKKAN KALAU ANAK PETANI NGGAK BISA DIREMEHKAN!!"', 'cheer', true),
      b('netizen', 'Netizen +62', 'Live Chat 1 Juta Orang', '"SAATNYA SKAKMAT!! MAU BALAS ELEGAN BIKIN MERINDING, ATAU ROASTING KOCAK BIKIN DIA KENA MENTAL?!"', 'cheer'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menatap Lurus ke Kamera Utama', 'Bapak menertawakan bau lumpur di kaki saya? Justru lumpur di kaki para petanilah yang membuat piring makan Bapak penuh setiap malam!', 'cheer'),
      b('joko', 'Joko', 'Suara Menggelegar di Studio', 'Lebih baik tangan saya kotor karena menanam padi untuk rakyat, daripada tangan bersih tapi penuh tanda tangan mafia pangan!', 'cheer'),
      b('narrator', 'STANDING OVATION!!', 'Studio Bergemuruh!', 'Seluruh penonton studio berdiri bertepuk tangan selama satu menit penuh! Wajah lawan debatmu membeku tanpa kata!', 'cheer'),
      b('netizen', 'Netizen +62', 'Trending #1 Se-Asia Tenggara!', '"MERINDING SAMPAI UJUNG RAMBUT!! KALIMAT PALING TELAK SEPANJANG SEJARAH DEBAT!! 🇮🇩😭🔥"', 'cheer'),
      b('dika', 'Dika', 'Melompat di Depan TV Desa', 'YEEESSS!! ITU PAK JOKO KITA, BU DARMI!! SELURUH INDONESIA BERTEPUK TANGAN!!', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tersenyum Jahil Sambil Miringkan Kepala', 'Wah, lucu juga Bapak ngejek petani bau lumpur... Padahal sepuluh menit lalu di ruang rias, Bapak habis nambah dua piring nasi uduk dari beras Solo saya lho! Hahaha!', 'cheer'),
      b('narrator', 'STUDIO MELEDAK DALAM TAWA!', 'Momen Paling Chaotic!', 'Kamera langsung menyorot piring kosong di belakang panggung dan wajah lawanmu yang mendadak merah padam kayak kepiting rebus!', 'cheer'),
      b('netizen', 'Netizen +62', '200 Juta Views dalam Semalam!', '"WKWKWKWK LAWANNYA LANGSUNG KENA MENTAL DI LIVE TV!! FIX INI DEBAT PALING GOKIL SEPANJANG SEJARAH!! 😂🔥"', 'cheer'),
      b('karto', 'Mbah Karto', 'Tertawa Terpingkal-pingkal di Solo', 'Hahaha! Si Mpus aja sampai guling-guling nonton debatmu, Ko!!', 'cheer', true),
      b('retno', 'Bu Retno', 'Menggeleng Sambil Tersenyum', 'Gila... benar-benar di luar pakem politik, tapi survei kita barusan melompat 25% hanya karena satu lelucon nasi uduk!', 'cheer', true),
    ],
  },

  // =========================================================================
  // BOOMERANG CARDS
  // =========================================================================
  boomerang_bu_darmi_tv: {
    intro: [
      b('narrator', 'BREAKING NEWS • BUMERANG BAB 1!', 'Wawancara TV Nasional', 'Di tengah masa paling genting di Jakarta, sebuah stasiun TV swasta menayangkan wawancara eksklusif dari gang kampung Solo!', 'shock'),
      b('darmi', 'Bu Darmi', 'Menangis di Depan Kamera TV', 'IYA MBAK WARTAWAN!! Orang Jakarta cuma lihat senyumnya di baliho! Dulu waktu anak saya demam tinggi, pinjam sekarung beras aja Mas Joko tega nolak mentah-mentah!!', 'shock'),
      b('netizen', 'Netizen +62', 'Lini Masa Langsung Panas!', '"WADUH TETANGGANYA SENDIRI BONGKAR AIB DI TV?! ASLINYA PELIT DONG?! 😱🔥 #JokoPelit"', 'shock'),
      b('joko', 'Joko', 'Tertegun Menatap Layar TV', 'Ya ampun... kejadian hari kedua di desa dulu waktu modal pupukku mepet... sekarang kembali menghantamku di panggung nasional!', 'shock'),
      b('sari', 'Mbak Sari', 'Menelepon Cepat', 'Satu Indonesia menunggu jawabanmu, Joko! Mau minta maaf tulus langsung ke Bu Darmi, atau bantah keras sebagai drama lawan politik?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Masuk Sambungan Telepon Live TV', 'Bu Darmi, saya sedang menonton. Saya tidak akan membela diri — saya minta maaf sebesar-besarnya atas sikap kaku saya dulu waktu Ibu kesulitan.', 'idle'),
      b('joko', 'Joko', 'Tulus di Depan Jutaan Penonton', 'Sebagai penebus salah saya, mulai hari ini biaya sekolah anak Ibu sampai lulus saya tanggung pribadi — tanpa perlu kamera.', 'cheer'),
      b('darmi', 'Bu Darmi', 'Menangis Haru di Layar TV', 'Ya Allah, Mas Joko... Ibu juga salah terbawa emosi diajak orang TV tadi... Maafkan mulut Ibu ya, Nak! Kamu tetap anak baik kampung kita!', 'cheer'),
      b('netizen', 'Netizen +62', 'Hati Netizen Langsung Luluh!', '"JARANG BANGET ADA TOKOH MAU AKUI SALAH & MINTA MAAF TULUS LIVE TV!! RESPECT 1000%!! 😭❤️"', 'cheer'),
      b('laras', 'Laras', 'Tersenyum Bangga', 'Kejujuran dan kerendahan hati selalu lebih kuat daripada seribu pembelaan, Mas.', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Konferensi Pers Keras', 'Saya bantah keras! Wawancara itu jelas drama murahan yang dibayar lawan politik menjelang babak penentuan!', 'shock'),
      b('darmi', 'Bu Darmi', 'Meledak Emosi di Gang Solo', 'OH DRAMA MURAHAN?! Dibayar lawan politik?! Ibu nggak terima sepeser pun! Ayo emak-emak Solo, keluarkan panci kalian!!', 'shock'),
      b('netizen', 'Netizen +62', 'Gelombang Cancel Culture!', '"UDAH PELIT, MALAH NUDUH TETANGGA SENDIRI DIBAYAR!! PARAH BANGET!! #BoikotJoko #EmakEmakSolo"', 'shock'),
      b('raka', 'Raka (Ketua BEM)', 'Menggeleng Kecewa', 'Salah langkah besar, Bang Joko... Melawan emak-emak kampung sendiri itu bunuh diri politik!', 'shock', true),
      b('hendra', 'Pak Hendra', 'Tertawa Terbahak-bahak', 'Hahaha! Bahkan tanpa uangku, Joko berhasil menghancurkan citranya sendiri!', 'shock', true),
    ],
  },

  boomerang_dika_viral_rescue: {
    intro: [
      b('narrator', 'KEAJAIBAN VIRAL • BUMERANG BAB 3!', 'Video 100 Juta Views', 'Di saat serangan fitnah buzzer paling ganas menghantam Joko, sebuah video sederhana yang direkam pakai HP retak dari desa Solo mendadak meledak!', 'cheer'),
      b('dika', 'Dika', 'Mengayuh Sepeda Merah di Sawah', 'Halo kakak-kakak netizen se-Indonesia... nama aku Dika. Aku nggak ngerti politik Jakarta, tapi aku cuma mau bilang Pak Joko bukan orang jahat!', 'cheer'),
      b('dika', 'Dika', 'Menunjukkan Piala Olimpiade', 'Lihat sepeda merah ini! Tanpa Pak Joko dan perpustakaan desa yang Bapak bangun tanpa potongan, anak yatim kayak Dika nggak mungkin bisa juara kabupaten!', 'cheer'),
      b('netizen', 'Netizen +62', 'Air Mata Banjir di Kolom Komentar!', '"SIAPA YANG NARUH BAWANG DI SINI?! 😭🚲 ANAK SEKOLAHNYA TULUS BANGET BELAIN PAK JOKO!! #SepedaUntukJoko #100JutaViews"', 'cheer'),
      b('sari', 'Mbak Sari', 'Menghubungi Joko dengan Senyum', 'Kebaikanmu di Bab 3 baru saja menyelamatkan hidupmu, Joko! Mau sekalian umumkan beasiswa 1.000 anak petani, atau lindungi Dika dari sorotan politik?', 'cheer'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mata Berkaca-Kaca', 'Terima kasih banyak, Dika... Kamu baru saja mengingatkan Bapak kenapa Bapak berjuang sejauh ini.', 'cheer'),
      b('joko', 'Joko', 'Pengumuman Nasional', 'Hari ini saya umumkan Gerakan Sepeda & Beasiswa untuk 1.000 anak petani berprestasi di seluruh Indonesia!', 'cheer'),
      b('dika', 'Dika', 'Melompat Kegirangan di Sekolah', 'HOREEE!! Teman-teman di seluruh desa sekarang bisa sekolah tinggi semua!! Hidup Pak Joko!!', 'cheer'),
      b('netizen', 'Netizen +62', 'Fitnah Buzzer Musnah Total!', '"SELURUH BUZZER PAK HENDRA RESMI RATA TANAH DIKALAHKAN SATU SEPEDA MERAH!! 🔥🚲❤️"', 'cheer'),
      b('laras', 'Laras', 'Memeluk Joko', 'Apa yang kamu tanam dengan cinta, pasti akan kembali menyelamatkanmu saat badai terbesar datang, Mas.', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menulis Pesan Singkat Penuh Hormat', 'Terima kasih banyak dari lubuk hati terdalam, Dika. Tapi saya mohon kepada seluruh media: jangan seret anak kecil ke dalam panasnya politik orang dewasa.', 'idle'),
      b('joko', 'Joko', 'Tegas pada Wartawan', 'Biarkan Dika belajar dan bermain dengan tenang di desanya. Biar saya sendiri yang menghadapi semua fitnah di Jakarta.', 'cheer'),
      b('sari', 'Mbak Sari', 'Menuliskan Kolom Pujian', 'Sikap kenegarawanan sejati! Joko menolak mengeksploitasi pujian anak kecil demi suara politik — publik makin respek!', 'cheer'),
      b('laras', 'Laras', 'Tersenyum Penuh Cinta', 'Itu baru Mas Joko yang kukenal... selalu melindungi yang lemah bahkan saat sedang terdesak.', 'cheer'),
      b('dika', 'Dika', 'Membaca Buku di Perpustakaan Desa', 'Dika bakal belajar lebih rajin lagi biar suatu hari bisa bikin Pak Joko bangga!', 'cheer', true),
    ],
  },
};
