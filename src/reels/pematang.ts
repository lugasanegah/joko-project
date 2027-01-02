import { plantingSpot } from './paddy';
import { pageSeconds } from './timeline';
import type { ReelsActorSpec, ReelsBeat, ReelsEpisode } from './episodes';

const readingRate = 1.1;
const field = 'Pematang Lawu';
const barn = 'Lumbung desa';
const trio = 'reels/bertiga-pematang.png';
const young: ReelsActorSpec = { who: 'joko', x: 524, pose: 'v5/joko-petani-idle-v4.png' };
const harvest = { ...young, x: 426, pose: 'joko-petani-harvest.png' };
const step = { cycle: [0, 1, 2, 3, 4, 5, 6, 7], repeats: 2 };
const paws = { cycle: [0, 1, 2, 1], repeats: 3 };

type Track = NonNullable<ReelsActorSpec['frames']>;
const still: Track = [[0, 0]];
const tilt: Track = [[0, 2]];
const wave: Track = [[0, 0], [0.24, 1], [0.36, 2], [0.56, 3], [0.7, 2], [0.84, 1], [0.95, 0]];

function planting(frames: Track): ReelsActorSpec {
  return { ...plantingSpot, frames };
}
const plant = planting([[0, 0], [0.09, 1], [0.19, 2], [0.26, 3], [0.31, 4], [0.39, 5],
  [0.45, 6], [0.51, 7], [0.65, 6], [0.77, 5], [0.82, 6], [0.88, 7]]);
const rest: ReelsActorSpec = {
  who: 'joko', x: 351, pose: 'reels/joko-rehat-v4.png',
  frames: [[0, 0], [0.045, 1], [0.09, 2], [0.17, 3], [0.21, 4], [0.32, 5], [0.39, 6],
    [0.49, 7], [0.78, 6], [0.86, 7], [0.93, 1], [0.97, 0]],
};
const elder: ReelsActorSpec = {
  who: 'karto', pose: 'reels/sapa-karto-v2.png', x: 760, left: true,
  frames: [[0, 0], [0.2, 1], [0.29, 2], [0.45, 1], [0.55, 0], [0.73, 3], [0.92, 0]],
};
const cat: ReelsActorSpec = { who: 'oyen', pose: 'reels/jaga-oyen-v2.png', x: 656, left: true, frames: [[0, 3]] };

// Each row is keyed in shot progress so pause, scrub and replay show identical poses.
function seated(who: 'karto' | 'joko', x: number, frames: Track = still): ReelsActorSpec {
  return { who, pose: 'reels/' + who + '-pematang.png', x, frames };
}
function pair(karto: Track = still, joko: Track = still) {
  return [seated('karto', 226, karto), seated('joko', 542, joko)];
}
function laras(frames: Track, { arrive, seatedJoko }: { arrive?: boolean; seatedJoko?: boolean } = {}): ReelsActorSpec {
  const pose = seatedJoko ? 'reels/laras-tatap-joko-v3.png' : 'reels/laras-pematang.png';
  return { who: 'laras', x: 826, left: true, pose, frames,
    ...(arrive ? { enter: 1240, walk: 'reels/langkah-laras-v2.png', stride: step, arrival: 2.45 } : {}) };
}

const tending = 'reels/rawat-padi-v5.png';
const lunch = { lunch: 383, prop: 'crookedRows', daylight: 'noon' } as const;
const late = { daylight: 'evening' } as const;
const ripe = { growth: 1, harvestX: harvest.x } satisfies Partial<ReelsBeat>;
const shed = { location: 'dalam_lumbung', daylight: 'noon', sceneLabel: barn, prop: 'straw', lunch: 335 } as const;
const home = [seated('karto', 157), seated('joko', 421)];
function look(karto: Track, joko: Track, shift = false): ReelsActorSpec[] {
  const pose = 'reels/menoleh-v2.png';
  return [
    { who: 'karto', pose, frames: karto, x: shift ? 161 : 226, ...(shift ? { enter: 226, arrival: 3.1 } : {}) },
    { who: 'joko', pose, frames: joko, x: 542 },
  ];
}

const yard = { ...late, location: 'jemuran', sceneLabel: 'Halaman lumbung' } as const;
function watchingOyen(target: 'emerging' | 'floor' | 'lap', karto: Track, joko: Track): ReelsActorSpec[] {
  const pose = target === 'lap' ? 'reels/pangku-tatap-v3.png' : 'reels/tatap-jerami-v1.png';
  // Oyen spends the first part of the walk hidden by the straw.
  return home.map(actor => ({
    ...actor, pose, frames: actor.who === 'joko' ? joko : karto,
    beforeReaction: target === 'emerging' ? { pose: actor.pose, frame: 0, untilSec: actor.who === 'joko' ? 2.85 : 3.3 } : undefined,
  }));
}
const watch: ReelsActorSpec = { who: 'joko', x: 425, pose: 'reels/jaga-joko-v2.png', frames: still };
const companion: ReelsActorSpec = { ...cat, x: 617, frames: [[0, 4]] };
function sunset(joko: Track, karto: Track): ReelsActorSpec[] {
  return [
    { who: 'joko', pose: 'reels/joko-liontin.png', x: 390, frames: joko },
    { who: 'karto', pose: 'reels/ep02-panen.png', x: 790, left: true, frames: karto },
    { ...companion, x: 575, frames: [[0, 4], [0.48, 7], [0.64, 4]] },
  ];
}

function line(id: string, text: string, actors: ReelsActorSpec[], camera: [number, number],
  options: Partial<ReelsBeat> = {}): ReelsBeat {
  const captions = text ? text.split('|') : [];
  const captionDurationsSec = captions.map(page => pageSeconds(page) / readingRate);
  return {
    id, narration: captions.join(' '), captions, captionDurationsSec, camera, sceneLabel: field, daylight: 'noon',
    // Keep entrances in sync with reactions keyed to shot progress.
    actors: actors.map(a => a.arrival ? { ...a, arrival: a.arrival / readingRate } : a),
    location: 'sawah', mode: 'stage', voiceMood: 'hangat', bgm: 'desa_senja',
    fallbackDurationSec: captionDurationsSec.reduce((sum, seconds) => sum + seconds, 0),
    tailPauseSec: 0.56, ...options,
  };
}

export const pematang: ReelsEpisode = {
  id: 'pematang', partNumber: 1, episodeTitle: 'Di Ujung Pematang', seriesTitle: 'JOKO SI PETANI SOLO',
  silent: true,
  beats: [
    line('pembuka', '', [planting([[0, 3], [0.83, 2], [0.89, 1], [0.96, 0]])], [-0.68, -0.68],
      { mode: 'opening', sceneLabel: 'Pembuka', daylight: 'morning', fallbackDurationSec: 6, tailPauseSec: 0 }),
    line('awal', 'Namanya Joko.|Petani muda dari Solo.|Pagi itu, baru tiga rumpun padi yang ia tanam.|Sudah dua kali ia menoleh ke ujung pematang.',
      [plant], [-0.68, 0.15], { sceneLabel: 'Di Ujung Pematang', daylight: 'morning' }),
    line('sunyi', 'Biasanya, dari arah sana terdengar|ketukan tongkat Mbah Karto.|Pagi itu, cuma terdengar gemericik air.',
      [planting([[0, 7], [0.57, 6], [0.78, 5]])], [0.15, 0.79], { daylight: 'morning', effect: 'ripples' }),
    line('sepi', 'Sejak kecil, Joko tumbuh tanpa bapaknya.|Mbah Karto yang membesarkannya.|Dari Mbah juga, Joko belajar menanam padi.',
      [rest], [0.79, -0.32], { daylight: 'morning', prop: 'seedlings' }),
    line('sendiri', 'Joko masih ingat pesan Mbah.|“Kasih jarak, Le.|Padi juga butuh ruang buat tumbuh.”',
      [planting([[0, 6], [0.17, 5], [0.27, 4], [0.34, 3], [0.45, 4], [0.55, 5], [0.63, 6], [0.82, 7]])], [-0.32, -0.6]),
    line('bibit', 'Joko menatap tiga rumpun di depannya.|Benar juga. Terlalu rapat.|Ia cabut lagi yang di tengah.', [planting([[0, 7], [0.12, 6], [0.31, 5], [0.39, 4], [0.48, 3], [0.55, 2], [0.62, 1], [0.79, 0], [0.91, 1]])], [-0.6, 0.02]),
    line('rantang', 'Menjelang siang, terdengar juga|ketukan tongkat itu.|Mbah Karto datang membawa rantang.',
      [planting([[0, 1], [0.08, 2], [0.14, 3], [0.21, 4], [0.3, 5], [0.34, 6], [0.39, 7], [0.68, 6], [0.74, 7]]),
        { ...elder, enter: 1260, arrival: 4.2, walk: 'reels/langkah-karto-v2.png', stride: step, frames: [[0, 0], [0.69, 1], [0.78, 2], [0.91, 1]] }], [0.02, 0.44], { daylight: 'noon' }),
    line('rawat', 'Joko sudah berkali-kali bilang,|kalau lapar, dia bisa pulang sendiri.',
      [planting([[0, 7], [0.24, 6], [0.41, 7], [0.74, 6], [0.8, 7]]), elder], [0.44, 0.08], { daylight: 'noon' }),
    line('nasi', 'Tapi Mbah selalu punya alasan.|Katanya, nasinya kebanyakan.', pair(), [0.08, -0.37], { ...lunch, voiceMood: 'lucu' }),
    line('ikan', 'Anehnya, ikan gorengnya selalu pas dua potong.|Satu buat Joko, satu buat Mbah.', pair(), [-0.37, -0.65], { ...lunch, voiceMood: 'lucu' }),
    line('lurus', 'Sambil makan, Joko bertanya,|barisan padinya sudah lurus belum?', pair(), [-0.65, -0.32], lunch),
    line('miring', 'Mbah Karto memiringkan kepala.|Katanya, lurus. Lurus sekali.',
      pair([[0, 0], [0.12, 1], [0.22, 2]]), [-0.32, -0.64], { ...lunch, voiceMood: 'lucu' }),
    line('asal', 'Asal yang melihat juga ikut miring.', pair(tilt), [-0.64, -0.4], { ...lunch, tailPauseSec: 0.95, voiceMood: 'lucu' }),
    line('meniru', 'Joko mencobanya.|Mereka berdua tertawa lepas.',
      pair([[0, 2], [0.68, 1], [0.78, 3]], [[0, 0], [0.12, 1], [0.64, 2]]), [-0.4, -0.2], { ...lunch, tailPauseSec: 1.3 }),
    line('laras', 'Tawa mereka membuat Laras berhenti|di ujung pematang.|Teman kecil Joko itu baru pulang|mengantar pesanan batik.',
      [...look([[0, 4], [0.24, 5], [0.29, 6], [0.46, 7], [0.69, 5], [0.83, 6]],
        [[0, 0], [0.21, 1], [0.25, 2], [0.33, 3], [0.56, 2], [0.73, 3]]), laras(still, { arrive: true, seatedJoko: true })], [-0.2, 0.21], { ...lunch, voiceMood: 'romantis' }),
    line('heran', 'Dulu, Joko bisa mengobrol dengan Laras|sampai lupa waktu.',
      [...look([[0, 6], [0.27, 5], [0.67, 7]], [[0, 3], [0.14, 2], [0.62, 3]]),
        laras([[0, 0], [0.35, 1], [0.52, 2], [0.65, 3], [0.7, 2], [0.8, 1]], { seatedJoko: true })], [0.21, 0.06], { ...lunch, voiceMood: 'lucu' }),
    line('malu', 'Sekarang, baru disenyumi saja,|Joko sudah lupa mau bilang apa.',
      [...look([[0, 7], [0.38, 5], [0.62, 6]], [[0, 3], [0.1, 2], [0.28, 3]], true), laras([[0, 1], [0.2, 0]], { seatedJoko: true })], [0.06, -0.02], { ...lunch, voiceMood: 'romantis' }),
    line('bertiga', 'Laras duduk di sebelah Joko.|Ia melirik barisan padi itu,|lalu ikut memiringkan kepala.',
      [], [-0.02, 0.26], { illustration: trio, mode: 'cutscene', tailPauseSec: 1.3, voiceMood: 'romantis' }),
    line('sapa', 'Sejak itu, tiap lewat sawah,|Laras punya salam khusus buat Joko.',
      [plant, laras(still, { arrive: true })], [0.26, 0.06], { sceneLabel: 'Keesokan paginya', daylight: 'morning', growth: 0.12, voiceMood: 'romantis' }),
    line('lambai', 'Senyum sedikit, lalu kepalanya dimiringkan.',
      [{ ...young, x: 361, pose: 'joko-petani-blush.png' }, laras(wave)], [0.06, 0.4], { daylight: 'morning', growth: 0.12, tailPauseSec: 1.5, voiceMood: 'romantis' }),
    line('minggu', 'Minggu demi minggu, padi tumbuh makin lebat.',
      [{ ...young, x: 375, enter: 100, arrival: 1.85, walk: 'reels/langkah-joko-v2.png', stride: step }, laras(wave)],
      [0.4, -0.16], { ...late, growth: 0.18, sceneLabel: 'Beberapa minggu kemudian',
        weeks: { first: 1, next: 2, at: 0.55, daylight: 'morning', growth: 0.34,
          actors: [{ who: 'joko', x: 680, left: true, pose: tending, frames: [[0, 0], [0.21, 1], [0.47, 2], [0.71, 3]] }] },
      }),
    line('tumbuh', 'Barisan yang bengkok sudah tak kelihatan.|Tapi sapaan itu tetap ada.',
      [{ who: 'joko', x: 295, pose: tending, frames: [[0, 1], [0.16, 2], [0.38, 3], [0.71, 2], [0.88, 0]] }],
      [-0.16, -0.68], { daylight: 'noon', growth: 0.55,
        weeks: { first: 4, next: 8, at: 0.38, daylight: 'evening', growth: 0.77,
          actors: [
            { ...rest, x: 407, frames: [[0, 1], [0.18, 2], [0.29, 3], [0.37, 4], [0.61, 5], [0.72, 6], [0.86, 7]] },
            { who: 'laras', x: 815, left: true, pose: tending, frames: [[0, 4], [0.24, 5], [0.51, 6], [0.68, 7]] },
          ] },
      }),
    line('panen', 'Tiga bulan kemudian, padinya menguning.|Musim panen pun tiba.', [harvest], [-0.68, 0.15],
      { ...ripe, sceneLabel: 'Tiga bulan kemudian' }),
    line('pandang', 'Begitu selesai menyabit rumpun pertama,|Joko menoleh ke ujung pematang.', [harvest], [0.15, 0.58], ripe),
    line('tunggu', 'Kali ini Mbah sudah di sana.|Lengkap dengan rantangnya.', [{ ...elder, x: 626 }], [0.58, 0.79],
      { ...ripe, tailPauseSec: 1.5 }),
    line('jerami', 'Siang itu, mereka makan di lumbung.|Begitu tutup rantang dibuka,|ada yang bergerak di balik jerami.', home, [-0.39, 0.23], { ...shed, voiceMood: 'misterius' }),
    line('mpus', 'Muncul seekor kucing oren kurus.|Joko memanggilnya, “Pus… Pus…”|Telinganya saja tak bergerak.',
      [...watchingOyen('emerging', [[0, 5], [0.51, 6], [0.63, 7], [0.78, 4]], [[0, 2], [0.46, 1], [0.56, 0], [0.75, 3], [0.88, 0]]),
        { ...cat, enter: 884, walk: cat.pose, stride: paws, arrival: 4.8, frames: [[0, 3], [0.75, 4]] }], [0.23, -0.15], { ...shed, voiceMood: 'lucu' }),
    line('oyen', 'Joko mencoba lagi.|Kali ini sambil menyodorkan ikan goreng.|“Oyen?”',
      [...watchingOyen('floor', [[0, 4], [0.65, 7]], [[0, 0], [0.34, 1], [0.56, 3], [0.82, 0]]),
        { ...cat, frames: [[0, 4], [0.33, 7], [0.58, 4], [0.84, 3]] }], [-0.15, -0.36], { ...shed, voiceMood: 'lucu' }),
    line('pangku', 'Nah, sekarang pendengarannya membaik.|Tahu-tahu, dia sudah di pangkuan Joko.',
      [], [-0.36, -0.52], { location: 'dalam_lumbung', sceneLabel: barn, mode: 'cutscene', illustration: 'reels/pangku-oyen-v2.png', tailPauseSec: 1.2 }),
    line('gurau', 'Mbah terkekeh.|Pas sekali, katanya. Ikannya ada dua.|Satu buat Mbah, satu buat Oyen.|Lha, Joko kebagian apa?|Kebagian gendong.',
      [...watchingOyen('lap', [[0, 4], [0.1, 5], [0.18, 6], [0.34, 7], [0.68, 5], [0.81, 6], [0.9, 7]],
        [[0, 0], [0.09, 1], [0.36, 2], [0.5, 3], [0.84, 1]]),
        { ...cat, x: 54, lap: true, pose: 'reels/oyen-meringkuk-v3.png',
          frames: [[0, 0], [0.22, 1], [0.47, 0], [0.62, 3], [0.79, 3], [0.91, 2]] }], [-0.52, -0.61], { ...shed, voiceMood: 'lucu' }),
    line('ikut', 'Selesai makan, Joko berjalan ke halaman.|Baru beberapa langkah,|terdengar suara mengeong di belakangnya.',
      [{ ...young, x: 425, enter: -130, arrival: 4, walk: 'reels/langkah-joko-v2.png', stride: step },
        { ...companion, enter: -490, arrival: 8.55, walk: cat.pose, stride: { ...paws, repeats: 10, left: false }, frames: [[0, 3]] }],
      [-0.61, -0.27], yard),
    line('jemur', 'Joko duduk menunggui jemuran gabah.|Oyen ikut duduk.',
      [watch, { ...companion, frames: [[0, 3], [0.27, 4], [0.5, 7], [0.8, 4]] }], [-0.27, 0.14], yard),
    line('sayang', 'Joko membuka telapak tangannya.|Ikannya sudah habis.|Oyen malah mengusap-usapkan pipinya di situ.',
      [{ ...watch, frames: [[0, 0], [0.12, 1], [0.36, 2], [0.63, 3], [0.92, 2]] },
        { ...companion, frames: [[0, 4], [0.46, 5], [0.58, 6], [0.71, 5], [0.83, 6], [0.93, 5]] }], [0.14, -0.24], yard),
    line('sisa', 'Menjelang magrib, Mbah mengajak mereka pulang.|Berangkat berdua, pulang bertiga.',
      [{ ...watch, frames: [[0, 2], [0.09, 1], [0.19, 0], [0.71, 1]] },
        { ...companion, frames: [[0, 5], [0.12, 4], [0.41, 7], [0.73, 4]] }], [-0.24, -0.44], yard),
    line('kalung', 'Saat Joko bangkit, liontin biru di lehernya|terayun keluar dari balik baju.|Senyum Mbah menghilang.|Joko tak menyadarinya.',
      sunset([[0, 0], [0.2, 1], [0.56, 2]], [[0, 5], [0.26, 4], [0.55, 6]]), [-0.44, 0.18], yard),
    line('besok', '“Mbah, besok aku mau jual beras ke pasar.|Mau titip apa?”',
      sunset([[0, 2], [0.09, 1]], [[0, 6]]), [0.18, 0.34], { ...yard, speaker: 'joko' }),
    line('simpan', '“Kalungmu itu, Le.|Jangan sampai kelihatan orang.”',
      sunset([[0, 1], [0.47, 2]], [[0, 6], [0.19, 7], [0.8, 6]]), [0.34, 0.12], { ...yard, speaker: 'karto', voiceMood: 'tegang' }),
    line('copet', '“Kenapa, Mbah? Takut dicopet?”',
      sunset([[0, 2], [0.16, 1], [0.78, 3]], [[0, 6]]), [0.12, -0.08], { ...yard, speaker: 'joko', tailPauseSec: 0.9 }),
    line('diam', 'Mbah terdiam.|Matanya tak lepas dari liontin itu.', sunset([[0, 3]], [[0, 6]]), [-0.08, -0.08],
      { ...yard, voiceMood: 'tegang', tailPauseSec: 1.1 }),
    line('pesan', '“Mbah takut ada yang mengenalinya, Le.”', [], [-0.08, 0.4],
      { ...yard, speaker: 'karto', mode: 'cutscene', illustration: 'reels/kalung-senja.png',
        effect: 'blackout', voiceMood: 'misterius', tailPauseSec: 2 }),
  ],
};

// Absolute caption ends (ms) from the edited Sena recording, including the opening.
// The final end marks the start of the two-second fade to black.
const senaEnds: Record<string, number[]> = {
  awal: [7586, 9451, 12898, 15727],
  sunyi: [18105, 20017, 23414],
  sepi: [26673, 28747, 31990],
  sendiri: [33878, 35327, 37574],
  bibit: [39734, 42062, 44221],
  rantang: [46368, 47955, 50705],
  rawat: [52819, 55525],
  nasi: [57986, 60596],
  ikan: [63882, 66594],
  lurus: [68916, 71094],
  miring: [72917, 76395],
  asal: [78795],
  meniru: [80498, 82634],
  laras: [84468, 85938, 87680, 89475],
  heran: [92273, 93731],
  malu: [96539, 98630],
  bertiga: [100939, 103023, 105217],
  sapa: [107755, 110154],
  lambai: [113662],
  minggu: [116808],
  tumbuh: [119308, 122095],
  panen: [125130, 126902],
  pandang: [129479, 131476],
  tunggu: [133521, 135564],
  jerami: [138512, 140619, 142716],
  mpus: [145151, 148722, 150541],
  oyen: [152030, 154770, 156059],
  pangku: [158911, 161630],
  gurau: [162887, 165936, 168556, 170874, 172395],
  ikut: [175467, 176989, 179400],
  jemur: [181787, 183258],
  sayang: [185476, 187260, 190325],
  sisa: [193550, 196255],
  kalung: [199018, 201827, 203940, 206007],
  besok: [209305, 210709],
  simpan: [212288, 214181],
  copet: [216758],
  diam: [218209, 221451],
  pesan: [224096],
};

function recordedBeats(): ReelsBeat[] {
  let cursor = 0;
  return pematang.beats.map(beat => {
    if (beat.mode === 'opening') {
      cursor = beat.fallbackDurationSec * 1000;
      return beat;
    }
    const ends = senaEnds[beat.id];
    if (ends?.length !== beat.captions.length) throw new Error('Missing EP01 timings for ' + beat.id);
    const start = cursor;
    const captionDurationsSec = ends.map(end => {
      if (end <= cursor) throw new Error('Invalid EP01 timing for ' + beat.id);
      const duration = (end - cursor) / 1000;
      cursor = end;
      return duration;
    });
    const fallbackDurationSec = (cursor - start) / 1000;
    const tailPauseSec = beat.effect === 'blackout' ? beat.tailPauseSec : 0;
    // Walking and glances use seconds, while pose changes use shot progress.
    const ratio = (fallbackDurationSec + tailPauseSec) /
      (0.12 + beat.fallbackDurationSec + beat.tailPauseSec);
    const actors = beat.actors.map(actor => ({
      ...actor,
      arrival: actor.arrival && actor.arrival * ratio,
      beforeReaction: actor.beforeReaction && {
        ...actor.beforeReaction, untilSec: actor.beforeReaction.untilSec * ratio,
      },
    }));
    return { ...beat, actors, captionDurationsSec, leadSec: 0, fallbackDurationSec, tailPauseSec };
  });
}

export const pematangNarasi: ReelsEpisode = {
  ...pematang, id: 'ep01', silent: false,
  narrationTrack: '/reels/ep01-sena-bgm.mp3',
  beats: recordedBeats(),
};
