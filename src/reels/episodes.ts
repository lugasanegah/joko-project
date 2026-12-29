import type { BgmTrack } from '../audio/SoundEngine';

export type ReelsVisualMode = 'title' | 'stage' | 'spotlight' | 'cutscene' | 'cliffhanger';

export interface ReelsActorSpec {
  /** Filename inside /assets/hd-pixel/ (e.g. 'joko-petani-plant.png') */
  asset: string;
  /** X position on 1080-wide canvas */
  x: number;
  depth: 'back' | 'mid' | 'front';
  facing?: 'left' | 'right';
  scale?: number;
  bobStyle?: 'idle' | 'talk' | 'cheer' | 'tense';
}

export interface ReelsBeat {
  id: string;
  mode: ReelsVisualMode;
  /** Spoken Indonesian narration read by the Narrator dubber */
  narration: string;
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
        narration:
          'Dari sepetak sawah kecil di lereng Gunung Lawu... bagaimana mungkin seorang petani biasa dari Solo suatu hari bisa mengguncang Istana Merdeka?',
        bgm: 'desa_senja',
        zoomFrom: 1.02,
        zoomTo: 1.1,
        fallbackDurationSec: 8.5,
        tailPauseSec: 0.45,
      },
      {
        id: 'ep01_02_warisan',
        mode: 'stage',
        sceneLabel: 'SAWAH SOLO • PAGI HARI',
        bgAsset: 'bg-sawah-garap.jpg',
        tint: 'pagi',
        actors: [
          { asset: 'prop-karung-beras.png', x: 185, depth: 'back', facing: 'right', scale: 0.72, bobStyle: 'idle' },
          { asset: 'joko-petani-plant.png', x: 380, depth: 'front', facing: 'right', scale: 1.05, bobStyle: 'talk' },
          { asset: 'npc-karto-konsisten.png', x: 735, depth: 'front', facing: 'left', scale: 1.0, bobStyle: 'idle' },
        ],
        narration:
          'Kisah ini bermula tujuh hari setelah kepergian bapaknya. Di gubuk tua pinggir sawah, Joko menemukan sebuah buku catatan lusuh peninggalan almarhum.',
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
        sceneLabel: 'RAHASIA BUKU BAPAK',
        bgAsset: 'bg-sawah-garap.jpg',
        tint: 'pagi',
        actors: [
          { asset: 'prop-karung-beras.png', x: 185, depth: 'back', facing: 'right', scale: 0.72, bobStyle: 'idle' },
          { asset: 'joko-petani-talk.png', x: 395, depth: 'front', facing: 'right', scale: 1.05, bobStyle: 'talk' },
          { asset: 'npc-karto-konsisten.png', x: 720, depth: 'front', facing: 'left', scale: 1.0, bobStyle: 'talk' },
        ],
        narration:
          'Di halaman belakangnya tergambar peta sawah desa yang dilingkari tinta merah, bertuliskan Jalur Lumbung Nasional. Mbah Karto berbisik pelan — bapak Joko meninggal tepat seminggu setelah menolak menjual tanah itu kepada orang Jakarta.',
        bgm: 'desa_senja',
        sfx: 'npc_notice',
        zoomFrom: 1.06,
        zoomTo: 1.11,
        panFrom: 0.15,
        panTo: -0.1,
        fallbackDurationSec: 12.5,
        tailPauseSec: 0.4,
      },
      {
        id: 'ep01_04_si_mpus',
        mode: 'stage',
        sceneLabel: 'SAWAH SOLO • TAMU TAK TERDUGA',
        bgAsset: 'bg-sawah-garap.jpg',
        tint: 'pagi',
        actors: [
          { asset: 'joko-petani-cheer-v4.png', x: 360, depth: 'front', facing: 'right', scale: 1.05, bobStyle: 'cheer' },
          { asset: 'npc-mpus-kurus-v4.png', x: 560, depth: 'front', facing: 'left', scale: 0.56, bobStyle: 'cheer' },
          { asset: 'npc-karto-konsisten.png', x: 775, depth: 'mid', facing: 'left', scale: 0.96, bobStyle: 'idle' },
        ],
        narration:
          'Di tengah sunyi pagi, seekor kucing oren kurus tiba-tiba melompat dari tumpukan jerami dan mendekati kaki Joko. Mbah Karto tersenyum — siapa yang merawat Si Mpus, konon hidupnya akan terseret takdir yang tak biasa.',
        bgm: 'desa_senja',
        zoomFrom: 1.04,
        zoomTo: 1.08,
        panFrom: -0.15,
        panTo: 0.2,
        fallbackDurationSec: 11.5,
        tailPauseSec: 0.4,
      },
      {
        id: 'ep01_05_laras_spotlight',
        mode: 'spotlight',
        sceneLabel: 'PERKENALAN TOKOH',
        spotlight: {
          asset: 'npc-laras-blush.png',
          name: 'LARAS',
          role: 'PEMBATIK MUDA DESA SOLO',
          tagline: 'Janji Setia di Balik Selendang Batik Parang',
          accentColor: '#fb7185',
          bgTint: '#361326',
        },
        narration:
          'Menjelang senja, datanglah Laras — pembatik muda paling tulus di lembah Solo, sekaligus satu-satunya orang yang selalu menguatkan langkah Joko.',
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
        actors: [
          { asset: 'joko-petani-blush.png', x: 370, depth: 'front', facing: 'right', scale: 1.05, bobStyle: 'idle' },
          { asset: 'npc-mpus.png', x: 545, depth: 'front', facing: 'right', scale: 0.52, bobStyle: 'idle' },
          { asset: 'npc-laras-blush.png', x: 730, depth: 'front', facing: 'left', scale: 1.04, bobStyle: 'talk' },
        ],
        narration:
          'Sambil membawakan teh hangat dan selendang batik buatannya sendiri, Laras membawa kabar yang membuat dada Joko berdegup kencang. Di pasar tadi, seorang bos besar dari Jakarta dikabarkan siap memborong seluruh tanah petani di desa ini.',
        bgm: 'desa_senja',
        zoomFrom: 1.02,
        zoomTo: 1.07,
        panFrom: -0.2,
        panTo: 0.2,
        fallbackDurationSec: 12.5,
        tailPauseSec: 0.35,
      },
      {
        id: 'ep01_07_cutscene_selendang',
        mode: 'cutscene',
        sceneLabel: 'JANJI SENJA SOLO',
        cutsceneAsset: 'cs01-laras-senja.jpg',
        narration:
          'Laras menitipkan selendang batiknya ke tangan Joko. Ia hanya meminta satu hal: sejauh apa pun Joko melangkah nanti, jangan pernah lupa jalan pulang ke tanah Solo.',
        bgm: 'desa_senja',
        sfx: 'cutscene_dung',
        zoomFrom: 1.02,
        zoomTo: 1.09,
        fallbackDurationSec: 9.5,
        tailPauseSec: 0.5,
      },
      {
        id: 'ep01_08_bayangan_pasar',
        mode: 'stage',
        sceneLabel: 'BAYANGAN DI PASAR SOLO • MALAM',
        bgAsset: 'bg-pasar-solo-revisi.jpg',
        tint: 'malam',
        actors: [
          { asset: 'joko-petani-shock-v4.png', x: 300, depth: 'front', facing: 'right', scale: 1.04, bobStyle: 'tense' },
          { asset: 'npc-preman-2.png', x: 895, depth: 'back', facing: 'left', scale: 0.96, bobStyle: 'idle' },
          { asset: 'npc-preman-1.png', x: 810, depth: 'mid', facing: 'left', scale: 1.0, bobStyle: 'tense' },
          { asset: 'npc-jago-attack.png', x: 645, depth: 'front', facing: 'left', scale: 1.06, bobStyle: 'tense' },
          { asset: 'npc-hendra.png', x: 740, depth: 'mid', facing: 'left', scale: 1.02, bobStyle: 'idle' },
        ],
        narration:
          'Namun bayangan gelap sudah menunggu esok pagi. Hasil panen pertama Joko harus menembus Pasar Solo — tempat para preman dan kaki tangan mafia pangan telah bersiap menindas petani kecil.',
        bgm: 'intrik_politik',
        sfx: 'cutscene_dung',
        zoomFrom: 1.04,
        zoomTo: 1.1,
        panFrom: 0.25,
        panTo: -0.2,
        fallbackDurationSec: 10.5,
        tailPauseSec: 0.4,
      },
      {
        id: 'ep01_09_dilema_warga',
        mode: 'cutscene',
        sceneLabel: 'PERSIMPANGAN TAKDIR',
        cutsceneAsset: 'cs20-warga-tertekan.jpg',
        narration:
          'Di satu sisi, warga desa berharap Joko tetap bertahan menjaga sawah dan melindungi Laras. Namun selama ia hanya menjadi petani kecil tanpa kuasa, orang-orang kuat itu akan terus menginjak leher mereka.',
        bgm: 'intrik_politik',
        zoomFrom: 1.03,
        zoomTo: 1.1,
        fallbackDurationSec: 11.0,
        tailPauseSec: 0.45,
      },
      {
        id: 'ep01_10_cliffhanger',
        mode: 'cliffhanger',
        sceneLabel: 'PILIHAN TAKDIR • PART 01',
        bgAsset: 'bg-sawah-senja.jpg',
        tint: 'malam',
        cliffhanger: {
          headline: 'MENURUT KALIAN, JOKO HARUS PILIH YANG MANA?',
          leftTag: 'BERTAHAN DI SOLO',
          leftLabel: 'Lindungi sawah desa, Laras, & bangun koperasi petani!',
          rightTag: 'KEJAR KUASA KE KOTA',
          rightLabel: 'Masuk dunia bisnis & politik agar tak lagi ditindas!',
          ctaLine: 'KOMEN "1" ATAU "2" UNTUK PART 2! • MAIN LANGSUNG DI TIKTOK LIVE!',
        },
        narration:
          'Sekarang, nasib Joko ada di tangan kalian. Pilih satu, bertahan menjaga sawah dan melindungi Laras bersama warga desa. Atau pilih dua, kejar modal dan kekuasaan ke kota agar tak lagi ditindas. Tulis angka satu atau dua di kolom komentar — suara terbanyak menentukan Part dua! Mau main bareng secara langsung? Ikuti TikTok LIVE kami!',
        bgm: 'epik_istana',
        sfx: 'card_swipe',
        fallbackDurationSec: 17.0,
        tailPauseSec: 1.8,
      },
    ],
  },
};
