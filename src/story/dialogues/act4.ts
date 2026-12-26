import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

export const ACT4_DIALOGUES: Record<string, CardDialogueScript> = {
  act4_s19_twist_catatan_bapak: {
    intro: [
      b('narrator', 'Kantor Redaksi Rahasia • Tengah Malam', 'Plot Twist Besar', 'Hujan mengetuk jendela kaca. Mbak Sari menggelar peta besar di atas meja, tepat di samping Buku Catatan Almarhum Bapak Joko.', 'shock'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Joko, duduk dulu... Tanganku masih gemetar sejak mencocokkan catatan almarhum bapakmu dengan dokumen bocoran kementerian malam ini.', 'shock'),
      b('joko', 'Joko', 'Membungkuk Melihat Peta', 'Tunggu... garis merah yang dulu digambar bapak di sekitar Sawah Solo ini ternyata persis sama dengan jalur konsorsium asing?!', 'shock'),
      b('sari', 'Mbak Sari', 'Menunjuk Satu Nama Besar', 'Lebih gila lagi: Pak Hendra cuma eksekutor lapangan! Di atasnya ada nama Ketua Partai — BU RETNO — bersama pemodal global! Wafatnya bapakmu dulu bukan kecelakaan biasa!', 'shock'),
      b('joko', 'Joko', 'Tangan Mengepal Erat', 'Jadi selama ini... Bu Retno dan Pak Hendra berada di panggung yang sama?! Kita simpan rahasia ini sebagai kartu truf, atau bocorkan sebagian sekarang biar mereka panik?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menutup Peta dengan Tenang', 'Jangan membangunkan naga sebelum pedang kita tajam, Sari. Simpan semua dokumen ini di brankas rahasia — kita habisi mereka di panggung puncak!', 'idle'),
      b('sari', 'Mbak Sari', 'Mengangguk Tegas', 'Setuju. Tapi mulai malam ini kita harus waspada 24 jam — kalau mereka tahu kita pegang arsip ini, nyawa kita berdua dalam bahaya.', 'idle'),
      b('joko', 'Joko', 'Menyimpan Buku Bapak di Dada', 'Tenang, Pak... Joko bakal menuntaskan semua yang dulu Bapak perjuangkan di tanah Solo.', 'walk'),
      b('sari', 'Mbak Sari', 'Menyerahkan Salinan Cadangan', 'Aku sudah buat tiga salinan terenkripsi. Kalau terjadi sesuatu padaku, kirimkan langsung ke seluruh redaksi nasional.', 'idle'),
      b('retno', 'Bu Retno', 'Di Ruangan Gelap Jakarta', '(Mengaduk teh dengan mata tajam) Entah kenapa perasaanku malam ini kurang enak... Awasi terus wartawan bernama Sari itu.', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menekan Tombol Publikasi', 'Biar semua orang tahu malam ini juga! Bocorkan cuplikan berkas lama ini ke internet — biar mereka panik dan saling menyalahkan!', 'cheer'),
      b('netizen', 'Netizen +62', 'Trending #1 Dunia!', '"GILA KONSPIRASI #SawahPusakaSolo!! TERNYATA ADA NAMA ELIT PARTAI & PEMODAL ASING DI BALIK PENGGUSURAN!! 😱🔥"', 'cheer'),
      b('sari', 'Mbak Sari', 'Mengawasi Lini Masa', 'Ledakan beritanya jauh lebih besar dari perkiraanku! Jutaan orang sekarang mendesak parlemen buka suara!', 'cheer'),
      b('retno', 'Bu Retno', 'Melempar Cangkir Teh hingga Pecah!', 'PRAAANG!! Berani-beraninya anak petani itu mengorek kuburan lama?! Hendra!! Hentikan dia sekarang sebelum nama kita ikut terseret!!', 'shock', true),
      b('joko', 'Joko', 'Menatap Langit Malam', 'Mereka sudah mulai panik. Badai sesungguhnya baru saja dimulai.', 'shock'),
    ],
  },

  act4_s20_pengkhianatan_darmo_atau_slamet: {
    intro: [
      b('narrator', 'Gudang Solo • Hujan Deras', 'Pengkhianat di Dalam', 'Kilatan petir menerangi tumpukan arsip yang berserakan. Seseorang di dalam lingkaran terdekat Joko baru saja membocorkan seluruh strategi dan jadwal pribadi ke musuh!', 'shock'),
      b('darmo', 'Kang Darmo', 'Masuk dengan Baju Basah', 'Ko!! Gawat besar!! Seluruh rute pengiriman, data kas, sampai alamat tempat tinggal sementara kita sudah ada di tangan Pak Hendra!', 'shock'),
      b('joko', 'Joko', 'Menatap Tajam ke Sekeliling', 'Cuma segelintir orang di ruangan ini yang pegang kunci brankas data itu... Artinya ada pengkhianat berdiri tepat di dekatku sekarang!', 'shock'),
      b('slamet', 'Pak Slamet', 'Mengelap Keringat Dingin', 'E-eh jangan melotot ke saya dong, Bos Joko! Saya kan orang administrasi — bisa saja orang desa sendiri yang tergoda uang ratusan juta, iya kan?!', 'shock'),
      b('darmo', 'Kang Darmo', 'Membalas Melotot', 'Maksud lu gua, Pak Slamet?! Lihat aja cara lu gemetar dari tadi!! Ko, mau langsung sikat pengkhianat ke jalur hukum, atau pasang umpan balik dulu?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menggebrak Meja', 'Cukup! Semua akses tim kubekukan malam ini! Audit forensik masuk besok pagi — siapa pun yang bermain dua kaki langsung kuseret ke penjara!', 'shock'),
      b('darmo', 'Kang Darmo', 'Terdiam Kaku', 'Kamu... kamu bahkan nggak mau dengar penjelasanku empat mata dulu, Ko?', 'shock'),
      b('joko', 'Joko', 'Suara Dingin', 'Di level ini, satu celah kecil bisa membunuh semua yang kita bangun. Tidak ada pengecualian untuk siapa pun.', 'idle'),
      b('slamet', 'Pak Slamet', 'Berlari ke Toilet Umum', '(Menelepon dengan tangan gemetar) Halo, penyidik KPK?! Saya Slamet! Sebelum Joko menyeret saya, saya mau jadi saksi kunci — saya punya semua catatan transaksi dia!!', 'shock', true),
      b('narrator', 'Retakan Internal', 'Kepercayaan Memudar', 'Kebocoran berhenti sementara, namun ketakutan di dalam tim sendiri kini melahirkan ancaman yang lebih berbahaya.', 'shock'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menurunkan Nada Suara', 'Tarik napas dulu semuanya. Aku nggak mau menghukum orang yang salah — aku akan pasang umpan jadwal palsu dan bicara empat mata dari hati ke hati.', 'walk'),
      b('darmo', 'Kang Darmo', 'Mendekat Setelah Ruangan Sepi', 'Ko... dengar aku baik-baik! Jangan bilang siapa-siapa: tadi sore aku sengaja pura-pura menemui anak buah Pak Hendra buat menguping...', 'shock'),
      b('joko', 'Joko', 'Terkejut', 'Hah?! Kamu nekat masuk kandang singa sendirian, Mo?! Apa yang kamu dengar?!', 'shock'),
      b('darmo', 'Kang Darmo', 'Wajah Pucat Ketakutan', 'Pak Hendra sudah nggak peduli lagi sama gudang atau jabatanmu, Ko... Besok malam mereka kirim preman bersenjata langsung ke rumahmu di Solo — MENGINCAR LARAS!!', 'shock'),
      b('joko', 'Joko', 'Darah Langsung Mendidih', 'Kurang ajar!! Terima kasih, Mo... aku nggak akan pernah membiarkan mereka menyentuh sehelai rambut pun dari Laras!', 'shock'),
    ],
  },

  act4_s21_malam_teror_laras: {
    intro: [
      b('narrator', 'Jakarta & Solo • 23:45 WIB', 'MALAM BADAI TERGELAP', 'Listrik di seluruh kampung Solo tiba-tiba padam. Di Jakarta, Joko sedang berdiri di ruang pemungutan suara penentuan karier — tiba-tiba ponselnya berdering kencang!', 'shock'),
      b('laras', 'Laras', 'Telepon Darurat — Suara Gemetar', 'MAS JOKO!! Lampu kampung diputus semua!! Ada belasan preman bawa parang dan obor mengepung pagar rumah kita sekarang!!', 'shock'),
      b('joko', 'Joko', 'Wajah Pucat Pasi', 'LARAS!! JANGAN BUKA PINTU!! Masuk kamar belakang, kunci dari dalam!! Aku keluar dari ruangan sekarang juga!', 'shock'),
      b('retno', 'Bu Retno', 'Menahan Lengan Joko', 'JANGAN GILA, JOKO!! Pemungutan suara tinggal 10 menit! Kalau kamu meninggalkan ruangan ini sekarang, seluruh karier politik dan bisnismu TAMAT MALAM INI!!', 'shock'),
      b('laras', 'Laras', 'SUARA KACA JENDELA PECAH!!', 'PRAAANG!! MAS JOKO!! MEREKA SUDAH MENDOBRAK PINTU DEPAN!! TOLONG AKU, MAS!!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menepis Tangan Bu Retno Keras', 'PERSETAN DENGAN KURSI JAKARTA!! Hidupku nggak ada artinya tanpa Laras!!', 'shock'),
      b('joko', 'Joko', 'Berteriak di Telepon Sambil Berlari', 'BANG JAGO!! BU DARMI!! WARGA SOLO!! Kepung rumahku sekarang, aku sudah di jalan pulang menerobos hujan!!', 'shock'),
      b('jago', 'Bang Jago', 'Mendobrak Kerumunan Preman!', 'WOIII!! YANG BERANI SENTUH ISTRI JOKO, LANGKAHIN MAYAT BANG JAGO DULU!! HAJAR SEMUA!!', 'cheer'),
      b('laras', 'Laras', 'Memeluk Joko Erat di Teras Basah', 'Mas Joko... kamu beneran tinggalkan Jakarta demi pulang buat aku... Aku kira aku nggak bakal lihat kamu lagi...', 'cheer'),
      b('joko', 'Joko', 'Mencium Kening Laras', 'Pangkat bisa kita rebut lagi, Ras... tapi kamu cuma ada satu di dunia ini. Aku nggak akan pernah membiarkan mereka menyentuhmu!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tangan Gemetar Menahan Tangis', 'Tahan sepuluh menit saja, Ras!! Aku sudah kirim tim keamanan bayaran meluncur ke rumah — aku nggak bisa tinggalkan suara penentuan ini!!', 'shock'),
      b('laras', 'Laras', 'Suara Terputus di Telepon', 'Mas... pintunya jebol... Mas Joko, jaga dirimu baik-baik ya— *TUT... TUT... TUT...*', 'shock'),
      b('narrator', 'Lima Belas Menit Kemudian', 'Keheningan Mencekam', 'Joko memenangkan suara telak di ruangan mewah Jakarta. Tepuk tangan bergemuruh... tepat saat telepon berdering lagi dari nomor Bu Darmi.', 'shock'),
      b('darmi', 'Bu Darmi', 'Menangis Histeris di Telepon', 'MAS JOKO!! Satpamnya terlambat sepuluh menit, Mas!! Mbak Laras... Mbak Laras sudah nggak bernapas di teras sambil memeluk selendang batikmu!!', 'shock'),
      b('joko', 'Joko', 'Menjatuhkan Ponsel — Mata Menghitam', '...Laras? Tidak... tidak mungkin... Pak Hendra. Bang Jago. Kalian baru saja membunuh satu-satunya alasan aku menjadi orang baik. SEMUANYA HARUS MEMBAYAR DENGAN DARAH!!', 'shock'),
    ],
  },

  act4_s22_reaksi_bangkit: {
    intro: [
      b('narrator', 'Sawah Solo • Dini Hari', 'Titik Balik Jiwa', 'Kabut dingin menyelimuti pematang sawah. Berita tentang malam badai di Solo menyebar ke seluruh pelosok negeri.', 'idle'),
      b('joko', 'Joko', 'Berdiri Sendirian di Pematang', 'Dulu aku pikir cukup menanam padi dan jujur saja, hidup akan tenang... Ternyata dunia ini jauh lebih kejam dari yang kubayangkan.', 'idle'),
      b('raka', 'Raka (Ketua BEM)', 'Datang Membawa Lilin', 'Bang Joko... ratusan mahasiswa dan warga menyalakan lilin di alun-alun untukmu. Semua menunggu: kamu mau membalas lewat jalan hukum & rakyat, atau ikut menjadi monster?', 'idle'),
      b('dika', 'Dika', 'Berdiri di Belakang Raka', 'Pak Joko... apa pun yang terjadi, jangan berubah jadi orang jahat kayak mereka ya, Pak...', 'idle'),
      b('hendra', 'Gema Suara Pak Hendra', 'Bisikan di Kepala Joko', 'Hahaha... jadilah kejam, Joko. Cuma dengan Tangan Besi kamu bisa menghancurkan mereka semua sampai ke akar!', 'shock', true),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengusap Wajahnya Tegas', 'Lihat aku, Dika... Raka... Aku berjanji: aku tidak akan pernah membiarkan rasa sakit mengubahku menjadi monster seperti Pak Hendra.', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Mengangkat Lilin Tinggi', 'Kawan-kawan!! Sang Petani Solo tetap berdiri di pihak rakyat!! Kita akan mengantarnya menumbangkan seluruh kartel lewat cara yang bermartabat!', 'cheer'),
      b('joko', 'Joko', 'Menggenggam Selendang Batik', 'Keadilan memang lebih lambat daripada dendam — tapi sekali ia menang, tak ada lagi keluarga petani yang harus menangis seperti ini.', 'cheer'),
      b('sari', 'Mbak Sari', 'Menuliskan Judul Berita Utama', 'Judul halaman depan besok pagi: "DARI LUKA SOLO, LAHIR HARAPAN BARU NUSANTARA."', 'cheer'),
      b('hendra', 'Pak Hendra', 'Menatap TV dengan Gelisah', '(Membanting gelas) Sial... bukannya hancur, gelombang simpati rakyat justru membuat Joko makin tak tersentuh!', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Melilitkan Selendang Batik di Leher', 'Cukup sudah semua omong kosong soal kesabaran dan kesopanan. Orang baik di negeri ini cuma jadi korban.', 'shock'),
      b('raka', 'Raka (Ketua BEM)', 'Mundur Selangkah Kaget', 'Bang Joko?! Tatapan matamu... apa yang sedang kamu rencanakan?!', 'shock'),
      b('joko', 'Joko', 'Suara Dingin Tanpa Emosi', 'Mulai malam ini, aku menggunakan segala cara — uang, kekuasaan, ketakutan — untuk menginjak leher setiap pengkhianat sampai mereka tak bisa bernapas lagi!', 'shock'),
      b('dika', 'Dika', 'Lilin di Tangannya Padam', 'Pak Joko... kenapa Bapak jadi seram banget sekarang...?', 'shock'),
      b('narrator', 'MODE GELAP AKTIF!', 'JOKO: TANGAN BESI', 'Aura dingin menyelimuti langkah Joko. Jalan menuju Diktator Tangan Besi dan balas dendam total kini terbuka lebar!', 'shock'),
    ],
  },

  act4_s23_serangan_buzzer: {
    intro: [
      b('netizen', 'Netizen +62', 'ALARM VIRAL!!', 'GILA BANGET!! Dalam 30 menit terakhir, 10.000 akun bodong serentak menyebar video deepfake AI yang menuduh Joko menimbun beras bantuan rakyat!!', 'shock'),
      b('joko', 'Joko', 'Melihat Layar HP Memerah', 'APA?! Video itu palsu total!! Aku bahkan nggak pernah berada di gudang itu — mereka mengedit wajah dan suaraku pakai AI!!', 'shock'),
      b('hendra', 'Pak Hendra', 'Tertawa dari Balik Layar', '(Bisikan) Di zaman media sosial, kebenaran nggak penting, Joko. Yang penting siapa yang sanggup membayar trending topik paling mahal!', 'shock', true),
      b('sari', 'Mbak Sari', 'Menelepon Cepat', 'Elektabilitas dan kepercayaan publikmu terjun bebas tiap menit! Netizen mulai termakan hasutan — kita harus bertindak malam ini juga!', 'shock'),
      b('retno', 'Bu Retno', 'Memberi Opsi Keras', 'Ada dua jalan: tampil live polos di sawah membuka semua nota asli, atau sewa pasukan buzzer tandingan yang jauh lebih ganas!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menyalakan Live Tanpa Skrip', 'Halo seluruh rakyat Indonesia! Saya live langsung dari sawah Solo tanpa editan — ini seluruh buku nota dan pintu gudang saya buka sekarang juga!', 'cheer'),
      b('joko', 'Joko', 'Menunjukkan Bukti Asli', 'Lihat jam dan tanggalnya! Jangan mau kita diadu domba oleh sepuluh ribu akun palsu bayaran kartel!', 'cheer'),
      b('netizen', 'Netizen +62', 'Warganet Langsung Investigasi!', '"WOY KETAHUAN!! SEMUA AKUN YANG HUJAT JOKO FOTO PROFILNYA SAMA & COPY-PASTE!! BANTAI BUZZER HENDRA!! 🔥🕵️"', 'cheer'),
      b('sari', 'Mbak Sari', 'Tersenyum Puas', 'Serangan balik paling manis! Tagar #SaveJokoPetani langsung menenggelamkan fitnah dalam dua jam!', 'cheer'),
      b('hendra', 'Pak Hendra', 'Menggigit Bibir Kesal', 'Miliaran rupiah untuk pasukan buzzer habis percuma hanya karena satu video live pakai HP murah?!', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menelepon Agensi Gelap', 'Api harus dilawan api! Bayar dua puluh ribu akun buzzer tandingan, tenggelamkan semua kritikus, dan blokir situs yang memberitakan video itu!', 'walk'),
      b('netizen', 'Netizen +62', 'Lini Masa Berubah Jadi Medan Perang!', '"ANJIR KOLOM KOMENTAR PENUH BOT SALING BALAS!! UDAH NGGAK TAU LAGI MANA MANUSIA MANA ROBOT!! 🤖💥"', 'shock'),
      b('joko', 'Joko', 'Melihat Trending Kembali Aman', 'Fitnahnya tenggelam. Di dunia modern, siapa yang menguasai algoritma, dialah yang menguasai kebenaran.', 'walk'),
      b('sari', 'Mbak Sari', 'Menutup Laptop dengan Kecewa', 'Joko... kalau kamu ikut membungkam media dan menyewa buzzer kotor, sekarang tidak ada lagi bedanya dirimu dengan Pak Hendra.', 'shock'),
      b('retno', 'Bu Retno', 'Tersenyum Tipis', 'Akhirnya kamu mengerti aturan main abad 21, Nak. Kotor sedikit tidak apa-apa asal menang.', 'idle', true),
    ],
  },

  act4_s24_kucing_viral_chaotic: {
    intro: [
      b('narrator', 'Konferensi Pers Nasional • Pagi Hari', 'Kejadian Chaotic!', 'Di tengah konferensi pers super serius yang disiarkan 12 stasiun TV, tiba-tiba terdengar suara ribut dari belakang tirai panggung!', 'shock'),
      b('karto', 'Mbah Karto', 'Berbisik Panik dari Belakang', 'KO!! GAWAT!! Keranjang Si Mpus kebuka sendiri — kucing orennya lari naik langsung ke atas podium mikrofon!!', 'shock'),
      b('karto', 'Si Mpus', 'Duduk Gagah di Depan Mikrofon TV', 'MEOOONGGG!! (Si Mpus menatap tajam kamera utama lalu menginjak tombol mikrofon sampai bergema ke seluruh Indonesia!)', 'cheer'),
      b('netizen', 'Netizen +62', 'SIARAN TV PECAH TOTAL!!', '"HAHAHA SUMPAH INI MOMEN TERGOKIL ABAD INI!! KUCING OREN JAWAB PERTANYAAN WARTAWAN!! BIKIN PETISI SI MPUS FOR WALIKOTA SOLO!! 🐈👑"', 'cheer'),
      b('retno', 'Bu Retno', 'Panik Setengah Mati', 'Joko!! Semua wartawan sedang tertawa! Cepat usir kucing itu dari panggung demi wibawa... atau kamu mau ikut main gila dengan netizen?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Tertawa & Mengangkat Si Mpus', 'Hadirin dan seluruh rakyat Indonesia, perkenalkan Juru Bicara resmi kami yang paling jujur dan dijamin 100% anti-korupsi: Si Mpus!', 'cheer'),
      b('karto', 'Si Mpus', 'Menjawab Wartawan', 'MEONG!! (Seluruh ruangan wartawan meledak dalam tawa dan tepuk tangan riuh!)', 'cheer'),
      b('netizen', 'Netizen +62', 'Viral Sampai Media Luar Negeri!', '"BREAKING: KUCING OREN SOLO MASUK BERITA BBC & CNN!! #SiMpusAntiKorupsi #JokoGokil 😂🔥"', 'cheer'),
      b('karto', 'Mbah Karto', 'Terkekeh di Pinggir Panggung', 'Hahaha! Sudah Mbah bilang sejak Bab 1, Ko — hati-hati saja, elektabilitas kucing ini mulai menyalip elektabilitasmu sendiri!', 'cheer'),
      b('retno', 'Bu Retno', 'Memegang Dahi Pusing', 'Aku tidak percaya... strategi politik 25 tahunku dikalahkan oleh seekor kucing oren kampung.', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menurunkan Si Mpus dengan Tegas', 'Petugas, tolong segera bawa kucing ini keluar ruangan. Hadirin, mari kita kembali pada agenda ekonomi yang serius.', 'idle'),
      b('karto', 'Si Mpus', 'Menoleh dengan Tatapan Kesal', 'HISS... MEONG! (Kucing oren itu melirik Joko seolah mencatat dendam pribadi)', 'shock'),
      b('netizen', 'Netizen +62', 'Kolom Chat Langsung Protes!', '"YAHHH KOK SI MPUS DIUSIR?! KAKU BANGET SIH BANG JOKO!! #JusticeForSiMpus 😾"', 'idle'),
      b('retno', 'Bu Retno', 'Menghela Napas Lega', 'Bagus, Joko. Wibawa panggung nasional berhasil diselamatkan tepat waktu.', 'idle'),
      b('karto', 'Mbah Karto', 'Menggendong Si Mpus', 'Sabar ya, Mpus... Mas Joko lagi terlalu tegang mikirin kursi besar.', 'idle', true),
    ],
  },
};
