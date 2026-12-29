import type { CardDialogueScript, CoreStats, DialogueBeat, GameStoryState, LocationId, NpcId, StoryCard, StoryChoice } from './types';

const option = (label: string, shortTag: string, statDelta: Partial<CoreStats>, outcomeText: string): StoryChoice =>
  ({ label, shortTag, statDelta, outcomeText, heroPoseAfter: 'concerned' });

function scene(id: string, act: StoryCard['act'], location: LocationId, prompt: string,
  leftChoice: StoryChoice, rightChoice: StoryChoice): StoryCard {
  return { id, act, location, timeOfDay: 'senja', speakerId: 'joko', speakerName: 'Joko', speakerRole: '', prompt, leftChoice, rightChoice };
}

const money = scene('krisis_kas', 2, 'posko_warga', 'Kas kosong. Besok penggilingan harus dibayar. Apa yang akan Joko lakukan?',
  option('Buka pembukuan dan minta uang muka dari pembeli', 'Pesanan di muka', { uang: 32, kuasa: -8, chaos: 5 }, 'Anggota ikut mengawasi uang muka pesanan.'),
  option('Hentikan usaha dan jual peralatan untuk melunasi upah', 'Tutup usaha', { kuasa: -20, chaos: 12 }, 'Pesanan dibatalkan. Anggota berkumpul untuk pembagian terakhir.'));
const mandate = scene('krisis_mandat', 4, 'posko_warga', 'Warga menarik mandat Joko. Apakah ia bersedia bekerja di bawah pengawasan mereka?',
  option('Buka seluruh kas dan terima pengawas dari warga', 'Terima pengawasan', { rakyat: 35, kuasa: -18 }, 'Warga memberi waktu satu musim untuk memperbaiki keadaan.'),
  option('Kembalikan mandat dan mundur dari kegiatan publik', 'Serahkan mandat', { kuasa: -30, chaos: -10 }, 'Anggota memulai pemilihan pengurus baru.'));
const grief = scene('duka_laras', 4, 'posko_warga', 'Laras sudah dimakamkan. Dua pedagang mengenali kendaraan penyerang, tetapi takut keluarga mereka ikut diancam.',
  { ...option('Dampingi para saksi membuat laporan', 'Lindungi saksi', { rakyat: 12, chaos: -14, uang: -5 }, 'Bu Ratih menyiapkan ruang tertutup untuk para saksi.'), flagDelta: { vengeanceMode: false } },
  option('Minta daftar nama dan cari pelakunya sendiri', 'Kejar pelaku', { kuasa: 12, rakyat: -10, chaos: 15 }, 'Joko mengambil daftar itu sebelum keterangan diperiksa.'));
const witnesses = scene('duka_saksi', 4, 'posko_warga', 'Laporan sudah diterima. Keluarga pelapor butuh tempat aman. Sari juga butuh bantuan menghubungi saksi.',
  option('Jadikan rumah batik tempat pendampingan keluarga', 'Rumah Laras', { uang: -12, rakyat: 15, chaos: -5 }, 'Keluarga Laras membuka pintu rumah batik.'),
  option('Bantu Sari mengusut para pemberi perintah', 'Telusuri jejak', { kuasa: -8, rakyat: 12, chaos: 7 }, 'Redaksi menerima salinan catatan truk tanpa nama pelapor.'));
const revenge = scene('duka_dendam', 4, 'pasar_solo', 'Joko menemukan nama sopir di daftar. Orang pasar menunggu perintah. Seberapa jauh ia akan melangkah?',
  option('Tinggalkan jabatan dan kejar sopir itu sendirian', 'Berangkat sendiri', { kuasa: -25, uang: -12 }, 'Joko mengembalikan kunci gudang dan pergi tanpa pengawal.'),
  option('Bentuk kelompok penjaga untuk menguasai pasar', 'Kuasai lorong', { kuasa: 22, rakyat: -24, chaos: 14 }, 'Para penjaga mulai memeriksa setiap orang yang lewat.'));
const mill = scene('usaha_gilingan', 5, 'gudang_gabah', 'Pesanan naik dua kali lipat. Mesin tua tak sanggup mengejar. Siapa yang sebaiknya membiayai penggilingan baru?',
  option('Minta anggota patungan dan buka semua catatan', 'Modal anggota', { rakyat: 12, kuasa: -8, uang: -4 }, 'Satu anggota punya satu suara, berapa pun setorannya.'),
  option('Cari modal besar agar pesanan bisa langsung diterima', 'Modal luar', { uang: 14, rakyat: -8, chaos: 6 }, 'Ada dua tawaran di meja Joko. Keduanya punya syarat.'));
const members = scene('usaha_anggota', 5, 'solo_sawah', 'Darmo bersedia membuka catatan lama. Anggota meminta Joko memilih siapa yang akan dipercaya mengelola usaha.',
  { ...option('Dampingi Darmo mengaku dan bekerja bersama lagi', 'Beri kesempatan', { rakyat: 10, chaos: -8, kuasa: -5 }, 'Darmo meminta giliran bicara sebelum pemilihan dimulai.'), addObjects: ['sertifikat_sawah'], npcReactions: [{ npcId: 'darmo', newStatus: 'ally', trustDelta: 50, note: 'Darmo bersedia bicara di depan anggota.' }] },
  { ...option('Serahkan pengelolaan kepada tim pilihan anggota', 'Pilih pengurus', { kuasa: -12, rakyat: 15 }, 'Anggota memilih pengurus dan menyepakati harga secara terbuka.'), addObjects: ['sertifikat_sawah'] });
const financing = scene('usaha_modal', 5, 'ruang_vip_hotel', 'Hendra ingin hak tunggal membeli beras. Bank meminta mesin baru sebagai jaminan dengan angsuran tetap.',
  option('Bagi kendali pasar dengan Hendra', 'Hak tunggal', { uang: 20, kuasa: 15, rakyat: -20 }, 'Calon pembeli lain tak lagi mendapat jadwal.'),
  option('Pinjam dari bank dan tanggung risiko gagal panen', 'Jaminkan mesin', { uang: -14, chaos: 16, kuasa: -5 }, 'Mesin datang. Angsuran pertama jatuh tempo sebelum panen.'));

export function branchAt(s: GameStoryState): StoryCard | undefined {
  if (!s.flags.larasAlive) {
    if (s.section === 22) return grief;
    if (s.section === 23) return s.flags.vengeanceMode ? revenge : witnesses;
  }
  if (s.career === 'pengusaha') {
    if (s.section === 29) return mill;
    if (s.section === 30) return s.history.includes('usaha_gilingan:left') ? members : financing;
  }
}

// A crisis interrupts the current chapter once, without consuming its next vote.
export function crisisAfter(s: GameStoryState): StoryCard | undefined {
  if (s.section < 12 || s.section >= 28 || !s.flags.larasAlive) return;
  if (s.stats.rakyat === 0 && !s.history.includes(mandate.id + ':left')) return { ...mandate, act: s.act };
  if (s.stats.uang === 0 && !s.history.includes(money.id + ':left')) return { ...money, act: s.act };
}

export function line(speakerId: DialogueBeat['speakerId'], text: string, heroPose: DialogueBeat['heroPose'] = 'idle'): DialogueBeat {
  const names: Partial<Record<DialogueBeat['speakerId'], string>> = {
    joko: 'Joko', narrator: 'Narator', laras: 'Laras', darmo: 'Kang Darmo', darmi: 'Bu Darmi',
    sari: 'Mbak Sari', ratih: 'Bu Ratih', hendra: 'Pak Hendra', retno: 'Bu Retno', raka: 'Raka', dika: 'Dika',
  };
  return { speakerId, speakerName: names[speakerId] ?? speakerId, speakerRole: '', line: text, heroPose };
}

function conversation(npc: NpcId, setting: string, question: string, left: string, replyLeft: string,
  right: string, replyRight: string): CardDialogueScript {
  const say = (who: DialogueBeat['speakerId'], text: string): DialogueBeat => ({
    ...line(who, text, 'concerned'), stage: { cast: [{ spriteId: npc, npcId: npc, x: 725, depth: 'front', facing: 'left' }] },
  });
  return {
    intro: [say('narrator', setting), say(npc, question)],
    afterLeft: [say('joko', left), say(npc, replyLeft)],
    afterRight: [say('joko', right), say(npc, replyRight)],
  };
}

export const BRANCH_DIALOGUES: Record<string, CardDialogueScript> = {
  krisis_kas: conversation('darmi',
    'Bu Darmi meminta Joko mampir ke posko sebelum pengiriman berikutnya. Ia sudah menghitung dua kali. Uang yang tersisa tak cukup untuk menggiling pesanan besok.',
    'Pembelinya mau bayar di muka, Ko. Tapi dia minta lihat buku kas. Ibu juga ingin lihat.',
    'Ini bukunya, Bu. Boleh Ibu dampingi saya menemui pembeli besok?', 'Sekarang saja. Kalau sepakat, besok pagi mesin sudah bisa jalan.',
    'Upah orang harus lunas, Bu. Tolong panggil semua anggota. Saya mau menjual peralatan saya.', 'Katakan sendiri ke mereka, Ko. Ibu temani.'),
  krisis_mandat: conversation('ratih',
    'Dalam rapat luar biasa, para petani mencabut wewenang Joko untuk mewakili mereka di depan pembeli. Bu Ratih membawa usul terakhir dari para anggota.',
    'Kalau mau lanjut, setiap pengeluaran harus disetujui wakil warga. Mas bersedia?',
    'Saya bersedia, Bu. Mulai dari pengeluaran saya sendiri.', 'Baik. Kita periksa bersama sebelum membuka pesanan lagi.',
    'Kepercayaan mereka habis, Bu. Izinkan saya mengembalikan mandat ini.', 'Tulis keputusanmu di sini. Saya panggil dua orang untuk ikut menandatangani.'),
  duka_laras: conversation('ratih',
    'Sesudah pemakaman Laras, Joko duduk lama di posko, menggenggam ujung selendang yang masih beraroma lilin batik.',
    'Dua orang mengenali truk itu, Mas. Mereka mau bicara asal nama mereka dijaga.',
    'Saya hampir minta alamat sopirnya, Bu. Tapi saya ingat suara Laras waktu dia ketakutan. Tolong temani mereka.', 'Saya jemput satu per satu. Mas boleh ikut mendengar kalau sudah siap.',
    'Saya sudah kehilangan Laras. Beri saya daftarnya. Saya cari sendiri orang yang datang malam itu.', 'Mas, di situ ada orang yang cuma lewat. Jangan sampai keluarga lain ikut kehilangan.'),
  duka_saksi: conversation('sari',
    'Tiga pekan setelah laporan masuk, satu keluarga pelapor terpaksa mengungsi. Sari datang membawa catatan perjalanan truk.',
    'Saya bisa telusuri siapa yang menyewa truk. Tapi ada keluarga yang belum punya tempat tidur malam ini.',
    'Saya bicara dengan keluarga Laras. Rumah batik punya dua kamar kosong.', 'Saya antar mereka nanti. Alamatnya tidak akan masuk berita.',
    'Saya kenal orang di bagian timbang. Saya antar Mbak ke sana. Kita tanya dulu apa dia bersedia bicara.', 'Terima kasih, Mas. Bu Ratih sudah mencarikan penginapan untuk keluarga itu.'),
  duka_dendam: conversation('darmi',
    'Tiga malam Joko menunggu di lorong pasar. Ketika nama sopir itu akhirnya muncul di buku kiriman, beberapa penjaga ikut merapat.',
    'Ko, anak buahmu sudah melarang dua orang buka kios. Apa hubungannya mereka dengan Laras?',
    'Suruh mereka pulang, Bu. Saya yang akan pergi. Besok carilah orang lain untuk memegang kunci.', 'Ibu simpan kuncinya. Kalau kamu berubah pikiran, pulanglah.',
    'Mulai besok, orang yang tak bisa menunjukkan surat jalan tak boleh masuk. Saya yang putuskan.', 'Dulu Sura juga berdiri di situ, Ko. Persis di tempatmu sekarang.'),
  usaha_gilingan: conversation('darmi',
    'Sekembalinya dari Jakarta, Joko menemui anggota koperasi. Mesin penggilingan berhenti untuk ketiga kalinya dalam satu pagi.',
    'Ada pesanan dari tiga kabupaten, Ko. Kalau kita pakai uang anggota, mulainya pelan. Kalau pinjam, tiap bulan harus bayar.',
    'Kita mulai satu kabupaten dulu, Bu. Saya ikut setor. Biar anggota yang menentukan siapa pengurusnya.', 'Kalau begitu, urusan lama dengan Darmo perlu dibicarakan juga.',
    'Saya ingin menerima ketiganya. Saya cari penawaran dulu sebelum kita tanda tangan.', 'Bawa pulang syaratnya juga, Ko. Jangan cuma angka besarnya.'),
  usaha_anggota: conversation('darmo',
    'Sehari sebelum rapat anggota, Darmo menunggu di pematang. Di pangkuannya ada map dari malam ibunya masuk rumah sakit.',
    'Ko, kalau semua kubacakan besok, mungkin mereka tak mau aku bekerja di gudang lagi.',
    'Aku duduk di sebelahmu, Kang. Kita ceritakan bagian kita masing-masing. Kalau mereka mengizinkan, kita mulai lagi dari bawah.', 'Bawakan rantangmu besok. Aku sudah lama ingin makan di pematang sama kamu.',
    'Aku tetap mau menemanimu bicara. Tapi untuk mengurus gudang, biar anggota yang memilih tim baru.', 'Aku paham, Ko. Besok kubawa semua catatannya.'),
  usaha_modal: conversation('hendra',
    'Anggota menyetujui pendirian penggilingan terpisah. Di meja hotel, Joko membandingkan surat kredit bank dengan tawaran Hendra.',
    'Bank tetap menagih saat panenmu gagal. Saya hanya minta satu hal. Semua beras dari mesin itu saya yang beli.',
    'Saya setuju, Pak. Dengan satu syarat. Saya yang menentukan siapa yang mendapat giliran menggiling.', 'Kau pegang mesinnya. Saya pegang truknya. Kita sepakat.',
    'Kalau hanya Bapak yang boleh membeli, petani tak bisa menawar. Saya pilih bank.', 'Semoga panenmu selalu tepat waktu, Joko.'),
};
