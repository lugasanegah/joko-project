import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

const nationalDebate: NonNullable<DialogueBeat['stage']> = {
  location: 'studio_debat', illustration: 'cs24_debat',
  cast: [{ spriteId: 'politisi', x: 750, depth: 'front', facing: 'left' }],
};
const fromSolo: NonNullable<DialogueBeat['stage']> = { location: 'dunia_maya', showHero: false, cast: [], illustration: 'cs22_netizen' };
export const PRESIDENTIAL_INAUGURATION: DialogueBeat[] = [
  { ...b('narrator', 'Narator', '', 'Beberapa pekan berlalu. Warga datang ke tempat pemungutan suara. Seusai penghitungan nasional, Joko dinyatakan memenangi pemilihan presiden.'), stage: { location: 'ruang_pelantikan', showHero: false, cast: [] }, durationSec: 5.5 },
  { ...b('joko', 'Joko', '', 'Saya bersumpah akan memenuhi kewajiban Presiden Republik Indonesia dengan sebaik-baiknya dan seadil-adilnya.'), stage: { location: 'ruang_pelantikan', timeOfDay: 'pagi', illustration: 'cs18_pelantikan', cast: [] }, inauguratesPresident: true, revealItems: ['pin_garuda'], durationSec: 7 },
  { ...b('narrator', 'Narator', '', 'Setelah pelantikan, undangan KTT pangan sudah menunggu di meja. Sebagai kepala negara, Joko akan membawa usulan yang diuji kembali oleh timnya: harga yang adil bagi petani dan pasokan yang cukup untuk warga.'), stage: { location: 'ruang_pelantikan', timeOfDay: 'pagi', cast: [] }, durationSec: 6 },
];

export const ACT5_DIALOGUES: Record<string, CardDialogueScript> = {
  act5_s25_skandal_kpk_sari: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Setelah mendapat jadwal penerimaan laporan, Sari menemani Joko ke meja laporan KPK. Mereka membawa daftar proyek dan tanggal pertemuan. Rekaman tetap tersegel.'), stage: { location: 'kantor_kpk', timeOfDay: 'pagi', cast: [{ spriteId: 'sari', npcId: 'sari', x: 725, depth: 'front', facing: 'left' }, { spriteId: 'penyidik', x: 900, depth: 'mid', facing: 'left' }] } },
      { ...b('sari', 'Mbak Sari', '', 'Tanda terimanya sudah ada. Bukti asli tetap kita serahkan langsung ke penyidik saat diminta. Saya belum akan menayangkan isinya.'), stage: { location: 'kantor_kpk', timeOfDay: 'pagi', cast: [{ spriteId: 'sari', npcId: 'sari', x: 725, depth: 'front', facing: 'left' }, { spriteId: 'penyidik', x: 900, depth: 'mid', facing: 'left' }] } },
      { ...b('narrator', 'Narator', '', 'Di Solo, Dika memberi tahu gurunya siapa yang mengantar sepeda dan kapan. Sekolah mengirimkan catatan pembelian kepada penyidik untuk mencocokkan anggaran, tanpa membawa murid ke depan kamera.'), stage: { location: 'sekolah_desa', timeOfDay: 'pagi', showHero: false, cast: [{ spriteId: 'dika', npcId: 'dika', x: 550, depth: 'front', facing: 'right', scale: 0.8 }] } },
      b('narrator', 'Narator', '', 'Beberapa pekan kemudian, DPR menggelar rapat dengar pendapat soal anggaran lumbung. Pemeriksaan KPK tetap berjalan terpisah. Joko datang dengan jas batik untuk memberi keterangan pribadi.'),
      b('slamet', 'Pak Slamet', '', 'Saya menerima arahan beliau. Kalau ingin tahu siapa yang menyetujui anggarannya, silakan periksa nama di berkas.'),
      b('joko', 'Joko', '', 'Nama saya memang ada di sana, Pak. Itu sebabnya saya datang. Boleh saya jawab dengan catatan yang saya bawa?'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya minta rekening proyek diperiksa. Untuk rekamannya, saya serahkan kepada penyidik, dengan tanggal dan sumber yang bisa ditelusuri.'),
      b('sari', 'Mbak Sari', '', 'Kita tunggu pemeriksaan. Siaran malam ini akan menjelaskan dokumen yang sudah boleh dibuka.'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Bu Retno, minta rapat berhenti dulu. Saya perlu bicara dengan Bapak Slamet sebelum catatan itu dibuka.'),
      b('sari', 'Mbak Sari', '', 'Kalau pintunya ditutup, pertanyaannya tetap ada, Joko. Saya akan lanjutkan verifikasi lewat berkas lain.'),
    ],
  },

  act5_s26_demo_mahasiswa_raka: {
    intro: [
      b('narrator', 'Narator', '', 'Di luar ruang rapat, mahasiswa menunggu jawaban soal harga pangan. Raka mengulurkan lembar tuntutan melalui pagar.', 'idle'),
      b('raka', 'Raka', '', 'Pak, masih ingat kuitansi dari lima desa itu? Sekarang ada dua belas. Kami ingin tahu kapan masyarakat bisa memeriksa harga beli.', 'idle'),
      b('joko', 'Joko', '', 'Boleh saya baca dulu sebelum memberi jawaban?', 'idle'),
      b('raka', 'Raka', '', 'Silakan. Kalau Bapak setuju, tanda tangani di sini. Kalau ada yang tak bisa dipenuhi, jelaskan di depan mereka.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya bisa membuka catatan pembelian koperasi. Untuk anggaran pemerintah, saya ikut meminta jadwal pemeriksaannya. Tulis dua hal itu terpisah, ya.', 'idle'),
      b('raka', 'Raka', '', 'Baik. Kami simpan salinannya. Bulan depan kami akan menagih janji Bapak.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Saya belum berani menandatangani ini. Tolong kirimkan salinan lengkapnya lewat sekretariat. Saya harus kembali ke rapat.', 'idle'),
      b('raka', 'Raka', '', 'Kami sudah mengirim tiga surat, Pak. Kali ini, tolong jangan biarkan mereka menyuruh kami mengirim yang keempat.', 'idle'),
      b('narrator', 'Narator', '', 'Pintu ditutup. Di luar pagar, mahasiswa membacakan ketiga surat yang belum dijawab.', 'idle'),
    ],
  },

  act5_s27_boomerang_dika_atau_darmi: {
    intro: [
      b('narrator', 'Narator', '', 'Di Jakarta, Joko menerima dua undangan untuk hari yang sama. Pengurus koperasi mengadakan rapat di Solo. Bu Retno menyiapkan pertemuan dengan para penyandang dana di Jakarta.', 'idle'),
      { ...b('darmi', 'Bu Darmi', '', 'Ko, ini soal ongkos angkut. Kalau cuma orang kantor yang datang, siapa yang bisa jawab kenapa uang terima kami berkurang?', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('retno', 'Bu Retno', '', 'Orang yang bisa membiayai pengirimanmu ada di Jakarta besok. Kalau kamu pulang, saya tak bisa menjamin mereka mau menunggu.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Saya pulang, Bu Darmi. Siapkan karcis dari tiap sopir, ya. Kita cocokkan dengan yang ada di buku saya.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('narrator', 'Narator', '', 'Besok paginya Joko duduk bersama para petani. Mereka menemukan biaya tambahan di tiga jalur angkutan.'), stage: { location: 'posko_warga', timeOfDay: 'pagi', cast: [{ spriteId: 'darmi', npcId: 'darmi', x: 735, facing: 'left', depth: 'front' }] } },
      { ...b('darmi', 'Bu Darmi', '', 'Nah, sekarang kelihatan. Kalau Ibu cuma baca jumlah akhirnya, mana tahu uangnya berhenti di mana?'), stage: { location: 'posko_warga', timeOfDay: 'pagi' } },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Saya tetap di Jakarta, Bu. Tolong kirim foto karcisnya. Saya tanyakan langsung kepada pemilik truk.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('darmi', 'Bu Darmi', '', 'Baik, Ko. Tapi yang menunggu jawabanmu di sini juga punya pekerjaan.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      b('narrator', 'Narator', '', 'Para pemilik truk menawarkan tambahan armada. Saat Joko meminta rincian ongkos, mereka mempersilakannya bicara dengan Bu Retno.', 'idle'),
    ],
  },

  act5_s28_tawaran_capres_atau_konglomerat: {
    intro: [
      b('narrator', 'Narator', '', 'Beberapa tahun sejak koperasi berdiri, persoalan ongkos pangan menjadi perdebatan nasional. Seusai masa kerja pengurus daerah, koalisi mengundang Joko ke Jakarta.', 'idle'),
      b('retno', 'Bu Retno', '', 'Pengurus pusat sepakat menawarkan pencalonan presiden kepadamu. Jawabanmu saya tunggu sebelum rapat besok.', 'idle'),
      b('joko', 'Joko', '', 'Kalau saya maju, Bu, siapa yang boleh memeriksa daftar penyumbang kampanye saya?', 'idle'),
      b('retno', 'Bu Retno', '', 'Kamu boleh minta daftarnya. Cuma jangan kaget kalau ada yang merasa ikut membawamu sejauh ini.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya bersedia maju, Bu. Kalau nama pemberinya tak boleh dicatat, uangnya jangan diterima.', 'idle'),
      b('retno', 'Bu Retno', '', 'Besok koalisi mendaftarkan namamu. Saya yang akan mengurus perundingan dengan para pendukung kita.', 'idle'),
      b('narrator', 'Narator', '', 'Undangan debat tiba. Tim Joko memintanya menyiapkan jawaban tentang biaya angkutan dari sawah hingga pelabuhan.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Saya tidak maju, Bu. Penggilingan kami beberapa kali berhenti bulan ini. Saya ingin pulang dan membenahinya.', 'idle'),
      b('retno', 'Bu Retno', '', 'Baik. Tapi jangan heran kalau suatu hari kamu masih perlu menemui orang-orang di ruangan ini.', 'idle'),
      b('joko', 'Joko', '', 'Saya paham, Bu. Untuk sekarang saya ingin duduk dulu dengan mereka yang menunggu di gudang.', 'idle'),
    ],
  },

  act5_s29_kontak_global_awal: {
    intro: [
      b('narrator', 'Narator', '', 'Menjelang debat, Joko mengikuti forum dagang melalui sambungan video. Para calon diminta menanggapi usulan jalur kereta barang ke pelabuhan.', 'idle'),
      b('xi', 'Presiden Xi', '', 'Kami siap membahas pembiayaan jalur itu. Sebagai imbalannya, kami memerlukan jaminan volume angkutan setiap tahun.', 'idle'),
      b('joko', 'Joko', '', 'Saya masih calon, jadi belum bisa membuat perjanjian. Kalau panen turun, siapa yang menanggung kekurangannya?', 'idle'),
      b('xi', 'Presiden Xi', '', 'Itu perlu dirundingkan. Apakah Anda bersedia membawa usulan ini ke pembahasan berikutnya?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya bersedia membahasnya. Tolong sertakan perkiraan biaya ketika gerbong hanya terisi separuh.', 'idle'),
      b('xi', 'Presiden Xi', '', 'Baik. Tim kami akan mengirimkan perhitungan itu kepada panitia forum.', 'idle'),
      b('narrator', 'Narator', '', 'Asosiasi eksportir ikut membiayai kajian. Petani meminta agar kewajiban angkutan tidak dibebankan kepada mereka.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Terima kasih. Saya ingin memperbaiki gudang yang ada dulu. Kami perlu tahu berapa banyak gabah yang benar-benar siap dikirim.', 'idle'),
      b('xi', 'Presiden Xi', '', 'Saya mengerti. Pembicaraan bisa dilanjutkan ketika datanya sudah tersedia.', 'idle'),
    ],
  },

  act5_s30_debat_nasional: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Malam debat nasional. Moderator meminta kedua pembicara menjelaskan cara menekan harga beras tanpa mengorbankan petani. Kamera beralih dari meja moderator ke kedua mimbar.'), stage: nationalDebate, durationSec: 5 },
      { ...b('narrator', 'Lawan Debat', '', 'Pak Joko, mengurus gabah di satu kecamatan mudah. Apa pengalaman dari sawah cukup untuk menghadapi harga pangan dunia?'), stage: nationalDebate, hideIdentity: true, durationSec: 5 },
      { ...b('darmi', 'Bu Darmi · komentar dari Solo', '', 'Dulu timbangan pasar saja ditutup dari kami. Pak Joko, ceritakan bagaimana warga akhirnya bisa melihat harga dan berat gabah sendiri.'), stage: fromSolo, hideIdentity: true, durationSec: 4.5 },
      { ...b('dika', 'Dika · komentar dari Solo', '', 'Kami menyimak dari warung, Pak. Saya masih ingat Bapak bilang berani itu juga berarti mau menjawab pertanyaan orang.'), stage: fromSolo, hideIdentity: true, durationSec: 4.5 },
      { ...b('narrator', 'Moderator', '', 'Pak Joko, waktu Anda dua menit. Apa yang akan Anda lakukan ketika harga gabah anjlok dan harga beras di pasar justru naik?'), stage: nationalDebate, hideIdentity: true, durationSec: 5 },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Di pasar kami, masalahnya mulai kelihatan begitu catatan timbang dibuka. Petani menerima harga rendah, pembeli tetap membayar mahal, dan tak seorang pun bisa melihat siapa yang mengambil selisihnya.', 'diplomacy'), stage: nationalDebate, durationSec: 8 },
      { ...b('joko', 'Joko', '', 'Saya akan buka data harga sampai ke daerah, dan beri koperasi akses ke gudang serta pembeli. Kalau stok menipis, kita umumkan angkanya dan jelaskan keputusan pemerintah. Orang berhak tahu apa yang dibeli dengan uang mereka.', 'diplomacy'), stage: nationalDebate, durationSec: 9 },
      { ...b('narrator', 'Narator', '', 'Moderator menutup debat. Malam itu, potongan jawaban Joko dibagikan bersama catatan koperasi yang bisa dibaca siapa pun.'), stage: nationalDebate, durationSec: 5 },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Tadi Bapak tanya apa gunanya pengalaman di sawah. Waktu makan siang, saya lihat Bapak sampai tambah nasi. Kalau mau, setelah debat saya kenalkan siapa yang menanamnya.'), stage: nationalDebate, durationSec: 6 },
      { ...b('joko', 'Joko', '', 'Tapi pertanyaan harganya tetap harus dijawab. Saya ingin warga bisa melihat berapa yang sampai ke petani dan berapa biaya yang dibayar di sepanjang jalan ke pasar.'), stage: nationalDebate, durationSec: 7 },
    ],
  },

  boomerang_bu_darmi_tv: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Di sebuah acara televisi, pewawancara bertanya kepada Bu Darmi apakah Joko selalu menolong tetangga.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('darmi', 'Bu Darmi', '', 'Pernah Ibu minta beras waktu anak Ibu demam. Joko menolak. Katanya uang pupuknya belum cukup.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('sari', 'Mbak Sari', '', 'Mas, potongan wawancara itu sudah beredar. Apa yang Mas ingat tentang pagi itu?', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Betul, Bu. Saya masih ingat Ibu pulang lewat gang depan. Waktu itu saya bahkan tidak mencoba mencarikan bantuan. Maafkan saya.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('darmi', 'Bu Darmi', '', 'Ibu tidak minta diganti, Ko. Kalau besok ada yang mengetuk lagi, dengarkan dulu sampai selesai.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('joko', 'Joko', '', 'Saya akan sisihkan uang untuk persediaan beras darurat di warung Ibu. Biar tetangga yang perlu bisa langsung ambil.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Kenapa cuma bagian itu yang diputar? Siapa yang meminta Ibu cerita tepat sebelum rapat ini?', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('darmi', 'Bu Darmi', '', 'Tak ada yang menyuruh Ibu, Ko. Kalau kamu ingat soal pupuk, mestinya kamu juga ingat kenapa Ibu datang.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
  },

  boomerang_dika_viral_rescue: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Saat orang mempertanyakan biaya sepeda dalam laporan sekolah, Dika mengirim video singkat kepada gurunya.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('dika', 'Dika', '', 'Ini sepeda merah saya. Saya dapatnya setelah menang lomba. Waktu berangkat lomba, saya masih pakai sepeda yang rantainya suka lepas.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('sari', 'Mbak Sari', '', 'Sekolah sudah mengonfirmasi tanggalnya. Media meminta izin membagikan video itu. Bagaimana menurut Mas?', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Minta izin keluarganya dulu, Mbak. Kalau mereka bersedia, saya ingin mengajak orang ikut membiayai perjalanan anak-anak ke sekolah.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('dika', 'Dika', '', 'Kalau boleh usul, Pak, sediakan juga pompa di sekolah. Kadang kami terpaksa jalan karena bannya kempis.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Terima kasih, Dik. Mbak, cukup tunjukkan catatan pembeliannya. Biarkan video itu tetap di sekolah.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      { ...b('sari', 'Mbak Sari', '', 'Baik. Saya akan minta redaksi menyamarkan nama murid dan memuat tanggalnya saja.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
  },
};
