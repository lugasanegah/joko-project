import type { BgmTrack } from '../audio/SoundEngine';

export type ReelsVisualMode = 'title' | 'stage' | 'spotlight' | 'cutscene' | 'cliffhanger';

export type ReelsVoiceMood =
  | 'misterius'
  | 'hangat'
  | 'lucu'
  | 'romantis'
  | 'sedih'
  | 'tegang'
  | 'marah'
  | 'epik';

export interface ReelsActorSpec {
  /** Filename inside /assets/hd-pixel/ (e.g. 'joko-petani-plant.png') */
  asset: string;
  /** X position on 1080-wide canvas */
  x: number;
  depth: 'back' | 'mid' | 'front';
  facing?: 'left' | 'right';
  scale?: number;
  bobStyle?: 'idle' | 'talk' | 'cheer' | 'tense';
  /** Show the TikTok-style animated sound-wave bubble above this character's head */
  speaking?: boolean;
  /** Optional [startProgress, endProgress] window (0..1) within the beat when speaking indicator appears */
  speakingWindow?: [number, number];
  /** Optional bar color inside the speaking indicator (defaults to gold #ffd586, blue #93d1ff for Joko) */
  speakerColor?: string;
}

export interface ReelsBeat {
  id: string;
  mode: ReelsVisualMode;
  /** Spoken Indonesian narration read by the Narrator dubber */
  narration: string;
  /** Dynamic emotional acting mood for the narrator dubber (Gemini TTS speechMetadata.style) */
  voiceMood?: ReelsVoiceMood;
  /** Optional custom English/Indonesian acting style override for this specific beat */
  voiceStyle?: string;
  /** Optional shorter/punchier on-screen subtitle (defaults to narration) */
  subtitle?: string;
  /** Optional top micro-tag (e.g. "SAWAH SOLO • PAGI") */
  sceneLabel?: string;
  /** Background filename inside /assets/hd-pixel/ */
  bgAsset?: string;
  /** Cutscene filename inside /assets/hd-pixel/ */
  cutsceneAsset?: string;
  /** Time tint overlay */
  tint?: 'pagi' | 'senja' | 'malam' | 'hujan';
  /** Characters shown on stage */
  actors?: ReelsActorSpec[];
  /** Character Spotlight fields (when mode === 'spotlight') */
  spotlight?: {
    asset: string;
    name: string;
    role: string;
    tagline: string;
    accentColor: string;
    bgTint: string;
  };
  /** Cliffhanger 1 vs 2 choice cards (when mode === 'cliffhanger') */
  cliffhanger?: {
    headline: string;
    leftTag: string;
    leftLabel: string;
    rightTag: string;
    rightLabel: string;
    ctaLine: string;
  };
  /** BGM mood track */
  bgm?: BgmTrack;
  /** Optional SFX cue at beat start */
  sfx?: 'cutscene_dung' | 'npc_notice' | 'card_swipe' | 'ending_good';
  /** Camera zoom start -> end across the beat (smooth Ken Burns motion!) */
  zoomFrom?: number;
  zoomTo?: number;
  /** Camera pan X start -> end (-1..1) */
  panFrom?: number;
  panTo?: number;
  /** Fallback duration in seconds if voiceover duration not injected */
  fallbackDurationSec: number;
  /** Extra breathing pause after narrator finishes speaking (seconds) */
  tailPauseSec?: number;
}

export interface ReelsEpisode {
  id: string;
  partNumber: number;
  seriesTitle: string;
  episodeTitle: string;
  beats: ReelsBeat[];
}

export const REELS_EPISODES: Record<string, ReelsEpisode> = {
  ep01: {
    id: 'ep01',
    partNumber: 1,
    seriesTitle: 'JOKO: SANG PETANI SOLO',
    episodeTitle: 'WARISAN DI LERENG LAWU',
    beats: [
      {
        id: 'ep01_01_hook',
        mode: 'title',
        sceneLabel: 'PART 01 • KISAH INTERAKTIF',
        bgAsset: 'cover-title.jpg',
        voiceMood: 'misterius',
        narration:
          'Di lereng Gunung Lawu yang berkabut, pagi selalu dimulai dengan suara cangkul dan angin sawah. Namun hari itu, sebuah buku catatan tua di gubuk bambu membuat hidup seorang petani muda tak lagi tenang.',
        bgm: 'desa_senja',
        zoomFrom: 1.02,
        zoomTo: 1.1,
        fallbackDurationSec: 8.5,
        tailPauseSec: 0.4,
      },
      {
        id: 'ep01_02_warisan',
        mode: 'stage',
        sceneLabel: 'SAWAH SOLO • PAGI HARI',
        bgAsset: 'bg-sawah-garap.jpg',
        tint: 'pagi',
        voiceMood: 'sedih',
        actors: [
          { asset: 'prop-karung-beras.png', x: 185, depth: 'back', facing: 'right', scale: 0.72, bobStyle: 'idle' },
          { asset: 'joko-petani-plant.png', x: 380, depth: 'front', facing: 'right', scale: 1.05, bobStyle: 'idle' },
          { asset: 'npc-karto-konsisten.png', x: 735, depth: 'front', facing: 'left', scale: 1.0, bobStyle: 'idle' },
        ],
        narration:
          'Tujuh hari setelah kepergian bapaknya, Joko kembali ke gubuk tua di tepi sawah. Di balik tumpukan karung, jemarinya menemukan sebuah buku catatan lusuh yang selama ini selalu disembunyikan almarhum.',
        bgm: 'desa_senja',
        zoomFrom: 1.02,
        zoomTo: 1.06,
        panFrom: -0.25,
        panTo: 0.15,
        fallbackDurationSec: 9.0,
        tailPauseSec: 0.35,
      },
      {
        id: 'ep01_03_peta_rahasia',
        mode: 'stage',
        sceneLabel: 'CATATAN DI GUBUK',
        bgAsset: 'bg-sawah-garap.jpg',
        tint: 'pagi',
        voiceMood: 'misterius',
        actors: [
          { asset: 'prop-karung-beras.png', x: 185, depth: 'back', facing: 'right', scale: 0.72, bobStyle: 'idle' },
          {
            asset: 'joko-petani-talk.png',
            x: 395,
            depth: 'front',
            facing: 'right',
            scale: 1.05,
            bobStyle: 'idle',
            speaking: true,
            speakingWindow: [0.05, 0.34],
            speakerColor: '#93d1ff',
          },
          {
            asset: 'npc-karto-konsisten.png',
            x: 720,
            depth: 'front',
            facing: 'left',
            scale: 1.0,
            bobStyle: 'idle',
            speaking: true,
            speakingWindow: [0.4, 0.94],
            speakerColor: '#ffd586',
          },
        ],
        narration:
          'Di halaman belakangnya, tergambar peta sawah desa yang dilingkari tinta merah tanpa penjelasan apa pun. Mbah Karto yang duduk di pematang hanya menunduk dan bergumam pelan: seminggu sebelum wafat, bapakmu sempat kedatangan tamu yang tak pernah terlihat lagi di desa ini.',
        bgm: 'desa_senja',
        sfx: 'npc_notice',
        zoomFrom: 1.06,
        zoomTo: 1.11,
        panFrom: 0.15,
        panTo: -0.1,
        fallbackDurationSec: 12.0,
        tailPauseSec: 0.4,
      },
      {
        id: 'ep01_04_si_mpus',
        mode: 'stage',
        sceneLabel: 'SAWAH SOLO • TAMU TAK TERDUGA',
        bgAsset: 'bg-sawah-garap.jpg',
        tint: 'pagi',
        voiceMood: 'lucu',
        actors: [
          {
            asset: 'joko-petani-cheer-v4.png',
            x: 360,
            depth: 'front',
            facing: 'right',
            scale: 1.05,
            bobStyle: 'idle',
            speaking: true,
            speakingWindow: [0.58, 0.92],
            speakerColor: '#93d1ff',
          },
          {
            asset: 'npc-mpus-kurus-v4.png',
            x: 560,
            depth: 'front',
            facing: 'left',
            scale: 0.56,
            bobStyle: 'idle',
            speaking: true,
            speakingWindow: [0.1, 0.5],
            speakerColor: '#ffd586',
          },
          { asset: 'npc-karto-konsisten.png', x: 775, depth: 'mid', facing: 'left', scale: 0.96, bobStyle: 'idle' },
        ],
        narration:
          'Suasana mendadak buyar saat seekor kucing oren kurus melompat dari tumpukan jerami dan langsung mengeong kencang di dekat kaki Joko. Bulunya kusut, wajahnya galak, tapi bukannya kabur saat diusir, kucing itu malah duduk santai seolah dialah pemilik sawah.',
        bgm: 'desa_senja',
        zoomFrom: 1.04,
        zoomTo: 1.08,
        panFrom: -0.15,
        panTo: 0.2,
        fallbackDurationSec: 11.0,
        tailPauseSec: 0.4,
      },
      {
        id: 'ep01_05_laras_spotlight',
        mode: 'spotlight',
        sceneLabel: 'SOSOK DI PEMATANG',
        voiceMood: 'romantis',
        spotlight: {
          asset: 'npc-laras-blush.png',
          name: 'LARAS',
          role: 'PEMBATIK DUSUN SEBERANG',
          tagline: 'Selalu datang saat senja mulai turun...',
          accentColor: '#fb7185',
          bgTint: '#361326',
        },
        narration:
          'Menjelang sore, angin sawah terasa lebih hangat. Dari kejauhan, tampak Laras, pembatik muda dari dusun seberang, berjalan pelan membawa bungkusan kain dengan senyum tipis yang selalu bikin Joko salah tingkah.',
        bgm: 'desa_senja',
        sfx: 'npc_notice',
        fallbackDurationSec: 8.5,
        tailPauseSec: 0.35,
      },
      {
        id: 'ep01_06_senja_laras',
        mode: 'stage',
        sceneLabel: 'PEMATANG SAWAH • SENJA',
        bgAsset: 'bg-sawah-senja.jpg',
        tint: 'senja',
        voiceMood: 'romantis',
        actors: [
          {
            asset: 'joko-petani-blush.png',
            x: 370,
            depth: 'front',
            facing: 'right',
            scale: 1.05,
            bobStyle: 'idle',
            speaking: true,
            speakingWindow: [0.68, 0.95],
            speakerColor: '#93d1ff',
          },
          { asset: 'npc-mpus.png', x: 545, depth: 'front', facing: 'right', scale: 0.52, bobStyle: 'idle' },
          {
            asset: 'npc-laras-blush.png',
            x: 730,
            depth: 'front',
            facing: 'left',
            scale: 1.04,
            bobStyle: 'idle',
            speaking: true,
            speakingWindow: [0.06, 0.62],
            speakerColor: '#ffd586',
          },
        ],
        narration:
          'Laras menyodorkan segelas teh hangat di pematang sambil melirik Joko yang masih canggung. Namun senyumnya sempat memudar sejenak saat ia teringat sesuatu yang dilihatnya di pasar siang tadi, lalu memilih menyimpannya sendiri.',
        bgm: 'desa_senja',
        zoomFrom: 1.02,
        zoomTo: 1.07,
        panFrom: -0.2,
        panTo: 0.2,
        fallbackDurationSec: 10.5,
        tailPauseSec: 0.35,
      },
      {
        id: 'ep01_07_cutscene_selendang',
        mode: 'cutscene',
        sceneLabel: 'PESAN DI UJUNG SENJA',
        cutsceneAsset: 'cs01-laras-senja.jpg',
        voiceMood: 'romantis',
        narration:
          'Sebelum pulang, Laras menyelipkan selendang batik buatannya ke tangan Joko. Ia tak banyak bicara, hanya berpesan lirih agar Joko berhati-hati besok pagi saat membawa beras ke pasar.',
        bgm: 'desa_senja',
        sfx: 'cutscene_dung',
        zoomFrom: 1.02,
        zoomTo: 1.09,
        fallbackDurationSec: 9.0,
        tailPauseSec: 0.45,
      },
      {
        id: 'ep01_08_bayangan_pasar',
        mode: 'stage',
        sceneLabel: 'PASAR SOLO • KEESOKAN PAGI',
        bgAsset: 'bg-pasar-solo-revisi.jpg',
        tint: 'pagi',
        voiceMood: 'tegang',
        actors: [
          {
            asset: 'joko-petani-shock-v4.png',
            x: 300,
            depth: 'front',
            facing: 'right',
            scale: 1.04,
            bobStyle: 'tense',
            speaking: true,
            speakingWindow: [0.68, 0.94],
            speakerColor: '#93d1ff',
          },
          { asset: 'npc-preman-2.png', x: 895, depth: 'back', facing: 'left', scale: 0.96, bobStyle: 'idle' },
          { asset: 'npc-preman-1.png', x: 810, depth: 'mid', facing: 'left', scale: 1.0, bobStyle: 'tense' },
          {
            asset: 'npc-jago-attack.png',
            x: 645,
            depth: 'front',
            facing: 'left',
            scale: 1.06,
            bobStyle: 'tense',
            speaking: true,
            speakingWindow: [0.16, 0.62],
            speakerColor: '#ffd586',
          },
          { asset: 'npc-hendra.png', x: 740, depth: 'mid', facing: 'left', scale: 1.02, bobStyle: 'idle' },
        ],
        narration:
          'Keesokan paginya, firasat Laras terbukti. Baru saja karung beras Joko diturunkan di Pasar Solo, beberapa pria bertubuh tegap langsung menghadang lapaknya dengan suara keras. Di kejauhan, seseorang hanya berdiri diam mengamati dari balik keramaian.',
        bgm: 'intrik_politik',
        sfx: 'cutscene_dung',
        zoomFrom: 1.04,
        zoomTo: 1.1,
        panFrom: 0.25,
        panTo: -0.2,
        fallbackDurationSec: 11.0,
        tailPauseSec: 0.4,
      },
      {
        id: 'ep01_09_dilema_warga',
        mode: 'cutscene',
        sceneLabel: 'TERKEPUNG DI PASAR',
        cutsceneAsset: 'cs20-warga-tertekan.jpg',
        voiceMood: 'marah',
        narration:
          'Para pedagang lain langsung menunduk, tak seorang pun berani ikut campur. Tangan Joko mengepal erat di samping karung beras. Detik ini juga, ia harus memilih: mengalah demi keselamatan, atau melawan di depan seluruh pasar.',
        bgm: 'intrik_politik',
        zoomFrom: 1.03,
        zoomTo: 1.1,
        fallbackDurationSec: 10.5,
        tailPauseSec: 0.45,
      },
      {
        id: 'ep01_10_cliffhanger',
        mode: 'cliffhanger',
        sceneLabel: 'PILIHAN PART 01',
        bgAsset: 'bg-pasar-solo-revisi.jpg',
        tint: 'malam',
        voiceMood: 'epik',
        cliffhanger: {
          headline: 'DETIK INI DI PASAR SOLO, JOKO HARUS APA?',
          leftTag: 'HADAPI DI TEMPAT',
          leftLabel: 'Tolak menyerah & pertahankan beras di depan seluruh pasar!',
          rightTag: 'MUNDUR & CARI TAHU',
          rightLabel: 'Tahan emosi & diam-diam cari tahu siapa sosok di belakang mereka!',
          ctaLine: 'KOMEN "1" ATAU "2" UNTUK PART 2! • MAIN LANGSUNG DI TIKTOK LIVE!',
        },
        narration:
          'Sekarang pilihan ada di tangan kalian! Pilih satu, hadapi mereka langsung dan pertahankan beras di depan seluruh pasar. Atau pilih dua, tahan emosi dan diam-diam cari tahu siapa sosok yang berdiri di belakang mereka. Tulis angka satu atau dua di kolom komentar, suara terbanyak menentukan Part dua! Mau ikut menentukan nasib Joko secara langsung? Gabung di TikTok LIVE kami!',
        bgm: 'epik_istana',
        sfx: 'card_swipe',
        fallbackDurationSec: 16.0,
        tailPauseSec: 1.6,
      },
    ],
  },
};
