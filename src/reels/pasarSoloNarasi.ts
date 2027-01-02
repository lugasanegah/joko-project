import type { Actor, ReelsBeat, ReelsEpisode } from './episodes';
import { pasarSolo } from './pasarSolo';

type Cue = {
  id: string;
  // Absolute page ends for text shared by both recordings.
  pages: [senaMs: number, dikaMs: number, text: string][];
  speaker?: Actor | 'telepon';
  leadMs?: number;
  holdUntilMs?: [senaMs: number, dikaMs: number];
};

// Keep reaction shots silent. Only direct quotes get a character label.
const cues: Cue[] = [
  { id: 'sawah', pages: [[19625, 17393, 'Dua puluh tahun kemudian,'], [21482, 18860, 'sambil memanen padi,']] },
  { id: 'tv', pages: [[23507, 20493, 'Joko berjanji akan membelikan'], [25511, 22430, 'Mbah Karto TV baru.']] },
  { id: 'lama', pages: [[28030, 24750, 'TV yang lama sebetulnya masih nyala.']] },
  { id: 'hijau', pages: [[30364, 26414, 'Cuma, kata Joko,'], [32221, 27900, 'tiap kali nonton berita,'], [34763, 30410, 'muka pembawa acaranya hijau semua.']] },
  { id: 'ingat', pages: [[36157, 31801, 'Mbah tertawa.'], [39036, 34250, 'Lalu matanya tertuju pada kalung Joko.']] },
  { id: 'titip', pages: [[40905, 35810, 'Sebelum berangkat ke pasar,']] },
  { id: 'sembunyi', pages: [[43883, 38813, 'Joko menyelipkan kalung itu ke balik bajunya.'], [46902, 41120, 'Persis seperti pesan Mbah semalam.']] },
  { id: 'darmi', pages: [[50001, 43920, 'Di pasar, Bu Darmi menggoda Joko.']] },
  { id: 'untung', pages: [[52084, 45730, 'Untung jual beras semurah itu']] },
  { id: 'makan', pages: [[54332, 47950, 'mungkin cukup buat makan sendiri.']] },
  { id: 'nikah', pages: [[57710, 51190, 'Tapi bagaimana kalau nanti berdua sama Laras?']] },
  { id: 'goda', pages: [[59103, 52420, 'Joko heran.'], [60491, 53697, 'Yang ditimbang beras,'], [62772, 55900, 'kok malah jodohnya yang dibahas?']] },
  { id: 'sura', pages: [[65547, 58410, 'Tawa Bu Darmi terhenti saat Bang Sura']] },
  { id: 'mendekat', pages: [[67088, 59584, 'dan anak buahnya datang'], [68820, 61950, 'menagih uang keamanan.']] },
  { id: 'tagih', pages: [[70330, 63490, 'Joko penasaran.']] },
  { id: 'siapa', pages: [[71910, 64777, 'Kalau dia nggak bayar,'], [73462, 66610, 'siapa yang bakal mengganggu?']] },
  { id: 'kami', pages: [[75940, 69317, 'Kata Sura, ya mereka sendiri.'], [77600, 70710, 'Joko pun bertanya,']] },
  { id: 'aman', speaker: 'joko', pages: [[80398, 72834, '“Berarti kalau Abang nggak datang,'], [82256, 74460, 'pasar ini aman, dong?”']] },
  { id: 'dompet', pages: [[83962, 75934, 'Tak ada yang tertawa.'], [86520, 77966, 'Tapi dua pedagang yang sudah siap membayar'], [89720, 80610, 'pelan-pelan memasukkannya kembali ke saku.']] },
  { id: 'ancam', pages: [[92635, 83650, 'Sura menyuruh Joko membayar bagian mereka juga.']] },
  { id: 'tolak', pages: [[96222, 86740, 'Joko menolak. Dia sudah bayar retribusi.']] },
  { id: 'pukul', pages: [[98306, 88990, 'Sura memukul Joko.']] },
  { id: 'benturan', pages: [[101255, 91760, 'Pipinya membentur sudut meja sampai berdarah.']] },
  { id: 'putus', pages: [[103055, 93437, 'Tali kalungnya putus.'], [104314, 94790, 'Liontin biru itu jatuh']] },
  { id: 'jatuh', pages: [[106166, 96070, 'tepat di kaki Sura.']] },
  { id: 'liontin', pages: [[107594, 98410, 'Begitu membukanya,']] },
  { id: 'lambang', pages: [[110508, 101170, 'Sura langsung mengenali lambang di dalamnya.']] },
  { id: 'nama', pages: [[111900, 102490, 'Lalu Sura bertanya,']] },
  { id: 'alasan', pages: [], holdUntilMs: [112475, 103380] },
  { id: 'jawab', speaker: 'sura', pages: [[114455, 105800, '“Siapa nama bapakmu?”']] },
  { id: 'surono', pages: [[116313, 107500, 'Begitu Joko menjawab Surono,']] },
  { id: 'kenal', pages: [], holdUntilMs: [116983, 108610] },
  { id: 'tagihan', pages: [[118339, 109980, 'Sura melarang anak buahnya']] },
  { id: 'pergi', pages: [[119910, 111640, 'menyentuh Joko lagi.']] },
  { id: 'kabur', pages: [[122661, 114333, 'Seorang pedagang masih menyodorkan uang'], [125877, 117460, 'ketika Sura berjalan melewatinya tanpa menoleh.']] },
  { id: 'tolong', pages: [[129523, 120890, 'Bu Darmi memanggil Laras dari kios batik sebelah,']] },
  { id: 'kembali', pages: [[132089, 123480, 'lalu mengembalikan kalung Joko.']] },
  { id: 'luka', pages: [[134555, 125820, 'Sambil membersihkan luka di pipi Joko,']] },
  { id: 'nekat', pages: [[135873, 127370, 'Laras mengomel.']] },
  { id: 'tipis', pages: [[137586, 129130, 'Kalau Joko kenapa-kenapa,']] },
  { id: 'kucing', pages: [[139693, 131423, 'siapa yang kasih makan Oyen?'], [141397, 133180, 'Joko masih sempat menjawab,']] },
  { id: 'kamu', speaker: 'joko', pages: [[142350, 134100, '“Kamu.”']] },
  { id: 'serius', pages: [], holdUntilMs: [142989, 134590] },
  { id: 'aneh', pages: [[145820, 136926, 'Lalu ia bercerita, Sura langsung pergi'], [147785, 139000, 'begitu mendengar nama bapaknya.']] },
  { id: 'tangan', pages: [[149724, 140720, 'Tangan Laras berhenti.']] },
  { id: 'tahu', speaker: 'laras', pages: [[151233, 141950, '“Surono?”']] },
  { id: 'rahasia', pages: [[152859, 143369, 'Joko terdiam.'], [155703, 145912, 'Dia belum menyebut nama itu kepada Laras.'], [157166, 147300, 'Laras berbisik,']] },
  { id: 'mengelak', speaker: 'laras', pages: [[160337, 150170, '“Jangan di sini, Ko. Banyak yang dengar.”']] },
  { id: 'telepon', pages: [[162054, 151560, 'Di gang belakang pasar,']] },
  { id: 'siapaAnak', pages: [[164354, 153720, 'Bang Sura menelepon seseorang.']] },
  { id: 'anakSurono', pages: [[167210, 156160, 'Dia baru saja menemukan anak Surono.']] },
  { id: 'yakin', pages: [[168707, 157371, 'Sura yakin.'], [171134, 159670, 'Dia sudah melihat sendiri kalungnya.']] },
  { id: 'bukti', pages: [[173978, 162510, 'Suara di ujung telepon itu mendadak pelan.']] },
  { id: 'mustahil', speaker: 'telepon', pages: [[175267, 164000, 'Nggak mungkin, Sura…']] },
  { id: 'kubur', speaker: 'telepon', leadMs: 1800, pages: [[179800, 168590, 'Aku sendiri yang menguburnya.']] },
];

function narratedBeats(narrator: 'sena' | 'dika'): ReelsEpisode['beats'] {
  const [fire, listeners, order, cry, ...remaining] = pasarSolo.beats;
  if ([fire, listeners, order, cry].map(b => b.id).join(',') !== 'kebakaran,diDalam,perintah,tangis') {
    throw new Error('EP02 prologue changed');
  }
  if (cues.length !== remaining.length) throw new Error('EP02 shot count changed');
  const track = narrator === 'sena' ? 0 : 1;
  let cursor = 0;
  function timed(shot: ReelsBeat, speaker: Cue['speaker'], pages: [number, string][], leadMs = 0, holdUntilMs?: number): ReelsBeat {
    const start = cursor + leadMs;
    cursor = start;
    const captions = pages.map(([, text]) => text);
    const captionDurationsSec = pages.map(([end]) => {
      const duration = end - cursor;
      cursor = end;
      return duration / 1000;
    });
    // A hold after a caption is a transition. A shot without text holds the reaction itself.
    const tailMs = pages.length && holdUntilMs !== undefined ? holdUntilMs - cursor : 0;
    if (holdUntilMs !== undefined) cursor = holdUntilMs;
    return {
      ...shot,
      narration: captions.join(' '), captions, captionDurationsSec,
      speaker: speaker === 'telepon' ? undefined : speaker,
      offscreenSpeaker: speaker === 'telepon' ? 'Suara di telepon' : undefined,
      leadSec: leadMs / 1000, fallbackDurationSec: (cursor - start - tailMs) / 1000, tailPauseSec: tailMs / 1000,
    };
  }

  // Each recording has its own prologue. Both pick up the shared script at the field.
  const [leader, aide] = order.actors;
  const opening = narrator === 'sena' ? [
    timed(fire, undefined, [[2440, 'Dari dalam rumah yang terbakar itu,'], [5250, 'seorang anak menangis memanggil bapaknya.']]),
    timed(listeners, undefined, [[7580, 'Dua pria di halaman mendengarnya.'], [9430, 'Tak satu pun menyahut.']]),
    timed({
      ...order, zoom: [1.045, 1.08], camera: [0.12, -0.06],
      actors: [leader, { ...aide, frames: [[0, 2]] }],
    }, 'priaMisterius', [[10990, '“Besok, aku mau'], [13390, 'hanya satu nama yang muncul di berita.”']]),
    timed({
      ...order, id: 'baikPak', zoom: [1.08, 1.09], camera: [-0.06, -0.12],
      actors: [{ ...leader, frames: [[0, 0]] }, { ...aide, frames: [[0, 2], [0.24, 3]] }],
    }, 'priaKedua', [[14680, '“Baik, Pak.”']]),
    timed(cry, undefined, [[17120, 'Lalu, tangis itu berhenti.']], 0, 17720),
  ] : [
    timed(fire, undefined, [[1465, 'Dua puluh tahun lalu,'], [4000, 'sebuah rumah di pinggiran Solo terbakar.']]),
    timed(listeners, undefined, [[6678, 'Di luar, seorang pria baru saja mendapat kabar'], [8670, 'bahwa anak itu masih di dalam.']]),
    timed(order, undefined, [[10463, 'Ia berpesan agar besok'], [12910, 'hanya satu nama yang muncul di berita.']]),
    timed(cry, undefined, [[15810, 'Lalu terdengar tangis seorang anak.']]),
  ];
  const rest = remaining.map((shot, index) => {
    const cue = cues[index];
    if (cue.id !== shot.id) throw new Error('Expected EP02 shot ' + cue.id);
    return timed(shot, cue.speaker, cue.pages.map(page => [page[track], page[2]]), cue.leadMs, cue.holdUntilMs?.[track]);
  });
  return [...opening, ...rest];
}

export const pasarSoloSena: ReelsEpisode = {
  ...pasarSolo,
  narrationTrack: '/reels/ep02-sena-bgm.mp3',
  beats: narratedBeats('sena'),
};

export const pasarSoloDika: ReelsEpisode = {
  ...pasarSolo,
  narrationTrack: '/reels/ep02-dika.mp3',
  beats: narratedBeats('dika'),
};
