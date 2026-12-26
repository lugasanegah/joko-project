import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

export const ACT3_DIALOGUES: Record<string, CardDialogueScript> = {
  act3_s13_netizen_viral: {
    intro: [
      b('netizen', 'Netizen +62', 'Trending #1 TikTok Nasional', 'WOOOY BANG JOKO!! Video candid abang makan nasi kucing pinggir jalan sambil masih pakai jas barusan tembus 20 JUTA VIEWS!!', 'cheer'),
      b('joko', 'Joko', 'Menggaruk Kepala Bingung', 'Hah?! Seriusan?! Aku kan cuma kelaparan habis keliling gudang, kok malah direkam orang sampai viral se-Indonesia?!', 'shock'),
      b('netizen', 'Netizen +62', 'Kolom Komentar Membanjir', 'Orang-orang bilang abang paling merakyat dan anti-jaim! Sekarang jutaan penonton live minta abang bikin tantangan "Joget Panen"!', 'cheer'),
      b('retno', 'Bu Retno', 'Menelepon dari Jakarta', '(Di telepon) Hati-hati, Joko! Terlalu sering bikin konten kocak bisa bikin kaum elit meremehkan wibawamu — tapi kalau kamu jaim, anak muda bisa bosan!', 'idle', true),
      b('netizen', 'Netizen +62', 'Menodong Kamera HP', 'Gimana nih Bang Joko?! Gas ikut arus viral Joget Panen sekarang, atau tampil formal serius ala pejabat kaku?!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Tertawa Lepas', 'Hahaha ya sudah, daripada stres mikirin rapat terus — ayo kita Joget Panen bareng sambil bagi-bagi beras ke warga sekitar!', 'cheer'),
      b('netizen', 'Netizen +62', 'Live Penonton Meledak!', 'GOKIL!! 500 RIBU ORANG NONTON LIVE!! "INI BARU PEMIMPIN PALING ASIK & MERAKYAT SE-INDONESIA!! 😂🌾🔥"', 'cheer'),
      b('joko', 'Joko', 'Sambil Melambai ke Kamera', 'Jangan lupa beli beras petani lokal ya teman-teman, biar sawah desa kita makin jaya!', 'cheer'),
      b('dika', 'Dika', 'Menonton di HP Warung', 'Bu Darmi lihat!! Pak Joko masuk FYP sambil joget sama warga!! Keren banget!!', 'cheer', true),
      b('hendra', 'Pak Hendra', 'Menatap Layar dengan Kesal', '(Mematikan TV) Sial... popularitas anak ini mulai di luar kendali. Kita harus siapkan strategi lebih kotor.', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Merapikan Kerah Jas', 'Terima kasih banyak apresiasi teman-teman netizen, tapi saya ingin dikenal lewat kerja nyata dan angka kesejahteraan petani — bukan sekadar tren joget.', 'idle'),
      b('netizen', 'Netizen +62', 'Komentar Campur Aduk', '"Yahhh serius amat bang... tapi oke deh, kelihatan berwibawa banget sih!"', 'idle'),
      b('joko', 'Joko', 'Membuka Laporan Data', 'Ini saya rilis terbuka laporan panen dan distribusi bulan ini supaya semua bisa ikut mengawasi.', 'walk'),
      b('retno', 'Bu Retno', 'Tersenyum Puas di Jakarta', 'Disiplin, tenang, tidak mudah terpancing sensasi. Anak petani ini benar-benar siap untuk panggung nasional!', 'cheer', true),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Langkah elegan, Joko. Semoga isi laporanmu benar-benar sebersih penampilanmu.', 'idle', true),
    ],
  },

  act3_s14_dika_sepeda_panggung: {
    intro: [
      b('narrator', 'Sekolah Desa Solo • Pagi Cerah', 'Upacara Juara', 'Spanduk warna-warni terpasang di halaman sekolah desa. Dika baru saja pulang membawa piala Juara 1 Olimpiade Sains Kabupaten!', 'cheer'),
      b('dika', 'Dika', 'Berlari Memeluk Piala', 'Pak Joko!! Dika menang juara satu!! Semua teman-teman dan Bu Guru menunggu Bapak naik ke panggung kecil kami!', 'cheer'),
      b('sari', 'Mbak Sari', 'Menyiapkan Kamera Pers', 'Tiga stasiun TV nasional ikut meliput kunjunganmu hari ini, Joko. Publik ingin melihat apakah kamu masih peduli pada sekolah desa.', 'idle'),
      b('slamet', 'Pak Slamet', 'Berbisik Licik di Belakang', '(Bisik pelan) Pak Joko... cukup serahkan sepeda pinjaman buat foto 5 menit saja! Dana renovasi perpustakaannya bisa kita potong Rp 300 juta buat kas pribadi!', 'shock', true),
      b('joko', 'Joko', 'Menatap Senyum Polos Dika', 'Uang Rp 300 juta vs kepercayaan anak-anak sekolah desa ini... Aku harus memutuskan sekarang di depan mereka!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menyerahkan Sepeda Merah Baru', 'Dika, sepeda merah ini resmi milikmu! Dan di depan kamera saya jamin: dana pembangunan perpustakaan desa cair 100% tanpa dipotong serupiah pun!', 'cheer'),
      b('dika', 'Dika', 'Air Mata Bahagia', 'Terima kasih, Pak Joko!! Dika simpan foto hari ini selamanya — besok kalau besar Dika mau meneruskan perjuangan Bapak!', 'cheer'),
      b('sari', 'Mbak Sari', 'Mencatat dengan Senyum', 'Transparan sampai ke angka terakhir. Berita malam ini akan membuat seluruh Indonesia jatuh cinta pada sekolah kecil ini.', 'cheer'),
      b('slamet', 'Pak Slamet', 'Menggerutu Pelan', '(Bergumam) Cih... buang-buang duit saja bangun perpustakaan desa. Kapan kayanya kalau bersih terus!', 'shock', true),
      b('narrator', 'Benda Pusaka Diperoleh!', 'Foto Sepeda Juara Dika', 'Foto kenangan bersama Dika tersimpan — suatu hari di Bab 5, Dika akan membalas kebaikan ini di saat paling genting!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tersenyum Lebar ke Kamera', 'Selamat ya, Dika! Ayo senyum ke kamera... satu, dua, tiga — cekrek! Bagus!', 'idle'),
      b('joko', 'Joko', 'Setelah Wartawan Pergi', 'Oke Pak Slamet, kamera sudah mati. Masukkan lagi sepedanya ke mobil operasional, dan geser anggaran perpustakaan ke proyek kota.', 'walk'),
      b('dika', 'Dika', 'Menatap Bingung & Sedih', 'Lho... Pak Joko... sepedanya nggak jadi buat Dika, Pak? Tadi di depan TV kan Bapak bilang...', 'shock'),
      b('darmi', 'Bu Darmi', 'Menyaksikan dari Pagar Sekolah', '(Memelototi mobil Joko yang pergi) ASTAGHFIRULLAH!! Cuma pencitraan depan TV?! Tunggu saja, tak ceritakan ke satu kabupaten!!', 'shock', true),
      b('sari', 'Mbak Sari', 'Menurunkan Kamera dengan Dingin', 'Kamera mati, senyum pun hilang... Joko, kekuasaan mulai menggerogoti hatimu.', 'shock', true),
    ],
  },

  act3_s15_raka_mahasiswa: {
    intro: [
      b('raka', 'Raka (Ketua BEM)', 'Berorasi di Depan Gerbang', 'TES... TES... HIDUP MAHASISWA!! HIDUP PETANI!! Hari ini 500 mahasiswa Solo datang menuntut transparansi harga pupuk dan penutupan mafia pangan!', 'shock'),
      b('narrator', 'Halaman Kantor • Siang Terik', 'Suasana Memanas', 'Lautan jaket almamater kuning memadati jalan. Barisan petugas keamanan sudah mengangkat tameng menunggu satu perintah darimu.', 'shock'),
      b('slamet', 'Pak Slamet', 'Panik di Balik Jendela', 'Aduh, Pak Joko! Jangan keluar! Anak-anak kampus itu bahaya — suruh Satpol PP bubarkan paksa saja biar nggak bikin macet!', 'shock'),
      b('raka', 'Raka (Ketua BEM)', 'Menunjuk ke Arah Gedung', 'KELUARLAH, JOKO!! Dulu kamu mengaku anak petani! Mau duduk lesehan membuka data bersama kami, atau bersembunyi di balik tameng aparat?!', 'shock'),
      b('joko', 'Joko', 'Berdiri di Pintu Utama', 'Dua pilihan di depan mata: turun menemui mereka langsung, atau menjaga ketertiban dengan aparat!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Melangkah Melewati Barikade', 'Turunkan tameng kalian semua! Sini, Raka — kita duduk lesehan di aspal panas bareng! Ini seluruh laporan harga pupuk, silakan kalian periksa!', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Tertegun Kagum', 'Tunggu... kamu benar-benar turun sendirian tanpa pengawal dan kasih data mentahnya ke kami?!', 'cheer'),
      b('joko', 'Joko', 'Memegang Megafon Bersama', 'Kalau mahasiswa berhenti mengkritik, pemimpin bakal jadi tuli! Koreksi aku kalau salah, tapi bantu aku lawan kartel pangan!', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Mengangkat Tinju ke Langit', 'KAWAN-KAWAN!! Ini bukan pejabat boneka! Mulai hari ini, barisan mahasiswa siap mengawal Joko melawan siapa pun yang berani menjegalnya!!', 'cheer'),
      b('slamet', 'Pak Slamet', 'Keringat Dingin di Dalam', '(Menggigil) Mati aku... kalau mahasiswa buka-buka data anggaran, proyek fiktifku bisa ketahuan!!', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Berbicara lewat HT', 'Komandan, jalan utama tidak boleh lumpuh. Dorong mundur massa secara terukur dan bubarkan aksi ini sekarang.', 'idle'),
      b('raka', 'Raka (Ketua BEM)', 'Terdorong Barikade Aparat', 'WOI!! JANGAN DORONG MAHASISWA!! Lihat kamera semua — inilah wajah asli Joko begitu mencium kursi empuk!!', 'shock'),
      b('netizen', 'Netizen +62', 'Live Stream Pecah!', '"KECEWA BERAT!! BARU NAIK SEBENTAR UDAH ANTI-KRITIK!! #MahasiswaBersatu"', 'shock', true),
      b('raka', 'Raka (Ketua BEM)', 'Menatap Tajam ke Gedung', 'Catat hari ini, Joko! Hari ini kamu tutup pintu untuk kami — besok kami datang dengan sepuluh ribu mahasiswa di depan Istana!!', 'shock'),
      b('retno', 'Bu Retno', 'Mengirim Pesan Singkat', '(SMS) Tegas sekali, Joko. Kadang seorang pemimpin memang harus rela dibenci demi menjaga wibawa kekuasaan.', 'idle', true),
    ],
  },

  act3_s16_karto_kripto_gabah: {
    intro: [
      b('karto', 'Mbah Karto', 'Lari Masuk Membawa HP', 'JOKO!! Gawat sekaligus kocak!! Anak-anak muda desa bikin koin kripto bernama "$GABAH" pakai foto Si Mpus sama mukamu!!', 'shock'),
      b('joko', 'Joko', 'Melongo Melihat Grafik', 'HAH?! Koin kripto $GABAH?! Kok grafiknya hijau tegak lurus kayak pohon kelapa naik 800% dalam dua jam?!', 'shock'),
      b('netizen', 'Netizen +62', 'Grup Telegram Meledak', 'BANG JOKO!! RESMIKAN $GABAH SEKARANG!! SATU KAMPUNG SOLO UDAH CUAN RATUSAN JUTA!! TO THE MOON!! 🚀🌾', 'cheer'),
      b('sari', 'Mbak Sari', 'Menelepon Mendesak', 'Joko, dengar aku! Ini rawan banget jadi jebakan bandar *rugpull*! Kalau besok anjlok, warga desa yang baru ikut beli bakal kehilangan tabungan!', 'shock'),
      b('karto', 'Si Mpus', 'Duduk di Atas Laptop', 'MEONGGG!! (Kucing oren itu menatap grafik hijau sambil menjilat cakarnya dengan sangat percaya diri)', 'cheer'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Tertawa Nekat', 'Ya ampun... daripada digoreng orang luar, sekalian kita jadikan token resmi pendukung ekspor beras Solo yang diawasi koperasi!', 'cheer'),
      b('netizen', 'Netizen +62', 'Pasar Global Meledak!', '"BREAKING!! PETANI SOLO RESMIKAN $GABAH!! TRADER SINGAPURA & AMERIKA IKUT BORONG!! 📈🔥"', 'cheer'),
      b('darmi', 'Bu Darmi', 'Pamer Kunci Mobil Baru', 'Mas Joko!! Gara-gara ikut beli $GABAH seratus ribu kemarin, Ibu sekarang bisa lunasin motor sama renovasi warung!!', 'cheer'),
      b('karto', 'Mbah Karto', 'Terkekeh Bangga', 'Hahaha! Sudah Mbah bilang, Si Mpus itu pembawa takdir gila! Sekarang kucingmu lebih terkenal dari artis ibu kota!', 'cheer'),
      b('sari', 'Mbak Sari', 'Menggeleng Cemas', '(Berbisik) Uang mengalir deras, Chaos naik gila-gilaan... semoga bom waktu kripto ini tidak meledak di tanganmu nanti, Joko.', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Membuat Video Klarifikasi Cepat', 'Halo seluruh masyarakat! Saya tegaskan koin $GABAH bukan proyek resmi saya! Jangan mempertaruhkan uang dapur kalian di koin spekulasi!', 'idle'),
      b('netizen', 'Netizen +62', 'Grafik Langsung Turun', '"WADUH MERAH MERONA!! Tapi jujur salut sih Bang Joko nggak mau makan duit netizen."', 'idle'),
      b('sari', 'Mbak Sari', 'Jurnalis Investigasi', 'Langkah yang sangat bertanggung jawab, Joko. Baru saja ada bandar besar yang bersiap kabur bawa uang warga — kamu menggagalkannya.', 'cheer'),
      b('karto', 'Mbah Karto', 'Mengelus Si Mpus', 'Hehehe, ya sudah, Mpus... belum rezekimu jadi miliarder kripto hari ini.', 'idle'),
      b('joko', 'Joko', 'Tersenyum Tenang', 'Uang panas cepat datang, cepat hilang. Lebih baik kita kaya dari beras asli yang bisa dimakan rakyat.', 'cheer'),
    ],
  },

  act3_s17_darmi_lupa_daratan: {
    intro: [
      b('narrator', 'Gang Kampung Solo • Senja', 'Kepulangan Singkat', 'Mobil Joko melintas pelan di gang sempit tempat ia dibesarkan. Di depan pos ronda, Bu Darmi dan warga sedang merebus kacang tanah.', 'idle'),
      b('darmi', 'Bu Darmi', 'Melambaikan Kipas Bambu', 'Ealahhh... akhirnya lewat juga mobil orang penting kita! Sudah sebulan lho Mas Joko nggak mampir duduk di pos ronda!', 'idle'),
      b('joko', 'Joko', 'Menurunkan Kaca Mobil', 'Halo, Bu Darmi! Maaf banget belakangan jadwal rapat dari pagi sampai tengah malam terus...', 'idle'),
      b('darmi', 'Bu Darmi', 'Nada Sedikit Menyindir', 'Iya sih, orang sukses mana sempat ngobrol sama tetangga biasa... Tapi malam ini ada wedang ronde hangat lho. Mau turun sebentar atau cuma klakson doang?', 'idle'),
      b('laras', 'Laras', 'Di Kursi Samping', '(Berbisik pelan) Lima belas menit saja, Mas... mereka cuma rindu sama Joko yang dulu.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mematikan Mesin & Turun', 'Siapa bilang lupa rasa wedang ronde kampung?! Malam ini saya borong satu gerobak angkringan buat seluruh warga pos ronda!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Tertawa Lebar Senang', 'WAHHH!! Tuh kan, Bapak-Bapak, sudah Ibu bilang Mas Joko nggak bakal sombong!! Ayo sini duduk lesehan!', 'cheer'),
      b('joko', 'Joko', 'Menyeruput Wedang Hangat', 'Enaknya luar biasa... kopi hotel bintang lima di Jakarta kalah jauh sama wedang jahe gang ini!', 'cheer'),
      b('laras', 'Laras', 'Tersenyum Hangat', 'Lihat wajah mereka, Mas... selama kampung ini masih mendoakanmu, tak ada fitnah yang bisa menghancurkanmu.', 'cheer'),
      b('darmi', 'Bu Darmi', 'Mengacungkan Sendok', 'Pokoknya kalau nanti ada orang kota berani jelek-jelekin Mas Joko, emak-emak Solo duluan yang maju melabrak!!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Melihat Jam Tangan', 'Maaf banget ya, Bu Darmi... saya harus kejar rapat proyek miliaran malam ini. Lain kali saja saya mampir.', 'idle'),
      b('darmi', 'Bu Darmi', 'Senyumnya Langsung Padam', 'Oh... rapat miliaran ya. Ya sudah, silakan lewat, Pak Bos Besar. Kami cuma orang kampung pengganggu jalan.', 'shock'),
      b('laras', 'Laras', 'Menunduk Pelan', 'Mas... wajah Bu Darmi dan bapak-bapak tadi kecewa banget melihat kaca mobil langsung kamu tutup...', 'idle'),
      b('joko', 'Joko', 'Menginjak Gas', 'Mereka harus mengerti, Ras — kalau aku nggak serius di kota, kita nggak bakal pernah punya kekuatan.', 'walk'),
      b('darmi', 'Bu Darmi', 'Menatap Lampu Belakang Mobil', '(Menggerutu keras) Catat omongan Ibu! Orang yang melupakan tanah tempatnya lahir, jatuhnya nanti paling sakit!!', 'shock', true),
    ],
  },

  act3_s18_deal_gelap_vip: {
    intro: [
      b('narrator', 'Ruang VIP Hotel Jakarta • Tengah Malam', 'Puncak Godaan', 'Lampu kota Jakarta berkilau di balik jendela kaca lantai 40. Pak Hendra dan Pak Slamet menanti di meja mahoni bersama sebuah map berlambang emas.', 'idle'),
      b('hendra', 'Pak Hendra', 'Menuangkan Teh Mahal', 'Selamat datang di liga sesungguhnya, Joko. Di atas meja ini ada kontrak Proyek Lumbung Pangan Nasional senilai Rp 50 Miliar.', 'idle'),
      b('slamet', 'Pak Slamet', 'Tersenyum Licin', 'Semuanya sudah saya rapikan dari sisi regulasi, Bos Joko! Komisi 30% langsung cair ke rekening rahasia malam ini juga — aman dari pajak!', 'idle'),
      b('joko', 'Joko', 'Memandang Kertas Kontrak', 'Rp 50 Miliar... uang sebanyak ini bisa membiayai kampanye atau pabrik skala nasional dalam semalam. Tapi syaratnya harga beras rakyat akan dinaikkan!', 'shock'),
      b('hendra', 'Pak Hendra', 'Menyodorkan Pena Emas', 'Pilih sekarang, Joko: tanda tangani dan kita berdua menguasai Nusantara... atau sobek kertas ini dan rasakan perang total dariku!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengambil Pena Emas', 'Baik, Pak Hendra... Saya butuh kekuatan sebesar ini untuk menembus puncak Jakarta. Saya tanda tangani.', 'walk'),
      b('hendra', 'Pak Hendra', 'Tersenyum Dingin & Puas', 'Luar biasa... Akhirnya sang petani polos resmi menjadi bagian dari lingkaran dalam kami.', 'idle'),
      b('slamet', 'Pak Slamet', 'Menggosok Kedua Tangan', 'Besok pagi dana langsung mendarat, Bos! Rekening fiktif sudah siap 100%!', 'idle'),
      b('joko', 'Joko', 'Menatap Bayangannya di Kaca', 'Hanya sekali ini... setelah aku di puncak, aku akan membersihkan semuanya kembali. Benar kan...?', 'shock'),
      b('sari', 'Mbak Sari', 'Menerima Foto dari Pelayan VIP', '(Tangan gemetar melihat layar HP) Tidak... Joko benar-benar menandatangani kontrak kartel Pak Hendra?! Maaf, Joko... mulai malam ini aku harus menyeretmu ke KPK!', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Mengangkat Kontrak Tinggi-Tinggi', 'KRAAAK!! KRAAAK!! Lihat baik-baik, Pak Hendra, Pak Slamet — ini jawaban petani Solo untuk uang haram kalian!!', 'shock'),
      b('slamet', 'Pak Slamet', 'Terlonjak Kaget', 'HEH!! GILA LU YA?! Kertas Rp 50 Miliar disobek kayak kertas gorengan?!', 'shock'),
      b('hendra', 'Pak Hendra', 'Wajahnya Membeku Dingin', 'Cukup, Slamet. Biarkan dia keluar. (menatap mata Joko) Kamu baru saja memilih kuburanmu sendiri, Joko.', 'shock'),
      b('joko', 'Joko', 'Berbalik ke Pintu', 'Kita lihat siapa yang tumbang duluan di depan rakyat Indonesia, Pak Hendra!', 'cheer'),
      b('hendra', 'Pak Hendra', 'Mengangkat Telepon Setelah Joko Pergi', '(Suara berbisik mematikan) Halo... bebaskan orang-orang kita di Solo. Beri pelajaran yang tak akan pernah dilupakan Joko di rumahnya sendiri besok malam.', 'shock', true),
    ],
  },
};
