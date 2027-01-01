import type { Actor, ReelsActorSpec, ReelsBeat, ReelsEpisode } from './episodes';

// One duration per caption page in the Storyteller recording, excluding shot pauses.
const narrationSeconds: Record<string, number[]> = {
  kebakaran: [1.2],
  diDalam: [1.6],
  perintah: [2.4, 1.2],
  tangis: [2.25],
  sawah: [2.4, 1.5],
  tv: [2.5, 2.25],
  lama: [2.4],
  hijau: [1.95, 2.9],
  ingat: [2.8],
  titip: [2.4],
  sembunyi: [2.35, 2.15],
  darmi: [2.4, 2.05],
  untung: [2.4],
  makan: [2],
  nikah: [1.6, 1.6],
  goda: [2.1, 1.6],
  sura: [2.85, 2.3],
  mendekat: [1.5, 1.6],
  tagih: [1.55],
  siapa: [1.85],
  kami: [1.2],
  aman: [2.1, 1.6],
  dompet: [2.4, 2],
  ancam: [2.5, 1.9],
  tolak: [2.1, 2, 2],
  pukul: [2.65],
  benturan: [2.9],
  putus: [2.65, 2.4],
  jatuh: [1.6],
  liontin: [2.4],
  lambang: [1.55, 2.65],
  nama: [1.5],
  alasan: [2.4],
  jawab: [0.95],
  surono: [1.2],
  kenal: [1.2],
  tagihan: [1.55],
  pergi: [0.95, 2.1],
  kabur: [2.85, 2.55],
  tolong: [1.6, 1.6],
  kembali: [2.2, 1.65],
  luka: [2.05, 2.9],
  nekat: [2.4],
  tipis: [2.5],
  kucing: [1.6, 2],
  kamu: [0.9],
  serius: [1.2],
  aneh: [2.25, 1.95],
  tangan: [1.4],
  tahu: [1.55],
  rahasia: [2.4],
  mengelak: [2.8],
  telepon: [2],
  siapaAnak: [1.2],
  anakSurono: [1.2],
  yakin: [1.2],
  bukti: [2],
  mustahil: [1.55],
  kubur: [3.4],
};

function pose(who: Actor, sheet: string, x: number, frame: number, left = false,
  ...changes: [number, number][]): ReelsActorSpec {
  return { who, pose: 'reels/' + sheet + '.png', x, left, frames: [[0, frame], ...changes] };
}

function shot(id: string, text: string, speaker: Actor | undefined, actors: ReelsActorSpec[],
  options: Partial<ReelsBeat> = {}): ReelsBeat {
  const captions = text ? text.split('|') : [];
  const captionDurationsSec = narrationSeconds[id];
  if (captionDurationsSec?.length !== captions.length) throw new Error('Missing narration timing for ' + id);
  return {
    id, narration: captions.join(' '), captions, captionDurationsSec, speaker, actors,
    camera: [0, 0], mode: 'stage', location: 'pasar', sceneLabel: 'Pasar Solo', prop: 'riceStall',
    daylight: 'noon', voiceMood: 'tegang', bgm: 'intrik_politik',
    fallbackDurationSec: captionDurationsSec.reduce((sum, time) => sum + time, 0),
    tailPauseSec: 0.24, ...options,
  };
}

const field = { location: 'sawah', sceneLabel: 'Pematang Lawu', prop: undefined, growth: 1,
  harvestX: 410, daylight: 'morning', voiceMood: 'hangat', bgm: 'desa_senja' } as const;
const oyen = pose('oyen', 'jaga-oyen-v2', 510, 4, true, [0.61, 7], [0.75, 4]);
const panen = (frame: number, mbah: number) => [
  pose('joko', 'ep02-panen', 350, frame), pose('karto', 'ep02-panen', 760, mbah, true), oyen,
];
// Joko: listening, selling, bashful, surprised, wary, asking, teasing, standing firm.
const seller = (frame: number, ...changes: [number, number][]) =>
  pose('joko', 'ep02-joko-pasar', 390, frame, false, ...changes);
// Bu Darmi: listening, asking, teasing, laughing, startled, worried, gasping, calling.
const customer = (frame: number, ...changes: [number, number][]) =>
  pose('darmi', 'ep02-darmi-pasar', 730, frame, true, ...changes);
const witness = (frame: number, ...changes: [number, number][]) =>
  pose('darmi', 'ep02-darmi-pasar', 160, frame, false, ...changes);
const sura = (frame: number) => pose('sura', 'ep02-sura', 680, frame, true);
const guard = (frame: number) => pose('anakBuah', 'ep02-sura', 920, frame, true);
const steps = [0, 1, 2, 3, 4, 5, 6, 7];
const crowd = (joko: ReelsActorSpec, boss: number, assistant = 5, reaction = witness(5)) =>
  [reaction, joko, guard(assistant), sura(boss)];
const fallen = (frame: number, ...changes: [number, number][]) =>
  pose('joko', 'ep02-tersungkur', 390, frame, false, ...changes);
// After reading the inscription, Sura faces Joko until he turns to stop his man.
const locket = (frame: number, ...changes: [number, number][]) =>
  pose('sura', 'ep02-reaksi-liontin', 650, frame, frame !== 3, ...changes);
const companion = (frame: number, ...changes: [number, number][]) =>
  pose('anakBuah', 'ep02-reaksi-liontin', 910, frame, true, ...changes);
const exchange = (boss: ReelsActorSpec, aide: ReelsActorSpec, joko = fallen(2), darmi = witness(4)) =>
  [darmi, joko, aide, boss];
const wound = (frame: number) => pose('joko', 'ep02-luka', 400, frame);
const laras = (frame: number) => pose('laras', 'ep02-lapak', frame === 5 ? 570 : 630, frame, true);

function marketCut(id: string, art: string, text: string, zoom: [number, number]) {
  return shot(id, text, undefined, [], {
    mode: 'cutscene', illustration: 'reels/ep02-' + art + '.png', zoom,
    prop: undefined, daylight: undefined,
  });
}

function call(id: string, speaker: 'sura' | 'telepon', text: string, zoom: [number, number], pause = 0.25) {
  return shot(id, text, speaker === 'sura' ? 'sura' : undefined, [], {
    offscreenSpeaker: speaker === 'telepon' ? 'Suara di telepon' : undefined,
    sceneLabel: 'Gang belakang pasar', mode: 'cutscene', illustration: 'reels/ep02-telepon-sura.png',
    prop: undefined, daylight: undefined, zoom, tailPauseSec: pause, voiceMood: 'misterius',
  });
}

const night = {
  location: 'kebakaran', sceneLabel: 'Pinggiran Solo • 20 tahun lalu', voiceMood: 'misterius',
  prop: undefined, daylight: undefined,
} as const;
const leader = pose('priaMisterius', 'ep02-siluet', 300, 0);
const aide = pose('priaKedua', 'ep02-siluet', 790, 2);
const prologue: ReelsBeat[] = [
  shot('kebakaran', 'Anaknya?', 'priaMisterius', [leader, aide],
    { ...night, camera: [-0.25, -0.17], zoom: [1, 1.02], tailPauseSec: 0.55 }),
  shot('diDalam', 'Masih di dalam, Pak.', 'priaKedua',
    [leader, { ...aide, frames: [[0, 2], [0.22, 3], [0.8, 2]] }],
    { ...night, camera: [-0.17, 0.12], zoom: [1.02, 1.045] }),
  shot('perintah', 'Pastikan besok hanya ada satu nama|yang diberitakan.', 'priaMisterius',
    [{ ...leader, frames: [[0, 0], [0.16, 1], [0.83, 0]] }, { ...aide, frames: [[0, 2], [0.73, 3]] }],
    { ...night, camera: [0.12, -0.12], zoom: [1.045, 1.09], tailPauseSec: 0.5 }),
  shot('tangis', 'Terdengar tangis seorang anak.', undefined,
    [leader, { ...aide, frames: [[0, 3], [0.12, 2]] }],
    { ...night, camera: [-0.12, 0], zoom: [1.09, 1.16], effect: 'cutToBlack', tailPauseSec: 0.8 }),
];

const beats: ReelsBeat[] = [
  shot('sawah', 'Pagi itu, Joko dan Mbah Karto|memanen petak terakhir.', undefined, panen(0, 4),
    { ...field, sceneLabel: '20 tahun kemudian • Solo' }),
  shot('tv', 'Mbah, kalau beras kita laku hari ini,|aku belikan Mbah TV baru, ya?', 'joko', panen(0, 4), field),
  shot('lama', 'Lho, yang lama masih nyala, Le.', 'karto', panen(0, 4), field),
  shot('hijau', 'Iya, tapi tiap nonton berita,|muka pembawa acaranya hijau semua, Mbah.', 'joko',
    [pose('joko', 'ep02-panen', 350, 0, false, [0.52, 1]), pose('karto', 'ep02-panen', 760, 4, true, [0.74, 5]), oyen], field),
  shot('ingat', 'Tawa Mbah reda saat melihat kalung Joko.', undefined,
    [pose('joko', 'ep02-panen', 350, 1, false, [0.48, 0]), pose('karto', 'ep02-panen', 760, 5, true, [0.34, 6]), oyen], field),
  shot('titip', 'Le, masih ingat pesan Mbah semalam?', 'karto', panen(0, 6), field),
  shot('sembunyi', 'Ingat, Mbah. Kalungnya kuselipkan|di balik baju sebelum ke pasar.', 'joko',
    [pose('joko', 'joko-liontin', 350, 2, false, [0.62, 0]), pose('karto', 'ep02-panen', 760, 6, true), oyen], field),

  shot('darmi', 'Di Pasar Solo, Bu Darmi menunggu|Joko selesai menimbang berasnya.', undefined, [seller(0), customer(0)]),
  shot('untung', 'Ko, murah begini, kamu masih untung?', 'darmi', [seller(0), customer(0, [0.12, 1])]),
  shot('makan', 'Masih, Bu. Cukup buat makan.', 'joko', [seller(1, [0.85, 0]), customer(0)]),
  shot('nikah', 'Makan sendiri, ya cukup.|Kalau nanti sama Laras?', 'darmi',
    [seller(0, [0.66, 3], [0.84, 2]), customer(0, [0.43, 2])]),
  shot('goda', 'Lho, Bu. Yang ditimbang berasnya,|kok malah jodoh saya?', 'joko',
    [seller(2, [0.22, 1], [0.88, 2]), customer(2, [0.72, 3])]),
  marketCut('sura', 'sisir-lapak', 'Di ujung pasar, Bang Sura dan anak buahnya|menagih uang dari lapak ke lapak.', [1, 1.13]),
  shot('mendekat', 'Begitu mereka mendekat,|tawa Bu Darmi terhenti.', undefined,
    [witness(3, [0.33, 4]), seller(0, [0.24, 3], [0.56, 4]),
      { ...guard(5), enter: 1330, arrival: 2.8, walk: 'reels/ep02-langkah-rekan.png', stride: { cycle: steps, repeats: 3 } },
      { ...sura(0), enter: 1190, arrival: 2.4, walk: 'reels/ep02-langkah-sura.png', stride: { cycle: steps, repeats: 2 } }]),
  shot('tagih', 'Uang keamanan. Sini.', 'sura', crowd(seller(4), 0, 5, witness(4, [0.55, 5]))),
  shot('siapa', 'Keamanan dari siapa, Bang?', 'joko', crowd(seller(5, [0.88, 4]), 1)),
  shot('kami', 'Dari kami.', 'sura', crowd(seller(4), 1)),
  shot('aman', 'Berarti kalau Abang nggak datang,|pasar ini aman, dong?', 'joko',
    crowd(seller(5, [0.54, 6]), 1, 5, witness(5, [0.7, 4]))),
  shot('dompet', 'Dua pedagang yang sudah siap membayar|memasukkan lagi uang ke saku.', undefined, crowd(seller(4), 1, 5, witness(4))),
  shot('ancam', 'Lihat tuh. Kalau mereka ikut-ikutan,|kamu yang bayar buat semua!', 'sura', crowd(seller(4), 1)),
  shot('tolak', 'Kami sudah bayar retribusi, Bang.|Beras ini saya tanam sendiri.|Saya tahu susahnya cari uang.', 'joko',
    crowd(seller(5, [0.36, 7], [0.6, 4], [0.69, 7]), 1, 5, witness(5, [0.72, 4]))),
  marketCut('pukul', 'pukulan-bersih', 'Pukulan Bang Sura membuat Joko terpental.', [1, 1.06]),
  marketCut('benturan', 'sudut-meja', 'Pipinya membentur sudut meja hingga berdarah.', [1, 1.09]),
  shot('putus', 'Joko tersungkur. Tali kalungnya putus.|Liontinnya jatuh di kaki Bang Sura.', undefined,
    crowd(fallen(0, [0.38, 1]), 1, 5, witness(6)), { pendant: 'fall' }),
  shot('jatuh', 'Bang… lihat kalung itu.', 'anakBuah',
    exchange(sura(1), companion(4), fallen(1, [0.65, 2]), witness(6)), { pendant: 'floor' }),
  shot('liontin', 'Bang Sura memungut liontin biru itu.', undefined, exchange(sura(2), companion(4), fallen(2), witness(5))),
  marketCut('lambang', 'lambang-buka', 'Begitu tutupnya terbuka,|Bang Sura langsung mengenali lambang itu.', [1, 1.09]),
  shot('nama', 'Siapa nama bapakmu?', 'sura', exchange(locket(0, [0.18, 1]), companion(4, [0.45, 5]))),
  shot('alasan', 'Buat apa Abang tanya nama Bapak?', 'joko',
    exchange(locket(0), companion(5), fallen(3, [0.86, 2]), witness(5))),
  shot('jawab', 'Jawab!', 'sura', exchange(locket(1), companion(5))),
  shot('surono', 'Surono.', 'joko', exchange(locket(1, [0.34, 2]), companion(5), fallen(3, [0.47, 2])), { tailPauseSec: 0.84 }),
  shot('kenal', 'Surono…', 'sura', exchange(locket(2), companion(5)), { tailPauseSec: 0.65 }),
  shot('tagihan', 'Terus, uangnya, Bang?', 'anakBuah', exchange(locket(2), companion(6))),
  shot('pergi', 'Sudah.|Jangan sentuh anak ini lagi.', 'sura', exchange(locket(3), companion(5, [0.27, 7])),
    { pendant: 'return' }),
  marketCut('kabur', 'keluar-pasar', 'Seorang pedagang masih menyodorkan uang.|Bang Sura terus berjalan tanpa menoleh.', [1.05, 1]),
  shot('tolong', 'Bu Darmi memanggil Laras|dari kios batik sebelah.', undefined,
    [witness(6, [0.17, 7]), fallen(2, [0.25, 1])], { pendant: 'floor' }),
  shot('kembali', 'Bu Darmi mengembalikan kalung itu.|Joko menyimpannya di saku.', undefined,
    [witness(5), wound(0)]),
  shot('luka', 'Laras bergegas menghampiri Joko.|Pelan-pelan, ia membersihkan luka di pipinya.', undefined,
    [wound(0), { ...laras(5), enter: 1230, arrival: 2.2, walk: 'reels/langkah-laras-v2.png',
      stride: { cycle: [0, 1, 2, 3, 4, 5, 6, 7], repeats: 3 } }]),
  shot('nekat', 'Kamu ini berani atau nekat, Ko?', 'laras', [wound(0), laras(5)]),
  shot('tipis', 'Beda tipis, Ras. Aduh… pelan-pelan.', 'joko', [wound(1), laras(5)]),
  shot('kucing', 'Kalau kamu kenapa-kenapa,|siapa yang kasih makan Oyen?', 'laras', [wound(1), laras(4)]),
  shot('kamu', 'Kamu.', 'joko', [wound(1), laras(6)]),
  shot('serius', 'Aku serius, Ko.', 'laras', [wound(2), laras(4)]),
  shot('aneh', 'Ras, tadi Bang Sura langsung pergi|begitu kusebut nama Bapak.', 'joko', [wound(2), laras(5)]),
  shot('tangan', 'Tangan Laras berhenti.', undefined, [wound(2), laras(5)]),
  shot('tahu', 'Kamu bilang… Surono?', 'laras', [wound(3), laras(4)]),
  shot('rahasia', 'Ras, kok kamu tahu nama bapakku?', 'joko', [wound(3), pose('laras', 'ep02-lapak', 630, 4, true, [0.45, 7])],
    { tailPauseSec: 0.65 }),
  shot('mengelak', 'Jangan di sini, Ko. Banyak yang dengar.', 'laras', [wound(3), laras(7)]),
  call('telepon', 'sura', 'Pak, saya menemukan anak itu.', [1, 1.02]),
  call('siapaAnak', 'telepon', 'Anak siapa?', [1.02, 1.03]),
  call('anakSurono', 'sura', 'Anaknya Surono.', [1.03, 1.04]),
  call('yakin', 'telepon', 'Kamu yakin?', [1.04, 1.05]),
  call('bukti', 'sura', 'Saya melihat kalungnya sendiri.', [1.05, 1.075], 1.05),
  call('mustahil', 'telepon', 'Nggak mungkin, Sura…', [1.075, 1.12], 0.5),
  shot('kubur', 'Aku sendiri yang menguburnya.', undefined, [], {
    mode: 'intertitle', sceneLabel: '', offscreenSpeaker: 'Suara di telepon', voiceMood: 'misterius',
    prop: undefined, daylight: undefined, leadSec: 1.8, tailPauseSec: 1.2,
  }),
];

// Keep the camera travelling continuously through each exchange.
const pan = (index: number) => 0.13 * Math.sin(index * 0.86);
export const pasarSolo: ReelsEpisode = {
  id: 'ep02', partNumber: 2, episodeTitle: 'Petani yang Seharusnya Mati', seriesTitle: 'JOKO SI PETANI SOLO',
  narrationTrack: '/reels/ep02-storyteller.mp3',
  beats: [...prologue, ...beats.map((beat, i): ReelsBeat => ({ ...beat, camera: [pan(i), pan(i + 1)] }))],
};
