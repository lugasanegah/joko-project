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
      b('narrator', 'Narator', '', 'Seorang pembeli merekam Joko makan nasi kucing di depan gudang. Menjelang malam, orang-orang mulai bertanya dari mana berasnya berasal.', 'idle'),
      b('netizen', 'Komentar warga', '', 'Mas, besok boleh ikut lihat penggilingannya? Sekalian ikut tantangan Joget Panen, dong!', 'idle'),
      b('joko', 'Joko', '', 'Rupanya yang ditonton malah waktu saya tambah nasi. Padahal dari pagi saya sudah latihan menjelaskan harga gabah.', 'idle'),
      { ...b('retno', 'Bu Retno', '', 'Orang sudah mau mendengar, Joko. Tinggal kamu pilih apa yang ingin mereka ingat.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya coba ikut satu putaran, ya. Kalau kaki saya salah, tolong lihat karung di belakang saja. Itu beras yang tadi saya makan.', 'cheer'),
      b('netizen', 'Komentar warga', '', 'Nah, itu dia! Berasnya bisa dipesan langsung ke koperasi, Mas?', 'idle'),
      b('narrator', 'Narator', '', 'Pesanan masuk sampai malam. Pengurus harus menyisihkan biaya untuk pengiriman contoh beras.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Ini catatan panen bulan ini. Silakan lihat berapa yang diterima petani dari setiap kilo beras yang kita beli.', 'document'),
      b('netizen', 'Komentar warga', '', 'Ternyata ongkos kirimnya sebesar itu, Mas? Kalau kami pesan satu kampung bisa lebih murah?', 'idle'),
      b('narrator', 'Narator', '', 'Pengurus menerima pesanan bersama pertama dari luar kota.', 'idle'),
    ],
  },

  act3_s14_dika_sepeda_panggung: {
    intro: [
      b('narrator', 'Narator', '', 'Hasil penjualan panen berikutnya sudah dibagi ke para petani. Saat sekolah mengabarkan Dika menang lomba, Joko kembali ke halaman tempat dulu mereka membetulkan rantai.'),
      b('dika', 'Dika', '', 'Pak Joko, lihat. Ini medalinya. Sepeda lama masih bisa dipakai, tapi rantainya dua kali lepas di jalan pulang.'),
      b('joko', 'Joko', '', 'Selamat, Dik. Kamu masih ingat cerita soal ban gerobak bapakku? Dari dulu aku ingin membalas kebaikan bapakmu.'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Ini sepeda merahmu. Dan untuk sekolah, mari kita bicarakan perpustakaan dengan gurumu. Tolong pastikan ruangnya nanti bisa dipakai semua murid.'),
      b('dika', 'Dika', '', 'Boleh saya coba setelah bel, Pak? Saya mau tunjukkan dulu hadiah ini ke Ibu.'),
      { ...b('dika', 'Dika', '', 'Pak, guru kami tadi mencetak foto waktu sepeda diserahkan. Yang satu buat Ibu, yang ini buat Bapak.'), revealItems: ['kunci_sepeda_dika'] },
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Maaf, Dik. Aku masih harus menahan pengeluaran. Hari ini kita selesaikan acara dulu.'),
      b('dika', 'Dika', '', 'Iya, Pak. Kalau begitu sepeda lama saya pakai pulang.'),
    ],
  },

  act3_s15_raka_mahasiswa: {
    intro: [
      b('narrator', 'Narator', '', 'Di depan pendopo, mahasiswa menunggu sejak pagi. Seorang pemuda menutup tangan di atas megafon saat Joko mendekat.'),
      { ...b('raka', 'Perwakilan mahasiswa', '', 'Kami bawa kuitansi pupuk dari lima desa, Pak. Di kertas anggaran harganya lain. Siapa yang mau menjawab?'), hideIdentity: true },
      b('joko', 'Joko', '', 'Boleh saya lihat kuitansinya? Saya juga membeli pupuk. Kalau catatan saya berbeda, kita cocokkan satu per satu.'),
      { ...b('raka', 'Perwakilan mahasiswa', '', 'Kalau begitu, di sini saja. Semua orang sudah menunggu jawabannya.'), hideIdentity: true },
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Boleh saya duduk di sini? Saya Joko. Ini map dari kantor. Saya belum tahu semua jawabannya, tapi mari kita buka bersama.'),
      b('raka', 'Raka', '', 'Saya Raka, ketua BEM, Pak. Ini catatan teman-teman dari desa. Kita mulai dari harga yang paling beda.'),
      b('narrator', 'Narator', '', 'Setelah semua angka dicocokkan, para mahasiswa membubarkan diri. Potongan video percakapan itu bergerak sampai redaksi Jakarta.'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Maaf. Saya belum bisa membuka berkas di halaman ini. Saya minta orang-orang memberi jalan.'),
      { ...b('raka', 'Perwakilan mahasiswa', '', 'Baik. Kami akan kembali dengan kuitansi yang sama. Jangan bilang kami tidak pernah datang.'), hideIdentity: true },
    ],
  },

  act3_s16_karto_kripto_gabah: {
    intro: [
      b('karto', 'Mbah Karto', '', 'Le, Mbah dapat pesan. Katanya kalau beli koin bergambar mukamu ini, nanti dapat bagian hasil panen. Betul?', 'idle'),
      b('joko', 'Joko', '', 'Lho, siapa yang pakai foto saya, Mbah? Saya baru lihat hari ini.', 'shock'),
      b('netizen', 'Komentar warga', '', 'Namanya GABAH, Mas. Kalau koperasi mau ikut menjamin, kami berani beli lebih banyak.', 'idle'),
      { ...b('sari', 'Mbak Sari', '', 'Mas, saya sudah tanya pembuatnya. Mereka belum punya satu karung pun di gudang. Apa koperasi bersedia menanggung risikonya?', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Kalau uangnya dipakai membeli gabah, kita bisa dapat modal. Saya akan bawa tawarannya ke rapat anggota dan ikut menjamin pesanan awal.', 'idle'),
      b('karto', 'Mbah Karto', '', 'Kalau panen gagal, uang orang-orang ini siapa yang mengembalikan, Le?', 'idle'),
      b('joko', 'Joko', '', 'Saya, Mbah. Itu yang tadi belum saya hitung.', 'concerned'),
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Koperasi belum pernah menerbitkan koin. Tolong jangan kirim uang atas nama kami.', 'idle'), stage: { location: 'dunia_maya', showHero: false, cast: [] } },
      b('karto', 'Mbah Karto', '', 'Untung Mbah tanya dulu. Tadi uang belanja hampir Mbah titipkan ke tetangga.', 'idle'),
      b('joko', 'Joko', '', 'Kalau ada pesan semacam itu lagi, langsung ke gudang saja, Mbah. Biar saya yang menjelaskan.', 'idle'),
    ],
  },

  act3_s17_darmi_lupa_daratan: {
    intro: [
      b('narrator', 'Gang Kampung Solo • Senja', 'Kepulangan Singkat', 'Mobil Joko berhenti dekat pos ronda. Di dinding masih ada jadwal lama. Nama Joko tertulis untuk Kamis malam.', 'idle'),
      b('darmi', 'Bu Darmi', 'Melambaikan Kipas Bambu', 'Ko, sudah dua Kamis Ibu gantikan kamu ronda. Tehmu masih Ibu buat. Sopirmu lupa belokan ke sini, ya?', 'idle'),
      b('joko', 'Joko', 'Menurunkan Kaca Mobil', 'Maaf, Bu. Saya tahu giliran saya Kamis. Dua kali saya minta sopir langsung terus ke kantor.', 'idle'),
      b('darmi', 'Bu Darmi', 'Nada Sedikit Menyindir', 'Malam ini kursinya masih kosong, Ko. Kalau mau turun, sini. Wedangnya belum dingin.', 'idle'),
      b('laras', 'Laras', 'Di Kursi Samping', '(Berbisik pelan) Lima belas menit saja, Mas... mereka cuma rindu sama Joko yang dulu.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Mematikan Mesin & Turun', 'Bu, boleh saya ambil giliran malam ini? Nanti saya belikan wedang buat orang yang datang.', 'cheer'),
      b('darmi', 'Bu Darmi', 'Tertawa Lebar Senang', 'Boleh. Geser bangku itu dulu. Pak Narto dari tadi mau cerita soal lampu di ujung gang.', 'cheer'),
      b('joko', 'Joko', 'Menyeruput Wedang Hangat', 'Lampunya masih mati, Pak? Saya catat. Besok saya mampir lagi buat lihat tiangnya.', 'cheer'),
      b('laras', 'Laras', 'Tersenyum Hangat', 'Pak Narto tadi sampai menggeser bangkunya, Mas. Dari tadi dia menyisakan tempat untukmu.', 'cheer'),
      b('darmi', 'Bu Darmi', 'Mengacungkan Sendok', 'Nah. Besok kalau lewat dan lampunya masih mati, jangan cuma klakson, ya, Ko.', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Melihat Jam Tangan', 'Saya harus lanjut rapat, Bu. Nama saya dicoret dulu saja. Saya belum bisa janji kapan pulang.', 'idle'),
      b('darmi', 'Bu Darmi', 'Senyumnya Langsung Padam', 'Baik, Ko. Ibu coret namamu. Kalau warga tanya soal lampu yang mati, Ibu bilang kamu belum sempat dengar.', 'shock'),
      b('laras', 'Laras', 'Menunduk Pelan', 'Tadi Bu Darmi masih mau bicara waktu kamu tutup kacanya, Mas.', 'idle'),
      b('joko', 'Joko', 'Menginjak Gas', 'Aku tahu, Ras. Aku malu sudah dua kali janji dan nggak datang.', 'walk'),
      b('darmi', 'Bu Darmi', 'Menatap Lampu Belakang Mobil', 'Wedangnya Ibu berikan ke Pak Narto saja, ya, Ko.', 'shock', true),
    ],
  },

  act3_s18_deal_gelap_vip: {
    intro: [
      b('narrator', 'Narator', '', 'Dalam pertemuan pemasok pangan di Jakarta, Hendra meminta Joko tinggal sebentar. Pak Slamet sudah membuka map proyek lumbung di meja hotel.', 'idle'),
      b('hendra', 'Pak Hendra', '', 'Lima puluh miliar untuk lumbung baru. Koperasimu bisa menjadi pemasok pertama.', 'idle'),
      b('slamet', 'Pak Slamet', '', 'Lihat lampiran paling belakang, Pak. Tiga puluh persen untuk orang yang melancarkan urusan. Di laporan cukup ditulis biaya angkut.', 'idle'),
      b('joko', 'Joko', '', 'Harga petani tetap sama. Kalau ongkos angkut naik sebanyak ini, siapa sebenarnya yang menerima selisihnya?', 'document'),
      b('hendra', 'Pak Hendra', '', 'Namamu ada di daftar penerima, Joko. Tinggal tanda tangan. Kalau menolak, besok saya carikan pemasok lain.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya tanda tangani, Pak. Tapi saya minta satu salinan lengkap.', 'concerned'),
      b('hendra', 'Pak Hendra', '', 'Simpan baik-baik. Sekarang kalau ada yang menanyakan uang itu, kita menjawab bersama.', 'idle'),
      b('narrator', 'Narator', '', 'Joko membawa map kembali ke kamar. Tiga kali ia mencoba menelepon Laras. Tiga kali pula ia mengurungkan niatnya.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Maaf, Pak. Saya tidak bersedia menandatangani ongkos angkut yang tak pernah dibayar ke sopir.', 'document'),
      b('narrator', 'Narator', '', 'Joko mengembalikan map. Saat berbalik, ia melihat Slamet mencoret nama koperasi dari daftar pemasok.', 'idle'),
      b('hendra', 'Pak Hendra', '', 'Besok pagi truk kami tidak datang. Silakan Mas jelaskan sendiri kepada para petani.', 'idle'),
    ],
  },
};
