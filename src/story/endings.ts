import type { CoreStats, EndingDefinition, GameStoryState } from './types';

// Preserve original IDs for artwork and previously unlocked endings.
export const ENDINGS: EndingDefinition[] = [
  {
    id: 'end_01_bahagia_selamanya_laras', number: 1, category: 'cinta', rarity: 'epic',
    title: 'Dua Cangkir di Teras', subtitle: 'JANJI YANG TERTUNDA', cutsceneId: 'cs04_nikah_laras',
    closing: 'Setelah serah terima, kedua keluarga kembali bertemu. Kali ini Laras melingkari tanggal di kalender. Enam pekan kemudian, mereka menikah di kampung.',
    epilogue: 'Pagi pertama setelah akad, Joko menyeduh teh terlalu pekat. Laras menuang separuhnya ke cangkir kedua. Kali ini mereka punya waktu untuk menghabiskannya.',
  },
  {
    id: 'end_02_mundur_demi_cinta', number: 2, category: 'cinta', rarity: 'secret',
    title: 'Pulang Bersama Laras', subtitle: 'PILIHAN KELUARGA', cutsceneId: 'cs04_nikah_laras',
    closing: 'Joko menuntaskan serah terima dan menolak pencalonan kembali. Laras menggandeng tangan suaminya saat mereka menuruni tangga istana untuk terakhir kali.',
    epilogue: 'Setiap Kamis Joko kembali ronda. Seusai membatik, Laras membawakan teh ke pos. Nama Joko masih tertulis di papan kampung, di antara dua tetangga yang bergantian berjaga.',
  },
  {
    id: 'end_03_tiran_berdarah', number: 3, category: 'cinta', rarity: 'secret',
    title: 'Tangan Besi di Solo', subtitle: 'HARGA DENDAM', cutsceneId: 'cs08_joko_bangkit',
    closing: 'Pos jaga berubah menjadi pos pemeriksaan. Siapa pun yang namanya masuk daftar Joko tak lagi diizinkan berdagang.',
    epilogue: 'Joko ingin tak ada keluarga lain yang kehilangan orang terkasih. Kini, setiap kali ia melintas, para pedagang menunduk seperti saat Sura menguasai lorong beras.',
  },
  {
    id: 'end_05_balas_dendam_jalanan', number: 5, category: 'cinta', rarity: 'rare',
    title: 'Malam Tanpa Akhir', subtitle: 'JALAN DENDAM', cutsceneId: 'cs03_preman_pasar',
    closing: 'Joko menyerahkan kunci gudang dan meninggalkan rapat. Setiap malam ia mendatangi satu alamat baru, berharap sampai pada orang yang menyuruh para penyerang.',
    epilogue: 'Satu per satu saksi menjauh. Di teras Laras, dua cangkir yang ditinggalkan malam itu tak pernah lagi dipakai.',
  },
  {
    id: 'end_06_janji_makam_senja', number: 6, category: 'cinta', rarity: 'secret',
    title: 'Janji di Makam Senja', subtitle: 'MENGIKHLASKAN', cutsceneId: 'cs01_laras_senja',
    closing: 'Sesudah menyerahkan kesaksian, Joko pergi ke makam Laras. Dika menyusul membawa buku berisi nama keluarga korban. Di halaman terakhir ia menulis jadwal pendampingan pertama.',
    epilogue: 'Setahun kemudian, rumah batik Laras menjadi tempat singgah keluarga yang akan memberikan kesaksian. Tak seorang pun perlu datang sendirian.',
  },
  {
    id: 'end_07_sang_ratu_adil', number: 7, category: 'politik', rarity: 'epic',
    title: 'Buku Terbuka', subtitle: 'AMANAT WARGA', cutsceneId: 'cs12_ending_epic',
    closing: 'Tim pemeriksa menerbitkan hasilnya. Sejumlah ongkos angkut tidak bisa dijelaskan. Joko menerima koreksi itu dan memanggil perwakilan petani.',
    epilogue: 'Setiap bulan, daftar harga dipasang di depan gudang. Petani bisa mengajukan keberatan dengan membawa karcis timbang, seperti yang dulu dilakukan Joko di pasar.',
  },
  {
    id: 'end_08_presiden_tangan_besi', number: 8, category: 'politik', rarity: 'rare',
    title: 'Presiden Tangan Besi', subtitle: 'KUASA TANPA PENGAWAS', cutsceneId: 'cs08_joko_bangkit',
    closing: 'Setelah menahan peserta rapat malam itu, Joko kembali menutup pintu. Kali ini petugas melarang pemeriksa membawa salinan keluar.',
    epilogue: 'Harga beras diumumkan tepat waktu setiap bulan. Tak seorang pun berani bertanya mengapa angka di papan berbeda dengan yang diterima petani.',
  },
  {
    id: 'end_09_boneka_oligarki', number: 9, category: 'politik', rarity: 'common',
    title: 'Presiden Boneka', subtitle: 'UTANG BUDI', cutsceneId: 'cs06_deal_hendra',
    closing: 'Hendra mengirim daftar pemasok yang ia minta sebagai balasan atas kesepakatan mereka dulu. Tanpa pemeriksaan terbuka, daftar itu lolos utuh.',
    epilogue: 'Tanda tangan di tiap kontrak milik Joko. Yang menentukan harga tetap orang yang dulu menawarkan satu koper uang di pasar.',
  },
  {
    id: 'end_10_kudeta_tengah_malam', number: 10, category: 'politik', rarity: 'rare',
    title: 'Kursi yang Ditinggalkan', subtitle: 'KOALISI PECAH', cutsceneId: 'cs11_kudeta_malam',
    closing: 'Saksi yang dulu diminta Joko kini meminta akses yang sama. Ketika ditolak, mereka menarik dukungan. Retno membawa keberatan itu ke rapat koalisi.',
    epilogue: 'Berbulan-bulan kemudian, Joko mundur dalam tekanan politik. Di depan pagar, Bu Ratih tetap meminta agar risalah rapat terakhir dibuka.',
  },
  {
    id: 'end_13_raja_pangan', number: 13, category: 'bisnis', rarity: 'epic',
    title: 'Lumbung Milik Bersama', subtitle: 'USAHA MANDIRI', cutsceneId: 'cs12_ending_epic',
    closing: 'Koperasi menerima pesanan pertama dari tiga kabupaten. Ongkos giling dan harga beli dicetak di lembar yang sama.',
    epilogue: 'Beberapa musim kemudian, penggilingan kedua berdiri dari sisa hasil usaha. Setiap anggota, termasuk pemilik sawah terkecil, punya satu suara.',
  },
  {
    id: 'end_14_oligarki_bayangan', number: 14, category: 'bisnis', rarity: 'rare',
    title: 'Oligarki Bayangan', subtitle: 'KENDALI PASAR', cutsceneId: 'cs06_deal_hendra',
    closing: 'Hendra memasok truk. Joko menentukan siapa yang boleh memakai penggilingan. Dalam setahun, pembeli kecil kehilangan tempat menawar.',
    epilogue: 'Kini orang datang ke teras Joko untuk meminta harga. Laras menyimpan karcis pasar lama di dekat buku kas, mengingatkan dari mana semuanya bermula.',
  },
  {
    id: 'end_17_pabrik_disita', number: 17, category: 'bisnis', rarity: 'common',
    title: 'Penggilingan Disita', subtitle: 'RISIKO USAHA', cutsceneId: 'cs06_deal_hendra',
    closing: 'Dua musim panen buruk membuat mesin lebih sering diam. Setelah tiga angsuran terlewat, bank mengambil mesin yang dijaminkan.',
    epilogue: 'Joko mengembalikan sisa gabah kepada pemiliknya. Besok ia kembali menyewa penggilingan, kali ini dengan utang yang masih harus dilunasi.',
  },
  {
    id: 'end_22_ott_kpk_slamet', number: 22, category: 'solo_npc', rarity: 'common',
    title: 'Nama di Lembar Terakhir', subtitle: 'PERTANGGUNGJAWABAN', cutsceneId: 'cs09_skandal_kpk',
    closing: 'Pemeriksa menemukan aliran dana yang melibatkan Joko sendiri. Joko menyerahkan catatan asli. Seusai pemeriksaan lanjutan, ia ditahan.',
    epilogue: 'Joko melepas jabatannya selama perkara berjalan. Di Solo, para anggota koperasi untuk pertama kalinya dapat membaca salinan lengkap pengeluaran yang dulu dirahasiakan.',
  },
  {
    id: 'end_25_revolusi_rakyat', number: 25, category: 'tragedi', rarity: 'common',
    title: 'Mandat Dikembalikan', subtitle: 'KEPERCAYAAN HABIS', cutsceneId: 'cs11_kudeta_malam',
    closing: 'Rapat anggota berakhir tanpa satu pun suara untuk Joko. Ia menandatangani surat pengunduran diri dan melepaskan semua jabatan publiknya.',
    epilogue: 'Pengurus baru membuka pintu gudang. Untuk menjual panennya, Joko mengambil nomor antrean yang sama seperti petani lain.',
  },
  {
    id: 'end_26_utang_pinjol', number: 26, category: 'tragedi', rarity: 'common',
    title: 'Kas Terakhir', subtitle: 'USAHA TERHENTI', cutsceneId: 'cs02_betrayal_darmo',
    closing: 'Joko menghentikan pengiriman dan mengembalikan gabah titipan. Hasil penjualan peralatan dipakai untuk membayar upah yang tertunda.',
    epilogue: 'Setelah melunasi upah, Joko melepaskan semua jabatannya. Musim berikutnya ia kembali bekerja di petak keluarga.',
  },
  {
    id: 'end_33_persaudaraan_sejati', number: 33, category: 'rahasia', rarity: 'secret',
    title: 'Persaudaraan Sejati', subtitle: 'KEPERCAYAAN KEDUA', cutsceneId: 'cs01_laras_senja',
    closing: 'Darmo membaca pengakuannya sampai habis di depan anggota. Sesudah meninjau catatannya, mereka mengizinkan ia kembali bekerja di bawah pengawasan.',
    epilogue: 'Joko dan Darmo berbagi satu rantang di pematang. Di gudang, setiap pengeluaran kini membutuhkan dua tanda tangan. Malam itu, Laras membawakan teh untuk dua sahabat lama itu.',
  },
  {
    id: 'end_34_aliansi_jurnalis', number: 34, category: 'rahasia', rarity: 'secret',
    title: 'Suara Para Saksi', subtitle: 'LIPUTAN BERSAMA', cutsceneId: 'cs09_skandal_kpk',
    closing: 'Sari mengecek kesaksian dengan catatan angkutan. Joko menemui keluarga satu per satu untuk meminta izin sebelum liputan terbit.',
    epilogue: 'Laporan itu membuka kembali penyelidikan atas penyerangan di Solo. Dua orang yang membiayai serangan ditahan. Nama para saksi lain tetap terlindungi.',
  },
  {
    id: 'end_35_true_golden', number: 35, category: 'rahasia', rarity: 'secret',
    title: 'Sang Legenda Nusantara', subtitle: 'TRUE GOLDEN ENDING', cutsceneId: 'cs12_ending_epic',
    closing: 'Pemeriksaan membuktikan harga dipotong sebelum gabah ditimbang. Kontrak tunggal dibatalkan. Di Solo, petani memilih sendiri pembeli mereka untuk pertama kalinya.',
    epilogue: 'Bertahun kemudian, Dika menunjukkan buku timbang kepada murid-muridnya. Di teras, Joko dan Laras mendengar seorang anak bertanya mengapa petani dulu harus takut meminta kuitansi.',
  },
  {
    id: 'end_36_meta_tiktok', number: 36, category: 'rahasia', rarity: 'secret',
    title: 'Dalang di Balik Layar', subtitle: 'TIKTOK LIVE', cutsceneId: 'cs12_ending_epic',
    closing: 'Sesudah menutup akses pemeriksa, Joko melihat namanya sendiri di layar siaran. Sebuah nama penonton muncul di atasnya.',
    epilogue: 'Joko menatap kamera. “Tadi saya bilang semua keputusan ada di tangan saya. Tapi sejak di sawah, siapa yang memilihkan jalan untuk saya?”',
  },
];

export type ScoredEnding = EndingDefinition & { score: number };

export function finalScore({ uang, rakyat, kuasa, chaos }: CoreStats): number {
  return Math.round((uang + rakyat + kuasa + (100 - chaos)) / 4);
}

function definition(number: number): EndingDefinition {
  const result = ENDINGS.find(e => e.number === number);
  if (!result) throw new Error(`Ending tidak terdaftar: ${number}`);
  return result;
}

// Only explicit closing decisions may end a run. Scores refine the consequence
// of a decision within its own story, never choose a different storyline.
export function resolveEnding(s: GameStoryState): ScoredEnding | null {
  // Compute only on a terminal edge, after the final card has taken effect.
  const ending = (number: number, score = finalScore(s.stats)): ScoredEnding =>
    ({ ...definition(number), score });
  const last = s.history.at(-1);
  switch (last) {
    case 'krisis_kas:right': return ending(26);
    case 'krisis_mandat:right': return ending(25);
    case 'duka_saksi:left': return ending(6);
    case 'duka_saksi:right': return ending(34);
    case 'duka_dendam:left': return ending(5);
    case 'duka_dendam:right': return ending(3);
    case 'usaha_anggota:left': return ending(33);
    case 'usaha_anggota:right': return ending(13);
    case 'usaha_modal:left': return ending(14);
    case 'usaha_modal:right': {
      const score = finalScore(s.stats);
      if (score < 65) return ending(17, score);
      return { ...ending(13, score),
        closing: 'Dua musim panen buruk menguras cadangan. Anggota bergantian membawa pesanan dari luar desa agar mesin tetap bekerja. Tiga tahun kemudian, Joko menyerahkan bukti pelunasan kepada rapat anggota.' };
    }
    case 'act6_s35_pilihan_hati_laras:left':
      return ending(s.flags.larasMarried ? 2 : 1);
    case 'act6_s36_keputusan_final:left': {
      const score = finalScore(s.stats);
      if (s.history.includes('act5_s25_skandal_kpk_sari:right') ||
          s.history.includes('act3_s18_deal_gelap_vip:left') ||
          s.history.includes('act2_s7_pak_slamet_pns:left')) return ending(22, score);
      if (s.flags.presidentInaugurated && s.flags.larasMarried && s.flags.larasAlive &&
          s.flags.helpedDika && !s.flags.vengeanceMode && s.flags.dirtyDeals === 0 &&
          score >= 70) return ending(35, score);
      return ending(7, score);
    }
    case 'act6_s36_keputusan_final:right':
      if (s.flags.giftPatronName && s.stats.chaos >= 65) return ending(36);
      if (s.history.includes('act6_s33_kudeta_tengah_malam:right')) return ending(8);
      return ending(s.flags.hendraDebt > 0 ? 9 : 10);
    default: return null;
  }
}
