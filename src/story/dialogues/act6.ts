import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

export const ACT6_DIALOGUES: Record<string, CardDialogueScript> = {
  act6_s31_trump_tarif_200: {
    intro: [
      b('narrator', 'Istana Merdeka • Pagi Cerah', 'Hotline Gedung Putih', 'Telepon merah berdering keras di ruang kerja utama! Sambungan video langsung dari Washington D.C. menampilkan sosok berambut pirang ikonik yang tampak berapi-api!', 'shock'),
      b('trump', 'Presiden Trump (AS)', 'Ruang Oval — Washington', 'Listen to me, Joko! Beras organik Solo-mu terlalu laku di supermarket Amerika — petani kami ribut semua! Ini tidak adil, totally unfair!', 'shock'),
      b('joko', 'Joko', 'Tersenyum Tenang', 'Selamat pagi, Tuan Presiden Trump. Beras Solo memang enak dan wangi — rakyat Amerika sendiri yang suka membelinya.', 'cheer'),
      b('trump', 'Presiden Trump (AS)', 'Menunjuk Kamera Tajam', 'Besok pagi aku pasang TARIF 200% untuk semua berasmu! Kecuali kamu mau tanda tangan kontrak impor besar-besaran dari Amerika sekarang juga!', 'shock'),
      b('netizen', 'Netizen +62', 'Live Update KTT Global', '"WADUH TRUMP PASANG TARIF 200% BUAT BERAS SOLO!! LAWAN BALIK ATAU AJAK NEGO ART OF THE DEAL, BANG JOKO?!"', 'shock', true),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Berdiri Tegak di Depan Bendera', 'Silakan pasang tarif 200%, Tuan Trump! Besok pagi juga seluruh kapal beras Solo saya alihkan ke Eropa, Timur Tengah, dan Asia — plus kami pasang tarif balasan!', 'cheer'),
      b('trump', 'Presiden Trump (AS)', 'Terkejut Lalu Terkekeh', 'Whoa!! Hold on! Tough farmer from Solo! Very stubborn — nobody talks back to me like that! Maybe you’re smarter than they said!', 'shock'),
      b('joko', 'Joko', 'Menutup Panggilan dengan Wibawa', 'Indonesia bersahabat dengan semua bangsa, tapi petani kami tidak akan pernah tunduk pada ancaman tarif!', 'cheer'),
      b('netizen', 'Netizen +62', 'Heboh Satu Dunia!', '"ANJIR PETANI SOLO BERANI ADU NYALI SAMA TRUMP!! MEDIA AMERIKA LANGSUNG BAHAS BERAS SOLO!! 🇮🇩🔥"', 'cheer'),
      b('sari', 'Mbak Sari', 'Laporan Internasional', 'Meskipun ekspor jangka pendek terguncang, wibawa kedaulatan Joko di mata dunia melonjak drastis!', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Tersenyum Diplomatis', 'Tuan Trump, saya sudah baca buku Anda — mari kita lakukan "Art of the Deal" yang sama-sama menang!', 'cheer'),
      b('joko', 'Joko', 'Menyodorkan Tawaran Cerdas', 'Hapus tarif 200% untuk beras organik Solo, dan sebagai gantinya Indonesia membeli 5.000 unit traktor pintar buatan pabrik pekerja Amerika!', 'cheer'),
      b('trump', 'Presiden Trump (AS)', 'Mata Langsung Berbinar!', 'WAIT A SECOND! Five thousand American tractors?! THAT IS TREMENDOUS!! Best rice, best tractors, best deal in history!!', 'cheer'),
      b('joko', 'Joko', 'Berjabat Tangan Virtual', 'Deal, Tuan Presiden! Petani Solo dapat traktor canggih, dan warga New York tetap bisa makan nasi pulen!', 'cheer'),
      b('netizen', 'Netizen +62', 'Kagum Berat!', '"KELAS!! TRUMP AJA BISA DI-HANDLE PAKAI JURUS TAWAR-MENAWAR PASAR KLEWER SOLO!! 😂🤝"', 'cheer', true),
    ],
  },

  act6_s32_putin_barter_pupuk: {
    intro: [
      b('narrator', 'Istana Merdeka • Senja Menjelang Malam', 'Krisis Pupuk Dunia', 'Perang dagang global membuat harga pupuk dunia melonjak tiga kali lipat! Di tengah rapat darurat, panggilan terenkripsi masuk langsung dari Moskow.', 'shock'),
      b('putin', 'Presiden Putin (Rusia)', 'Kremlin — Moskow', 'Selamat sore, Tuan Joko. Saya mendengar petani Indonesia terancam gagal tanam karena mahalnya harga pupuk dunia.', 'idle'),
      b('joko', 'Joko', 'Serius', 'Benar, Yang Mulia Presiden Putin. Jika harga pupuk tidak turun minggu ini, musim panen nasional bisa terancam.', 'shock'),
      b('putin', 'Presiden Putin (Rusia)', 'Menatap Dingin & Tegas', 'Rusia siap mengirim sepuluh kapal pupuk murah langsung ke Semarang — sistem barter dengan rempah dan beras, tanpa dolar. Tapi saya tahu, blok Barat akan mengancam sanksi.', 'idle'),
      b('sari', 'Mbak Sari', 'Berbisik di Ruang Rapat', 'Dilema geopolitik terbesar, Joko! Terima barter demi menyelamatkan petani segera, atau pegang teguh politik bebas-aktif dan bangun pabrik pupuk mandiri?', 'shock', true),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengetuk Meja Tegas', 'Prioritas nomor satu saya adalah perut 270 juta rakyat dan jutaan petani desa! Kirim sepuluh kapal pupuk itu ke Pelabuhan Tanjung Mas!', 'cheer'),
      b('putin', 'Presiden Putin (Rusia)', 'Mengangguk Singkat', 'Pemimpin yang berani menempatkan rakyatnya di atas tekanan asing. Kapal berangkat malam ini juga.', 'idle'),
      b('darmi', 'Bu Darmi', 'Dari Desa Solo', 'ALHAMDULILLAH!! Harga pupuk di toko tani langsung turun 60% pagi ini!! Panen raya bakal pecah rekor, Mas Joko!!', 'cheer', true),
      b('trump', 'Presiden Trump (AS)', 'Pernyataan Keras Gedung Putih', 'Indonesia barter dengan Moskow?! Penasihatku sedang menyiapkan nota protes keras untuk Joko!', 'shock', true),
      b('joko', 'Joko', 'Menatap Cakrawala', 'Biar dunia ribut di meja diplomat — yang penting malam ini tidak ada satu pun keluarga petani yang kelaparan!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Berbicara Tenang & Berwibawa', 'Terima kasih atas tawarannya, Yang Mulia. Namun Indonesia memegang teguh politik bebas-aktif — kami tidak ingin terseret tarik-menarik blok dunia.', 'idle'),
      b('joko', 'Joko', 'Membalik Lembar Rencana', 'Dana darurat hari ini langsung kita alihkan membangun pabrik pupuk organik lokal berbasis limbah pertanian bersama para petani sendiri!', 'cheer'),
      b('putin', 'Presiden Putin (Rusia)', 'Tersenyum Tipis', 'Sikap non-blok yang konsisten sejak zaman Soekarno. Rusia menghormati kedaulatan pilihan Anda, Tuan Joko.', 'idle'),
      b('sari', 'Mbak Sari', 'Berita Utama Dunia', 'Para pengamat geopolitik di New York, Beijing, dan Moskow serempak memuji kenegarawanan sang Petani Solo!', 'cheer'),
      b('joko', 'Joko', 'Menghela Napas', 'Biayanya memang berat sekarang, tapi Indonesia berdiri tegak di atas kakinya sendiri!', 'cheer'),
    ],
  },

  act6_s33_kudeta_tengah_malam: {
    intro: [
      b('narrator', 'Istana Merdeka • 01:15 WIB', 'MALAM KUDETA!!', 'Petir menyambar di atas kubah Istana! Pintu aula utama tiba-tiba didobrak — Bu Retno melangkah masuk diapit Pak Hendra dan belasan petinggi faksi parlemen!', 'shock'),
      b('retno', 'Bu Retno', 'Menatap Dingin di Bawah Kilat', 'Waktu bermainmu sudah habis, Joko! Sidang paripurna darurat tengah malam sudah kuorum — kami resmi melengserkanmu dan membekukan seluruh asetmu malam ini!', 'shock'),
      b('hendra', 'Pak Hendra', 'Tersenyum Kemenangan', 'Dari Bab 1 sudah kukatakan: kamu cuma petani kecil yang kami pinjami panggung. Sekarang kembalikan kunci kekuasaan ini pada pemilik aslinya!', 'shock'),
      b('joko', 'Joko', 'Mendengar Gemuruh dari Luar Gerbang', 'Tunggu... dengar suara di luar jendela hujan itu?! Ribuan lampu HP dan megafon Raka bersama rakyat mulai memadati gerbang Istana!', 'shock'),
      b('raka', 'Raka (Ketua BEM)', 'Dari Luar Gerbang Istana', 'BANG JOKO!! KAMI TAHU MEREKA SEDANG KUDETA DI DALAM!! BUKA GERBANG UNTUK RAKYAT — ATAU KAMU MAU SAPU BERSIH MEREKA DENGAN KOMANDO APARAT?!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Tersenyum Dingin Sambil Menekan Tombol', 'Kalian lupa satu hal, Bu Retno, Pak Hendra... Istana ini bukan milik partai — Istana ini milik rakyat! BUKA SEMUA GERBANG ISTANA SEKARANG!!', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Memimpin Ribuan Warga & Kamera Live', 'SELURUH INDONESIA MENONTON LIVE!! Lihat wajah para perancang kudeta tengah malam di ruangan ini!!', 'cheer'),
      b('retno', 'Bu Retno', 'Mundur Pucat Ketakutan', 'MUSTAHIL!! Bagaimana mungkin puluhan ribu orang rela hujan-hujanan jam satu pagi cuma buat membela seorang petani dari Solo?!', 'shock'),
      b('hendra', 'Pak Hendra', 'Menutupi Wajah dari Kamera Sari', 'Matikan kamera itu!! Sialan, rencana sepuluh tahun kita hancur berkeping-keping malam ini!!', 'shock'),
      b('joko', 'Joko', 'Berdiri di Tengah Sorak Rakyat', 'Malam kudeta selesai. Rakyat baru saja menuliskan sejarah dengan tangan mereka sendiri!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Suara Membeku Seperti Es', 'Kalian datang ke ruanganku di tengah malam sambil lupa siapa yang memegang komando pasukan pengamanan tertinggi?', 'shock'),
      b('joko', 'Joko', 'Mengangkat Tangan Memberi Isyarat', 'KOMANDAN!! Tutup semua pintu aula! Tangkap Pak Hendra dan seluruh komplotan kudeta ini malam ini juga tanpa kompromi!', 'shock'),
      b('hendra', 'Pak Hendra', 'Diborgol Keras oleh Pasukan', 'JOKO!! INI PENYALAHGUNAAN KEKUASAAN!! Kamu... kamu sudah berubah menjadi tirani yang jauh lebih kejam daripada kami!!', 'shock'),
      b('retno', 'Bu Retno', 'Menatap Penuh Dendam Saat Digiring', 'Nikmati tahtamu malam ini, Joko... Tapi penguasa yang memerintah dengan ketakutan tidak akan pernah tidur nyenyak!', 'shock'),
      b('narrator', 'Kudeta Runtuh', 'Aura Kekuasaan Mutlak', 'Seluruh lawan politik gemetar menyebut nama Joko. Tak ada lagi yang berani menantang — namun harga moralnya sangat mahal.', 'shock'),
    ],
  },

  act6_s34_pengampunan_darmo: {
    intro: [
      b('narrator', 'Sawah Pusaka Solo • Senja Hangat', 'Pertemuan Terakhir Sahabat Lama', 'Setelah badai politik dan kudeta mereda, Joko berjalan sendiri ke gubuk tua di pinggir sawah Solo. Di sana, seseorang sudah duduk berlutut menunggunya.', 'idle'),
      b('darmo', 'Kang Darmo', 'Menunduk Memegang Map Tua', 'Ko... akhirnya aku bisa menemuimu lagi di tempat semua ini dimulai. Ini... Sertifikat Asli Sawah Pusaka bapakmu. Aku berhasil mengambilnya kembali dari brankas Pak Hendra.', 'idle'),
      b('joko', 'Joko', 'Memandang Sertifikat Itu Lama', 'Darmo... begitu banyak darah, air mata, dan pengkhianatan yang terjadi sejak senja Bab 1 dulu.', 'idle'),
      b('darmo', 'Kang Darmo', 'Air Mata Jatuh ke Tanah Sawah', 'Ibuku sekarang sudah sehat berkat perjuangan waktu itu... tapi rasa bersalahku padamu nggak pernah hilang sedetik pun, Ko.', 'shock'),
      b('darmo', 'Kang Darmo', 'Menyerahkan Kedua Tangannya', 'Kalau kamu mau menyerahkanku ke pengadilan malam ini, aku ikhlas, Ko. Aku nggak pantas lagi memanggilmu saudara...', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengangkat Bahu Darmo untuk Berdiri', 'Sudah, Mo... bangun. Terlalu banyak orang di Jakarta sana yang hidup dari kebencian dan dendam. Aku nggak mau kita berdua ikut mati di dalamnya.', 'cheer'),
      b('darmo', 'Kang Darmo', 'Memeluk Joko Sambil Menangis Lega', 'Joko... kamu benar-benar masih Joko yang dulu berbagi nasi bungkus denganku di pematang sawah ini!!', 'cheer'),
      b('joko', 'Joko', 'Tersenyum Hangat Memegang Sertifikat', 'Sawah Pusaka sudah kembali ke rumah. Ayo kita jaga desa Solo ini bareng-bareng — kali ini tanpa rahasia lagi.', 'cheer'),
      b('karto', 'Mbah Karto', 'Tersenyum dari Gubuk Sawah', 'Almarhum bapakmu di atas sana pasti tersenyum lebar melihat kalian berdua kembali akur, Le.', 'cheer', true),
      b('narrator', 'Pusaka Kembali!', 'Sertifikat Sawah Pusaka Utuh', 'Persaudaraan sejati pulih sepenuhnya! Jalan menuju Secret Ending Persaudaraan Sejati kini terbuka!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menerima Sertifikat dengan Wajah Tenang', 'Terima kasih sudah mengembalikan tanah warisan bapakku, Mo. Aku sudah tidak membencimu lagi di dalam hati.', 'idle'),
      b('joko', 'Joko', 'Menatap Lurus Mata Darmo', 'Tapi kalau aku memaafkan kesalahan besar hanya karena kamu sahabatku, apa bedanya aku dengan pejabat korup yang kubenci? Hukum harus tetap ditegakkan.', 'idle'),
      b('darmo', 'Kang Darmo', 'Mengangguk Pasrah & Hormat', 'Kamu benar, Ko... Aku siap menjalani hukuman di pengadilan dengan kepala tegak. Terima kasih sudah pernah jadi sahabat terbaikku.', 'idle'),
      b('sari', 'Mbak Sari', 'Menyaksikan dari Kejauhan', '(Mencatat lirih) Keputusan paling berat seorang pemimpin: menegakkan keadilan bahkan terhadap orang yang paling ia kenal.', 'idle', true),
      b('narrator', 'Keadilan Tanpa Pandang Bulu', 'Babak Akhir Menanti', 'Sertifikat Sawah Pusaka kembali aman — kini hanya dua langkah lagi menuju takdir pamungkas Joko.', 'idle'),
    ],
  },

  act6_s35_pilihan_hati_laras: {
    intro: [
      b('narrator', 'Teras Rumah Solo • Senja Keemasan', 'Dua Langkah Menuju Akhir', 'Angin sore membawa harum padi yang baru dipanen. Di atas meja kayu tergeletak dua benda yang merangkum seluruh hidup Joko: Pin Garuda Kekuasaan dan Selendang Batik Laras.', 'idle'),
      b('laras', 'Laras (atau Kenangan Laras)', 'Suara Paling Lembut di Hati Joko', 'Lihatlah dirimu sekarang, Mas Joko... Dari petani sederhana bercaping bambu sampai mengguncang Jakarta dan para pemimpin dunia.', 'idle'),
      b('joko', 'Joko', 'Menyentuh Selendang Batik Pelan', 'Ras... jujur, semakin tinggi aku mendaki, semakin kencang angin yang mencoba membuatku lupa siapa aku sebenarnya.', 'idle'),
      b('laras', 'Laras', 'Menatap Langit Jingga Gunung Lawu', 'Di persimpangan terakhir ini, tidak ada yang berhak memaksamu lagi, Mas. Apa yang sebenarnya paling dicari hatimu?', 'idle'),
      b('joko', 'Joko', 'Menarik Napas Dalam', 'Apakah aku meletakkan semua kursi dan ambisi ini demi pulang hidup damai di Solo... atau melangkah sampai garis akhir menuntaskan takdir sejarah?!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Meletakkan Pin Kekuasaan di Meja', 'Cukup sudah semua perang, kamera, dan pengkhianatan ini. Kursi setinggi apa pun bisa diisi orang lain — tapi ketenangan hati dan cinta sejati cuma datang sekali.', 'cheer'),
      b('laras', 'Laras', 'Mata Berbinar Penuh Haru', 'Mas Joko... kamu benar-benar memilih pulang ke rumah kita di Solo?', 'cheer'),
      b('joko', 'Joko', 'Menggenggam Selendang Batik Erat', 'Ya, Ras. Besok aku akan mengumumkan ke seluruh negeri bahwa tugasku di panggung kekuasaan sudah cukup.', 'cheer'),
      b('netizen', 'Netizen +62', 'Terkejut & Terharu Se-Indonesia!', '"GILA!! DI PUNCAK KEJAYAAN DIA MALAH MEMILIH MUNDUR DEMI CINTA & KEDAMAIAN DI SOLO!! LEGEND SEJATI!! 😭❤️"', 'cheer', true),
      b('narrator', 'Menuju Section Terakhir (36/36)', 'Keputusan Hati Tercatat', 'Satu langkah pamungkas lagi sebelum tirai sejarah menutup kisah Sang Petani Solo!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menyematkan Pin Garuda & Mengikat Selendang', 'Aku tidak akan berhenti satu langkah sebelum garis finis! Jutaan petani, mahasiswa, dan anak sekolah seperti Dika menaruh harapan di pundakku!', 'cheer'),
      b('laras', 'Laras', 'Tersenyum Bangga', 'Kalau begitu melangkahlah dengan kepala tegak, Mas Joko. Aku tahu dunia memang membutuhkanmu di sana.', 'cheer'),
      b('joko', 'Joko', 'Berjalan Menuju Cahaya Panggung Akhir', 'Semua pengkhianatan, semua tawa, dan semua air mata dari 35 section ini bermuara di satu momen terakhir!', 'walk'),
      b('netizen', 'Netizen +62', 'Jutaan Penonton Menahan Napas!', '"SECTION 36 / 36 SEBENTAR LAGI!! SIAPKAN CHAT & GIFT TERAKHIR KALIAN!! ENDING MANA YANG BAKAL KELUAR?!"', 'cheer', true),
      b('narrator', 'Puncak Takdir Terbuka', 'Section 36/36 Menanti!', 'Seluruh 16 tokoh dan seluruh rakyat Nusantara kini menatap keputusan terakhir Joko!', 'cheer'),
    ],
  },

  act6_s36_keputusan_final: {
    intro: [
      b('narrator', 'SECTION PAMUNGKAS (36 / 36)', 'Langit Emas Nusantara', 'Tiga puluh enam section telah dilalui. Dari sepetak sawah di kaki Gunung Lawu, melawan preman pasar, PNS korup, pengkhianatan sahabat, hingga berhadapan dengan Trump, Xi, dan Putin!', 'cheer'),
      b('dika', 'Dika & Bu Darmi', 'Dari Desa Solo', 'Kami semua nonton dari balai desa, Pak Joko!! Apa pun akhirnya nanti, Bapak sudah jadi kebanggaan tanah Solo selamanya!', 'cheer'),
      b('sari', 'Mbak Sari & Raka', 'Dari Jakarta', 'Pena sejarah sudah siap menuliskan bab terakhir perjalananmu, Joko. Dunia akan mengenang pilihanmu malam ini!', 'cheer'),
      b('karto', 'Mbah Karto & Si Mpus', 'Di Bawah Langit Bintang', 'Angin berputar kencang, Le... Langit Solo terbuka lebar menyambut warisan apa yang kamu tinggalkan!', 'idle'),
      b('joko', 'Joko', 'Menatap Lurus ke Penonton TikTok LIVE', 'Satu keputusan terakhir! Kalian yang sejak awal menemaniku lewat chat dan gift — tentukan akhir dari kisah JOKO: SANG PETANI SOLO!', 'cheer'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Berdiri Tegak di Bawah Cahaya Emas', 'Biarlah sejarah mencatat dengan tinta emas: seorang anak petani dari Solo berdiri di puncak tanpa pernah menjual rakyat dan hati nuraninya!', 'cheer'),
      b('laras', 'Laras', 'Tersenyum Penuh Kedamaian', 'Angin senja akhirnya terasa hangat lagi, Mas Joko... perjalanan panjang kita terbayar lunas.', 'cheer'),
      b('dika', 'Dika', 'Mengangkat Piala & Sepeda', 'Terima kasih, Pak Joko!! Kami generasi baru akan menjaga sawah dan negeri ini sebersih yang Bapak ajarkan!', 'cheer'),
      b('netizen', 'Netizen +62', 'Sorak Menggema Se-Nusantara!', '"ABSOLUTE CINEMA!! 😭🔥👏 DARI PETANI SOLO MENJADI LEGENDA NUSANTARA!!"', 'cheer'),
      b('narrator', 'TAKDIR TERKUNCI!', 'Membuka Cutscene Ending...', 'Tirai sejarah perlahan tertutup — saksikan Ending yang berhasil kalian buka malam ini!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menatap Langit yang Berubah Warna', 'Tak ada lagi batas, tak ada lagi aturan lama yang bisa mengurung langkahku! Jika dunia ini panggung gila, maka aku yang memegang kendalinya!', 'shock'),
      b('karto', 'Mbah Karto', 'Memutar Jam Saku Tua', 'Hahaha!! Langit berbintang mulai berputar, Le! Bersiaplah menerima akhir yang paling tidak pernah diduga siapa pun!', 'shock'),
      b('netizen', 'Netizen +62', 'Kolom Chat Meledak Total!', '"WADUH APA YANG TERJADI?! KENAPA LANGITNYA BERUBAH?! PLOT TWIST TERAKHIR!! 😱🌌🔥"', 'shock'),
      b('joko', 'Joko', 'Tersenyum Misterius ke Kamera', 'Terima kasih sudah bermain sampai titik terakhir... Sekarang, saksikan konsekuensi dari semua pilihan kalian!', 'shock'),
      b('narrator', 'TAKDIR TERKUNCI!', 'Membuka Cutscene Ending...', 'Langit terbelah oleh cahaya senja dan bintang — saksikan Ending yang berhasil kalian buka malam ini!', 'shock'),
    ],
  },
};
