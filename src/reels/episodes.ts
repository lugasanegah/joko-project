import { pematang, pematangNarasi } from './pematang';
import { pasarSolo } from './pasarSolo';
import { pasarSoloDika, pasarSoloSena } from './pasarSoloNarasi';
import { makamTanpaMayat } from './makamTanpaMayat';
import { choicePrompt } from './choiceCards';
import type { BgmTrack } from '../audio/SoundEngine';
import { STORY_DECK } from '../story/deck';
import { ACT1_DIALOGUES } from '../story/dialogues/act1';

export type Location = 'sawah' | 'lumbung' | 'dalam_lumbung' | 'kampung' | 'senja' | 'pasar' | 'jemuran' | 'kebakaran'
  | 'rumah_karto' | 'pemakaman';
export type Actor = 'bapak' | 'joko' | 'karto' | 'oyen' | 'darmi' | 'laras' | 'sura' | 'anakBuah'
  | 'priaMisterius' | 'priaKedua';
export type Mood = 'misterius' | 'hangat' | 'lucu' | 'romantis' | 'sedih' | 'tegang' | 'epik';

export interface ReelsActorSpec {
  who: Actor;
  pose: string;
  x: number;
  height?: number;
  left?: boolean;
  enter?: number;
  walk?: string;
  stride?: { cycle: number[]; repeats: number; left?: boolean };
  frames?: readonly [number, number][];
  beforeReaction?: { pose: string; frame: number; untilSec: number };
  arrival?: number;
  lap?: boolean; // x is relative to Joko while seated on his lap.
}
export interface ReelsBeat {
  id: string;
  location: Location;
  sceneLabel: string;
  mode: 'opening' | 'hook' | 'stage' | 'cutscene' | 'cliffhanger' | 'intertitle';
  narration: string;
  captions: string[];
  captionDurationsSec?: number[];
  voiceMood: Mood;
  speaker?: Actor;
  offscreenSpeaker?: string;
  actors: ReelsActorSpec[];
  camera: [number, number];
  zoom?: [number, number];
  bgm: BgmTrack;
  sfx?: 'cutscene_dung' | 'npc_notice' | 'card_swipe';
  fallbackDurationSec: number;
  leadSec?: number;
  tailPauseSec: number;
  illustration?: string;
  growth?: number;
  weeks?: {
    first: number;
    next: number;
    at: number; // Fraction of the caption beat at which the second shot begins.
    actors: ReelsActorSpec[];
    growth: number;
    daylight: 'morning' | 'noon' | 'evening';
  };
  harvestX?: number;
  effect?: 'memory' | 'ripples' | 'blackout' | 'cutToBlack' | 'lanternReveal';
  pendant?: 'fall' | 'floor' | 'return';
  daylight?: 'morning' | 'noon' | 'evening';
  lunch?: number;
  prop?: 'book' | 'ticket' | 'straw' | 'rice' | 'riceStall' | 'seedlings' | 'crookedRows';
  cliffhanger?: { leftLabel: string; rightLabel: string; ctaLine: string; extraSeconds: number };
}

export interface ReelsEpisode {
  id: string;
  partNumber: number;
  soundtrackId?: string;
  /** Pre-mixed recording synced to the authored caption times. */
  narrationTrack?: string;
  silent?: boolean;
  seriesTitle: string;
  episodeTitle: string;
  beats: ReelsBeat[];
}

const market = STORY_DECK.find(c => c.id === 'act1_s4_preman_pasar')!;
const script = ACT1_DIALOGUES;
const idle = 'v5/joko-petani-idle-v4.png';
const concerned = 'v5/joko-petani-concerned.png';
const joko = (x: number, pose = idle, height = 485): ReelsActorSpec => ({ who: 'joko', pose, x, height });
const karto: ReelsActorSpec = { who: 'karto', pose: 'npc-karto-konsisten.png', left: true, height: 435, x: 775 };
const darmi: ReelsActorSpec = { who: 'darmi', pose: 'reels/darmi.png', left: true, height: 448, x: 726 };
const laras: ReelsActorSpec = { who: 'laras', pose: 'npc-laras-worried.png', left: true, height: 470, x: 744 };
const sura: ReelsActorSpec = { who: 'sura', pose: 'reels/sura.png', left: true, height: 515, x: 765 };
const oyen: ReelsActorSpec = { who: 'oyen', pose: 'npc-mpus-kurus-v4.png', left: true, height: 128, x: 505 };

function shot(id: string, location: Location, sceneLabel: string, narration: string, seconds: number,
  voiceMood: Mood, actors: ReelsActorSpec[], camera: [number, number], options: Partial<ReelsBeat> = {}): ReelsBeat {
  const captions = narration.split('|');
  return {
    id: 'ep01_' + id, location, sceneLabel, narration: captions.join(' '), captions, voiceMood, actors, camera,
    mode: 'stage', fallbackDurationSec: seconds, tailPauseSec: 0.24,
    bgm: location === 'pasar' ? 'intrik_politik' : 'desa_senja', ...options,
  };
}

// Teaser, then the right-hand choices at S01–S03. Stop BEFORE resolving S04.
// The archived teaser still uses its original audio filenames and cue IDs.
const marketTeaser: ReelsEpisode = {
  id: 'pasar', soundtrackId: 'ep01', partNumber: 0, seriesTitle: pematang.seriesTitle, episodeTitle: 'Harga Sebuah Lapak',
  beats: [
    shot('karcis', 'pasar', 'Pasar Solo', 'Sudah bayar. Kenapa masih diusir?', 2.5, 'tegang',
      [joko(303, 'joko-petani-talk.png', 559), { ...sura, x: 800, height: 606 }], [-0.58, 0.45],
      { mode: 'hook', prop: 'ticket', sfx: 'cutscene_dung' }),
    shot('bibit', 'sawah', 'Tiga bulan sebelumnya', 'Sejak Bapak meninggal,|Joko menanami sawah itu sendirian.', 3.6, 'sedih',
      [joko(524, 'joko-petani-plant.png', 370)], [-0.88, 0.17]),
    shot('pematang', 'sawah', 'Lereng Lawu', 'Yang ini terlalu rapat, ya, Pak?', 2.6, 'sedih',
      [joko(439, 'joko-petani-plant.png', 469)], [0.17, 0.67], { speaker: 'joko', tailPauseSec: 0.58 }),
    shot('panen', 'sawah', 'Tiga bulan kemudian', 'Tiga bulan kemudian,|ia memanen padi pertamanya.', 3.1, 'hangat',
      [joko(540, 'joko-petani-harvest.png', 438)], [0.87, -0.54]),
    shot('kotak', 'lumbung', 'Lumbung desa', 'Le, ada kotak bapakmu di lumbung.', 2.7, 'hangat',
      [joko(300, 'joko-petani-idle-v4.png'), { ...karto, enter: 1170 }], [-0.62, 0.21],
      { speaker: 'karto', sfx: 'npc_notice' }),
    shot('buku', 'lumbung', 'Buku timbang Bapak', 'Mbah, kenapa sawah kita dilingkari di buku Bapak?', 3.6, 'misterius',
      [joko(273, concerned), { ...karto, pose: 'v5/npc-karto-berpikir.png' }], [0.21, 0.68],
      { speaker: 'joko', prop: 'book' }),
    shot('jerami', 'lumbung', 'Lumbung desa', 'Jerami berdesir. Ada yang mengendus bekal Joko.', 3, 'lucu',
      [joko(278), karto, { ...oyen, enter: 872, walk: 'npc-mpus-sneak.png' }], [0.68, -0.34], { prop: 'straw' }),
    shot('oyen', 'lumbung', 'Lumbung desa', 'Maaf, Yen. Aku selesaikan jemuran dulu.|Airnya kutaruh di dekat pintu.', 4, 'hangat',
      [joko(290, 'joko-petani-talk.png'), karto, oyen], [-0.34, -0.68], { speaker: 'joko', prop: 'straw' }),
    shot('beras', 'kampung', 'Kampung Solo', 'Ko, boleh Ibu pinjam beras?|Si kecil demam. Ibu mau bikin bubur.', 4.4, 'sedih',
      [joko(305, concerned), { ...darmi, enter: 1220, walk: 'v5/npc-darmi-walk.png' }], [-0.7, 0.31],
      { speaker: 'darmi', prop: 'rice' }),
    shot('pupuk', 'kampung', 'Kampung Solo', 'Maaf, Bu. Beras ini|harus saya jual buat beli pupuk.', 3.9, 'sedih',
      [joko(305, concerned), darmi], [0.31, -0.43], { speaker: 'joko', prop: 'rice', tailPauseSec: 0.48 }),
    shot('selendang', 'senja', 'Pematang Solo', 'Sore itu, Laras membawakan teh|dan selendang batik buatannya.', 3.7, 'romantis',
      [], [-0.44, 0.56], { mode: 'cutscene' }),
    shot('kabar', 'senja', 'Pematang Solo', 'Mas, katanya ada orang Jakarta|mau memborong sawah di sini.', 4, 'misterius',
      [joko(310), laras], [0.56, -0.37], { speaker: 'laras' }),
    shot('harga', 'senja', 'Pematang Solo', 'Aku ingin petani juga bisa ikut menentukan harga, Ras.', 3.6, 'hangat',
      [joko(310, 'joko-petani-talk.png'), { ...laras, pose: 'npc-laras-listen.png' }], [-0.37, -0.74], { speaker: 'joko' }),
    shot('pasar', 'pasar', 'Keesokan paginya', 'Joko baru menurunkan karung pertama|saat pasar mendadak sepi.', 3.7, 'tegang',
      [joko(344, idle, 436)], [-0.91, -0.26], { prop: 'rice', sfx: 'cutscene_dung' }),
    shot('sura', 'pasar', 'Pasar Solo', 'Karung yang paling depan itu punyamu? Coba geser.', 3.2, 'tegang',
      [joko(344), { ...sura, enter: 1260, walk: 'npc-jago-walk.png' }], [-0.26, 0.57],
      { speaker: 'sura', prop: 'rice' }),
    shot('kuitansi', 'pasar', 'Pasar Solo', 'Petugas pasar menunjukkan tempat ini, Bang.|Ini kuitansinya.', 3.5, 'tegang',
      [joko(317, 'joko-petani-talk.png'), sura], [0.57, -0.4], { speaker: 'joko', prop: 'ticket' }),
    shot('ancaman', 'pasar', 'Pasar Solo', script.act1_s4_preman_pasar.intro[3].line.replace('. ', '.|'), 4.1, 'tegang',
      [joko(254, concerned), { ...sura, x: 715, height: 598 }], [-0.4, 0.46], { speaker: 'sura', prop: 'rice' }),
    shot('peringatan', 'pasar', 'Pasar Solo', 'Jangan terpancing, Ko.|Kemarin pedagang di sini pulang bawa timbangan pecah.', 4.5, 'tegang',
      [joko(244, concerned, 445), { ...darmi, x: 484, height: 366 }, { ...sura, x: 836, height: 483 }],
      [0.46, -0.18], { speaker: 'darmi', prop: 'rice' }),
    shot('pilihan', 'pasar', 'Pasar Solo', 'Kalau kamu jadi Joko, pilih satu atau dua? Tulis pilihanmu di komentar.', 5.2, 'epik',
      [joko(308, concerned), sura], [-0.18, 0.54], {
        mode: 'cliffhanger', bgm: 'epik_istana', sfx: 'card_swipe', tailPauseSec: 1.45,
        cliffhanger: {
          leftLabel: market.leftChoice.label, rightLabel: market.rightChoice.label,
          ...choicePrompt,
        },
      }),
  ],
};

export const REELS_EPISODES: Record<string, ReelsEpisode> = {
  ep01: pematangNarasi,
  ep02: pasarSoloSena,
  ep02_dika_bgm: { ...pasarSoloDika, id: 'ep02_dika_bgm', narrationTrack: '/reels/ep02-dika-bgm.mp3' },
  ep02_dika: { ...pasarSoloDika, id: 'ep02_dika' },
  ep02_storyteller: { ...pasarSolo, id: 'ep02_storyteller' },
  ep03: makamTanpaMayat,
  pasar: marketTeaser,
  pematang,
  pematang_voice: { ...pematang, id: 'pematang_voice', silent: false },
};
