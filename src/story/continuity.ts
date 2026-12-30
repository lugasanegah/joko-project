import { line } from './branches';
import type { CardDialogueScript, DialogueBeat, GameStoryState, StoryCard } from './types';

// Variants are per run. Never change the deck or the shared script in place.
export function prepareCard(card: StoryCard, state: GameStoryState): StoryCard {
  if (card.id === 'act5_s25_skandal_kpk_sari' && !state.inventory.includes('flashdisk_bukti')) {
    return {
      ...card,
      leftChoice: {
        ...card.leftChoice,
        label: 'Akui pembayaran dan buka buku kas',
        triggerCutscene: {
          cutsceneId: 'cs15b_buku_kas', title: 'RUANG SIDANG', speaker: 'JOKO', speakerId: 'joko',
          dialogue: 'Di halaman ini, Pak. Waktu itu saya cuma menulis jumlahnya. Saya malu menjelaskan ke anggota untuk apa uang itu keluar.',
        },
      },
    };
  }
  if (card.id === 'act6_s35_pilihan_hati_laras' && !state.flags.larasMarried) {
    return { ...card, leftChoice: { ...card.leftChoice, label: 'Pulang dan tentukan tanggal akad bersama Laras' } };
  }
  return card;
}

export function prepareDialogue(id: string, script: CardDialogueScript, state: GameStoryState): CardDialogueScript {
  const { intro, afterLeft, afterRight } = script;
  const chose = (decision: string) => state.history.includes(decision);
  switch (id) {
    case 'duka_saksi':
    case 'usaha_modal': {
      const illustration = id === 'duka_saksi' ? 'cs26_keluarga_saksi' : 'cs27_dua_tawaran';
      return { ...script, intro: [{ ...intro[0], stage: { illustration, cast: [] } }, ...intro.slice(1)] };
    }
    case 'act1_s4_preman_pasar':
      if (chose('act1_s3_laras_senja:left')) {
        return { ...script, intro: [line('narrator', 'Sebelum ke pasar, Joko dan Laras menemui Pak Sastro. Pembeli itu menawarkan harga rendah karena hanya satu truk yang mau masuk ke desa.'), ...intro] };
      }
      break;
    case 'act2_s8_bang_jago_terluka':
      if (chose('act1_s4_preman_pasar:left')) {
        return { ...script, intro: [...intro.slice(0, 2),
          line('joko', 'Bang, waktu di pasar saya cuma minta kuitansi. Abang memukul saya di depan Bu Darmi. Kenapa sekarang ke sini?', 'concerned'),
          line('jago', 'Karena aku tahu kau bisa membalas waktu itu. Kau malah memungut beras yang tumpah. Kalau mau panggil polisi, panggil saja.'),
          ...intro.slice(2)] };
      }
      break;
    case 'act2_s9_konfrontasi_pasar':
      if (chose('act1_s5_hendra_modal:left')) {
        return { ...script, intro: [line('narrator', 'Hendra datang menagih janji pembelian. Ia menganggap uang muka memberinya hak menentukan harga sendiri. Para petani belum menyepakati angka itu.'), ...intro.slice(1)] };
      }
      break;
    case 'act2_s11_persimpangan_karir':
      return { ...script, intro: [line('narrator', state.inventory.includes('flashdisk_bukti')
        ? 'Sesudah pengaduan Joko diperiksa, kepala layanan menyetujui izin gudang. Petugas meminta Joko datang untuk mengambilnya.'
        : 'Izin yang dijanjikan Slamet sudah ditandatangani. Joko kembali ke Pemda untuk mengambilnya.'), ...intro] };
    case 'act3_s14_dika_sepeda_panggung':
      if (chose('act2_s10_dika_sekolah:right')) {
        return { ...script, intro: [line('narrator', 'Ongkos dari Joko cukup untuk membawa Dika ke lomba. Kini sekolah mengundangnya melihat medali Dika. Sepeda lama itu masih bersandar di pagar.'), ...intro.slice(1)] };
      }
      return { ...script, afterRight: [
        line('joko', 'Dik, aku ingat pernah berjanji. Aku salah karena tidak bicara lebih dulu. Uangnya masih kupakai untuk penggilingan.'),
        line('dika', 'Saya kira hari ini, Pak. Kalau begitu, boleh bantu pasang rantai saya sekali lagi?'),
      ] };
    case 'act3_s15_raka_mahasiswa':
      if (!state.flags.bupatiElected) {
        return { ...script, intro: [line('narrator', 'Pengurus koperasi diminta membawa nota pembelian ke forum pupuk di pendopo. Di luar, mahasiswa meminta Joko mencocokkan nota itu dengan anggaran Pemda.'), ...intro.slice(1)] };
      }
      break;
    case 'act4_s21_malam_teror_laras':
      return { ...script, intro: [
        { ...line('narrator', 'Bu Retno mengundang wakil daerah dan pemasok ke Jakarta untuk menentukan jalur truk. Malam itu peserta rapat harus memilih usulan yang akan dibawa ke parlemen.'), stage: { cast: [] } },
        ...(chose('act4_s20_pengkhianatan_darmo_atau_slamet:right')
          ? [{ ...line('narrator', 'Sejak peringatan Darmo, warga bergiliran menjaga mulut gang. Malam itu sebuah truk menghalangi pandangan mereka ke pintu samping rumah Laras.'), stage: { location: 'kampung_tetangga' as const, timeOfDay: 'malam' as const, showHero: false, cast: [] } }]
          : []),
        ...intro,
      ] };
    case 'act4_s22_reaksi_bangkit':
      if (chose('act3_s15_raka_mahasiswa:right')) {
        const meet = { ...line('raka', 'Saya Raka, ketua BEM, Pak. Dulu kita belum sempat berkenalan di pendopo. Malam ini saya datang untuk menemani keluarga pemilik kios.'), stage: { location: 'alun_alun_demo' } } satisfies DialogueBeat;
        return { ...script, intro: [...intro.slice(0, 2), meet, ...intro.slice(2)] };
      }
      break;
    case 'act4_s24_kucing_viral_chaotic':
      if (!state.flags.adoptedCat) return { ...script, intro: [intro[0],
        line('karto', 'Masih ingat Oyen, Le? Sejak kamu meninggalkan air di pintu itu, tiap sore dia kembali. Sekarang dia tidur di keranjang Mbah.'),
        ...intro.slice(2)] };
      break;
    case 'act5_s25_skandal_kpk_sari': {
      const recorded = state.inventory.includes('flashdisk_bukti');
      const report = recorded ? intro.slice(0, 2) : [
        { ...line('narrator', 'Di kantor KPK, Joko melaporkan selisih biaya angkut. Ia juga membawa catatan pembayaran izin yang dulu ia sembunyikan dari anggota.'), stage: intro[0].stage },
        { ...line('sari', 'Mas, pengeluaran ini tidak ada kuitansinya. Kalau ditanya penyidik nanti, ceritakan sendiri siapa yang menerima uangnya.'), stage: intro[1].stage },
      ];
      const contract = line('joko', chose('act3_s18_deal_gelap_vip:left')
        ? 'Mbak, saya ikut menandatangani kontrak itu. Nama saya ada di bagian penerima komisi. Saya tahu nanti saya juga akan ditanya.'
        : 'Saya menolak kontrak di hotel itu, Mbak. Tapi di daftar yang dikirim sopir, nama saya masih tercantum sebagai penerima. Saya perlu tahu siapa yang mencairkannya.', 'concerned');
      contract.stage = intro[0].stage;
      const school = state.flags.helpedDika ? [intro[2]] : [];
      const response = recorded ? afterLeft : [
        line('joko', 'Saya membayar lima belas juta rupiah kepada Pak Slamet. Tidak ada kuitansinya. Ini catatan kas saya. Saya siap diperiksa.'),
        line('sari', 'Saya akan meminta tanggapan Pak Slamet. Pengakuan Mas juga akan saya tulis.'),
      ];
      return { intro: [...report, contract, ...school, ...intro.slice(3)], afterLeft: response, afterRight: [
        afterRight[0], line('narrator', 'Saat jeda, Joko menyetujui pembayaran dari dana darurat. Sebagai gantinya, Slamet diminta menarik keterangannya.'), ...afterRight.slice(1),
      ] };
    }
    case 'krisis_kas':
    case 'krisis_mandat': {
      if (!state.flags.bupatiElected) break;
      const meeting = line('narrator', 'Pengurus yang menggantikan Joko meminta ia hadir sebagai pendiri. Sampai hari ini, Joko masih menjamin pesanan pertama koperasi atas nama pribadi.');
      return { ...script, intro: [meeting, ...intro] };
    }
    case 'act5_s28_tawaran_capres_atau_konglomerat':
      return { ...script, intro: [intro[0], line('retno', state.flags.bupatiElected
        ? 'Masa tugasmu sebagai bupati sudah selesai. Waktu kami tanya soal ongkos beras di daerah lain, mereka masih membawa salinan karcis dari Solo.'
        : 'Saya ingat waktu kamu menolak maju jadi bupati. Sekarang koperasi dari belasan daerah memakai cara timbang yang kamu rintis. Mereka mengusulkan namamu di rapat kami.'), ...intro.slice(1)] };
    case 'act6_s34_pengampunan_darmo':
    case 'usaha_anggota': {
      const paid = chose('act1_s6_dilema_darmo_klimaks:left');
      const account = line('darmo', paid
        ? 'Ini bukti cicilanku untuk mengganti kas yang kita ambil. Uangnya sudah kembali semua. Tapi kita belum pernah meminta maaf kepada anggota.'
        : 'Aku sudah melunasi pinjaman Hendra dari upahku. Ini surat sawahmu, Ko. Maaf aku menyerahkannya tanpa izin.');
      return { ...script, intro: [intro[0], account, ...intro.slice(1)] };
    }
    case 'act6_s36_keputusan_final':
      if (chose('act5_s25_skandal_kpk_sari:right')) {
        return { ...script, intro: [intro[0],
          line('sari', 'Pak, saya menemukan pembayaran dari dana darurat pada hari Pak Slamet menarik keterangannya. Nomor transaksinya ada di lampiran yang belum kami terima.'),
          ...intro.slice(1)] };
      }
      break;
    case 'act6_s35_pilihan_hati_laras':
      if (!state.flags.larasMarried) return { ...script, intro: [intro[0],
        line('laras', 'Mas, tiap kali keluarga bertanya kapan kita menikah, aku selalu bilang sesudah urusanmu selesai. Setelah sekian tahun, aku mulai ragu apa urusan itu bisa habis.'),
        ...intro.slice(1)], afterLeft: [
        line('joko', 'Aku ingin pulang setelah serah terima. Ras, kalau kamu masih mau, boleh kita tentukan tanggal yang dulu terus kutunda?', 'blush'),
        line('laras', 'Aku mau, Mas. Tapi kali ini kita buka kalender sekarang. Jangan sampai tehnya dingin dulu.'),
      ] };
      break;
  }
  return script;
}
