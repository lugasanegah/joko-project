import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

const slamet = { spriteId: 'slamet', npcId: 'slamet', x: 730, depth: 'front', facing: 'left' } as const;
const sari = { spriteId: 'sari', npcId: 'sari', x: 900, depth: 'mid', facing: 'left', enterFrom: 'right' } as const;
const ratih = { spriteId: 'ratih', npcId: 'ratih', x: 696, depth: 'front', facing: 'left' } as const;
const slametRoom: NonNullable<DialogueBeat['stage']> = { location: 'ruang_slamet', cast: [slamet] };
const slametShock = { ...slamet, spriteId: 'slamet_shock' } as const;
const sariInside = { ...sari, x: 438, depth: 'front', facing: 'right', enterFrom: 'left' } as const;
const laras = { enterFrom: 'right', spriteId: 'laras_listen', npcId: 'laras', x: 710, depth: 'front', facing: 'left' } as const;
const hendra = { spriteId: 'hendra', npcId: 'hendra', x: 734, depth: 'front', facing: 'left', enterFrom: 'right' } as const;
const darmi = { enterFrom: 'right', spriteId: 'darmi', npcId: 'darmi', x: 904, depth: 'mid', facing: 'left' } as const;

export const ACT2_DIALOGUES: Record<string, CardDialogueScript> = {
  act2_s7_pak_slamet_pns: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Joko membawa berita acara Koperasi Gabah Lawu. Petani sudah menitipkan gabah, tetapi surat izin gudangnya tertahan. Pada kunjungan keempat ini ia membawa semua salinan yang pernah diminta.'), stage: { cast: [] } },
      { ...b('sari', 'Mbak Sari', '', 'Mas Joko? Saya Sari, dari koran Solo. Hari ini saya liput antrean izin. Boleh saya lihat tanda terima Mas?'), stage: { cast: [sari] } },
      { ...b('narrator', 'Narator', '', 'Petugas menunjuk Joko dan membuka pintu samping, padahal nomor di papan belum berganti. Seorang pendamping pemohon, Bu Ratih, berdiri dari bangku.'), stage: { cast: [sari, ratih] } },
      { ...b('ratih', 'Bu Ratih', '', 'Pak, nomor kami belum dipanggil. Mas Joko, kalau Mas masuk lewat pintu samping, siapa yang menjamin kami tetap dilayani?'), stage: { cast: [sari, ratih] } },
      { ...b('joko', 'Joko', '', 'Saya duduk lagi, Bu. Tanda terima saya juga masih di bawah nomor Ibu. Saya cuma ingin tahu kenapa berkas gudang kami dikembalikan tiga kali.'), stage: { cast: [sari, ratih] } },
      { ...b('sari', 'Mbak Sari', '', 'Saya catat nomor dan jamnya. Nanti setelah layanan umum selesai, ada jadwal klarifikasi dengan Pak Slamet. Saya tunggu di sini.'), stage: { cast: [sari, ratih] } },
      { ...b('narrator', 'Narator', '', 'Baru sesudah nomor Joko muncul, petugas mengantarnya ke ruang Pak Slamet. Sebelum masuk ia menyalakan perekam di ponsel.'), stage: { cast: [] } },
      { ...b('slamet', 'Pak Slamet', '', 'Mas datang lagi. Berkas Mas lengkap. Tapi lengkap dan saya tanda tangani itu dua hal yang berbeda.'), stage: slametRoom },
      { ...b('joko', 'Joko', '', 'Kalau begitu boleh saya minta alasan tertulisnya, Pak? Gabah warga sudah kami terima. Mereka perlu tahu kapan gudang boleh mulai dipakai.'), stage: slametRoom },
      { ...b('slamet', 'Pak Slamet', '', 'Alasan tertulis? Mas boleh tunggu sampai musim hujan. Atau taruh lima belas juta di map cokelat itu. Besok pagi izinnya sampai.'), stage: slametRoom },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Baik, Pak. Saya belum tahu cara menjelaskan ini ke orang koperasi. Tolong pastikan berkasnya tidak tersangkut lagi.'), stage: slametRoom },
      { ...b('slamet', 'Pak Slamet', '', 'Nah, kalau dari kemarin Mas mengerti, berkas ini sudah sampai di rumah.'), stage: slametRoom },
      { ...b('narrator', 'Narator', '', 'Joko mematikan perekam. Sore itu ia menyerahkan uang dalam map cokelat. Di buku kas, ia hanya menulis dua kata. Biaya izin.'), stage: slametRoom },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Di papan tarif tidak ada biaya itu. Kalau ini resmi, saya bisa minta kuitansi dulu, Pak?'), stage: slametRoom },
      { ...b('slamet', 'Pak Slamet', '', 'Kuitansi untuk apa? Saya tadi cuma menawarkan bantuan. Mau saya tulis permohonan Mas ditarik sendiri?'), stage: slametRoom },
      { ...b('joko', 'Joko', '', 'Jangan tulis begitu, Pak. Ini tanda terima dari loket. Saya ingin Bapak catat bahwa berkasnya lengkap dan biaya tadi Bapak minta sendiri.'), stage: slametRoom },
      { ...b('slamet', 'Pak Slamet', '', 'Saya tidak pernah menyebut angka. Mas dengar dari siapa? Kalau tak punya saksi, lebih baik pulang.'), stage: slametRoom },
      { ...b('joko', 'Joko', '', 'Ponsel ini merekam sejak saya masuk, Pak. Saya berharap cukup mendapat jawaban tertulis. Kalau Bapak tetap menyangkal, saya akan bawa salinannya untuk pengaduan.'), stage: slametRoom },
      { ...b('slamet', 'Pak Slamet', '', 'Mas merekam? Matikan dulu. Kita bisa bicarakan baik-baik.', 'concerned'), stage: { ...slametRoom, cast: [slametShock] } },
      { ...b('narrator', 'Narator', '', 'Petugas mengetuk. Jam layanan sudah habis dan jadwal klarifikasi Sari tiba. Joko keluar, lalu menceritakan tawaran Slamet dan memutar cuplikan untuk Sari.'), stage: { cast: [sari] } },
      { ...b('sari', 'Mbak Sari', '', 'Pak Slamet, saya datang sesuai janji. Pemohon yang baru keluar mendengar biaya lima belas juta. Ia mengizinkan saya meminta tanggapan Bapak atas rekamannya.'), stage: { ...slametRoom, showHero: false, cast: [slametShock, sariInside] } },
      { ...b('slamet', 'Pak Slamet', '', 'Saya tidak akan menjawab di depan kamera. Beri saya pertanyaan tertulis.'), stage: { ...slametRoom, showHero: false, cast: [slametShock, sariInside] } },
      { ...b('narrator', 'Narator', '', 'Malam itu, Sari membantu Joko menyalin rekaman ke flashdisk. Rekaman asli tetap di ponsel Joko.'), stage: { cast: [sari] }, revealItems: ['flashdisk_bukti'] },
    ],
  },

  act2_s8_bang_jago_terluka: {
    intro: [
      b('narrator', 'Narator', '', 'Laras baru selesai membantu Joko menyortir karcis timbang ketika seseorang mengetuk pintu tiga kali. Di bawah lampu teras, Sura memegangi bahunya.', 'idle'),
      b('jago', 'Bang Sura', '', 'Ko. Aku perlu tempat berteduh sebentar. Mereka masih di ujung gang.', 'concerned'),
      b('laras', 'Laras', '', 'Mas, bajunya basah kena darah. Siapa yang mengejar Abang?', 'idle'),
      b('jago', 'Bang Sura', '', 'Orang Hendra. Dia mau aku kosongkan gudang sebelum rapat harga. Aku menolak. Keluarga anak buahku juga menitipkan gabah di sana.', 'idle'),
      b('laras', 'Laras', '', 'Aku sudah panggil bantuan, Mas. Kalau pintu kita buka, mereka bisa ikut masuk.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Masuk dulu, Bang. Ras, tolong tunggu petugas di jendela. Aku temani Bang Sura.', 'concerned'),
      b('jago', 'Bang Sura', '', 'Dulu di pasar aku yang membuatmu takut. Sekarang aku yang mengetuk pintumu.', 'idle'),
      b('joko', 'Joko', '', 'Kita bicarakan soal pasar setelah Abang diperiksa.', 'idle'),
      b('jago', 'Bang Sura', '', 'Simpan lencana ini. Tunjukkan ke orang jaga di pasar kalau kau perlu saksi. Mereka tahu ini punyaku.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Maaf, Bang. Ada orang di belakang Abang. Saya tetap di sini sampai polisi datang.', 'concerned'),
      b('laras', 'Laras', '', 'Mobilnya sudah di depan. Ada petugas yang mendekati Bang Sura.', 'idle'),
      b('jago', 'Bang Sura', '', 'Aku ingat pintu yang tak dibuka, Ko. Mudah-mudahan kau tak pernah ada di tempatku.', 'idle'),
      b('narrator', 'Narator', '', 'Petugas membawa Sura untuk dirawat dan dimintai keterangan.', 'idle'),
    ],
  },

  act2_s9_konfrontasi_pasar: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Menjelang tengah malam, gudang pasar masih menyimpan gabah warga. Cuaca sudah kering beberapa hari. Setelah mendengar Koperasi Gabah Lawu hendak menjual bersama, Pak Hendra datang memborong seluruh simpanan mereka sebelum ada penawaran lain.'), stage: { cast: [darmi] } },
      { ...b('hendra', 'Pak Hendra', '', 'Truk saya sudah di depan. Saya beli seluruh gabah malam ini. Tulis harga yang saya sebut, baru saya suruh sopir buka baknya.'), stage: { cast: [darmi, hendra] } },
      { ...b('joko', 'Joko', '', 'Harga itu bahkan di bawah ongkos tanam. Ini gabah titipan. Bapak bisa mengajukan penawaran besok di rapat anggota.'), stage: { cast: [darmi, hendra] } },
      { ...b('narrator', 'Narator', '', 'Hendra tak beranjak. Orangnya mulai menyeret karung pertama, lalu menahan daun pintu ketika Bu Darmi meminta mereka keluar.', 'shock'), stage: { cast: [darmi, hendra, { spriteId: 'preman_1', x: 825, depth: 'back', facing: 'left' }] } },
      { ...b('darmi', 'Bu Darmi', '', 'Mereka menutup jalan ke pos ronda, Ko. Kalau karungnya dibawa sekarang, tak ada orang lain yang lihat. Kentongannya masih bisa Ibu jangkau.'), stage: { cast: [darmi, hendra] } },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Pukul kentongan, Bu. Biar petugas pasar dan pedagang datang sebelum gabahnya dibawa. Saya tetap di sini.', 'idle'), stage: { cast: [darmi, hendra] } },
      { ...b('narrator', 'Narator', '', 'Dua ketukan memecah sunyi. Bu Darmi memukul lagi sampai lampu pos ronda menyala dan pedagang keluar membawa lentera.'), stage: { cast: [{ ...darmi, spriteId: 'darmi_kentongan' }, hendra] } },
      { ...b('hendra', 'Pak Hendra', '', 'Sudah. Kita pulang. Jangan sentuh pintunya.'), stage: { cast: [darmi, hendra] } },
      { ...b('narrator', 'Narator', '', 'Penjaga pasar datang bersama pedagang sekitar. Karung yang sempat diseret dikembalikan dan mereka menunggu sampai truk itu pergi.'), stage: { illustration: 'cs21_gudang', cast: [darmi] }, durationSec: 5 },
      { ...b('joko', 'Joko', '', 'Terima kasih, Bu. Besok kita hitung gabahnya bersama. Biar orang tahu tidak ada yang hilang.'), stage: { cast: [darmi] } },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Saya tawarkan dua puluh persen keuntungan angkutan. Suruh mereka menjauh dari pintu dulu. Besok kita tulis di depan anggota.'), stage: { cast: [darmi, hendra] } },
      { ...b('hendra', 'Pak Hendra', '', 'Baik. Besok kita bahas angka yang kau sepakati malam ini.'), stage: { cast: [darmi, hendra] } },
      { ...b('narrator', 'Narator', '', 'Orang-orang itu mundur. Joko duduk di atas karung, menunggu langkah mereka benar-benar hilang.'), stage: { cast: [darmi] } },
    ],
  },

  act2_s10_dika_sekolah: {
    intro: [
      b('narrator', 'Narator', '', 'Joko mengantar pesanan beras ke dapur sekolah. Di dekat pagar, seorang murid mencoba memasang rantai sepedanya yang lepas.'),
      b('dika', 'Dika', '', 'Saya Dika, Mas. Maaf, jalannya ketutup. Rantainya mau saya pasang lagi sebelum bel.'),
      b('joko', 'Joko', '', 'Tidak apa-apa. Coba kupegangkan. Sandalmu tidak perlu ikut kena oli.'),
      b('dika', 'Dika', '', 'Bapak yang mengajari saya memasangnya. Dulu Bapak suka menambal ban di dekat pematang. Mas kenal?'),
      b('joko', 'Joko', '', 'Kenal. Ban gerobak bapakku pernah pecah, dan bapakmu yang menolong kami pulang. Aku belum sempat membalasnya.'),
      b('dika', 'Dika', '', 'Besok ada olimpiade di kecamatan. Kalau sepedanya belum bisa dipakai, saya coba berangkat lebih pagi saja.'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Hari ini kita perbaiki rantainya. Kalau panen depan cukup, aku ingin kau punya sepeda yang tidak perlu dibetulkan tiap pagi. Tapi besok fokus lomba dulu, ya.'),
      b('dika', 'Dika', '', 'Kalau sudah bisa, saya yang coba kayuh. Mas tunggu sebentar, ya. Saya mau pamer bahwa saya sudah bisa pasang rantainya sendiri.'),
      b('narrator', 'Narator', '', 'Sepeda lama Dika bisa dipakai lagi. Janji soal sepeda baru masih Joko simpan.'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Ini buat ongkos ke kecamatan besok. Soal sepeda baru, aku belum bisa janji.'),
      b('dika', 'Dika', '', 'Iya, Mas. Saya berangkat pagi-pagi. Terima kasih.'),
    ],
  },

  act2_s11_persimpangan_karir: {
    intro: [
      b('narrator', 'Narator', '', 'Seusai menyerahkan daftar anggota di loket, ia diundang menemui ketua partai yang sedang berkunjung ke pendopo.', 'idle'),
      b('retno', 'Bu Retno', '', 'Saya Retno. Dua puluh lima tahun saya keliling pasar mencari orang yang mau didengar pedagang. Namamu disebut di tiga lorong sekaligus.', 'idle'),
      b('joko', 'Joko', '', 'Saya cuma diminta mengurus timbangan, Bu. Ada yang salah dengan izin kami?', 'idle'),
      b('retno', 'Bu Retno', '', 'Izinnya sudah beres. Yang belum ada itu calon bupati kami. Saya bisa mengusulkan namamu kalau kamu bersedia.', 'idle'),
      b('joko', 'Joko', '', 'Kalau saya terima, apakah saya masih boleh menolak permintaan Ibu?', 'idle'),
      b('retno', 'Bu Retno', '', 'Tentu. Hanya saja, nanti kamu perlu meyakinkan orang-orang yang ikut membiayai pencalonanmu.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Terima kasih, Bu. Saat ini anggota sedang menunggu penggilingan. Saya ingin mengurus usaha itu dulu.', 'idle'),
      b('retno', 'Bu Retno', '', 'Baik. Simpan nomor saya. Ongkos angkut pun kadang ditentukan di ruang rapat seperti ini.', 'idle'),
      b('narrator', 'Narator', '', 'Joko membuka usaha penggilingan bersama beberapa petani. Mereka melayani koperasi dengan tarif yang dipasang di pintu gudang.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Saya bersedia dicalonkan, Bu. Saya ingin orang yang datang ke loket bisa tahu kapan urusannya selesai.', 'idle'),
      b('retno', 'Bu Retno', '', 'Kalau begitu, mulailah dari pasar tempat orang mengenalmu. Besok kita bahas siapa saja yang ikut bekerja.', 'idle'),
      b('narrator', 'Narator', '', 'Nama Joko masuk daftar calon. Pemilihan masih beberapa bulan lagi.', 'idle'),
    ],
  },

  act2_s12_nikah_laras: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Sehabis rapat, Joko berjalan ke teras Laras. Di saku ada cincin sederhana, terbungkus sisa kain dari hari Laras memberinya selendang.'), stage: { cast: [laras] } },
      { ...b('laras', 'Laras', '', 'Aku buat teh. Daunnya separuh dari punyamu waktu itu. Kok dari tadi pegang saku terus, Mas?'), stage: { cast: [laras] } },
      { ...b('joko', 'Joko', '', 'Dari pematang sampai sini aku berlatih. Aneh, ya. Di rapat aku bisa bicara. Di depanmu, aku malah ingin mendengar suaramu dulu.', 'blush'), stage: { cast: [laras] } },
      { ...b('joko', 'Joko', '', 'Ras, boleh aku pulang ke teras ini seumur hidup? Aku ingin meminangmu. Kalau kamu mau, besok kita bicarakan dengan keluargamu.', 'blush'), stage: { cast: [laras] } },
      { ...b('laras', 'Laras', '', 'Aku mau, Mas. Satu janji saja. Kalau ada yang bikin kamu takut, jangan tunggu sampai tehmu dingin untuk bilang padaku.'), stage: { cast: [{ ...laras, spriteId: 'laras_blush' }] } },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Kalau begitu aku mulai sekarang. Tanganku gemetar sekali sampai bungkus cincinnya belum bisa kubuka.', 'blush'), stage: { cast: [laras] } },
      { ...b('laras', 'Laras', '', 'Sini, kubantu. Tehnya kita minum pelan-pelan saja, calon suami.'), stage: { cast: [{ ...laras, spriteId: 'laras_happy' }] } },
      { ...b('narrator', 'Narator', '', 'Esoknya kedua keluarga bertemu di teras itu. Mereka memilih tanggal sesudah panen, supaya tetangga bisa ikut membantu. Beberapa pekan kemudian, pagi akad pun tiba.'), stage: { cast: [] }, durationSec: 5.5 },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Aku ingin kita bicarakan tanggalnya lagi saat lebih tenang, Ras. Cincin ini kubawa karena niatku sudah jelas.', 'blush'), stage: { cast: [laras] } },
      { ...b('laras', 'Laras', '', 'Baik, Mas. Besok mampir lagi. Kita mulai dari dua cangkir teh.'), stage: { cast: [laras] } },
    ],
  },
};
