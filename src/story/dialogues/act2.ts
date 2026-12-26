import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

export const ACT2_DIALOGUES: Record<string, CardDialogueScript> = {
  act2_s7_pak_slamet_pns: {
    intro: [
      b('narrator', 'Kantor Pemda Solo • Pagi Hari', 'Meja Birokrasi', 'Aroma kopi saset dan kertas lama memenuhi ruangan. Di balik tumpukan map, Pak Slamet mengunyah kacang sambil memandang Joko malas.', 'idle'),
      b('slamet', 'Pak Slamet', 'PNS Pemda Solo', 'Hmm... permohonan izin gudang beras dan badan usaha atas nama Mas Joko, ya? Waduh, antreannya panjang banget lho, Mas.', 'idle'),
      b('joko', 'Joko', 'Petani Solo', 'Lho, Pak Slamet, saya kan sudah melengkapi seluruh dokumen dari kelurahan sampai dinas! Kata papan pengumuman selesai 3 hari!', 'shock'),
      b('slamet', 'Pak Slamet', 'Mengetuk Meja Pelan', 'Hahaha, papan pengumuman itu kan buat pajangan akreditasi, Mas! Kalau jalur normal bisa 6 bulan — itu pun kalau berkasnya nggak "hilang".', 'idle'),
      b('slamet', 'Pak Slamet', 'Berbisik Sambil Nyengir', 'Tapi kalau ada "uang pelicin" Rp 15 juta di bawah map cokelat ini... besok pagi jam 8 stempel basah langsung saya antar sendiri ke rumahmu!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menyelipkan Amplop Cokelat', 'Baik, Pak Slamet... ini "uang kopi"-nya. Saya nggak punya waktu menunggu 6 bulan sementara gabah petani membusuk di gudang.', 'walk'),
      b('slamet', 'Pak Slamet', 'Langsung Memasukkan ke Laci', 'Nahhh!! Ini baru anak muda yang paham cara kerja negeri kita! Tunggu 5 menit ya, langsung tak stempel basah!', 'idle'),
      b('joko', 'Joko', 'Menghela Napas', 'Ternyata di balik meja ber-AC, semuanya memang bisa dibeli dengan amplop...', 'idle'),
      b('slamet', 'Pak Slamet', 'Menepuk Punggung Joko', 'Kapan-kapan kalau kamu sudah jadi bos atau pejabat, ingat nama Slamet ya! Kita main proyek bareng biar cepat tajir!', 'idle'),
      b('sari', 'Mbak Sari', 'Di Balik Kaca Lorong', '(Menurunkan kamera dengan wajah kecewa) Amplop cokelat lagi... Joko, kamu baru saja menodai tanganmu sendiri di ruangan ini.', 'shock', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Mengangkat Flashdisk Kecil', 'Maaf, Pak Slamet... semua ucapan Bapak soal "uang pelicin Rp 15 juta" barusan sudah terekam jernih di alat perekam saku saya!', 'cheer'),
      b('slamet', 'Pak Slamet', 'Kacangnya Jatuh ke Lantai', 'HAAAH?! KAMU REKAM SAYA?! Heh, hapus itu!! Jangan main-main sama pejabat dinas ya!!', 'shock'),
      b('sari', 'Mbak Sari', 'Membuka Pintu Ruangan', 'Selamat pagi, Pak Slamet! Dari redaksi media Solo — mau beri klarifikasi soal tarif Rp 15 juta tadi?!', 'cheer'),
      b('slamet', 'Pak Slamet', 'Wajah Merah Padam', 'SIALAN KALIAN BERDUA!! Tunggu saja, Joko! Kamu pikir aku sendirian di kantor ini?! Semua urusanmu nanti bakal kami persulit habis-habisan!!', 'shock'),
      b('sari', 'Mbak Sari', 'Menyerahkan Salinan Flashdisk', 'Simpan salinan Flashdisk Bukti ini baik-baik, Joko! Suatu hari rekaman korupsi ini akan jadi perisai terkuatmu!', 'cheer', true),
    ],
  },

  act2_s8_bang_jago_terluka: {
    intro: [
      b('narrator', 'Gang Kampung Solo • Tengah Malam', 'Hujan Deras', 'Petir menyambar di atas atap genteng. Tiba-tiba pintu kayu rumah Joko digedor keras oleh seseorang yang hampir pingsan!', 'shock'),
      b('jago', 'Bang Jago', 'Bersimbah Darah di Teras', 'Uhuk... Ko... Joko... tolong bukain pintu sebentar aja... mereka ngejar gua pakai parang...', 'shock'),
      b('laras', 'Laras', 'Memegang Lentera dengan Gemetar', 'Ya ampun, Mas Joko!! Itu Bang Jago dari pasar! Bahunya sobek parah kena sabetan!', 'shock'),
      b('jago', 'Bang Jago', 'Tersandar di Pintu', 'Gua nolak perintah Pak Hendra buat ngebakar gudang petani desamu... jadinya dia kirim preman dari luar kota buat ngabisin gua malam ini!', 'shock'),
      b('laras', 'Laras', 'Menatap Joko Cemas', 'Kalau kita bawa masuk dan preman itu tahu dia di sini, rumah kita bisa ikut diserang, Mas! Tapi kalau kita biarkan, dia bisa mati kehabisan darah!', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Memapah Bang Jago Masuk', 'Cepat masuk, Bang! Laras, matikan lampu teras, ambil air hangat sama kain bersih! Kita nggak bakal biarkan orang yang membela petani mati di depan pintu!', 'cheer'),
      b('laras', 'Laras', 'Segera Mengobati Luka', 'Tahan sedikit ya, Bang... lukanya dalam, untung nggak kena tulang.', 'idle'),
      b('jago', 'Bang Jago', 'Menatap Joko dan Laras Lama', 'Seumur hidup gua jadi preman pasar, baru kali ini ada orang yang mau nolongin gua tanpa minta apa-apa...', 'cheer'),
      b('jago', 'Bang Jago', 'Melepas Lencana Gengnya', 'Simpan lencana perunggu ini, Ko. Mulai malam ini, nyawa gua milik kalian berdua. Kalau suatu hari ada yang berani sentuh Laras, langkahin mayat gua dulu!', 'cheer'),
      b('narrator', 'Benda Pusaka Diperoleh', 'Lencana Bang Jago', 'Lencana Persaudaraan Bang Jago kini di tangan Joko — perisai rahasia bagi nyawa Laras di masa depan!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menahan Pintu Rapat', 'Maaf banget, Bang Jago! Di dalam rumah ini ada Laras — aku nggak berani mempertaruhkan nyawa keluargaku melawan preman bersenjata!', 'shock'),
      b('joko', 'Joko', 'Mengangkat Telepon', 'Aku sudah telepon kantor polisi sektor sebelah! Tahan di pos ronda depan, sirene mereka sudah jalan ke sini!', 'idle'),
      b('jago', 'Bang Jago', 'Tertawa Pahit di Tengah Hujan', 'Hahaha... polisi? Lu pikir siapa yang bayar jaminan gua nanti? Orang-orangnya Pak Hendra juga, Ko!', 'shock'),
      b('laras', 'Laras', 'Mengintip dari Jendela', 'Mobil polisi datang, Mas... tapi lihat cara Bang Jago melotot ke arah jendela kita sambil diborgol...', 'shock'),
      b('jago', 'Bang Jago', 'Dari Belakang Mobil Polisi', '(Menatap tajam penuh dendam) Inget malam hujan ini baik-baik, Joko... Begitu gua keluar, hutang malam ini bakal gua tagih ke orang yang paling lu sayang!!', 'shock', true),
    ],
  },

  act2_s9_konfrontasi_pasar: {
    intro: [
      b('narrator', 'Gudang Beras Solo • Malam', 'Kepungan Obor', 'Bau bensin menyengat hidung! Belasan pria bertopeng berdiri mengelilingi gudang berisi dua puluh ton gabah milik warga desa.', 'shock'),
      b('hendra', 'Pak Hendra', 'Dari Balik Jendela Sedan', 'Selamat malam, Joko. Malam yang sangat kering — satu korek api saja cukup mengubah kerja keras satu desa jadi abu.', 'shock'),
      b('joko', 'Joko', 'Berdiri di Depan Pintu Gudang', 'Pak Hendra!! Bapak benar-benar sudah hilang akal sehat?! Itu makanannya seratus keluarga petani Solo!', 'shock'),
      b('hendra', 'Pak Hendra', 'Tersenyum Tenang', 'Justru saya sedang menyelamatkan mereka, Nak. Tanda tangani bagi hasil 20% untuk perusahaanku sekarang, dan semua obor ini langsung padam.', 'idle'),
      b('darmi', 'Bu Darmi', 'Mengintip dari Ujung Lorong', '(Berbisik keras) Mas Joko!! Bapak-bapak kampung sudah siap di belakang pasar bawa kentongan! Mau kita lawan atau mengalah dulu?!', 'shock', true),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Berteriak Lantang', 'PUKUL KENTONGANNYA, BU DARMI!! Nyalakan semua lampu sorot pasar — biar satu Solo lihat wajah mafia pangan sebenarnya!!', 'cheer'),
      b('darmi', 'Bu Darmi', 'Memukul Kentongan Bertubi-tubi', 'TONG! TONG! TONG! MALING BERAS!! SERBUUU!! Jangan kasih kabur preman bayaran Jakarta!!', 'cheer'),
      b('hendra', 'Pak Hendra', 'Terkejut Melihat Massa', 'Sial! Kenapa satu kampung bisa kompak keluar malam-malam begini?! Mundur semua, masuk mobil!!', 'shock'),
      b('joko', 'Joko', 'Mengangkat Tangan di Tengah Warga', 'Gudang kita selamat!! Malam ini mereka tahu: petani Solo tidak bisa dibeli atau ditakut-takuti!', 'cheer'),
      b('retno', 'Bu Retno', 'Menonton Rekaman di Jakarta', '(Tersenyum kagum) Luar biasa... seorang anak petani bisa menggerakkan ratusan warga hanya dengan satu teriakan. Dia emas politik!', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Mengangkat Kedua Tangan', 'Padamkan obor kalian!! Jangan bakar gabah warga! Saya setuju memberi jatah 20% asal kalian pergi sekarang juga!', 'idle'),
      b('hendra', 'Pak Hendra', 'Bertepuk Tangan Pelan', 'Prok... prok... Akhirnya kamu belajar seni kompromi, Joko. Orang yang hidup lama di dunia ini adalah orang yang tahu kapan harus menunduk.', 'idle'),
      b('joko', 'Joko', 'Menatap Tanah dengan Geram', 'Gudang ini selamat... tapi seperlima keringat petani sekarang mengalir ke kantong kartel.', 'shock'),
      b('darmo', 'Kang Darmo', 'Mendekat Pelan', 'Nggak apa-apa, Ko... yang penting malam ini nggak ada warga yang terluka.', 'idle'),
      b('hendra', 'Pak Hendra', 'Di Dalam Mobil', '(Terkekeh dingin) Dua puluh persen hari ini, lima puluh persen tahun depan. Pelan-pelan Joko akan jadi milikku sepenuhnya.', 'idle', true),
    ],
  },

  act2_s10_dika_sekolah: {
    intro: [
      b('narrator', 'Sekolah Desa Solo • Pagi Cerah', 'Halaman SD Negeri', 'Bel istirahat berbunyi. Di bawah pohon beringin, seorang anak berseragam merah-putih duduk memandangi rantai sepeda tuanya yang putus.', 'idle'),
      b('dika', 'Dika', 'Anak Sekolah Desa (12 thn)', 'Eh, Mas Joko! Maaf, Mas, tadi Dika dorong sepeda lewat sawah soalnya rantainya putus lagi...', 'idle'),
      b('joko', 'Joko', 'Berjongkok Melihat Sepeda', 'Waduh, giginya sudah rompal semua ini, Dik. Padahal kata Bu Guru, besok kamu mewakili kecamatan ikut olimpiade sains kan?', 'cheer'),
      b('dika', 'Dika', 'Menunduk Malu', 'Iya, Mas... tapi Ibu cuma buruh cuci, nggak punya uang buat servis. Boleh nggak Dika bantu angkut karung gabah sepulang sekolah buat nabung?', 'idle'),
      b('laras', 'Laras', 'Berdiri di Dekat Pagar', 'Kasihan banget dia, Mas... anak sepintar Dika harusnya fokus belajar, bukan mikir ongkos jalan ke kota.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mengusap Kepala Dika', 'Dengar Mas Joko ya, Dik: tanganmu ini buat pegang buku dan piala, bukan angkut karung! Sore ini kita ke toko beli sepeda merah baru!', 'cheer'),
      b('dika', 'Dika', 'Mata Membelalak Haru', 'SERIUS, MAS JOKO?! Sepeda baru beneran?! Nggak usah Dika cicil?!', 'cheer'),
      b('joko', 'Joko', 'Tersenyum Lebar', 'Gratis! Syaratnya cuma satu: besok pulang bawa piala juara buat desa Solo, dan nanti biaya sekolahmu Mas Joko bantu!', 'cheer'),
      b('dika', 'Dika', 'Memeluk Joko Erat', 'Makasih banyak, Mas Joko!! Dika janji nggak akan pernah melupakan kebaikan Mas Joko sampai Dika tua nanti!', 'cheer'),
      b('laras', 'Laras', 'Menghapus Air Mata Haru', 'Kebaikan yang kamu tanam di hati anak kecil hari ini, Mas... suatu hari nanti pasti akan tumbuh jadi pohon besar yang melindungimu.', 'cheer', true),
    ],
    afterRight: [
      b('joko', 'Joko', 'Mengeluarkan Uang Ongkos', 'Nih, ambil uang Rp 50 ribu buat naik ojek ke tempat lomba besok ya, Dik. Maaf Mas Joko belum bisa belikan sepeda — modal lagi ketat banget.', 'idle'),
      b('dika', 'Dika', 'Tersenyum Sopan', 'Wah, ini sudah banyak banget, Mas Joko! Terima kasih banyak ya, Mas! Doakan Dika menang!', 'cheer'),
      b('joko', 'Joko', 'Melambaikan Tangan', 'Semangat ujiannya besok, Dik! Hati-hati di jalan!', 'idle'),
      b('laras', 'Laras', 'Berjalan di Samping Joko', 'Kamu tetap bantu semampumu kok, Mas. Semoga usaha kita cepat besar biar bisa bantu lebih banyak anak desa.', 'idle'),
      b('narrator', 'Catatan Waktu', 'Peluang Terlewat', 'Dika tetap berangkat ujian dengan semangat, namun ikatan warisan besar dengannya belum sepenuhnya terbentuk.', 'idle'),
    ],
  },

  act2_s11_persimpangan_karir: {
    intro: [
      b('narrator', 'Pendopo Solo • Senja Emas', 'Persimpangan Nasib', 'Keberanian Joko melawan preman dan kartel kini jadi buah bibir se-Solo Raya. Dua jalan besar terbuka tepat di hadapannya.', 'idle'),
      b('retno', 'Bu Retno', 'Ketua Partai Senior', 'Selamat sore, Nak Joko. Saya sudah 25 tahun di politik, dan jarang sekali saya melihat rakyat mencintai anak muda secepat ini.', 'idle'),
      b('joko', 'Joko', 'Terkejut Hormat', 'Bu Retno... ketua partai terbesar langsung menemui petani seperti saya? Pasti bukan sekadar silaturahmi biasa.', 'shock'),
      b('retno', 'Bu Retno', 'Tersenyum Penuh Perhitungan', 'Pilkada Solo tinggal hitungan bulan. Partaiku siap mengusungmu maju jadi Pejabat / Bupati Solo — atau kamu mau tetap di luar membangun kerajaan bisnis beras sendiri?', 'idle'),
      b('darmo', 'Kang Darmo', 'Berbisik di Sampingmu', 'Pikir baik-baik, Ko! Jadi Pengusaha bikin kita pegang uang sendiri tanpa diatur partai, tapi jadi Pejabat bikin kita pegang kekuasaan hukum!', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Berdiri Tegak', 'Terima kasih kehormatannya, Bu Retno. Tapi saya memilih jalur PENGUSAHA — saya akan dirikan PT Lumbung Beras Solo dan bangun ekonomi rakyat dari bawah!', 'cheer'),
      b('retno', 'Bu Retno', 'Mengangguk Pelan', 'Keputusan yang berani. Pengusaha yang mandiri memang lebih sulit dikendalikan... tapi ingat, suatu hari jalan bisnis dan politik pasti bersilangan.', 'idle'),
      b('joko', 'Joko', 'Mengenakan Jas Batik Eksekutif', 'Mulai hari ini, petani Solo bukan cuma menanam — kita yang menguasai pabrik, merek, dan ekspor!', 'cheer'),
      b('hendra', 'Pak Hendra', 'Dari Kantor Jakarta', '(Meletakkan koran) PT Lumbung Beras Solo? Bagus... mari kita lihat seberapa tahan perusahaan kecil itu menghadapi pasar nasional.', 'shock', true),
      b('narrator', 'Evolusi Karir!', 'JOKO: PENGUSAHA BERAS', 'Joko resmi menapaki jalur Pengusaha! Kekuatan finansial dan intrik korporasi kini menanti di Bab 3.', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menjabat Tangan Bu Retno', 'Kalau aturan di atas busuk, petani akan terus jadi korban! Saya terima tawaran ini — saya siap maju menjadi Pejabat / Bupati Solo!', 'cheer'),
      b('retno', 'Bu Retno', 'Tertawa Puas', 'Sempurna!! Besok pagi baliho "JOKO ANAK PETANI SOLO" akan berdiri di setiap perempatan kota!', 'cheer'),
      b('joko', 'Joko', 'Mengenakan Seragam Dinas Putih', 'Ini bukan soal kursi empuk — ini soal membuktikan wong cilik juga bisa memimpin dengan bersih!', 'cheer'),
      b('raka', 'Raka (Ketua BEM)', 'Dari Kampus Solo', '(Menatap baliho Joko) Anak petani maju jadi pejabat lewat partai besar? Menarik... kami mahasiswa akan mengawal setiap janjimu!', 'idle', true),
      b('narrator', 'Evolusi Karir!', 'JOKO: PEJABAT SOLO', 'Joko resmi masuk ke gelanggang kekuasaan! Mesin politik dan ujian integritas menanti di Bab 3.', 'cheer'),
    ],
  },

  act2_s12_nikah_laras: {
    intro: [
      b('narrator', 'Teras Rumah Solo • Malam Berbintang', 'Momen Hati', 'Setelah hiruk-pikuk pasar dan politik, malam terasa hening. Laras duduk di kursi kayu teras sambil menatap bulan sabit.', 'idle'),
      b('laras', 'Laras', 'Calon Istri Joko', 'Mas Joko... aku senang banget lihat kamu makin dikenal orang. Tapi jujur, kadang aku merasa kamu berjalan semakin jauh ke tempat yang asing.', 'idle'),
      b('joko', 'Joko', 'Duduk di Sebelah Laras', 'Nggak pernah jauh, Ras. Mau seramai apa pun ruangan rapat di luar sana, cuma di teras ini kepalaku merasa tenang.', 'idle'),
      b('laras', 'Laras', 'Menatap dengan Mata Berbinar', 'Sebelum badai Jakarta datang menarikmu lebih kencang... maukah kita mengikat janji dan menikah sederhana di kampung ini minggu ini?', 'idle'),
      b('darmi', 'Bu Darmi', 'Menyembul dari Pagar', '(Cengengesan) Wahh!! Kalau jadi nikah minggu ini, Ibu sama emak-emak RT langsung siap masak tumpeng raksasa gratis!!', 'cheer', true),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menggenggam Kedua Tangan Laras', 'Ayo kita menikah minggu ini, Ras! Aku nggak butuh gedung hotel mewah — cukup janur kuning di gang ini, doa warga, dan senyummu di sampingku!', 'cheer'),
      b('laras', 'Laras', 'Air Mata Bahagia Menetes', 'Mas Joko... terima kasih sudah tidak pernah melupakan siapa kita sebenarnya.', 'cheer'),
      b('darmi', 'Bu Darmi', 'Berteriak ke Satu Kampung', 'ALHAMDULILLAH!! WARGA SOLO, MAS JOKO SAMA MBAK LARAS JADI NIKAH MINGGU INI!! SIAPKAN TUMPENG!!', 'cheer'),
      b('joko', 'Joko', 'Tersenyum Penuh Syukur', 'Mulai hari ini, apa pun jabatan dan badai yang menghadang di depan, kita hadapi berdua sebagai suami istri!', 'cheer'),
      b('narrator', 'Ikatan Suci Terkunci!', 'Joko & Laras Resmi Menikah', 'Laras kini menjadi istri setia Joko — sumber kekuatan terbesar sekaligus orang yang paling harus kamu lindungi di Bab 4!', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Mengusap Punggung Tangan Laras', 'Maafkan aku, Ras... bukan aku nggak mau. Tapi musuh-musuhku dari kartel lagi mengincar keras. Aku ingin menikahi kamu saat rumah kita benar-benar aman.', 'walk'),
      b('laras', 'Laras', 'Tersenyum Sabar Meski Sedih', 'Aku mengerti, Mas... aku tahu tanggung jawab di pundakmu sekarang sebesar gunung.', 'idle'),
      b('joko', 'Joko', 'Berjanji Tegas', 'Tunggu aku sebentar lagi ya, Ras. Begitu badai ini lewat, aku pulang membawa semua yang terbaik untukmu.', 'idle'),
      b('laras', 'Laras', 'Menyentuh Selendang Batik', 'Pintu rumah ini selalu terbuka buatmu, Mas. Jangan sampai kekuasaan membuatmu lupa jalan pulang...', 'idle'),
      b('darmi', 'Bu Darmi', 'Menggeleng Pelan di Pagar', '(Bergumam) Aduh, Mas Joko... semoga saja penundaan ini bukan keputusan yang nanti kamu sesali seumur hidup.', 'shock', true),
    ],
  },
};
