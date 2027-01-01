import type { Actor, ReelsActorSpec, ReelsBeat, ReelsEpisode } from './episodes';

// Authored reading durations per caption page (seconds), excluding tailPauseSec.
// Dubbing Fenrir menyusul — timing siap langsung disinkronkan saat audio direkam.
const narrationSeconds: Record<string, number[]> = {
  makamHook: [2.2, 2.0],
  tanyaNisan: [2.5],
  enamJam: [2.1],
  perbaikiKalung: [2.3, 2.1],
  siapaLihat: [2.2],
  premanPasar: [1.6],
  tanyaBapak: [2.2],
  iyaMbah: [1.3],
  jatuhLiontin: [2.0],
  panggilMbah: [1.4],
  larangPasar: [2.1],
  makanApa: [1.9],
  bentakMbah: [2.0],
  terdiam: [2.2, 2.0],
  malamPintu: [2.2, 2.2],
  ikutDiam: [2.2, 2.1],
  doaKarto: [2.4, 2.3],
  keluarPohon: [2.0],
  menemukanSiapa: [2.1],
  kartoKaget: [1.8],
  nisanCutscene: [2.2],
  nisanSorot: [2.3, 2.8],
  bercanda: [2.1],
  masihHidup: [2.1],
  mbahTahu: [1.6],
  siapaDikubur: [2.1],
  tidakAda: [2.1],
  kenapaMakam: [2.2],
  caraHidup: [2.5, 2.4],
  siapaBunuh: [2.4],
  takutBapak: [2.1],
  cumaPetani: [2.0],
  inginPercaya: [2.4],
  bohong20Tahun: [2.5],
  janjiLindungi: [2.4],
  dariSiapa: [1.7],
  koranLama: [2.4, 2.3],
  koranFoto: [3.2],
  koranCliffhanger: [5.0],
};

function pose(
  who: Actor,
  sheet: string,
  x: number,
  frame: number,
  left = false,
  ...changes: [number, number][]
): ReelsActorSpec {
  return { who, pose: 'reels/' + sheet + '.png', x, left, frames: [[0, frame], ...changes] };
}

// ep03-joko-malam.png (4x2, caping-free night Joko with red X cheek scratch on all 8 poses, faces RIGHT):
// 0: calm/listening, 1: startled/recoiling, 2: sneaking/crouching, 3: shocked disbelief,
// 4: hurt/sad clutching chest, 5: angry shouting, 6: tense/stern, 7: holding old newspaper shocked.
const joko = (x: number, frame: number, ...changes: [number, number][]) =>
  pose('joko', 'ep03-joko-malam', x, frame, false, ...changes);

// ep03-karto-malam.png (4x2, ref-matched ep02-panen.png, faces RIGHT natively -> left=true to face Joko):
// 0: repairing glowing blue locket, 1: shocked dropping locket, 2: stern forbidding STOP gesture,
// 3: walking with glowing oil lantern & white melati, 4: eyes-closed praying with lantern & melati,
// 5: startled alarmed clutching cane, 6: sorrowful bowed on cane, 7: offering old newspaper clipping.
const karto = (x: number, frame: number, left = true, ...changes: [number, number][]) =>
  pose('karto', 'ep03-karto-malam', x, frame, left, ...changes);

// Si Mpus / Oyen: silent listener in Mbah Karto's house scenes so viewers always remember him.
// oyen-meringkuk-v3.png: 0 curled curious listening, 1 happy squint, 2 sleeping, 3 wary side-eye.
// jaga-oyen-v2.png: 3 standing alert, 4 sitting attentive, 7 sitting head-tilt watching.
const mpusCurled = (x: number, frame: number, left = false, ...changes: [number, number][]) =>
  pose('oyen', 'oyen-meringkuk-v3', x, frame, left, ...changes);
const mpusSit = (x: number, frame: number, left = false, ...changes: [number, number][]) =>
  pose('oyen', 'jaga-oyen-v2', x, frame, left, ...changes);

function shot(
  id: string,
  text: string,
  speaker: Actor | undefined,
  actors: ReelsActorSpec[],
  options: Partial<ReelsBeat> = {},
): ReelsBeat {
  const captions = text ? text.split('|') : [];
  const captionDurationsSec = narrationSeconds[id];
  if (captionDurationsSec?.length !== captions.length) {
    throw new Error('Missing narration timing for ' + id);
  }
  return {
    id,
    narration: captions.join(' '),
    captions,
    captionDurationsSec,
    speaker,
    actors,
    camera: [0, 0],
    mode: 'stage',
    location: 'pemakaman',
    sceneLabel: 'Pemakaman Tua Solo',
    voiceMood: 'misterius',
    bgm: 'intrik_politik',
    fallbackDurationSec: captionDurationsSec.reduce((sum, sec) => sum + sec, 0),
    tailPauseSec: 0.28,
    ...options,
  };
}

const house = {
  location: 'rumah_karto',
  sceneLabel: 'Rumah Mbah Karto • Malam',
  bgm: 'desa_senja',
  voiceMood: 'hangat',
} as const;

const grave = {
  location: 'pemakaman',
  sceneLabel: 'Pemakaman Tua Solo',
  bgm: 'intrik_politik',
  voiceMood: 'misterius',
} as const;

const rawBeats: ReelsBeat[] = [
  // 00:00–00:15 | Hook — Pemakaman Tua (Cutscene Nisan + Flashback Intertitle)
  shot(
    'makamHook',
    'Di depan makam tua itu,|tertulis nama Joko sendiri.',
    undefined,
    [],
    {
      ...grave,
      mode: 'cutscene',
      illustration: 'reels/ep03-nisan-joko.png',
      zoom: [1.0, 1.08],
      sfx: 'cutscene_dung',
      tailPauseSec: 0.35,
    },
  ),
  shot(
    'tanyaNisan',
    'Mbah… kenapa namaku ada di sini?',
    'joko',
    [],
    {
      ...grave,
      mode: 'cutscene',
      illustration: 'reels/ep03-nisan-joko.png',
      zoom: [1.08, 1.13],
      voiceMood: 'sedih',
      effect: 'cutToBlack',
      tailPauseSec: 0.6,
    },
  ),
  shot('enamJam', 'Enam jam sebelumnya.', undefined, [], {
    mode: 'intertitle',
    sceneLabel: '',
    voiceMood: 'misterius',
    leadSec: 0.4,
    tailPauseSec: 0.55,
  }),

  // 00:15–00:38 | Rumah Mbah Karto (Si Mpus diam-diam ikut mendengarkan!)
  shot(
    'perbaikiKalung',
    'Di rumah, Mbah Karto pelan-pelan|memperbaiki kalung Joko yang putus.',
    undefined,
    [joko(310, 0), mpusCurled(540, 0), karto(770, 0)],
    house,
  ),
  shot(
    'siapaLihat',
    'Siapa saja yang melihat kalung ini?',
    'karto',
    [joko(310, 0), mpusCurled(540, 0), karto(770, 0)],
    { ...house, voiceMood: 'tegang' },
  ),
  shot(
    'premanPasar',
    'Preman pasar, Mbah.',
    'joko',
    [joko(310, 0, [0.45, 6]), mpusCurled(540, 0, false, [0.6, 3]), karto(770, 0)],
    { ...house, voiceMood: 'tegang' },
  ),
  shot(
    'tanyaBapak',
    'Kamu bilang siapa nama bapakmu?',
    'karto',
    [joko(310, 6), mpusCurled(540, 3), karto(770, 0, true, [0.48, 5])],
    { ...house, voiceMood: 'tegang' },
  ),
  shot(
    'iyaMbah',
    'Iya.',
    'joko',
    [joko(310, 0), mpusCurled(540, 3), karto(770, 5, true, [0.42, 1])],
    { ...house, voiceMood: 'tegang', tailPauseSec: 0.35 },
  ),
  shot(
    'jatuhLiontin',
    'Liontin itu terlepas dari tangan Mbah Karto.',
    undefined,
    [joko(310, 1), mpusSit(540, 4, false, [0.35, 3]), karto(770, 1)],
    { ...house, bgm: 'intrik_politik', voiceMood: 'tegang', sfx: 'npc_notice' },
  ),
  shot(
    'panggilMbah',
    'Mbah?',
    'joko',
    [joko(310, 1, [0.55, 4]), mpusSit(540, 3), karto(770, 1, true, [0.6, 2])],
    { ...house, bgm: 'intrik_politik', voiceMood: 'sedih' },
  ),
  shot(
    'larangPasar',
    'Besok jangan pergi ke pasar.',
    'karto',
    [joko(310, 4, [0.5, 6]), mpusSit(540, 4), karto(770, 2)],
    { ...house, bgm: 'intrik_politik', voiceMood: 'tegang' },
  ),
  shot(
    'makanApa',
    'Terus kita makan apa, Mbah?',
    'joko',
    [joko(310, 6, [0.35, 5]), mpusSit(540, 4, true), karto(770, 2)],
    { ...house, bgm: 'intrik_politik', voiceMood: 'tegang' },
  ),
  shot(
    'bentakMbah',
    'Mbah bilang jangan pergi!',
    'karto',
    [joko(310, 5, [0.28, 1]), mpusSit(540, 3, false, [0.4, 7]), karto(770, 2)],
    { ...house, bgm: 'intrik_politik', voiceMood: 'tegang', sfx: 'cutscene_dung', tailPauseSec: 0.45 },
  ),
  shot(
    'terdiam',
    'Joko terdiam.|Mbah Karto belum pernah membentaknya.',
    undefined,
    [joko(310, 4), mpusCurled(540, 3, true), karto(770, 6)],
    { ...house, bgm: 'desa_senja', voiceMood: 'sedih', effect: 'cutToBlack', tailPauseSec: 0.55 },
  ),

  // 00:38–01:00 | Tengah Malam — Pintu Berderit & Membuntuti ke Pemakaman (terpisah agar terasa membuntuti!)
  shot(
    'malamPintu',
    'Tengah malam, suara pintu berderit.|Mbah Karto keluar membawa lentera dan melati.',
    undefined,
    [],
    {
      ...house,
      mode: 'cutscene',
      illustration: 'reels/ep03-karto-keluar-malam.png',
      sceneLabel: 'Tengah Malam • Rumah Mbah Karto',
      bgm: 'intrik_politik',
      voiceMood: 'misterius',
      zoom: [1.0, 1.08],
      tailPauseSec: 0.35,
    },
  ),
  shot(
    'ikutDiam',
    'Joko mengikuti diam-diam dari belakang.|Langkahnya menyusuri kabut menuju pemakaman tua.',
    undefined,
    [
      { ...joko(440, 2), enter: 120, arrival: 3.1 },
    ],
    grave,
  ),
  shot(
    'doaKarto',
    'Maafkan aku, Surono.|Sepertinya mereka sudah menemukannya.',
    'karto',
    [karto(740, 4, false)],
    { ...grave, voiceMood: 'sedih', tailPauseSec: 0.35 },
  ),
  shot(
    'keluarPohon',
    'Joko melangkah keluar dari balik pohon kamboja.',
    undefined,
    [{ ...joko(350, 6), enter: 170, arrival: 1.5 }, karto(750, 4, false)],
    grave,
  ),
  shot(
    'menemukanSiapa',
    'Menemukan siapa, Mbah?',
    'joko',
    [joko(350, 6), karto(750, 4, true, [0.42, 5])],
    { ...grave, voiceMood: 'tegang', sfx: 'npc_notice' },
  ),
  shot(
    'kartoKaget',
    'Mbah Karto tersentak menoleh.',
    undefined,
    [joko(350, 6), karto(750, 5)],
    { ...grave, voiceMood: 'tegang' },
  ),

  // 01:00–01:25 | Makam — Menguak Nisan Kosong (POV makam -> close-up cahaya lentera menyibak gelap!)
  shot(
    'nisanCutscene',
    'Joko mendekati batu nisan berlumut itu.',
    undefined,
    [],
    {
      ...grave,
      mode: 'cutscene',
      illustration: 'reels/ep03-nisan-joko.png',
      zoom: [1.0, 1.08],
      tailPauseSec: 0.22,
    },
  ),
  shot(
    'nisanSorot',
    'Pelan-pelan, ia mengarahkan lentera ke batu nisan yang gelap.|Joko Surono. Wafat 17 Agustus 2006. Usia 5 tahun.',
    undefined,
    [],
    {
      ...grave,
      mode: 'cutscene',
      illustration: 'reels/ep03-nisan-detail.png',
      effect: 'lanternReveal',
      zoom: [1.0, 1.11],
      sfx: 'cutscene_dung',
      tailPauseSec: 0.65,
    },
  ),
  shot(
    'bercanda',
    'Ini bercanda, kan?',
    'joko',
    [joko(340, 3), karto(750, 6)],
    { ...grave, voiceMood: 'tegang' },
  ),
  shot(
    'masihHidup',
    'Aku masih hidup, Mbah.',
    'joko',
    [joko(340, 4), karto(750, 6)],
    { ...grave, voiceMood: 'sedih' },
  ),
  shot(
    'mbahTahu',
    'Mbah tahu.',
    'karto',
    [joko(340, 4), karto(750, 6)],
    { ...grave, voiceMood: 'sedih' },
  ),
  shot(
    'siapaDikubur',
    'Terus siapa yang dikubur di sini?',
    'joko',
    [joko(340, 6), karto(750, 6)],
    { ...grave, voiceMood: 'tegang' },
  ),
  shot(
    'tidakAda',
    'Tidak ada siapa-siapa.',
    'karto',
    [joko(340, 6, [0.45, 3]), karto(750, 6)],
    { ...grave, voiceMood: 'misterius', tailPauseSec: 0.45 },
  ),
  shot(
    'kenapaMakam',
    'Kenapa kalian membuat makam untukku?',
    'joko',
    [joko(340, 5), karto(750, 6)],
    { ...grave, voiceMood: 'tegang' },
  ),
  shot(
    'caraHidup',
    'Karena waktu itu, kematian adalah satu-satunya cara|untuk membuatmu tetap hidup.',
    'karto',
    [joko(340, 3, [0.6, 4]), karto(750, 6)],
    { ...grave, voiceMood: 'sedih', tailPauseSec: 0.48 },
  ),

  // 01:25–01:48 | Pengakuan
  shot(
    'siapaBunuh',
    'Siapa yang mau membunuh anak umur lima tahun?!',
    'joko',
    [joko(340, 5), karto(750, 6)],
    { ...grave, voiceMood: 'tegang' },
  ),
  shot(
    'takutBapak',
    'Orang yang takut pada bapakmu.',
    'karto',
    [joko(340, 5, [0.5, 3]), karto(750, 6)],
    { ...grave, voiceMood: 'misterius' },
  ),
  shot(
    'cumaPetani',
    'Bapakku cuma petani!',
    'joko',
    [joko(340, 5), karto(750, 6)],
    { ...grave, voiceMood: 'tegang' },
  ),
  shot(
    'inginPercaya',
    'Itu yang selama ini Mbah ingin kamu percaya.',
    'karto',
    [joko(340, 4), karto(750, 6)],
    { ...grave, voiceMood: 'sedih' },
  ),
  shot(
    'bohong20Tahun',
    'Selama dua puluh tahun Mbah bohong sama aku?',
    'joko',
    [joko(340, 4), karto(750, 6)],
    { ...grave, voiceMood: 'sedih' },
  ),
  shot(
    'janjiLindungi',
    'Mbah berjanji kepada bapakmu untuk melindungimu.',
    'karto',
    [joko(340, 4, [0.65, 6]), karto(750, 6)],
    { ...grave, voiceMood: 'sedih' },
  ),
  shot(
    'dariSiapa',
    'Dari siapa?',
    'joko',
    [joko(340, 6), karto(750, 6, true, [0.55, 7])],
    { ...grave, voiceMood: 'tegang', tailPauseSec: 0.45 },
  ),

  // 01:48–02:00 | Cliffhanger — Potongan Koran Lama -> Cutscene Foto Pejabat -> Intertitle Ketik Dramatis
  shot(
    'koranLama',
    'Mbah Karto mengeluarkan potongan koran lama.|Foto pelantikan seorang pejabat tinggi.',
    undefined,
    [joko(340, 6, [0.45, 7]), karto(750, 7, true, [0.45, 6])],
    { ...grave, voiceMood: 'misterius', zoom: [1.0, 1.06], tailPauseSec: 0.35 },
  ),
  shot(
    'koranFoto',
    'Joko menatap foto pelantikan itu tanpa berkedip.',
    undefined,
    [],
    {
      ...grave,
      mode: 'cutscene',
      illustration: 'reels/ep03-koran-pejabat.png',
      voiceMood: 'misterius',
      zoom: [1.0, 1.12],
      sfx: 'cutscene_dung',
      effect: 'cutToBlack',
      tailPauseSec: 0.65,
    },
  ),
  shot(
    'koranCliffhanger',
    'Dari orang yang sekarang memimpin negeri ini.',
    'karto',
    [],
    {
      mode: 'intertitle',
      sceneLabel: '',
      voiceMood: 'misterius',
      bgm: 'intrik_politik',
      leadSec: 0.45,
      tailPauseSec: 1.2,
    },
  ),
];

const pan = (index: number) => 0.12 * Math.sin(index * 0.78);

export const makamTanpaMayat: ReelsEpisode = {
  id: 'ep03',
  partNumber: 3,
  silent: true,
  seriesTitle: 'JOKO SI PETANI SOLO',
  episodeTitle: 'Makam Tanpa Mayat',
  beats: rawBeats.map((beat, i): ReelsBeat => ({
    ...beat,
    camera: beat.mode === 'intertitle' ? [0, 0] : [pan(i), pan(i + 1)],
  })),
};
