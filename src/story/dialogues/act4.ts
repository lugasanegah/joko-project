import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

const rally: NonNullable<DialogueBeat['stage']> = {
  location: 'alun_alun_demo', timeOfDay: 'malam',
  cast: [{ spriteId: 'raka', npcId: 'raka', x: 712, depth: 'front', facing: 'left' }, { spriteId: 'warga_3', x: 890, depth: 'mid', facing: 'left' }],
};

export const ACT4_DIALOGUES: Record<string, CardDialogueScript> = {
  act4_s19_twist_catatan_bapak: {
    intro: [
      b('narrator', 'Narator', '', 'Sepulang dari pertemuan pemasok, Joko menerima pesan Sari. Ia membawa buku timbang bapaknya ke kantor redaksi.', 'idle'),
      b('sari', 'Mbak Sari', '', 'Mas, coba letakkan peta dari buku itu di atas rencana jalan angkutan ini. Lihat titik yang dilingkari.', 'idle'),
      b('joko', 'Joko', '', 'Sawah Bapak. Kalau semua truk lewat sana, orang yang memegang tanah itu bisa meminta bayaran dari setiap pengiriman.', 'document'),
      b('sari', 'Mbak Sari', '', 'Perusahaan Hendra mengajukan jalurnya. Salah satu penyandang dananya juga membiayai partai Bu Retno. Saya masih perlu konfirmasi.', 'idle'),
      b('joko', 'Joko', '', 'Apa yang sudah bisa kita sampaikan kepada pemilik lahan, Mbak?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya ingin mendengar penjelasan pemilik lahan dulu. Boleh saya titip salinannya di sini?', 'idle'),
      b('sari', 'Mbak Sari', '', 'Boleh. Saya minta jawaban tertulis dari kedua pihak. Kalau mereka menyangkal, kita punya tanggal suratnya.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Kita tunjukkan petanya dulu, Mbak. Ada keluarga yang diminta menjual tanah minggu ini. Mereka perlu tahu.', 'idle'),
      b('sari', 'Mbak Sari', '', 'Saya tutup nama pemiliknya. Besok pagi saya minta hak jawab perusahaan.', 'idle'),
    ],
  },

  act4_s20_pengkhianatan_darmo_atau_slamet: {
    intro: [
      b('narrator', 'Gudang Solo • Hujan Deras', 'Pengkhianat di Dalam', 'Setiba di Solo, Joko mendapati lemari arsip gudang terbuka. Ia meminta Darmo memanggil Pak Slamet, orang terakhir yang meminjam daftar kiriman.', 'shock'),
      b('darmo', 'Kang Darmo', 'Masuk dengan Baju Basah', 'Ko, daftar kiriman dan alamat pengurus ada di tangan orang Hendra. Jadwal rapat besok juga ada di sana.', 'shock'),
      b('joko', 'Joko', 'Menatap Tajam ke Sekeliling', 'Kang, siapa yang pegang map ini setelah aku pulang? Ceritakan dari awal.', 'shock'),
      b('slamet', 'Pak Slamet', 'Mengelap Keringat Dingin', 'Saya hanya menerima berkas yang masuk, Pak. Kalau map itu keluar dari gudang, tanyakan kepada orang yang memegang kuncinya.', 'shock'),
      b('darmo', 'Kang Darmo', 'Membalas Melotot', 'Bapak menuduh saya? Ko, kuncinya memang padaku. Tapi ada satu lagi di kantor.', 'shock'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menggebrak Meja', 'Mulai malam ini mapnya tidak boleh dibuka lagi. Besok aku serahkan catatannya ke petugas. Kang, aku minta kamu datang untuk memberi keterangan.', 'shock'),
      b('darmo', 'Kang Darmo', 'Terdiam Kaku', 'Kamu... kamu bahkan nggak mau dengar penjelasanku empat mata dulu, Ko?', 'shock'),
      b('joko', 'Joko', 'Suara Dingin', 'Aku akan dengar penjelasanmu di sana, Kang. Pemilik gabah juga berhak tahu siapa yang melihat catatan mereka.', 'idle'),
      b('slamet', 'Pak Slamet', 'Berlari ke Toilet Umum', 'Saya Slamet, dari bagian perizinan. Saya ingin memberi keterangan soal biaya angkut. Catatan yang asli ada pada saya.', 'shock', true),
      b('narrator', 'Retakan Internal', 'Kepercayaan Memudar', 'Di luar gudang, Slamet mencatat jadwal pemeriksaannya. Di dalam, Joko dan Darmo menghitung ulang berkas yang hilang.', 'shock'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menurunkan Nada Suara', 'Taruh dulu kuncinya, Kang. Kalau masih ada yang belum kamu ceritakan, aku mau dengar. Kita bicara berdua.', 'walk'),
      b('darmo', 'Kang Darmo', 'Mendekat Setelah Ruangan Sepi', 'Tadi aku menemui orang yang membawa map itu. Di meja mereka kulihat denah gang rumah Laras.', 'shock'),
      b('joko', 'Joko', 'Terkejut', 'Rumah Laras? Apa yang mereka rencanakan, Kang?', 'shock'),
      b('darmo', 'Kang Darmo', 'Wajah Pucat Ketakutan', 'Mereka bilang mau datang besok malam, saat kamu masih rapat di Jakarta.', 'shock'),
      b('joko', 'Joko', 'Darah Langsung Mendidih', 'Terima kasih sudah bilang, Kang. Aku telepon Laras sekarang, lalu kukabari pos jaga.', 'shock'),
    ],
  },

  act4_s21_malam_teror_laras: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Saat rapat di Jakarta memasuki masa istirahat, ponsel Joko bergetar. Laras menelepon.'), stage: { cast: [] } },
      { ...b('laras', 'Laras', '', 'Mas, dengar, ya. Lampu depan mati. Ada orang di pagar, dan pintu samping digedor dari luar.', 'phone'), stage: { cast: [] } },
      { ...b('joko', 'Joko', '', 'Aku dengar, Ras. Jangan buka pagar. Bisa pindah ke dapur belakang? Aku akan cari bantuan.', 'phone'), stage: { cast: [] } },
      { ...b('narrator', 'Narator', '', 'Di Solo, hujan menutup bunyi langkah di gang. Laras mundur dari jendela. Seorang penjaga bayaran terlihat di dekat pagar.'), stage: { location: 'kampung_tetangga', timeOfDay: 'hujan', showHero: false, cast: [{ spriteId: 'preman_siluet', x: 825, facing: 'left', depth: 'mid' }] } },
      { ...b('retno', 'Bu Retno', '', 'Rapat dilanjutkan sebentar lagi. Kalau kamu pergi sekarang, kursimu kosong ketika suara dihitung.'), stage: { cast: [{ spriteId: 'retno', npcId: 'retno', x: 741, facing: 'left', depth: 'front' }] } },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Saya harus pulang, Bu. Tolong sampaikan saya tidak akan ikut pemungutan suara malam ini.', 'phone'), stage: { cast: [] } },
      { ...b('darmi', 'Bu Darmi', '', 'Ko, Laras sudah di rumah Ibu. Kami masuk lewat pintu dapur begitu penjaga ronda datang. Orang-orang tadi sudah pergi. Biar polisi yang catat laporannya.', 'phone'), stage: { cast: [] } },
      { ...b('narrator', 'Narator', '', 'Joko berangkat setelah memastikan Laras aman. Ia menempuh perjalanan malam via jalan tol, lalu tiba di Solo sebelum matahari terbit.'), stage: { cast: [], showHero: false } },
      { ...b('laras', 'Laras', '', 'Aku sudah aman, Mas. Tadi aku tidak berani ke teras. Sekarang kita tunggu terang dulu, ya.'), stage: { location: 'kampung_tetangga', timeOfDay: 'hujan', cast: [{ spriteId: 'laras_worried', npcId: 'laras', x: 730, depth: 'front', facing: 'left' }] } },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Aku minta petugas keamanan menyusul, Ras. Di sini tinggal satu suara lagi. Tolong tetap di telepon.', 'phone'), stage: { cast: [] } },
      { ...b('narrator', 'Narator', '', 'Sambungan terputus. Joko masih di ruang rapat ketika nomor Bu Darmi akhirnya masuk.', 'phone'), stage: { cast: [] } },
      { ...b('darmi', 'Bu Darmi', '', 'Ko… petugas sudah datang. Ibu bersama polisi di sini. Laras tidak tertolong.', 'phone'), stage: { cast: [] } },
      { ...b('joko', 'Joko', '', 'Aku tidak dengar lagi apa yang mereka katakan di ruang itu. Yang kuingat cuma Laras menunggu aku pulang.'), stage: { cast: [] } },
    ],
  },

  act4_s22_reaksi_bangkit: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Keesokan paginya, tiga kios di kampung masih tutup. Bu Darmi membantu Bu Ningsih mengangkat keranjang yang dijatuhkan orang-orang suruhan. Mereka mengancam pedagang yang berani memberi keterangan.', 'concerned'), stage: { location: 'kampung_tetangga', timeOfDay: 'pagi', showHero: false, illustration: 'cs20_warga_tertekan', cast: [{ spriteId: 'darmi', npcId: 'darmi', x: 425, depth: 'front', facing: 'right' }, { spriteId: 'warga_3', x: 632, depth: 'mid', facing: 'left' }, { spriteId: 'preman_1', x: 867, depth: 'back', facing: 'right' }] } },
      { ...b('narrator', 'Narator', '', 'Sore itu, keluarga yang mendapat ancaman berkumpul di alun-alun bersama mahasiswa. Mereka menyalakan lilin di depan kios yang masih tutup, supaya para pelapor tahu ada yang mau mendengar.', 'concerned'), stage: { location: 'alun_alun_demo', timeOfDay: 'senja' } },
      { ...b('raka', 'Raka', '', 'Bu Ningsih mau memberi keterangan, Pak. Tapi gara-gara ancaman semalam, anaknya takut kembali buka kios. Apa kita bisa memastikan dia tidak datang sendirian?', 'concerned'), stage: rally },
      { ...b('joko', 'Joko', '', 'Aku marah, Rak. Bukan cuma karena rumahku didatangi. Mereka membuat tetanggaku takut mencari makan. Aku ingin mendengar langsung dari orang yang mengalaminya.', 'concerned'), stage: rally },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Bawa salinan laporan ke Sari. Kalau ada yang belum pasti, jangan sebut namanya di depan umum. Aku akan datang bersama mereka waktu laporan diserahkan.', 'concerned'), stage: rally },
      { ...b('raka', 'Raka', '', 'Baik, Pak. Saya temani keluarga yang mau memberi keterangan. Bu Ningsih juga bisa minta agar namanya belum dipublikasikan.', 'concerned'), stage: rally },
      { ...b('narrator', 'Narator', '', 'Menjelang fajar, beberapa keluarga masih menunggu kabar. Di depan mereka Joko berjanji akan ikut mengawal laporan sampai ada yang bertanggung jawab.', 'concerned'), stage: { location: 'solo_sawah', timeOfDay: 'pagi', cast: [] } },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Kalian bisa bawa berkas itu kalau mau. Aku sudah terlalu lama diminta menunggu. Yang menyuruh mereka akan berhadapan langsung denganku.', 'angry'), stage: rally },
    ],
  },

  act4_s23_serangan_buzzer: {
    intro: [
      b('narrator', 'Narator', '', 'Dua hari sesudah pertemuan di alun-alun, potongan video bongkar muat beredar. Judulnya menuduh Joko menimbun beras bantuan.', 'idle'),
      { ...b('sari', 'Mbak Sari', '', 'Rekamannya berhenti sebelum truk keluar, Mas. Ada catatan jam berangkatnya?', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      b('joko', 'Joko', '', 'Ada. Sopirnya juga menyimpan tanda terima. Tapi apa orang masih mau mendengar saya?', 'document'),
      { ...b('retno', 'Bu Retno', '', 'Ada agensi yang bisa menenggelamkan video itu malam ini. Mereka tinggal menunggu persetujuanmu.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Ini buku keluar masuk barang. Nomor truk di video sama dengan yang ada di lembar penerimaan. Silakan tanyakan juga kepada penerimanya.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('sari', 'Mbak Sari', '', 'Saya sudah menghubungi mereka. Berasnya tiba sore itu. Kami akan memuat koreksinya.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Bayar agensinya. Besok saya tak mau melihat video itu lagi.', 'idle'),
      { ...b('sari', 'Mbak Sari', '', 'Mas, sekarang sopir yang bertanya soal upah pun ikut diserang. Apa itu juga pesanan Mas?', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      b('joko', 'Joko', '', 'Saya cuma minta videonya hilang. Saya harus bicara lagi dengan mereka.', 'concerned'),
    ],
  },

  act4_s24_kucing_viral_chaotic: {
    intro: [
      b('narrator', 'Narator', '', 'Wartawan mendatangi lumbung di tepi sawah untuk memeriksa jadwal truk. Seekor kucing oren menyusup di antara kaki kursi dan menyenggol mikrofon.', 'idle'),
      b('karto', 'Mbah Karto', '', 'Le, itu Oyen. Tiap ada yang buka rantang di lumbung, pasti dia yang datang duluan.', 'idle'),
      b('netizen', 'Komentar warga', '', 'Boleh tanya juru bicaranya dulu, Mas? Yang kumisnya panjang itu.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Kalau soal jam makan, dia memang yang paling tepat waktu. Sini, Yen. Kasih mereka kesempatan bertanya juga.', 'cheer'),
      b('karto', 'Mbah Karto', '', 'Mbah bawa keranjangnya. Sekarang lanjutkan saja, Le.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Tolong bawa Oyen sebentar, Mbah. Ada sopir yang sudah menunggu giliran bicara dari tadi.', 'idle'),
      b('karto', 'Mbah Karto', '', 'Ayo, Yen. Kita tunggu di luar.', 'idle'),
    ],
  },
};
