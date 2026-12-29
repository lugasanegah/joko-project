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
      b('narrator', 'Narator', '', 'Delegasi dagang berkumpul di aula. Harga beras naik di beberapa pasar, dan usulan tarif Amerika masuk ke agenda terakhir.'),
      b('trump', 'Presiden Trump', '', 'Petani kami menyampaikan keluhan. Kalau impor terus bertambah, kami akan mengusulkan tarif yang lebih tinggi.'),
      b('joko', 'Joko', '', 'Saya mengerti kekhawatiran petani Anda. Petani kami juga hidup dari satu musim ke musim berikutnya. Boleh kita mulai dari angka yang sama?', 'diplomacy'),
      b('trump', 'Presiden Trump', '', 'Baik. Apa yang Anda tawarkan selain kuota khusus?'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Kami akan membuka pasar lain bila tarifnya berubah. Saya masih ingin perdagangan ini berjalan. Mari minta tim kita memeriksa dampaknya pada petani di kedua negara.', 'diplomacy'),
      b('trump', 'Presiden Trump', '', 'Saya akan minta tim dagang kami membahas angkanya dulu.'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Bagaimana kalau kita mulai dengan kuota terbatas, disertai pelatihan untuk mekanik alat tani kami? Setelah satu musim, kita evaluasi hasilnya bersama.', 'diplomacy'),
      b('trump', 'Presiden Trump', '', 'Usulan yang bisa dibicarakan. Kita beri mandat kepada tim masing-masing untuk menyusun rinciannya.'),
    ],
  },

  act6_s32_putin_barter_pupuk: {
    intro: [
      b('narrator', 'Narator', '', 'Pada hari kedua KTT, delegasi petani mengabarkan persediaan pupuk tinggal untuk satu musim tanam. Joko meminta pertemuan khusus dengan delegasi Rusia.', 'idle'),
      b('putin', 'Presiden Putin', '', 'Kami bisa mengirim pupuk sebelum musim berikutnya. Sebagian pembayaran dapat berupa beras. Berapa banyak yang dapat Anda sisihkan?', 'idle'),
      b('joko', 'Joko', '', 'Kami perlu menjaga persediaan dalam negeri. Bisakah jumlahnya ditinjau setiap musim?', 'idle'),
      b('putin', 'Presiden Putin', '', 'Bisa, asalkan pengiriman pertama sudah disepakati bulan ini.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Kita mulai dengan satu pengiriman. Tim saya akan memeriksa stok beras sebelum menentukan jumlah berikutnya.', 'idle'),
      b('putin', 'Presiden Putin', '', 'Baik. Kita minta kedua delegasi menyusun jadwal pengiriman.', 'idle'),
      b('narrator', 'Narator', '', 'Pasokan pertama tiba menjelang musim tanam. Petani meminta daftar penerimanya diumumkan.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Untuk saat ini kami akan memakai cadangan yang ada. Kami juga perlu menambah kapasitas pabrik pupuk di daerah.', 'idle'),
      b('putin', 'Presiden Putin', '', 'Saya mengerti. Tawaran kami tetap terbuka jika persediaan Anda berubah.', 'idle'),
      b('narrator', 'Narator', '', 'Sepulang dari KTT, Joko meminta daftar perusahaan yang akan memasok bahan baku pabrik.', 'idle'),
    ],
  },

  act6_s33_kudeta_tengah_malam: {
    intro: [
      b('narrator', 'Narator', '', 'Sejak pencalonan, Bu Retno mewakili koalisi dalam pembahasan program pangan. Setelah KTT, Joko meminta semua kontrak pemasok dibuka untuk diperiksa. Retno sadar perusahaan yang membiayai partainya ikut tersorot.'),
      { ...b('narrator', 'Narator', '', 'Retno menarik dukungan saat sebagian anggota koalisi masih dalam perjalanan pulang dari KTT. Malam itu ia datang bersama Hendra dan membawa surat untuk mengambil alih keputusan program pangan.'), stage: { location: 'istana_merdeka', timeOfDay: 'hujan', illustration: 'cs19_retno', cast: [{ spriteId: 'retno', npcId: 'retno', x: 725, depth: 'front', facing: 'left' }, { spriteId: 'hendra', npcId: 'hendra', x: 875, depth: 'mid', facing: 'left' }] }, durationSec: 7 },
      b('retno', 'Bu Retno', '', 'Tanda tangani sekarang. Besok pagi saya akan jelaskan kepada publik bahwa keputusan ini disepakati bersama.'),
      b('hendra', 'Pak Hendra', '', 'Jalan keluar yang tenang, Joko. Masih ada waktu untuk memilihnya.'),
      b('joko', 'Joko', '', 'Saya perlu melihat risalah dan daftar orang yang menyetujuinya, Bu. Kalau memang ada sidang, orang lain juga berhak melihat catatannya.'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya tidak akan tanda tangan malam ini. Tolong minta saksi independen untuk membaca dokumennya bersama kita.'),
      { ...b('ratih', 'Bu Ratih', '', 'Saya dulu menolak kalau Mas Joko diberi keistimewaan di Pemda. Sekarang saya juga menolak kalau hak Mas dicabut tanpa prosedur. Raka, ajak relawan dan warga ke posko. Kita akan minta penjelasan resmi bersama-sama.'), stage: { location: 'posko_warga', timeOfDay: 'malam', showHero: false, cast: [{ spriteId: 'ratih', npcId: 'ratih', x: 480, depth: 'front', facing: 'right' }, { spriteId: 'raka', npcId: 'raka', x: 760, depth: 'mid', facing: 'left', enterFrom: 'right' }] } },
      { ...b('raka', 'Raka', '', 'Kami sudah menelepon perwakilan kampus dan warga pasar. Mereka datang sebagai saksi. Tidak ada yang perlu masuk paksa ke gedung.'), stage: { location: 'posko_warga', timeOfDay: 'malam', showHero: false, cast: [{ spriteId: 'ratih', npcId: 'ratih', x: 480, depth: 'front', facing: 'right' }, { spriteId: 'raka', npcId: 'raka', x: 760, depth: 'mid', facing: 'left' }] } },
      { ...b('narrator', 'Narator', '', 'Di posko, Bu Ratih membacakan surat itu bersama relawan dan perwakilan pasar. Mereka ingin tahu apa yang sebenarnya sudah diputuskan sebelum menyampaikan kabar ke warga lain.'), stage: { location: 'posko_warga', timeOfDay: 'malam', showHero: false, illustration: 'cs23_ratih', cast: [{ spriteId: 'ratih', npcId: 'ratih', x: 615, depth: 'front', facing: 'left' }] }, durationSec: 5.5 },
      b('narrator', 'Narator', '', 'Menjelang subuh para saksi tiba di luar pagar. Sari baru menyiarkan kabar setelah mendapat salinan surat dan dua keterangan dari dalam. Desakan untuk menyelesaikan keputusan malam itu pun surut.'),
      b('joko', 'Joko', '', 'Terima kasih sudah datang. Mereka tidak harus setuju denganku untuk meminta proses yang adil.'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Kunci aula. Saya tidak akan memberi mereka kesempatan membawa surat ini keluar.', 'angry'),
      b('retno', 'Bu Retno', '', 'Kalau begitu, besok kau sendiri yang harus menjelaskan mengapa orang di ruangan ini tidak diizinkan pulang.'),
      b('narrator', 'Narator', '', 'Ruang itu dikosongkan sebelum matahari naik. Besoknya, yang lebih dulu ditanyakan orang bukan isi surat, melainkan siapa yang dibawa pergi.'),
    ],
  },

  act6_s34_pengampunan_darmo: {
    intro: [
      b('narrator', 'Narator', '', 'Seusai pemeriksaan surat koalisi, Joko pulang sehari ke Solo. Kang Darmo menunggunya di pematang dengan map yang dulu dibawanya ke rumah sakit.', 'idle'),
      b('darmo', 'Kang Darmo', '', 'Ibu sudah sehat, Ko. Tapi tiap kali beliau tanya siapa yang membayar waktu itu, aku masih mengalihkan pembicaraan.', 'idle'),
      b('joko', 'Joko', '', 'Kita sudah terlalu lama menghindari pertanyaan itu, Kang. Besok ada rapat anggota.', 'idle'),
      b('darmo', 'Kang Darmo', '', 'Kalau aku ceritakan semuanya, apa kamu mau duduk di sebelahku?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Iya, Kang. Aku juga harus menjelaskan bagianku. Nanti kalau suaramu habis, aku yang lanjut membaca.', 'idle'),
      b('darmo', 'Kang Darmo', '', 'Dulu kalau salah baca di sekolah, kamu juga yang meneruskan. Terima kasih, Ko.', 'idle'),
      b('narrator', 'Narator', '', 'Pagi berikutnya mereka membacakan catatan lama bersama. Anggota meminta keduanya menandatangani berita acara.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Aku akan memberi keterangan sendiri. Kalau kita menyusun jawaban bersama, siapa yang bisa memastikan kita tidak saling menutupi?', 'idle'),
      b('darmo', 'Kang Darmo', '', 'Baik, Ko. Kalau begitu aku datang lebih pagi. Biar aku yang pertama diperiksa.', 'idle'),
      b('narrator', 'Narator', '', 'Dua keterangan diserahkan secara terpisah kepada pengawas koperasi.', 'idle'),
    ],
  },

  act6_s35_pilihan_hati_laras: {
    intro: [
      b('narrator', 'Narator', '', 'Menjelang akhir masa jabatan, Joko kembali ke teras Laras. Di samping teko ada surat kesediaan untuk maju lagi. Kolom tanda tangan masih kosong.', 'idle'),
      b('laras', 'Laras', '', 'Tehmu sudah kubuat dua kali, Mas. Yang pertama dingin waktu kamu menerima telepon. Yang kedua mau kamu habiskan di sini?', 'idle'),
      b('joko', 'Joko', '', 'Aku kangen bisa duduk sampai tinggal ampasnya, Ras. Tapi masih ada daftar pemasok yang belum dibuka.', 'blush'),
      b('laras', 'Laras', '', 'Kalau kamu pulang, titipkan berkasnya baik-baik. Kalau kamu kembali ke Jakarta, bilang padaku apa yang masih harus kamu kerjakan.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Aku akan menyerahkan berkas itu kepada penggantiku. Setelah masa tugasku selesai, aku pulang. Kali ini aku yang bikin tehnya.', 'idle'),
      b('laras', 'Laras', '', 'Boleh. Tapi daun tehnya separuh saja, ya, Mas. Aku masih ingat rasanya waktu di pematang.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Aku harus kembali ke Jakarta, Ras. Namaku ada di lembar terakhir. Aku ingin menjawab sendiri kalau ada yang bertanya.', 'idle'),
      b('laras', 'Laras', '', 'Kalau begitu, habiskan dulu yang ini. Aku tak mau besok kamu bilang tak sempat pamit.', 'idle'),
    ],
  },

  act6_s36_keputusan_final: {
    intro: [
      b('narrator', 'Narator', '', 'Di ruang rapat terakhir, dua map tergeletak di depan Joko. Satu berisi ringkasan harga. Satu lagi memuat nama pemasok, ongkos kirim, dan penerima pembayaran.', 'idle'),
      b('sari', 'Mbak Sari', '', 'Pak, ringkasannya sudah kami terima. Tapi tanpa lampiran, petani tidak bisa memeriksa potongan pada karcis mereka.', 'idle'),
      b('joko', 'Joko', '', 'Bapak dulu mencatat berat tiap karung karena pemiliknya akan bertanya. Sekarang yang bertanya satu negeri.', 'document'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya serahkan lampiran ini untuk diperiksa. Kalau ada yang keliru, nama saya juga tercantum di sana. Saya siap menjawab.', 'idle'),
      b('sari', 'Mbak Sari', '', 'Kami akan mencocokkannya dengan karcis yang masih disimpan warga. Jawaban Bapak juga akan kami muat.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Cukup ringkasannya. Lampiran itu tetap di ruangan ini. Saya yang bertanggung jawab atas keputusan ini.', 'angry'),
      b('sari', 'Mbak Sari', '', 'Kalau begitu saya tulis bahwa kami sudah meminta dan Bapak menolak. Apakah itu jawaban terakhir Bapak?', 'idle'),
      b('joko', 'Joko', '', 'Ya, Mbak. Tulis juga tanggalnya.', 'idle'),
    ],
  },
};
