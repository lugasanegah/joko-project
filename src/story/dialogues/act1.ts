import type { CardDialogueScript, DialogueBeat } from '../types';

const b = (
  speakerId: DialogueBeat['speakerId'],
  speakerName: string,
  speakerRole: string,
  line: string,
  heroPose: DialogueBeat['heroPose'] = 'idle',
  isWhisper = false,
): DialogueBeat => ({ speakerId, speakerName, speakerRole, line, heroPose, isWhisper });

const karto = { spriteId: 'karto_solo', npcId: 'karto', x: 754, depth: 'front', facing: 'left', enterFrom: 'right' } as const;
const oyen = { spriteId: 'mpus_sneak', npcId: 'mpus', x: 615, depth: 'front', facing: 'left', scale: 0.32, enterFrom: 'right' } as const;
const oyenResting = { ...oyen, spriteId: 'mpus_lean', enterFrom: undefined } as const;
const sura = { spriteId: 'jago', npcId: 'jago', x: 708, depth: 'front', facing: 'left', enterFrom: 'right' } as const;
const marketDarmi = { spriteId: 'darmi', npcId: 'darmi', x: 835, depth: 'mid', facing: 'left', enterFrom: 'right' } as const;
const firstCoop = { ...b('narrator', 'Narator', '', 'Seusai pasar tutup, para petani berkumpul di kios Bu Darmi. Mereka sepakat membentuk Koperasi Gabah Lawu. Mulai musim depan, setiap orang boleh melihat hasil timbang dan membandingkan harga.'), stage: { illustration: 'cs25_rapat_kios', cast: [] } } satisfies DialogueBeat;
const coopMandate = { ...b('darmi', 'Bu Darmi', '', 'Ko, orang-orang minta kamu pegang koperasinya. Kita pakai timbangan yang bisa dilihat semua orang. Bawa berita acara rapat ke Pemda, ya. Gudang dan penjualan bersama belum bisa jalan resmi tanpa berkas itu.'), stage: { illustration: 'cs25_rapat_kios', cast: [] } } satisfies DialogueBeat;

export const ACT1_DIALOGUES: Record<string, CardDialogueScript> = {
  act1_s1_warisan_bapak: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Awal musim tanam. Sepetak sawah di kaki Lawu belum ditanami sejak bapak Joko meninggal. Pagi ini Joko membawa satu ikat bibit dan mengerjakannya sendiri.', 'plant'), stage: { location: 'sawah_garap', cast: [] } },
      { ...b('joko', 'Joko', '', 'Yang ini terlalu rapat, ya, Pak? Dulu Bapak biasanya sudah menegur dari ujung pematang.', 'plant'), stage: { location: 'sawah_garap', cast: [] } },
      { ...b('narrator', 'Narator', '', 'Tiga bulan kemudian, malai mulai merunduk. Joko menunggu embun surut, lalu mengumpulkan padi sampai ikatan pertama memenuhi lengannya.', 'harvest'), stage: { location: 'sawah_garap', cast: [] } },
      { ...b('joko', 'Joko', '', 'Cukup buat disimpan sedikit. Sisanya kubawa ke pasar. Mudah-mudahan mereka mau menimbangnya dengan benar.', 'harvest'), stage: { location: 'sawah_garap', cast: [] } },
      { ...b('karto', 'Mbah Karto', '', 'Sudah berhenti gemetar tangannya, Le? Sini duduk. Ada kotak bapakmu di lumbung. Mbah taruh di tempat yang kering.', 'idle'), stage: { cast: [karto] } },
      { ...b('joko', 'Joko', '', 'Terima kasih, Mbah. Ini buku timbangnya... tapi kenapa ada petak sawah kita dilingkari di halaman belakang?', 'idle'), stage: { cast: [karto] }, revealItems: ['buku_bapak'] },
      { ...b('karto', 'Mbah Karto', '', 'Sertifikat sawah juga ada di dasar kotak. Simpan baik-baik. Kalau kau sudah sempat membaca buku itu pelan-pelan, kita bicara lagi.', 'idle'), stage: { cast: [karto] }, revealItems: ['sertifikat_sawah'] },
      { ...b('narrator', 'Narator', '', 'Jerami di sisi lumbung berdesir. Seekor kucing oren kurus menyelinap keluar, berhenti di dekat sandal Joko, lalu mengendus bekalnya.', 'idle'), stage: { cast: [karto, oyen] } },
      { ...b('joko', 'Joko', '', 'Lho, dari tadi kamu di situ? Oyen, ya? Tunggu dulu, ikannya masih di rantang.', 'idle'), stage: { cast: [karto, oyen] } },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Sini, Yen. Pelan-pelan. Besok kalau aku ke pasar, jangan ganggu karungnya.', 'idle'), stage: { cast: [karto, oyenResting] } },
      { ...b('karto', 'Mbah Karto', '', 'Mbah punya kalung kecil di laci. Simpan saja, baru dipakai kalau dia sudah betah.', 'idle'), stage: { cast: [karto, oyenResting] }, revealItems: ['kalung_mpus'] },
      { ...b('narrator', 'Narator', '', 'Joko menjemur panen pertamanya sampai kering. Ia menandai satu karung untuk rumah dan sisanya untuk dijual.'), stage: { cast: [] } },
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Maaf, Yen. Aku selesaikan jemuran dulu. Airnya kutaruh di dekat pintu.', 'idle'), stage: { cast: [karto, oyen] } },
      b('narrator', 'Narator', '', 'Menjelang sore, Joko mengikat karung yang akan dibawanya ke pasar. Oyen sudah tidak kelihatan di lumbung.', 'harvest'),
    ],
  },

  act1_s2_bu_darmi_beras: {
    intro: [
      b('darmi', 'Bu Darmi', '', 'Mas Joko, syukurlah belum berangkat. Boleh Ibu pinjam beras?', 'concerned'),
      b('joko', 'Joko', '', 'Ada apa, Bu? Kok sampai lari begitu?', 'idle'),
      b('darmi', 'Bu Darmi', '', 'Si kecil demam semalaman. Uang Ibu habis buat obat. Mau bikin bubur, beras di rumah sudah habis.', 'idle'),
      b('joko', 'Joko', '', 'Saya tinggal punya satu karung beras di rumah. Rencananya mau saya jual buat beli pupuk.', 'concerned'),
      b('darmi', 'Bu Darmi', '', 'Begitu bapaknya dapat panggilan kerja lagi, Ibu ganti. Kalau belum bisa, bilang saja, Ko.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Bu, tunggu sebentar. Saya antarkan karungnya. Nggak usah diganti.', 'idle'),
      b('darmi', 'Bu Darmi', '', 'Lha, terus pupukmu bagaimana?', 'idle'),
      b('joko', 'Joko', '', 'Saya coba minta tempo sampai gabah di pasar laku. Ibu pulang dulu saja, kasihan adik menunggu.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Maaf, Bu. Kalau pupuknya tak terbeli, saya tak bisa mulai tanam lagi.', 'concerned'),
      b('darmi', 'Bu Darmi', '', 'Iya, Ko. Kalau begitu, Ibu coba ke warung depan.', 'idle'),
      b('narrator', 'Narator', '', 'Joko sudah mengangkat tangan hendak memanggilnya kembali. Bu Darmi telanjur berbelok di ujung gang.', 'idle'),
    ],
  },

  act1_s3_laras_senja: {
    intro: [
      b('narrator', 'Pematang Sawah Solo • Senja', 'Momen Hangat', 'Langit berubah jingga keunguan. Di pematang, Laras menunggu sambil melipat sehelai kain batik.', 'idle'),
      b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Capek ya hari ini, Mas Joko? Nih aku bawakan teh tubruk hangat sama selendang batik parang yang kubikin sendiri buat kamu.', 'blush'),
      b('joko', 'Joko', 'Petani Solo', 'Kamu yang bikin, Ras? Pantas tadi malam lampu terasmu masih nyala waktu aku pulang.'),
      b('joko', 'Joko', '', 'Besok giliranku bikin teh. Kalau masih sepahit kemarin, bilang saja, Ras. Nggak perlu kamu habiskan.', 'blush'),
      b('laras', 'Laras', '', 'Boleh. Bawa dua cangkir, Mas. Yang pahit kita bagi.'),
      {
        ...b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Mas... tadi di pasar aku dengar bisik-bisik kalau ada bos besar dari Jakarta mau memborong semua tanah di lembah ini.'),
        npcExpression: 'laras_worried',
      },
      b('laras', 'Laras', 'Menatap Mata Joko', 'Kalau mereka datang ke sawahmu juga, apa yang mau kamu lakukan, Mas?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', 'Menggenggam Tangan Laras', 'Sawah itu Bapak kerjakan bareng tetangga. Besok aku mau dengar dulu apa yang ditawarkan orang itu ke Pak Sastro.', 'cheer'),
      b('laras', 'Laras', 'Wajah Bersemu Hangat', 'Ajak aku, ya. Istri Pak Sastro tadi mau cerita. Begitu orang itu datang, dia langsung diam.', 'cheer'),
      { ...b('joko', 'Joko', 'Mengalungkan Selendang', 'Selendang batik ini akan selalu kubawa. Jadi pengingat kalau rumahku selalu ada di Solo.'), revealItems: ['selendang_laras'] },
      b('laras', 'Laras', 'Penjual Batik Desa Solo', 'Kalau begitu, aku juga janji akan selalu berdiri di sampingmu — mau saat panen raya atau saat hujan badai datang.', 'cheer'),
    ],
    afterRight: [
      b('joko', 'Joko', 'Menatap Cakrawala Jingga', 'Aku juga ingin sawahnya aman, Ras. Tapi dari dulu yang menentukan harga orang lain.', 'walk'),
      b('laras', 'Laras', 'Terkejut Pelan', 'Maksud kamu... kamu mau ikut masuk ke dunia mereka di kota, Mas?', 'shock'),
      b('joko', 'Joko', 'Mata Menyala Ambisi', 'Kalau penjual gabah bisa duduk semeja sama pembeli, kita bisa ikut menentukan harganya. Aku mau cari jalan ke sana.', 'walk'),
      b('laras', 'Laras', 'Menyerahkan Selendang', 'Tatapan matamu barusan bikin aku sedikit takut, Mas... Pakai selendang ini ya, supaya sejauh apa pun kamu terbang, hatimu nggak ikut berubah.', 'idle'),
    ],
  },

  act1_s4_preman_pasar: {
    intro: [
      { ...b('narrator', 'Narator', '', 'Joko baru saja menurunkan karung pertama. Di kios sebelah, seorang pedagang berhenti menawar. Semua mata tertuju ke ujung lorong.'), stage: { cast: [] } },
      { ...b('jago', 'Bang Sura', '', 'Karung yang paling depan itu punyamu? Coba geser. Orang-orang biasa tahu lorong ini untuk siapa.'), stage: { cast: [sura] } },
      { ...b('joko', 'Joko', '', 'Petugas pasar menunjukkan tempat ini, Bang. Ini kuitansinya. Kalau saya salah lapak, saya bisa pindah.'), stage: { cast: [sura] } },
      { ...b('jago', 'Bang Sura', '', 'Petugas itu pulang siang. Besok pagi, siapa yang bisa jamin karungmu masih ada?'), stage: { cast: [sura] } },
      { ...b('darmi', 'Bu Darmi', '', 'Jangan terpancing, Ko. Kemarin orang yang berdiri di tempatmu pulang bawa timbangan pecah.'), stage: { cast: [sura, { spriteId: 'darmi', npcId: 'darmi', x: 905, depth: 'mid', facing: 'left' }] } },
      { ...b('jago', 'Bang Sura', '', 'Simpan kuitansinya, Ko. Di loket kau sudah bayar. Di lorong ini, tanya Bu Darmi siapa yang boleh buka besok.'), stage: { cast: [sura] } },
    ],
    afterLeft: [
      { ...b('joko', 'Joko', '', 'Di sini saja, Bang. Kalau ada biaya lain, mari panggil petugasnya. Kami semua perlu dengar uangnya untuk apa.'), stage: { cast: [sura] } },
      { ...b('narrator', 'Narator', '', 'Satu demi satu pedagang mengangkat kuitansi. Sura meraih karcis Bu Darmi. Joko menghalangi tangannya. Sura memukul Joko hingga ia jatuh dan pipinya tergores sisi lapak.', 'fallen'), stage: { cast: [{ ...sura, spriteId: 'jago_attack' }, { spriteId: 'preman_1', x: 890, depth: 'mid', facing: 'left' }] } },
      { ...b('jago', 'Bang Sura', '', 'Simpan karcismu, Ko. Kita lihat besok siapa yang masih mau menyewakan lapak padamu.', 'hurt'), stage: { illustration: 'cs03b_luka_joko', cast: [] }, durationSec: 5 },
      { ...b('narrator', 'Narator', '', 'Setelah Sura menghilang di ujung lorong, Bu Darmi keluar dari balik meja sambil menggenggam ponselnya.', 'hurt'), stage: { cast: [marketDarmi] } },
      { ...b('darmi', 'Bu Darmi', '', 'Joko, pipimu. Ibu tadi sempat merekam dari kios. Masih ada videonya.'), stage: { cast: [marketDarmi] } },
      { ...b('joko', 'Joko', '', 'Bu Darmi, saya tidak apa-apa. Tolong simpan rekamannya. Pedagang lain juga berhak buka lapak tanpa takut.', 'hurt'), stage: { cast: [marketDarmi] } },
      firstCoop,
      coopMandate,
    ],
    afterRight: [
      { ...b('joko', 'Joko', '', 'Kalau ada yang perlu dibicarakan, saya mau dengar. Mari duduk di warung, supaya tidak menghalangi orang belanja.'), stage: { cast: [sura] } },
      { ...b('jago', 'Bang Sura', '', 'Berani juga kamu menatapku. Baik. Satu cangkir. Jangan anggap itu berarti lorong ini milikmu.'), stage: { cast: [sura] } },
      { ...b('darmi', 'Bu Darmi', '', 'Hari ini kamu bisa mengajaknya minum, Ko. Besok kalau yang datang petani lain, siapa yang menemani mereka?'), stage: { cast: [marketDarmi] } },
      firstCoop,
      coopMandate,
    ],
  },

  act1_s5_hendra_modal: {
    intro: [
      b('narrator', 'Narator', '', 'Keesokan sorenya, seorang pembeli dari Jakarta mencari ketua koperasi baru. Ia tahu petani akan menjual gabah bersama mulai musim depan.', 'idle'),
      b('hendra', 'Pak Hendra', '', 'Mas Joko? Saya Hendra. Kalau semua karung itu masuk gudang yang sama, berapa lama Mas sanggup menunggu pembeli?', 'idle'),
      b('joko', 'Joko', '', 'Belum lama, Pak. Banyak yang harus bayar pupuk minggu ini.', 'idle'),
      b('hendra', 'Pak Hendra', '', 'Dua ratus juta. Cukup untuk menggiling dan membayar petani hari ini juga.', 'idle'),
      b('joko', 'Joko', '', 'Kalau ada pembeli lain yang menawar lebih tinggi, Pak?', 'concerned'),
      b('hendra', 'Pak Hendra', '', 'Selama modal saya ada di sini, semua panen lewat gudang saya. Pembeli lain boleh menawar lewat saya.', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Saya terima uang mukanya, Pak. Tapi berat dan harga tiap karung harus tetap kami catat.', 'idle'),
      b('hendra', 'Pak Hendra', '', 'Tentu. Besok saya kirim truk. Kita akan lihat berapa banyak yang bisa Mas kumpulkan.', 'idle'),
      b('narrator', 'Narator', '', 'Malam itu, beberapa anggota menanyakan mengapa nama pembeli sudah terisi sebelum rapat harga dimulai.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Terima kasih, Pak. Tapi baru kemarin kami sepakat mau membandingkan harga. Saya tak bisa menutup pintu untuk pembeli lain.', 'idle'),
      b('hendra', 'Pak Hendra', '', 'Bapakmu dulu juga minta waktu membandingkan harga. Coba lihat lagi petak yang dia lingkari di buku timbang.', 'idle'),
      b('joko', 'Joko', '', 'Tunggu, Pak. Dari mana Bapak tahu soal buku itu?', 'shock'),
      b('narrator', 'Narator', '', 'Hendra menutup kopernya. Mobilnya sudah berbelok sebelum Joko sempat bertanya lagi.', 'idle'),
    ],
  },

  act1_s6_dilema_darmo_klimaks: {
    intro: [
      b('narrator', 'Narator', '', 'Dua pekan kemudian, empat puluh keluarga sudah menyetor iuran. Kang Darmo membantu menyimpan berkas anggota, termasuk sertifikat sawah Joko.', 'idle'),
      b('darmo', 'Kang Darmo', '', 'Ko, Ibu masuk rumah sakit. Biaya operasi dan perawatannya masih kurang lima puluh juta. Aku sudah ke mana-mana.', 'concerned'),
      b('joko', 'Joko', '', 'Kang, duduk dulu. Aku bisa jual motor, tapi segitu masih jauh. Siapa lagi yang sudah kamu temui?', 'concerned'),
      b('darmo', 'Kang Darmo', '', 'Hendra. Dia mau pinjami aku uang kalau surat sawahmu kutinggal di sana. Aku belum kasih, Ko.', 'idle'),
      b('joko', 'Joko', '', 'Jangan serahkan surat itu, Kang. Itu satu-satunya sawah peninggalan Bapak.', 'idle'),
      b('darmo', 'Kang Darmo', '', 'Aku tahu. Makanya aku ke sini. Boleh pinjam kas koperasi sampai aku bisa mengembalikannya?', 'idle'),
    ],
    afterLeft: [
      b('joko', 'Joko', '', 'Ambil dari kas, Kang. Aku yang pegang kuncinya. Kita berdua harus menjelaskan ini ke anggota.', 'concerned'),
      b('darmo', 'Kang Darmo', '', 'Kalau mereka suruh kamu mundur bagaimana, Ko?', 'idle'),
      b('joko', 'Joko', '', 'Aku takut juga. Tapi sekarang pulanglah ke rumah sakit. Kabari aku begitu ibumu keluar dari ruang operasi.', 'idle'),
      b('narrator', 'Narator', '', 'Operasi berjalan lancar. Di buku kas, satu pengeluaran besar masih tanpa persetujuan anggota.', 'idle'),
    ],
    afterRight: [
      b('joko', 'Joko', '', 'Aku nggak bisa mengambil uang empat puluh keluarga tanpa izin. Kita panggil pengurus dan cari pinjaman bersama, Kang.', 'concerned'),
      b('darmo', 'Kang Darmo', '', 'Kapan mereka bisa kumpul, Ko? Ibu sudah di rumah sakit sejak tadi pagi.', 'idle'),
      b('joko', 'Joko', '', 'Tunggu aku ambil kunci motor. Aku ikut ke sana.', 'idle'),
      b('narrator', 'Narator', '', 'Saat Joko kembali, Darmo sudah pergi membawa surat sawah. Paginya ia mengabarkan bahwa ibunya selamat dan Hendra memegang surat itu sebagai jaminan.', 'idle'),
    ],
  },
};
