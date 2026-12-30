import { backgroundFor, heroFile, MARKET_ATTACK, npcFile, portraitFor, V5_FILES } from './storyAssets';
import { STAT_KEYS } from '../story/impact';
import { ENDINGS } from '../story/endings';
import { SoundEngine, type BgmTrack } from '../audio/SoundEngine';
import { StoryManager, type CinemaMode } from '../story/StoryManager';
import {
  KEY_OBJECTS,
  type ActorSpriteId,
  type CutsceneId,
  type HeroPose,
  type KeyObjectId,
  type LocationId,
  type NpcId,
  type SceneActor,
  type StoryChoice,
  type TimeOfDay,
} from '../story/types';
import type { ChatEventPayload, GiftEventPayload, LikeEventPayload } from '../types';

export interface RecordedAudioEvent {
  t: number;
  type: 'bgm' | 'sfx' | 'blip';
  value: string;
}

export type { HeroPose };

// The web buttons use the same bounds as the two stationary cards on the canvas.
export const WEB_CHOICE_LAYOUT = [
  { side: 'left', x: 68, y: 684, w: 438, h: 644 },
  { side: 'right', x: 574, y: 684, w: 438, h: 644 },
] as const;

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  color: string;
  depth: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface FloatingBanner {
  text: string;
  subtext: string;
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
}

interface GiftAlert {
  text: string;
  isMega: boolean;
  life: number;
}

const LOCATION_LABELS: Record<LocationId, string> = {
  solo_sawah: 'SAWAH SOLO',
  sawah_garap: 'SAWAH LERENG LAWU',
  sawah_senja: 'PEMATANG SAWAH SOLO',
  kampung_tetangga: 'KAMPUNG SOLO',
  pasar_solo: 'PASAR SOLO',
  gudang_gabah: 'GUDANG GABAH SOLO',
  sekolah_desa: 'SEKOLAH DESA',
  kantor_pemda: 'PEMDA SOLO',
  ruang_slamet: 'RUANG PAK SLAMET',
  ruang_pelantikan: 'RUANG PELANTIKAN',
  studio_debat: 'STUDIO DEBAT NASIONAL',
  kota_bisnis: 'JAKARTA BISNIS',
  ruang_vip_hotel: 'RUANG VIP HOTEL',
  kantor_panggilan: 'KANTOR RAPAT JAKARTA',
  kantor_kpk: 'KANTOR KPK',
  posko_warga: 'POSKO WARGA',
  dunia_maya: 'LINIMASA PENONTON',
  alun_alun_demo: 'ALUN-ALUN DEMO',
  gedung_parlemen: 'PARLEMEN / TV',
  ruang_sidang_dpr: 'SIDANG DPR / KPK',
  ruang_ktt_global: 'AULA KTT GLOBAL',
  istana_merdeka: 'ISTANA MERDEKA',
};

const CUTSCENE_FILES: Record<CutsceneId, string> = {
  cs01_laras_senja: 'cs01-laras-senja.jpg',
  cs02_betrayal_darmo: 'cutscene-betrayal.jpg',
  cs03_preman_pasar: 'cs03-preman-pasar.jpg',
  cs03b_luka_joko: 'cs03b-luka-joko-revisi.jpg',
  cs04_nikah_laras: 'cs04-nikah-laras.jpg',
  cs05_hadiah_dika: 'cs05-hadiah-dika.jpg',
  cs06_deal_hendra: 'cs06-deal-hendra.jpg',
  cs07_tragedi_laras: 'v5/cs07-tragedi-laras.jpg',
  cs07b_laras_selamat: 'cs07b-laras-selamat.jpg',
  cs08_joko_bangkit: 'v5/cs08-joko-bangkit.jpg',
  cs08b_sumpah_rakyat: 'cs08b-sumpah-revisi.jpg',
  cs09_skandal_kpk: 'cs09-skandal-kpk.jpg',
  cs10_debat_nasional: 'cs10-debat-nasional.jpg',
  cs11_kudeta_malam: 'cs11-kudeta-malam.jpg',
  cs12_ending_epic: 'cs12-ending-epic.jpg',
  cs13_demo_mahasiswa: 'cs13-demo-mahasiswa.jpg',
  cs14_sidang_dpr: 'cs14-sidang-dpr.jpg',
  cs15_penyidik_kpk: 'cs15-penyidik-kpk.jpg',
  cs16_warga_nonton_tv: 'cs16-warga-nonton-tv.jpg',
  cs17_diplomasi_global: 'cs17-diplomasi-global.jpg',
  cs18_pelantikan: 'cs18-pelantikan.jpg',
  cs19_retno: 'cs19-retno.jpg',
  cs20_warga_tertekan: 'cs20-warga-tertekan.jpg',
  cs21_gudang: 'cs21-gudang.jpg',
  cs22_netizen: 'cs22-netizen.jpg',
  cs23_ratih: 'cs23-ratih.jpg',
  cs24_debat: 'cs24-debat.jpg',
  cs25_rapat_kios: 'v5/cs25-rapat-kios.jpg',
  cs26_keluarga_saksi: 'v5/cs26-keluarga-saksi.jpg',
  cs27_dua_tawaran: 'v5/cs27-dua-tawaran.jpg',
  cs15b_buku_kas: 'v5/cs15b-buku-kas.jpg',
};

const FULL_FRAME_CUTSCENES = new Set<CutsceneId>([
  'cs05_hadiah_dika', 'cs07_tragedi_laras', 'cs08_joko_bangkit', 'cs13_demo_mahasiswa', 'cs15b_buku_kas',
  'cs03b_luka_joko',
  'cs07b_laras_selamat',
  'cs08b_sumpah_rakyat',
  'cs14_sidang_dpr',
  'cs15_penyidik_kpk',
  'cs17_diplomasi_global',
]);

const ITEM_INTRO_TEXT: Record<KeyObjectId, string> = {
  buku_bapak: 'Buku timbang dan catatan kecil yang disimpan Bapak di lumbung.',
  sertifikat_sawah: 'Surat yang mencatat kepemilikan sawah keluarga Joko di kaki Lawu.',
  kalung_mpus: 'Lonceng kecil dari laci Mbah Karto. Joko menyimpannya sampai Oyen betah.',
  selendang_laras: 'Batik buatan Laras, dibawa ke pematang bersama teh hangat.',
  flashdisk_bukti: 'Salinan percakapan di ruang Pak Slamet yang disimpan Joko dan Sari.',
  kunci_sepeda_dika: 'Kenang-kenangan dari hari Dika menerima sepeda setelah lomba.',
  lencana_jago: 'Tanda yang diberikan Bang Sura kepada Joko.',
  pin_garuda: 'Pin yang diterima Joko pada hari pelantikannya.',
};

const LOCATION_BG_FILES: Partial<Record<LocationId, string>> = {
  sawah_garap: 'bg-sawah-garap.jpg',
  sawah_senja: 'bg-sawah-senja.jpg',
  kampung_tetangga: 'bg-kampung-tetangga.jpg',
  pasar_solo: 'bg-pasar-solo-revisi.jpg',
  gudang_gabah: 'bg-gudang-gabah-malam.jpg',
  sekolah_desa: 'bg-sekolah-desa-revisi.jpg',
  kantor_pemda: 'bg-kantor-pemda.jpg',
  ruang_slamet: 'bg-ruang-slamet.jpg',
  ruang_pelantikan: 'bg-pelantikan-presiden.jpg',
  kota_bisnis: 'bg-kota-bisnis.jpg',
  ruang_vip_hotel: 'bg-ruang-vip-hotel.jpg',
  kantor_panggilan: 'bg-kantor-panggilan.jpg',
  kantor_kpk: 'bg-kantor-kpk.jpg',
  posko_warga: 'bg-posko-warga.jpg',
  alun_alun_demo: 'bg-alun-alun-demo.jpg',
  gedung_parlemen: 'bg-gedung-parlemen.jpg',
  ruang_sidang_dpr: 'bg-ruang-sidang-dpr.jpg',
  ruang_ktt_global: 'bg-ruang-ktt-global.jpg',
  istana_merdeka: 'bg-istana-merdeka.jpg',
};

const LOCATION_BG_FALLBACKS: Partial<Record<LocationId, LocationId>> = {
  ruang_slamet: 'kantor_pemda',
  ruang_pelantikan: 'ruang_sidang_dpr',
  studio_debat: 'ruang_sidang_dpr',
  ruang_vip_hotel: 'kota_bisnis',
  alun_alun_demo: 'kantor_pemda',
  ruang_sidang_dpr: 'gedung_parlemen',
  ruang_ktt_global: 'istana_merdeka',
};

const V2_EXTRA_SPRITES: Record<string, string> = {
  'npc-karto_solo': 'npc-karto-konsisten.png',
  'npc-slamet_shock': 'npc-slamet-shock.png',
  'npc-karung_beras': 'prop-karung-beras.png',
  'npc-mpus': 'npc-mpus.png',
  'npc-mpus_happy': 'npc-mpus-happy.png',
  'npc-laras_blush': 'npc-laras-blush.png',
  'npc-laras_happy': 'npc-laras-happy.png',
  'npc-laras_worried': 'npc-laras-worried.png',
  'npc-laras_listen': 'npc-laras-listen.png',
  'npc-jago_attack': 'npc-jago-attack.png',
  'npc-preman_1': 'npc-preman-1.png',
  'npc-preman_2': 'npc-preman-2.png',
  'npc-warga_1': 'npc-warga-1.png',
  'npc-warga_2': 'npc-warga-2.png',
  'npc-warga_3': 'npc-warga-3.png',
  'npc-anak_sekolah_1': 'npc-anak-sekolah-1.png',
  'npc-anak_sekolah_2': 'npc-anak-sekolah-2.png',
  'npc-mahasiswa_1': 'npc-mahasiswa-1.png',
  'npc-mahasiswa_2': 'npc-mahasiswa-2.png',
  'npc-penyidik': 'npc-penyidik.png',
  'npc-politisi': 'npc-politisi.png',
  'npc-pengawal': 'npc-pengawal.png',
  'joko-angry': 'joko-angry.png',
  'joko-hurt': 'joko-hurt.png',
  'joko-fallen': 'joko-fallen.png',
  'joko-petani-talk': 'joko-petani-talk.png',
  'joko-petani-plant': 'joko-petani-plant.png',
  'joko-petani-harvest': 'joko-petani-harvest.png',
  'joko-petani-blush': 'joko-petani-blush.png',
  'joko-pejabat-phone': 'joko-pejabat-phone-v4.png',
  'joko-pejabat-document': 'joko-pejabat-document-v4.png',
  'joko-pejabat-angry': 'joko-pejabat-angry-v4.png',
  'joko-pejabat-concerned': 'joko-pejabat-concerned-v4.png',
  'joko-petani-idle': 'joko-petani-idle-v4.png',
  'joko-petani-shock': 'joko-petani-shock-v4.png',
  'joko-petani-walk': 'joko-petani-walk-v4.png',
  'joko-petani-cheer': 'joko-petani-cheer-v4.png',
  'joko-presiden-diplomacy': 'joko-presiden-diplomacy.png',
  'npc-mpus_sneak': 'npc-mpus-sneak.png',
  'npc-mpus_lean': 'npc-mpus-kurus-v4.png',
  'npc-darmi_kentongan': 'npc-darmi-kentongan.png',
  'npc-mahasiswa_flag': 'npc-mahasiswa-flag.png',
  'npc-preman_siluet': 'npc-preman-siluet.png',
  'npc-jago-walk': 'npc-jago-walk.png',
  'npc-hendra-walk': 'npc-hendra-walk.png',
  'npc-sari-walk': 'npc-sari-walk.png',
  'npc-slamet-walk': 'npc-slamet-walk.png',
  'npc-raka-walk': 'npc-raka-walk.png',
};

const STAGE_X = 28;
const STAGE_Y = 264;
const STAGE_W = 1024;
const STAGE_H = 686;
const GROUND_Y: Record<'back' | 'mid' | 'front', number> = {
  back: 842,
  mid: 880,
  front: 922,
};
const DEPTH_SCALE: Record<'back' | 'mid' | 'front', number> = {
  back: 0.74,
  mid: 0.86,
  front: 1.0,
};

const CAREER_LABELS: Record<string, string> = {
  petani: 'PETANI SOLO',
  pengusaha: 'PENGUSAHA BERAS',
  pejabat: 'PEJABAT SOLO',
  presiden: 'PRESIDEN RI',
  tangan_besi: 'TANGAN BESI',
  chaotic: 'TOKOH VIRAL',
};

export class GameEngine {
  public readonly story: StoryManager;
  public readonly sound: SoundEngine;

  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;

  private showSafeZone = false;
  private heroPose: HeroPose = 'idle';
  private poseTimer = 0;
  private heroX = 410;
  private heroTargetX = 410;
  private heroFacingLeft = false;

  private parallaxX = 0;
  private readonly actorEntrances = new Map<ActorSpriteId, number>();
  private targetParallaxX = 0;
  private flashAlpha = 0;
  private shakeTime = 0;
  private shakeIntensity = 0;
  private typewriterChars = 0;
  private lastBlipChar = 0;
  private lastUrgentSec = -1;

  private giftAlert: GiftAlert | null = null;
  private activeToast = 'Ketik "1" atau "2" di chat (+1 poin) • 1 Koin Gift = +1 Poin!';
  private activeToastTimer = 6;

  private images: Record<string, HTMLImageElement> = {};
  private leaves: LeafParticle[] = [];
  private rain: RainDrop[] = [];
  private banners: FloatingBanner[] = [];

  private onStateRenderHook?: () => void;
  private lastBgmTrack: BgmTrack | null = null;
  public audioEvents: RecordedAudioEvent[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    onStateRenderHook?: () => void,
    cinemaMode: CinemaMode = 'none',
    manualChoices = false,
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Tidak dapat menginisialisasi Canvas 2D context.');
    }
    this.ctx = context;
    this.onStateRenderHook = onStateRenderHook;
    this.sound = new SoundEngine();

    this.story = new StoryManager(
      {
        onPhaseChange: (phase) => {
          this.flashAlpha = phase === 'cutscene' || phase === 'ending' ? 0.65 : phase === 'title' || phase === 'transition' ? 0 : 0.22;
          if (phase === 'title') {
            this.recordAudio('bgm', 'desa_senja');
            this.sound.setTrack('desa_senja');
          } else if (phase === 'transition' || phase === 'char_intro' || phase === 'item_intro') {
            this.typewriterChars = 0;
            this.lastBlipChar = 0;
            this.sound.playNpcNotice();
            this.recordAudio('sfx', 'npc_notice');
            this.syncBgmToStory();
          } else if (phase === 'cutscene') {
            this.typewriterChars = 0;
            this.lastBlipChar = 0;
            this.shakeTime = 0.32;
            this.shakeIntensity = 12;
            this.sound.playPlotTwistDung();
            this.recordAudio('sfx', 'cutscene_dung');
          } else if (phase === 'scene_intro' || phase === 'scene_aftermath') {
            this.syncBgmToStory();
          } else if (phase === 'voting') {
            this.lastUrgentSec = -1;
            this.sound.playCardSwipe();
            this.recordAudio('sfx', 'card_swipe');
            this.syncBgmToStory();
          } else if (phase === 'ending') {
            const isGood =
              this.story.activeEnding?.category === 'rahasia' ||
              this.story.activeEnding?.rarity === 'epic';
            this.sound.playEndingFanfare(Boolean(isGood));
            this.recordAudio('sfx', isGood ? 'ending_good' : 'ending_bad');
          }
          this.onStateRenderHook?.();
        },
        onDialogueBeat: (beat) => {
          this.typewriterChars = 0;
          this.lastBlipChar = 0;
          if (beat.heroPose) {
            this.setHeroPose(beat.heroPose, 3.5);
          }
          if (beat.isWhisper) {
            this.sound.playNpcNotice();
            this.recordAudio('sfx', 'npc_notice');
          }
          this.onStateRenderHook?.();
        },
        onCardChanged: (card) => {
          if (card.isPlotTwist) {
            this.setHeroPose('shock', 2.0);
            this.sound.playPlotTwistDung();
            this.recordAudio('sfx', 'cutscene_dung');
          }
          this.onStateRenderHook?.();
        },
        onVoteUpdated: (side, pointsAdded, user, isGift, giftName) => {
          this.heroTargetX = side === 'left' ? 350 : 620;
          if (isGift) {
            this.sound.playGift(pointsAdded);
            const isMega = pointsAdded >= 100;
            const labelSide = side === 'left' ? 'PILIHAN 1' : 'PILIHAN 2';
            this.giftAlert = {
              text: `${(giftName ?? 'GIFT').toUpperCase()}! @${user} +${pointsAdded.toLocaleString('id-ID')} POIN -> ${labelSide}!`,
              isMega,
              life: isMega ? 4.2 : 2.6,
            };
            if (isMega) {
              this.shakeTime = 0.45;
              this.shakeIntensity = 18;
              this.flashAlpha = 0.55;
              this.setHeroPose('cheer', 2.2);
            } else {
              this.setHeroPose('cheer', 1.1);
            }
          } else {
            this.sound.playVoteTick(side);
          }
          this.spawnBanner(
            isGift ? `+${pointsAdded.toLocaleString('id-ID')} POIN!` : `+1 (${side === 'left' ? '1' : '2'})`,
            `@${user}`,
            side === 'left' ? '#ffd166' : '#7dd3fc',
            side === 'left' ? 300 : 780,
            1220,
          );
        },
        onChoiceResolved: (_side, choice) => {
          this.setHeroPose(choice.heroPoseAfter, 2.8);
          const delta = this.story.lastImpact!.delta;
          const net = delta.uang + delta.rakyat + delta.kuasa - delta.chaos;
          this.sound.playStatDelta(net >= 0);
          this.recordAudio('sfx', net >= 0 ? 'stat_up' : 'stat_down');
          this.onStateRenderHook?.();
        },
        onNpcToast: (note) => {
          this.activeToast = note;
          this.activeToastTimer = this.story.cinemaMode !== 'none' ? 3.2 : 5.5;
          this.sound.playNpcNotice();
          this.recordAudio('sfx', 'npc_notice');
          this.onStateRenderHook?.();
        },
        onEndingReached: () => {
          this.onStateRenderHook?.();
        },
      },
      cinemaMode,
      manualChoices,
    );

    if (cinemaMode !== 'none') {
      this.activeToast = '';
      this.activeToastTimer = 0;
    } else {
      this.syncBgmToStory();
    }

    this.loadAssets();
    this.initAmbientEffects();
  }

  private recordAudio(type: RecordedAudioEvent['type'], value: string): void {
    this.audioEvents.push({
      t: Number(this.elapsed.toFixed(3)),
      type,
      value,
    });
  }

  public areAssetsLoaded(): boolean {
    const imgs = Object.values(this.images);
    if (imgs.length === 0) return false;
    return imgs.every((img) => img.complete);
  }

  public stepFixed(dt: number): void {
    this.elapsed += dt;
    this.update(dt);
    this.render();
  }

  public getElapsed(): number {
    return this.elapsed;
  }

  private loadAssets(): void {
    const manifest: Record<string, string> = {
      layerFarSky: '/assets/hd-pixel/layer-far-sky.jpg',
      layerMidVillage: '/assets/hd-pixel/layer-mid-village.png',
      layerForeground: '/assets/hd-pixel/layer-foreground.png',
      layerFarmForeground: '/assets/hd-pixel/layer-sawah-depan.png',
      'npc-karto-previous': '/assets/hd-pixel/npc-karto-solo.png',
      'joko-old-phone': '/assets/hd-pixel/joko-pejabat-phone.png',
      'joko-old-document': '/assets/hd-pixel/joko-pejabat-document.png',
      cutsceneBetrayal: '/assets/hd-pixel/cutscene-betrayal.jpg',
      bagasIdle: '/assets/hd-pixel/bagas-idle.png',
      bagasWalk: '/assets/hd-pixel/bagas-walk.png',
      bagasCheer: '/assets/hd-pixel/bagas-cheer.png',
      bagasShock: '/assets/hd-pixel/bagas-shock.png',
    };

    for (const career of ['pengusaha', 'pejabat', 'presiden', 'tangan-besi']) {
      for (const pose of ['idle', 'walk', 'cheer', 'shock']) {
        manifest[`joko-${career}-${pose}`] = `/assets/hd-pixel/joko-${career}-${pose}.png`;
      }
    }

    const npcIds: NpcId[] = [
      'laras', 'darmo', 'hendra', 'sari', 'retno', 'karto', 'jago',
      'slamet', 'darmi', 'dika', 'raka', 'ratih', 'netizen', 'trump', 'xi', 'putin',
    ];
    for (const id of npcIds) {
      manifest[`npc-${id}`] = `/assets/hd-pixel/npc-${id}.png`;
    }

    for (const [locId, fname] of Object.entries(LOCATION_BG_FILES)) {
      manifest[`bg-${locId}`] = `/assets/hd-pixel/${fname}`;
    }

    for (const [csId, fname] of Object.entries(CUTSCENE_FILES)) {
      manifest[`cs-${csId}`] = `/assets/hd-pixel/${fname}`;
    }

    for (const itemId of Object.keys(KEY_OBJECTS)) {
      manifest[`item-${itemId}`] = `/assets/hd-pixel/item-${itemId}.png`;
    }

    for (const [key, fname] of Object.entries(V2_EXTRA_SPRITES)) {
      manifest[key] = `/assets/hd-pixel/${fname}`;
    }

    // Auto-discover optional custom Pixel Tarot Card Backs (#28), Bonus Cover Art, & active ending illustrations!
    manifest.tarotBackLeft = '/assets/hd-pixel/tarot-back-left.png';
    manifest.tarotBackRight = '/assets/hd-pixel/tarot-back-right.png';
    manifest.coverFamilyEnding = '/assets/hd-pixel/cover-family-ending.jpg';
    manifest.coverTitle = '/assets/hd-pixel/cover-title.jpg';
    for (const { number: i } of ENDINGS) {
      const num = String(i).padStart(2, '0');
      const version = [3, 7, 13, 22, 25, 26].includes(i) ? 'v5/' : '';
      manifest[`ending-${num}`] = `/assets/hd-pixel/${version}ending-${num}.jpg`;
    }

    const mapped = new Set(Object.values(manifest));
    for (const file of V5_FILES) {
      const src = '/assets/hd-pixel/v5/' + file;
      if (!mapped.has(src)) manifest[file] = src;
    }

    for (const [key, src] of Object.entries(manifest)) {
      const img = new Image();
      if (src.includes('/v5/')) img.fetchPriority = 'low';
      img.src = src;
      this.images[key] = img;
    }
  }

  private getReadyImage(key: string): HTMLImageElement | null {
    const img = this.images[key];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  private getHeroSprite(pose: HeroPose): HTMLImageElement | null {
    const state = this.story.state;
    let career = state.career;
    if (career === 'pejabat' && !state.flags.bupatiElected) career = 'petani';
    if (career === 'presiden' && !state.flags.presidentInaugurated && this.stageLocation !== 'ruang_pelantikan') {
      career = pose === 'diplomacy' ? 'pengusaha' : state.flags.bupatiElected ? 'pejabat' : 'pengusaha';
    }
    if (career === 'pejabat' && this.stageLocation === 'ruang_sidang_dpr') career = 'pengusaha';
    const variant = heroFile(career, pose, state.section, this.story.currentCard.id, state.history.includes(MARKET_ATTACK));
    if (variant) return this.getReadyImage(variant);
    if (career === 'petani' && pose === 'idle' && this.story.currentDialogueBeat?.speakerId === 'joko') {
      const talk = this.getReadyImage('joko-petani-talk');
      if (talk) return talk;
    }
    const bespoke = this.getReadyImage(`joko-${career}-${pose}`);
    if (bespoke) return bespoke;
    if (career === 'pejabat' && (pose === 'phone' || pose === 'document')) {
      return this.getReadyImage(`joko-old-${pose}`) ?? this.getReadyImage('joko-pejabat-idle');
    }
    if (career === 'petani' && (pose === 'hurt' || pose === 'fallen')) {
      const actionImg = this.getReadyImage(`joko-${pose}`);
      if (actionImg) return actionImg;
    }
    const basePose = pose === 'angry' || pose === 'hurt' || pose === 'fallen'
      ? 'shock'
      : pose === 'walk' || pose === 'cheer' || pose === 'shock' ? pose : 'idle';

    const careerKey =
      career === 'tangan_besi'
        ? 'tangan-besi'
        : career === 'petani' || career === 'pengusaha' || career === 'pejabat' || career === 'presiden'
          ? career
          : null;
    if (careerKey) {
      const evolved = this.getReadyImage(`joko-${careerKey}-${basePose}`);
      if (evolved) return evolved;
    }
    const fallbackKey =
      basePose === 'walk'
        ? 'bagasWalk'
        : basePose === 'cheer'
          ? 'bagasCheer'
          : basePose === 'shock'
            ? 'bagasShock'
            : 'bagasIdle';
    return this.getReadyImage(fallbackKey);
  }

  private getActorSprite(spriteId: ActorSpriteId): HTMLImageElement | null {
    if (spriteId === 'karto' || spriteId === 'karto_solo') {
      return this.getReadyImage('npc-karto_solo') ?? this.getReadyImage('npc-karto-previous');
    }
    const direct = this.getReadyImage(`npc-${spriteId}`);
    if (direct) return direct;
    if (spriteId === 'mpus_lean') return this.getReadyImage('npc-mpus_sneak');
    if (spriteId === 'slamet_shock') return this.getReadyImage('npc-slamet');
    if (spriteId === 'laras_blush' || spriteId === 'laras_happy' || spriteId === 'laras_worried' || spriteId === 'laras_listen') {
      return this.getReadyImage('npc-laras');
    }
    if (spriteId === 'jago_attack' || spriteId === 'preman_1' || spriteId === 'preman_2') {
      return this.getReadyImage('npc-jago');
    }
    if (spriteId === 'warga_1' || spriteId === 'warga_2' || spriteId === 'warga_3') {
      return this.getReadyImage('npc-darmi');
    }
    if (spriteId === 'anak_sekolah_1' || spriteId === 'anak_sekolah_2') {
      return this.getReadyImage('npc-dika');
    }
    if (spriteId === 'mahasiswa_1' || spriteId === 'mahasiswa_2') {
      return this.getReadyImage('npc-raka');
    }
    if (spriteId === 'penyidik') {
      return this.getReadyImage('npc-sari');
    }
    if (spriteId === 'politisi' || spriteId === 'pengawal') {
      return this.getReadyImage('npc-hendra');
    }
    return null;
  }

  private getLocationBg(loc: LocationId): HTMLImageElement | null {
    const bg = backgroundFor(loc, this.story.state.section, this.story.currentCard.id);
    if (bg) return this.getReadyImage(bg.file);
    const direct = this.getReadyImage(`bg-${loc}`);
    if (direct) return direct;
    const fb = LOCATION_BG_FALLBACKS[loc];
    return fb ? this.getReadyImage(`bg-${fb}`) : null;
  }

  private initAmbientEffects(): void {
    const colors = ['#ffd166', '#f4a261', '#e9c46a', '#fff3b0'];
    for (let i = 0; i < 28; i++) {
      this.leaves.push({
        x: Math.random() * 1080,
        y: Math.random() * 1920,
        vx: -26 - Math.random() * 44,
        vy: 14 + Math.random() * 24,
        size: 8 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 3,
        color: colors[i % colors.length],
        depth: 0.4 + Math.random() * 1.1,
      });
    }
    for (let i = 0; i < 65; i++) {
      this.rain.push({
        x: Math.random() * 1080,
        y: Math.random() * 1920,
        len: 28 + Math.random() * 34,
        speed: 920 + Math.random() * 460,
      });
    }
  }

  private syncBgmToStory(): void {
    // The first story phase can be emitted during StoryManager construction.
    const s = this.story?.state;
    if (!s) return;
    let track: BgmTrack = 'desa_senja';
    if (!s.flags.larasAlive || s.flags.vengeanceMode) {
      track = 'tragedi';
    } else if (s.act >= 6 || s.location === 'istana_merdeka') {
      track = 'epik_istana';
    } else if (s.act >= 4 || s.location === 'gedung_parlemen') {
      track = 'intrik_politik';
    } else if (s.act >= 2 && (s.location === 'pasar_solo' || s.location === 'kota_bisnis')) {
      track = 'pasar_bisnis';
    }
    this.sound.setTrack(track);
    if (track !== this.lastBgmTrack) {
      this.lastBgmTrack = track;
      this.recordAudio('bgm', track);
    }
  }

  public setShowSafeZone(visible: boolean): void {
    this.showSafeZone = visible;
  }

  public setPointerParallax(normX: number): void {
    this.targetParallaxX = Math.max(-1, Math.min(1, normX));
  }

  public setHeroPose(pose: HeroPose, durationSec = 0): void {
    this.heroPose = pose;
    this.poseTimer = durationSec;
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.elapsed += dt;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public onChat(payload: ChatEventPayload): void {
    this.story.registerChatVote(payload.user.userId, payload.user.uniqueId, payload.comment);
  }

  public onLike(payload: LikeEventPayload): void {
    const bonusTriggered = this.story.registerLikes(payload.likeCount);
    if (bonusTriggered) {
      this.setHeroPose('cheer', 1.2);
      this.activeToast = '❤️ Semangat Warga penuh! +2 Rakyat untuk Joko!';
      this.activeToastTimer = 3.5;
      this.sound.playStatDelta(true);
    }
  }

  public onGift(payload: GiftEventPayload): void {
    this.story.registerGiftPoints(
      payload.user.userId,
      payload.user.uniqueId,
      payload.giftId,
      payload.giftName,
      payload.giftType,
      payload.repeatCount,
      payload.repeatEnd,
      payload.diamondCount,
    );
  }

  private spawnBanner(text: string, subtext: string, color: string, x: number, y: number): void {
    if (this.banners.length >= 16) this.banners.shift();
    this.banners.push({ text, subtext, x, y, color, life: 1.8, maxLife: 1.8 });
  }

  private update(dt: number): void {
    this.story.update(dt);

    // Urgent countdown tick in last 3 seconds
    if (this.story.phase === 'voting') {
      const ceilSec = Math.ceil(this.story.vote.timeRemainingSec);
      if (ceilSec <= 3 && ceilSec > 0 && ceilSec !== this.lastUrgentSec) {
        this.lastUrgentSec = ceilSec;
        this.sound.playTimerUrgent();
      }
    }

    const idleDrift = Math.sin(this.elapsed * 0.45) * 0.32;
    const goalPx = this.targetParallaxX !== 0 ? this.targetParallaxX : idleDrift;
    this.parallaxX += (goalPx - this.parallaxX) * 0.07;

    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.4);
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    if (this.giftAlert) {
      this.giftAlert.life -= dt;
      if (this.giftAlert.life <= 0) this.giftAlert = null;
    }
    if (this.activeToastTimer > 0) {
      this.activeToastTimer = Math.max(0, this.activeToastTimer - dt);
    }

    if (this.story.phase === 'transition' && this.story.activeTransition) {
      this.typewriterChars += dt * 78;
    } else if (this.story.phase === 'char_intro' && this.story.activeCharIntro) {
      this.typewriterChars += dt * 84;
    } else if (this.story.phase === 'cutscene' && this.story.activeCutscene) {
      const rate = this.story.cinemaMode === 'golden_short' ? 68 : 40;
      this.typewriterChars += dt * rate;
      const idx = Math.floor(this.typewriterChars);
      if (idx > this.lastBlipChar && idx <= this.story.activeCutscene.dialogue.length && idx % 3 === 0) {
        this.lastBlipChar = idx;
        const speaker = this.story.activeCutscene.speakerId ?? this.story.currentCard.speakerId;
        this.sound.playVoiceBlip(speaker);
        this.recordAudio('blip', speaker);
      }
    } else if (
      (this.story.phase === 'scene_intro' || this.story.phase === 'scene_aftermath') &&
      this.story.currentDialogueBeat
    ) {
      this.typewriterChars += dt * this.story.dialogueCharsPerSecond;
      const idx = Math.floor(this.typewriterChars);
      const beat = this.story.currentDialogueBeat;
      if (idx > this.lastBlipChar && idx <= beat.line.length && idx % 3 === 0) {
        this.lastBlipChar = idx;
        this.sound.playVoiceBlip(beat.speakerId);
        this.recordAudio('blip', beat.speakerId);
      }
    }

    if (this.poseTimer > 0) {
      this.poseTimer -= dt;
      if (this.poseTimer <= 0) {
        const beatPose = this.story.currentDialogueBeat?.heroPose;
        this.heroPose = beatPose && beatPose !== 'walk' ? beatPose : 'idle';
      }
    }

    const dx = this.heroTargetX - this.heroX;
    if (Math.abs(dx) > 6) {
      this.heroFacingLeft = dx < 0;
      this.heroX += Math.sign(dx) * Math.min(Math.abs(dx), 220 * dt);
      if (this.heroPose === 'idle') this.heroPose = 'walk';
    } else if (this.heroPose === 'walk' && this.poseTimer <= 0) {
      this.heroPose = 'idle';
    }

    for (const leaf of this.leaves) {
      leaf.x += leaf.vx * dt * leaf.depth;
      leaf.y += leaf.vy * dt * leaf.depth;
      leaf.rot += leaf.vrot * dt;
      if (leaf.x < -30) leaf.x = 1110;
      if (leaf.y > 1950) {
        leaf.y = -30;
        leaf.x = Math.random() * 1140;
      }
    }

    if (this.story.state.timeOfDay === 'hujan') {
      for (const drop of this.rain) {
        drop.y += drop.speed * dt;
        drop.x -= 180 * dt;
        if (drop.y > 1960) {
          drop.y = -40;
          drop.x = Math.random() * 1240;
        }
      }
    }

    for (let i = this.banners.length - 1; i >= 0; i--) {
      const b = this.banners[i];
      b.y -= 75 * dt;
      b.life -= dt;
      if (b.life <= 0) this.banners.splice(i, 1);
    }
  }

  private drawPixelCard(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    bgColor: string,
    borderColor: string,
    innerColor = '#3c2a56',
    cornerColor = '#ffd166',
  ): void {
    ctx.fillStyle = '#120c1c';
    ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
    ctx.fillStyle = borderColor;
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    ctx.fillStyle = innerColor;
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.fillStyle = bgColor;
    ctx.fillRect(x + 7, y + 7, w - 14, h - 14);

    // Batik-inspired pixel corner accents
    const cs = 10;
    ctx.fillStyle = cornerColor;
    ctx.fillRect(x + 3, y + 3, cs, cs);
    ctx.fillRect(x + w - cs - 3, y + 3, cs, cs);
    ctx.fillRect(x + 3, y + h - cs - 3, cs, cs);
    ctx.fillRect(x + w - cs - 3, y + h - cs - 3, cs, cs);
  }

  private render(): void {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    ctx.imageSmoothingEnabled = false;

    ctx.save();
    if (this.shakeTime > 0) {
      ctx.translate(
        (Math.random() - 0.5) * this.shakeIntensity,
        (Math.random() - 0.5) * this.shakeIntensity,
      );
    }

    if (this.story.phase === 'title') {
      this.renderCinemaTitleCard(ctx, width, height);
    } else if (this.story.phase === 'transition' && this.story.activeTransition) {
      this.renderTransitionScreen(ctx, width, height);
    } else if (this.story.phase === 'char_intro' && this.story.activeCharIntro) {
      this.renderCharacterIntroScreen(ctx, width, height);
    } else if (this.story.phase === 'item_intro' && this.story.activeItemIntro) {
      this.renderItemIntroScreen(ctx, width, height, this.story.activeItemIntro);
    } else if (this.story.phase === 'cutscene' && this.story.activeCutscene) {
      this.renderCutscene1on1(ctx, width, height);
    } else if (this.story.phase === 'ending' && this.story.activeEnding) {
      this.renderEndingScreen(ctx, width, height);
    } else {
      this.renderGameplay25D(ctx, width, height);
      if (this.story.phase === 'chapter_recap') {
        this.renderChapterRecapOverlay(ctx, width, height);
      }
    }

    // Floating vote/point popups
    for (const b of this.banners) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (b.life / b.maxLife) * 1.6);
      ctx.textAlign = 'center';
      ctx.font = '800 34px system-ui, sans-serif';
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#120c1c';
      ctx.strokeText(b.text, b.x, b.y);
      ctx.fillStyle = b.color;
      ctx.fillText(b.text, b.x, b.y);

      ctx.font = '700 24px system-ui, sans-serif';
      ctx.strokeText(b.subtext, b.x, b.y + 32);
      ctx.fillStyle = '#fff7ed';
      ctx.fillText(b.subtext, b.x, b.y + 32);
      ctx.restore();
    }

    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 245, 225, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, width, height);
    }

    if (this.showSafeZone) {
      this.renderSafeZoneGuide(ctx, width, height);
    }

    ctx.restore();
  }

  private renderTimeOfDayTint(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    tod: TimeOfDay,
    ox = 0,
    oy = 0,
  ): void {
    if (tod === 'pagi') {
      ctx.fillStyle = 'rgba(255, 244, 200, 0.12)';
      ctx.fillRect(ox, oy, width, height);
    } else if (tod === 'malam') {
      ctx.fillStyle = 'rgba(12, 18, 52, 0.44)';
      ctx.fillRect(ox, oy, width, height);
    } else if (tod === 'hujan') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
      ctx.fillRect(ox, oy, width, height);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.58)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (const drop of this.rain) {
        const rx = ox + (drop.x % width);
        const ry = oy + (drop.y % height);
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + drop.len);
      }
      ctx.stroke();
    }
  }

  private buildSceneCast(): SceneActor[] {
    const card = this.story.currentCard;
    const beat = this.story.currentDialogueBeat;
    if (beat?.stage?.cast) return beat.stage.cast;
    if (beat?.isWhisper) return [];
    if (card.sceneCast) {
      return card.sceneCast;
    }

    const activeSpeaker =
      beat?.speakerId && beat.speakerId !== 'joko' && beat.speakerId !== 'narrator'
        ? beat.speakerId
        : card.speakerId !== 'joko' && card.speakerId !== 'narrator'
          ? card.speakerId
          : null;

    const loc = this.stageLocation;
    const actors: SceneActor[] = [];
    if (loc === 'kantor_panggilan') return actors;

    if (card.id === 'act6_s33_kudeta_tengah_malam') {
      actors.push(
        { spriteId: 'pengawal', x: 925, depth: 'back', facing: 'left', bobOffset: 0.3 },
        { spriteId: 'politisi', x: 850, depth: 'back', facing: 'left', bobOffset: 1.4 },
        { spriteId: 'hendra', npcId: 'hendra', x: 775, depth: 'mid', facing: 'left', bobOffset: 2.1 },
        { spriteId: 'retno', npcId: 'retno', x: 675, depth: 'front', facing: 'left', bobOffset: 0.7 },
      );
      return actors;
    }

    if (loc === 'pasar_solo' || loc === 'gudang_gabah') {
      actors.push(
        ...(loc === 'pasar_solo' ? [
          { spriteId: 'warga_1', x: 145, depth: 'back', facing: 'right', bobOffset: 0.4 },
          { spriteId: 'warga_2', x: 560, depth: 'back', facing: 'left', bobOffset: 1.8 },
        ] as SceneActor[] : []),
      );
      if (card.id.includes('preman') || card.id.includes('konfrontasi') || activeSpeaker === 'jago' || activeSpeaker === 'hendra') {
        actors.push(
          { spriteId: 'preman_1', x: 895, depth: 'mid', facing: 'left', bobOffset: 0.9 },
          { spriteId: 'preman_2', x: 810, depth: 'back', facing: 'left', bobOffset: 2.3 },
          {
            spriteId: beat?.npcExpression ?? activeSpeaker ?? 'jago',
            npcId: activeSpeaker ?? 'jago',
            x: 715,
            depth: 'front',
            facing: 'left',
            bobOffset: 0.2,
            enterFrom: 'right',
          },
        );
      } else if (activeSpeaker) {
        actors.push({ spriteId: beat?.npcExpression ?? activeSpeaker, npcId: activeSpeaker, x: 740, depth: 'front', facing: 'left' });
      }
      return actors;
    }

    if (loc === 'sekolah_desa') {
      actors.push(
        { spriteId: 'anak_sekolah_1', x: 585, depth: 'back', facing: 'left', bobOffset: 0.5 },
        { spriteId: 'anak_sekolah_2', x: 890, depth: 'mid', facing: 'left', bobOffset: 1.7 },
        { spriteId: 'dika', npcId: 'dika', x: 705, depth: 'front', facing: 'left', bobOffset: 0.1 },
      );
      if (activeSpeaker && activeSpeaker !== 'dika') {
        actors.push({ spriteId: activeSpeaker, npcId: activeSpeaker, x: 830, depth: 'front', facing: 'left', bobOffset: 1.2 });
      }
      return actors;
    }

    if (loc === 'alun_alun_demo' || card.id.includes('mahasiswa') || card.id.includes('demo')) {
      actors.push(
        { spriteId: 'mahasiswa_1', x: 895, depth: 'back', facing: 'left', bobOffset: 0.2 },
        { spriteId: 'mahasiswa_2', x: 825, depth: 'mid', facing: 'left', bobOffset: 1.5 },
        { spriteId: 'mahasiswa_flag', x: 907, depth: 'mid', facing: 'left', scale: 1.29 },
        { spriteId: 'raka', npcId: 'raka', x: 705, depth: 'front', facing: 'left', bobOffset: 0.8 },
      );
      return actors;
    }

    if (loc === 'ruang_sidang_dpr' || card.id === 'act5_s25_skandal_kpk_sari') {
      actors.push(
        { spriteId: 'warga_3', x: 155, depth: 'back', facing: 'right', bobOffset: 0.4 },
        { spriteId: 'penyidik', npcId: 'penyidik', x: 590, depth: 'mid', facing: 'left', bobOffset: 1.1 },
        { spriteId: 'slamet', npcId: 'slamet', x: 870, depth: 'mid', facing: 'left', bobOffset: 2.0 },
        { spriteId: 'sari', npcId: 'sari', x: 740, depth: 'front', facing: 'left', bobOffset: 0.5 },
      );
      return actors;
    }

    if (loc === 'ruang_ktt_global') {
      actors.push(
        { spriteId: 'putin', npcId: 'putin', x: 805, depth: 'mid', facing: 'left', bobOffset: 1.8 },
        { spriteId: 'trump', npcId: 'trump', x: 695, depth: 'front', facing: 'left', bobOffset: 0.2 },
      );
      return actors;
    }

    if (loc === 'ruang_vip_hotel') {
      actors.push(
        { spriteId: 'slamet', npcId: 'slamet', x: 855, depth: 'mid', facing: 'left', bobOffset: 1.4 },
        { spriteId: 'hendra', npcId: 'hendra', x: 720, depth: 'front', facing: 'left', bobOffset: 0.3 },
      );
      return actors;
    }

    if (loc === 'sawah_senja' || loc === 'solo_sawah') {
      if (activeSpeaker === 'karto' || card.id === 'act1_s1_warisan_bapak') {
        actors.push(
          { spriteId: 'karto_solo', npcId: 'karto', x: 735, depth: 'front', facing: 'left', bobOffset: 0.4 },
        );
        if (this.story.state.flags.adoptedCat && this.story.state.section > 1) {
          actors.push({ spriteId: 'mpus_lean', npcId: 'mpus', x: 585, depth: 'front', facing: 'left', scale: 0.33 });
        }
        return actors;
      }
      if (activeSpeaker === 'laras') {
        let defaultExpression: ActorSpriteId = 'laras';
        if (card.id.includes('senja')) {
          defaultExpression = beat?.speakerId === 'joko' ? 'laras_listen' : 'laras_blush';
        }
        const expr = beat?.npcExpression ?? defaultExpression;
        actors.push({ spriteId: expr, npcId: 'laras', x: 730, depth: 'front', facing: 'left', bobOffset: 0.6 });
        if (this.story.state.flags.adoptedCat) {
          actors.push({ spriteId: 'mpus_sneak', npcId: 'mpus', x: 565, depth: 'front', facing: 'left', scale: 0.31, bobOffset: 1.9 });
        }
        return actors;
      }
    }

    if (activeSpeaker && activeSpeaker !== 'netizen' && (activeSpeaker !== 'laras' || this.story.state.flags.larasAlive)) {
      let expr: ActorSpriteId = beat?.npcExpression ?? activeSpeaker;
      if (activeSpeaker === 'laras' && !beat?.npcExpression) {
        if (card.id.includes('nikah')) expr = 'laras_happy';
        else if (card.id.includes('teror')) expr = 'laras_worried';
        else if (card.id.includes('senja')) expr = 'laras_blush';
      }
      actors.push({ spriteId: expr, npcId: activeSpeaker, x: 745, depth: 'front', facing: 'left', bobOffset: 0.7, enterFrom: 'right' });
    }
    if (loc === 'kampung_tetangga' && this.story.state.section === 2 && activeSpeaker !== 'darmi' && activeSpeaker !== 'laras') {
      actors.push({ spriteId: 'warga_1', x: 885, depth: 'back', facing: 'left', bobOffset: 1.9 });
    }
    return actors;
  }

  private get stageLabel(): string {
    return backgroundFor(this.stageLocation, this.story.state.section, this.story.currentCard.id)?.label
      ?? LOCATION_LABELS[this.stageLocation];
  }

  private get stageLocation(): LocationId {
    const beat = this.story.currentDialogueBeat;
    return beat?.stage?.location ?? (beat?.speakerId === 'netizen' ? 'dunia_maya' : this.story.state.location);
  }

  private renderGameplay25D(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const farSky = this.images.layerFarSky;
    const midVillage = this.images.layerMidVillage;
    const fgOverlay = this.images.layerForeground;
    const loc = this.stageLocation;
    const field = loc === 'sawah_garap' || loc === 'sawah_senja';
    const remote = loc === 'dunia_maya';
    const stage = this.story.currentDialogueBeat?.stage;
    const illustration = stage?.illustration ? this.getCutsceneImage(stage.illustration) : null;
    const px = this.parallaxX + (field ? Math.sin(this.elapsed * 0.35) * 0.19 : 0);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#0f0a1c');
    bgGrad.addColorStop(0.5, '#19112b');
    bgGrad.addColorStop(1, '#0b0714');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    this.drawPixelCard(
      ctx,
      STAGE_X - 6,
      STAGE_Y - 6,
      STAGE_W + 12,
      STAGE_H + 12,
      '#120c1c',
      '#ffd166',
      '#3c2a56',
      '#ffd166',
    );

    ctx.save();
    ctx.beginPath();
    ctx.rect(STAGE_X, STAGE_Y, STAGE_W, STAGE_H);
    ctx.clip();

    const customLocBg = this.getLocationBg(loc);
    if (customLocBg) {
      const coverScale =
        Math.max(STAGE_W / customLocBg.naturalWidth, STAGE_H / customLocBg.naturalHeight) * 1.08;
      const drawW = customLocBg.naturalWidth * coverScale;
      const drawH = customLocBg.naturalHeight * coverScale;
      const maxPan = Math.max(24, (drawW - STAGE_W) * 0.44);
      const drawX = STAGE_X + (STAGE_W - drawW) * 0.5 - px * Math.min(72, maxPan);
      const drawY = loc === 'ruang_ktt_global'
        ? STAGE_Y
        : STAGE_Y + STAGE_H - drawH + Math.min(48, (drawH - STAGE_H) * 0.32);
      ctx.drawImage(customLocBg, drawX, drawY, drawW, drawH);
    } else {
      if (farSky?.complete && farSky.naturalWidth > 0) {
        const farH = STAGE_H * 0.72;
        const farW = (farSky.naturalWidth / farSky.naturalHeight) * farH;
        const farX = STAGE_X + (STAGE_W - farW) * 0.5 - px * 42;
        ctx.drawImage(farSky, farX, STAGE_Y, farW, farH);
      }

      if (midVillage?.complete && midVillage.naturalWidth > 0) {
        const midW = STAGE_W + 140;
        const midH = (midVillage.naturalHeight / midVillage.naturalWidth) * midW;
        const midX = STAGE_X + (STAGE_W - midW) * 0.5 - px * 68;
        const midY = STAGE_Y + STAGE_H - midH + 22;
        ctx.drawImage(midVillage, midX, midY, midW, midH);

        const glowPulse = 0.24 + Math.sin(this.elapsed * 5.2) * 0.05;
        const lx = midX + midW * 0.69;
        const ly = midY + midH * 0.61;
        const lanternGrad = ctx.createRadialGradient(lx, ly, 10, lx, ly, 160);
        lanternGrad.addColorStop(0, `rgba(255, 200, 90, ${glowPulse})`);
        lanternGrad.addColorStop(1, 'rgba(255, 160, 40, 0)');
        ctx.fillStyle = lanternGrad;
        ctx.fillRect(STAGE_X, STAGE_Y, STAGE_W, STAGE_H);
      }
    }

    const floorGrad = ctx.createLinearGradient(0, STAGE_Y + STAGE_H - 130, 0, STAGE_Y + STAGE_H);
    floorGrad.addColorStop(0, 'rgba(12, 8, 22, 0)');
    floorGrad.addColorStop(1, 'rgba(12, 8, 22, 0.44)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(STAGE_X, STAGE_Y + STAGE_H - 130, STAGE_W, 130);

    const beatSpeaker = this.story.currentDialogueBeat?.speakerId;
    const cast = remote || illustration ? [] : this.buildSceneCast().filter(actor => {
      const id = actor.npcId ?? actor.spriteId;
      if (!(id in this.story.state.npcs)) return true;
      if (id === 'laras' && !this.story.state.flags.larasAlive) return false;
      if (id === 'raka' && this.story.state.section === 15) return true;
      return this.story.hasIntroducedNpc(id as NpcId);
    });
    const castKeys = new Set(cast.map(actor => actor.npcId ?? actor.spriteId));
    for (const key of this.actorEntrances.keys()) {
      if (!castKeys.has(key)) this.actorEntrances.delete(key);
    }
    const depthOrder: Record<'back' | 'mid' | 'front', number> = { back: 0, mid: 1, front: 2 };
    const sortedCast = [...cast].sort((a, b) => depthOrder[a.depth] - depthOrder[b.depth]);

    for (const actor of sortedCast.filter((a) => a.depth !== 'front')) {
      this.drawStageActor(ctx, actor, px, beatSpeaker);
    }
    if (loc === 'pasar_solo' && !illustration) {
      const sacks = this.getActorSprite('karung_beras');
      if (sacks) ctx.drawImage(sacks, 138 - px * 50, 770, 134, 134 * sacks.naturalHeight / sacks.naturalWidth);
    }
    if (!illustration && !remote) this.drawStoryProps(ctx, loc, px);

    const sprite = remote || illustration || stage?.showHero === false ? null : this.getHeroSprite(this.heroPose);
    const heroDrawX = Math.max(STAGE_X + 120, Math.min(STAGE_X + STAGE_W - 140, this.heroX - 45 - px * 65));
    const heroFootY = GROUND_Y.front;
    const isJokoSpeaking = beatSpeaker === 'joko';
    const isFallen = this.heroPose === 'fallen' && sprite === this.images['joko-fallen'];
    const bob =
      this.heroPose === 'cheer'
        ? Math.abs(Math.sin(this.elapsed * 11)) * 22
        : this.heroPose === 'walk'
          ? Math.abs(Math.sin(this.elapsed * 10)) * 12
          : this.heroPose === 'shock' || this.heroPose === 'hurt'
            ? Math.abs(Math.sin(this.elapsed * 20)) * 8
            : isJokoSpeaking
              ? Math.abs(Math.sin(this.elapsed * 10)) * 13
              : Math.sin(this.elapsed * 3.5) * 3;

    if (sprite) {
      ctx.fillStyle = 'rgba(14, 8, 24, 0.52)';
      ctx.beginPath();
      ctx.ellipse(heroDrawX, heroFootY - 4, 68, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      const aspect = sprite.naturalWidth / sprite.naturalHeight;
      const workingLow = this.heroPose === 'plant' || this.heroPose === 'harvest';
      const targetH = isFallen || workingLow || this.story.currentCard.id === 'duka_laras' ? Math.min(205, 245 / aspect) : 275;
      const targetW = aspect * targetH;
      const stretchX = 1 + Math.sin(this.elapsed * 6) * 0.012;
      const stretchY = 1 / stretchX;

      ctx.save();
      if (sprite.src.includes('/bagas-')) ctx.filter = 'saturate(1.22) contrast(1.07)';
      ctx.translate(heroDrawX, heroFootY - (isFallen ? 0 : bob));
      ctx.scale((this.heroFacingLeft ? -1 : 1) * stretchX, stretchY);
      ctx.drawImage(sprite, -targetW / 2, -targetH, targetW, targetH);
      ctx.restore();
      if (isJokoSpeaking) this.drawSpeakerIndicator(ctx, heroDrawX, heroFootY - targetH - bob - 25, '#93d1ff');
    }

    for (const actor of sortedCast.filter((a) => a.depth === 'front')) {
      this.drawStageActor(ctx, actor, px, beatSpeaker);
    }

    if (this.story.state.section === 1 && cast.some(actor => actor.spriteId === 'karto_solo')) {
      this.drawStrawPile(ctx, 955 - px * 63, GROUND_Y.front);
    }

    const time = stage?.timeOfDay ?? this.story.state.timeOfDay;
    // V5 backgrounds already include the time of day. Keep rain but avoid a second dark pass.
    const prelit = Boolean(backgroundFor(loc, this.story.state.section, this.story.currentCard.id));
    if (!prelit || time === 'hujan') {
      ctx.save();
      if (prelit) ctx.globalAlpha = 0.65;
      this.renderTimeOfDayTint(ctx, STAGE_W, STAGE_H, time, STAGE_X, STAGE_Y);
      ctx.restore();
    }

    if (field) {
      const near = this.getReadyImage('layerFarmForeground');
      if (near) {
        const w = STAGE_W * 1.15;
        const h = w * near.naturalHeight / near.naturalWidth;
        ctx.drawImage(near, STAGE_X + (STAGE_W - w) / 2 - px * 84, STAGE_Y + STAGE_H - h, w, h);
      }
    }

    if (illustration) {
      const ih = STAGE_H;
      const iw = ih * illustration.naturalWidth / illustration.naturalHeight;
      ctx.fillStyle = '#110c19';
      ctx.fillRect(STAGE_X, STAGE_Y, STAGE_W, STAGE_H);
      ctx.drawImage(illustration, STAGE_X + (STAGE_W - iw) / 2, STAGE_Y, iw, ih);
    } else if (remote) {
      ctx.fillStyle = '#100b1b';
      ctx.fillRect(STAGE_X, STAGE_Y, STAGE_W, STAGE_H);
      this.drawPixelCard(ctx, 396, 354, 288, 498, '#151e34', '#665289');
      for (const [x, y, w] of [[427, 444, 167], [487, 530, 151], [427, 616, 195], [505, 702, 134]]) {
        ctx.fillStyle = x > 450 ? '#3c315c' : '#244466';
        ctx.fillRect(x, y, w, 43);
        ctx.fillStyle = '#aebbd7';
        ctx.fillRect(x + 12, y + 14, w - 41, 5);
        ctx.fillRect(x + 12, y + 25, w - 68, 5);
      }
    }

    const isRural = loc === 'solo_sawah' || loc === 'kampung_tetangga';
    if (isRural && !prelit && !illustration && fgOverlay?.complete && fgOverlay.naturalWidth > 0) {
      const fgW = STAGE_W * 1.24;
      const fgH = (fgOverlay.naturalHeight / fgOverlay.naturalWidth) * fgW;
      const fgX = STAGE_X + (STAGE_W - fgW) * 0.5 - px * 110;
      const fgY = STAGE_Y + STAGE_H - fgH * 0.55;
      ctx.drawImage(fgOverlay, fgX, fgY, fgW, fgH);
    }

    const outdoors = !illustration && !remote && (isRural || field || loc === 'alun_alun_demo' || loc === 'sekolah_desa' || loc === 'pasar_solo');
    for (const leaf of outdoors ? this.leaves : []) {
      const lx = STAGE_X + (((leaf.x - px * 90 * leaf.depth) % STAGE_W) + STAGE_W) % STAGE_W;
      const ly = STAGE_Y + (leaf.y % STAGE_H);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = leaf.color;
      ctx.globalAlpha = 0.78;
      ctx.fillRect(-leaf.size / 2, -leaf.size / 4, leaf.size * 0.85, leaf.size * 0.45);
      ctx.restore();
    }

    ctx.restore();

    this.renderTopHud(ctx, width);
    if (this.story.phase === 'scene_intro' || this.story.phase === 'scene_aftermath') {
      this.renderStoryDialogueBox(ctx, width);
    } else {
      this.renderDialogueAndChoiceCards(ctx, width);
    }
    this.renderBottomLivePanel(ctx, width);
  }

  private drawStageActor(
    ctx: CanvasRenderingContext2D,
    actor: SceneActor,
    px: number,
    beatSpeaker?: string,
  ): void {
    const key = actor.npcId ?? actor.spriteId;
    if (!this.actorEntrances.has(key)) this.actorEntrances.set(key, this.elapsed);
    const progress = actor.enterFrom ? Math.min(1, (this.elapsed - (this.actorEntrances.get(key) ?? this.elapsed)) / 1.4) : 1;
    const walking = progress < 1;
    const state = this.story.state;
    const variant = npcFile(actor.spriteId, state.section, this.story.currentCard.id, state.history);
    const walk = walking && actor.spriteId !== 'jago_attack' && variant !== 'npc-sura-terluka.png' && variant !== 'npc-darmi-rekaman.png'
      ? this.getReadyImage(`npc-${key}-walk.png`) ?? this.getReadyImage(`npc-${key}-walk`) : null;
    const img = walk ?? (variant ? this.getReadyImage(variant) : null) ?? this.getActorSprite(actor.spriteId);
    if (!img) return;
    const parallaxFactor = actor.depth === 'back' ? 35 : actor.depth === 'mid' ? 50 : 65;
    const entryX = actor.enterFrom === 'left' ? STAGE_X - 100 : STAGE_X + STAGE_W + 100;
    const arrival = 1 - (1 - progress) ** 2;
    const drawX = entryX + (actor.x - entryX) * arrival - px * parallaxFactor;
    const footY = GROUND_Y[actor.depth];
    const scale = DEPTH_SCALE[actor.depth] * (actor.scale ?? 1);
    const isSpeaking = Boolean(actor.npcId && beatSpeaker && actor.npcId === beatSpeaker);
    const bob = walking ? Math.abs(Math.sin(progress * Math.PI * 5)) * 8 : isSpeaking
      ? Math.abs(Math.sin(this.elapsed * 10 + (actor.bobOffset ?? 0))) * 12
      : Math.sin(this.elapsed * 3.8 + (actor.bobOffset ?? 0)) * 2;

    ctx.fillStyle = actor.depth === 'back' ? 'rgba(14, 8, 24, 0.34)' : 'rgba(14, 8, 24, 0.48)';
    ctx.beginPath();
    ctx.ellipse(drawX, footY - 4, 58 * scale, 14 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    const nh = 272 * scale;
    const nw = (img.naturalWidth / img.naturalHeight) * nh;
    ctx.save();
    ctx.translate(drawX, footY - bob);
    if (actor.depth === 'back') ctx.globalAlpha = 0.9;
    const flipX = actor.facing === 'right' ? 1 : -1;
    ctx.scale(flipX, 1);
    ctx.drawImage(img, -nw / 2, -nh, nw, nh);
    ctx.restore();
    if (isSpeaking) this.drawSpeakerIndicator(ctx, drawX, footY - nh - bob - 25, '#ffd586');
  }

  private drawSpeakerIndicator(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
    ctx.fillStyle = '#171221';
    ctx.fillRect(x - 27, y - 18, 54, 28);
    ctx.fillRect(x - 5, y + 10, 10, 5);
    ctx.fillStyle = color;
    for (let i = 0; i < 3; i++) {
      const height = 6 + Math.round(Math.abs(Math.sin(this.elapsed * 9 + i * 1.4)) * 10);
      ctx.fillRect(x - 15 + i * 12, y + 3 - height, 6, height);
    }
  }

  private drawStrawPile(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const courses = [
      { left: -73, top: -15, width: 146, height: 15, color: '#694322' },
      { left: -66, top: -30, width: 130, height: 16, color: '#94632f' },
      { left: -54, top: -44, width: 106, height: 15, color: '#ad7d3e' },
      { left: -38, top: -57, width: 74, height: 15, color: '#c49a55' },
      { left: -18, top: -63, width: 38, height: 8, color: '#d5aa64' },
    ];
    for (const { left, top, width, height, color } of courses) {
      ctx.fillStyle = color;
      ctx.fillRect(x + left, y + top, width, height);
      for (let offset = 4; offset < width - 10; offset += 13) {
        ctx.fillStyle = offset % 2 === 0 ? '#e3bc76' : '#704923';
        ctx.fillRect(x + left + offset, y + top + (offset % 7) + 2, 10, 2);
      }
    }
  }

  private drawStoryProps(ctx: CanvasRenderingContext2D, loc: LocationId, px: number): void {
    const { section, history } = this.story.state;
    const x = 520 - px * 50;
    if (loc === 'sekolah_desa' && (section === 10 || section === 14)) {
      const gifted = history.includes('act3_s14_dika_sepeda_panggung:left');
      const bike = this.getReadyImage(gifted ? 'prop-sepeda-baru.png' : 'prop-sepeda-rantai.png');
      if (bike) {
        const h = 188 * bike.naturalHeight / bike.naturalWidth;
        ctx.drawImage(bike, x - 94, 915 - h, 188, h);
      } else if (!gifted) this.drawOldBicycle(ctx, x, 915);
    }
    if (loc === 'pasar_solo' && section === 4 && this.heroPose === 'fallen') {
      const ticket = this.getReadyImage('prop-karcis-timbang.png');
      if (ticket) ctx.drawImage(ticket, x - 35, 889, 55, 37);
    }
    if (loc === 'solo_sawah' && section === 24) {
      const mic = this.getReadyImage('prop-mikrofon.png');
      if (!mic) return;
      ctx.save();
      ctx.translate(x, 924);
      ctx.rotate(-1.25);
      ctx.drawImage(mic, -34, -72, 68, 72);
      ctx.restore();
    }
  }

  private drawOldBicycle(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = '#1b14294d';
    ctx.fillRect(-5, -3, 124, 6);
    for (const axle of [18, 94]) {
      ctx.strokeStyle = '#211b27';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(axle - 20, -25);
      for (const [dx, dy] of [[-14, -39], [0, -45], [14, -39], [20, -25], [14, -11], [0, -5], [-14, -11], [-20, -25]]) {
        ctx.lineTo(axle + dx, dy);
      }
      ctx.stroke();
      ctx.fillStyle = '#baa68a';
      ctx.fillRect(axle - 16, -26, 32, 2);
      ctx.fillRect(axle - 1, -42, 2, 32);
    }
    ctx.strokeStyle = '#8f423d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(18, -25);
    ctx.lineTo(38, -58);
    ctx.lineTo(74, -55);
    ctx.lineTo(94, -25);
    ctx.moveTo(18, -25);
    ctx.lineTo(48, -26);
    ctx.lineTo(38, -58);
    ctx.moveTo(48, -26);
    ctx.lineTo(74, -55);
    ctx.stroke();
    ctx.fillStyle = '#35273a';
    ctx.fillRect(28, -64, 24, 6);
    ctx.fillRect(70, -66, 20, 5);
    ctx.fillRect(44, -28, 11, 5);
    ctx.restore();
  }

  private renderStoryDialogueBox(ctx: CanvasRenderingContext2D, width: number): void {
    const beat = this.story.currentDialogueBeat;
    if (!beat) return;
    const pad = 34;
    const boxY = 988;
    const boxH = 356;

    const bgCol = beat.isWhisper ? 'rgba(34, 14, 48, 0.96)' : 'rgba(24, 17, 40, 0.95)';
    const borderCol = beat.isWhisper ? '#c084fc' : beat.speakerId === 'joko' ? '#ffd166' : '#f4a261';
    const tabBg = beat.isWhisper ? '#581c87' : beat.speakerId === 'joko' ? '#1d4ed8' : '#7c2d48';

    this.drawPixelCard(ctx, pad, boxY, width - pad * 2, boxH, bgCol, borderCol);

    const tabW = 610;
    this.drawPixelCard(ctx, pad + 20, boxY - 30, tabW, 50, tabBg, borderCol);
    ctx.fillStyle = '#fff7ed';
    ctx.font = '800 22px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(this.stageLabel, pad + 38, boxY + 2, tabW - 36);

    ctx.fillStyle = beat.isWhisper ? '#f3e8ff' : '#fff7ed';
    ctx.font = beat.isWhisper ? 'italic 600 31px system-ui, sans-serif' : '600 32px system-ui, sans-serif';
    ctx.textAlign = 'left';
    const speaker = beat.speakerId === 'narrator' && !beat.hideIdentity ? '' : beat.speakerName;
    if (speaker) {
      ctx.font = '800 25px system-ui, sans-serif';
      ctx.fillStyle = beat.speakerId === 'joko' ? '#93d1ff' : '#ffd586';
      ctx.fillText(speaker, pad + 32, boxY + 62, width - pad * 2 - 64);
    }
    ctx.font = beat.isWhisper ? 'italic 600 31px system-ui, sans-serif' : '600 32px system-ui, sans-serif';
    ctx.fillStyle = beat.isWhisper ? '#f3e8ff' : '#fff7ed';
    this.drawWrappedText(
      ctx, beat.line, pad + 32, boxY + (speaker ? 110 : 72), width - pad * 2 - 64, 46,
      false, Math.floor(this.typewriterChars),
    );

    const blink = Math.floor(this.elapsed * 3) % 2 === 0;
    ctx.fillStyle = blink ? '#ffd166' : 'rgba(255, 209, 102, 0.45)';
    ctx.font = '800 20px ui-monospace, monospace';
    ctx.textAlign = 'right';
    const footerHint =
      this.story.cinemaMode === 'none' &&
      this.story.phase === 'scene_intro' &&
      this.story.dialogueIndex === this.story.activeDialogueQueue.length - 1
        ? (this.story.manualChoices ? 'BERSIAP PILIH KARTU ▶' : 'SIAPKAN VOTE "1" ATAU "2" ▶')
        : 'LANJUT ▶';
    ctx.fillText(footerHint, width - pad - 28, boxY + boxH - 26);
  }

  private renderTopHud(ctx: CanvasRenderingContext2D, width: number): void {
    const s = this.story.state;
    const pad = 34;

    this.drawPixelCard(ctx, pad, 116, width - pad * 2, 126, 'rgba(24, 17, 40, 0.94)', '#ffd166');
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 21px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `JOKO • ${s.career === 'pejabat' && !s.flags.bupatiElected ? 'CALON BUPATI SOLO' : s.career === 'presiden' && !s.flags.presidentInaugurated ? 'CALON PRESIDEN RI' : CAREER_LABELS[s.career]}`,
      pad + 24,
      150,
    );
    ctx.fillStyle = '#a7f3d0';
    ctx.textAlign = 'right';
    ctx.fillText(
      `${this.stageLabel} • END ${this.story.getActiveUnlockCount()}/${this.story.getTotalEndingCount()}`,
      width - pad - 24,
      150,
    );

    const stats = [
      { label: `UANG ${s.stats.uang}`, val: s.stats.uang / 100, col: '#ffd166' },
      { label: `RAKYAT ${s.stats.rakyat}`, val: s.stats.rakyat / 100, col: '#fb7185' },
      { label: `KUASA ${s.stats.kuasa}`, val: s.stats.kuasa / 100, col: '#38bdf8' },
      { label: `CHAOS ${s.stats.chaos}`, val: s.stats.chaos / 100, col: '#c084fc' },
    ];
    const colW = (width - pad * 2 - 48) / 4;
    stats.forEach((st, i) => {
      const sx = pad + 24 + i * colW;
      ctx.fillStyle = '#fff7ed';
      ctx.font = '800 20px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(st.label, sx, 188);

      ctx.fillStyle = '#34284a';
      ctx.fillRect(sx, 200, colW - 20, 20);
      ctx.strokeStyle = '#120c1c';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx, 200, colW - 20, 20);

      ctx.fillStyle = st.col;
      ctx.fillRect(sx + 3, 203, Math.max(0, (colW - 26) * st.val), 14);
    });

    if (this.giftAlert) {
      const bg = this.giftAlert.isMega ? 'rgba(185, 28, 58, 0.96)' : 'rgba(124, 45, 72, 0.94)';
      this.drawPixelCard(ctx, pad + 18, 278, width - pad * 2 - 36, 56, bg, '#ffd166', '#7f1d1d', '#fff7ed');
      ctx.fillStyle = '#fff7ed';
      ctx.font = '800 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.giftAlert.text, width / 2, 314, width - pad * 2 - 84);
    }
  }

  private renderBottomLivePanel(ctx: CanvasRenderingContext2D, width: number): void {
    const s = this.story.state;
    const pad = 34;

    this.drawPixelCard(ctx, pad, 1368, width - pad * 2, 84, 'rgba(20, 14, 34, 0.86)', '#d9a45b', '#2b1e3e');
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 18px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ITEM & PUSAKA CERITA:', pad + 20, 1396);

    const allItems: KeyObjectId[] = [
      'selendang_laras',
      'buku_bapak',
      'sertifikat_sawah',
      'kalung_mpus',
      'flashdisk_bukti',
      'kunci_sepeda_dika',
      'lencana_jago',
      'pin_garuda',
    ];
    const slotW = 114;
    let ix = pad + 20;
    for (const id of allItems) {
      const owned = this.story.hasVisibleItem(id);
      const meta = KEY_OBJECTS[id];
      ctx.fillStyle = owned ? '#37244e' : 'rgba(24, 18, 36, 0.72)';
      ctx.fillRect(ix, 1404, slotW, 34);
      ctx.strokeStyle = owned ? meta.accentColor : '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(ix, 1404, slotW, 34);

      const itemIcon = owned ? this.getReadyImage(`item-${id}`) : null;
      if (itemIcon) {
        ctx.drawImage(itemIcon, ix + 4, 1407, 26, 26);
        ctx.fillStyle = '#fff7ed';
        ctx.font = '700 13px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(meta.shortName, ix + 34, 1426, slotW - 38);
      } else {
        ctx.fillStyle = owned ? '#fff7ed' : '#64748b';
        ctx.font = '700 14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(owned ? meta.shortName : '???', ix + slotW / 2, 1426, slotW - 10);
      }
      ix += slotW + 8;
    }

    const halfW = (width - pad * 2 - 20) / 2;
    const leftX = pad;
    const rightX = pad + halfW + 20;

    this.drawPixelCard(ctx, leftX, 1470, halfW, 290, 'rgba(18, 13, 30, 0.80)', '#fbbf24', '#2e1d42');
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 20px ui-monospace, monospace';
    ctx.textAlign = 'left';
    const showRelationships = this.story.topDonors.length === 0;
    ctx.fillText(showRelationships ? '👥 HUBUNGAN TOKOH' : '🏆 TOP 5 DONATUR LIVE', leftX + 20, 1506);

    if (showRelationships) {
      this.story.getRecentIntroductions().forEach((nid, idx) => {
        const npc = s.npcs[nid];
        const ry = 1546 + idx * 42;
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 19px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(npc.name, leftX + 22, ry);
        ctx.fillStyle = npc.trust >= 30 ? '#4ade80' : npc.trust < 0 ? '#fb7185' : '#fde047';
        ctx.font = '800 18px ui-monospace, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${npc.status.toUpperCase()} (${npc.trust >= 0 ? '+' : ''}${npc.trust})`, leftX + halfW - 22, ry);
      });
    } else {
      this.story.topDonors.forEach((d, idx) => {
        const ry = 1546 + idx * 42;
        ctx.fillStyle = idx === 0 ? '#ffd166' : '#f8fafc';
        ctx.font = '700 20px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`#${idx + 1} @${d.username}`, leftX + 22, ry, halfW - 150);
        ctx.fillStyle = '#fde047';
        ctx.font = '800 19px ui-monospace, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`+${d.coins.toLocaleString('id-ID')}`, leftX + halfW - 22, ry);
      });
    }

    this.drawPixelCard(ctx, rightX, 1470, halfW, 290, 'rgba(18, 13, 30, 0.80)', '#38bdf8', '#1e2948');
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '800 20px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(this.story.manualChoices ? 'UJI RUTE DI WEB' : '🎁 RULE VOTE TIKTOK LIVE', rightX + 20, 1506);

    const rules = this.story.manualChoices ? [
      { left: 'Klik atau ketuk kartu', right: 'Pilih 1 / 2' },
      { left: 'Tab, lalu Enter', right: 'Keyboard' },
      { left: 'Pilihan menunggu pemain', right: 'Tanpa timer' },
    ] : [
      { left: '💬 Chat "1" / "2"', right: '+1 Poin' },
      { left: '🌹 Rose (1 Koin)', right: '+1 Poin' },
      { left: '🍩 Donut (30 Koin)', right: '+30 Poin' },
      { left: '🌌 Galaxy (1000)', right: '+1,000 & Meta!' },
      { left: '❤️ 50 Tap Likes', right: '+2 Rakyat' },
    ];
    rules.forEach((r, idx) => {
      const ry = 1546 + idx * 42;
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 19px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(r.left, rightX + 22, ry);
      ctx.fillStyle = idx === 3 ? '#ffd166' : '#a7f3d0';
      ctx.font = '800 18px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(r.right, rightX + halfW - 22, ry);
    });

    const tickerText =
      this.activeToastTimer > 0 && this.activeToast
        ? this.activeToast
        : '★ JOKO: SANG PETANI SOLO • BERAGAM AKHIR CERITA • KISAH DITENTUKAN PENONTON! ★';
    this.drawPixelCard(ctx, pad, 1778, width - pad * 2, 64, 'rgba(20, 15, 32, 0.86)', '#c084fc', '#3b0764', '#e9d5ff');
    ctx.fillStyle = '#f3e8ff';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tickerText, width / 2, 1817, width - pad * 2 - 48);
  }

  private renderDialogueAndChoiceCards(ctx: CanvasRenderingContext2D, width: number): void {
    if (this.story.phase === 'outcome') return this.renderImpactCard(ctx, width);
    const pad = 44;
    const card = this.story.currentCard;
    const vote = this.story.vote;
    const totalPts = vote.leftPoints + vote.rightPoints;
    const leftPct = totalPts > 0 ? Math.round((vote.leftPoints / totalPts) * 100) : 50;
    const rightPct = totalPts > 0 ? 100 - leftPct : 50;

    // Dramatic dark veil so the 2 Giant Pixel Tarot Cards pop over the 2.5D scene!
    ctx.fillStyle = 'rgba(14, 9, 24, 0.56)';
    ctx.fillRect(0, 385, width, 1535);

    // 1. Compact Dilemma Header Banner right above the 2 Tarot Cards (y=462..648)
    this.drawPixelCard(ctx, pad, 462, width - pad * 2, 184, 'rgba(27, 20, 44, 0.96)', '#ffd166');
    this.drawPixelCard(ctx, pad + 22, 434, 510, 46, '#7c2d48', '#ffd166');
    ctx.fillStyle = '#fff7ed';
    ctx.font = '800 21px ui-monospace, monospace';
    ctx.textAlign = 'left';
    const cardSpeaker = card.speakerId === 'raka' && !this.story.hasIntroducedNpc('raka') ? 'PERWAKILAN MAHASISWA' : card.speakerName.toUpperCase();
    ctx.fillText(cardSpeaker, pad + 40, 464, 470);

    if (card.isPlotTwist || card.isChaotic) {
      const badgeLabel = card.isPlotTwist ? 'PLOT TWIST!' : 'CHAOTIC!';
      const badgeBg = card.isPlotTwist ? '#b91c1c' : '#7e22ce';
      this.drawPixelCard(ctx, width - pad - 242, 434, 218, 46, badgeBg, '#ffd166', '#3c2a56');
      ctx.fillStyle = '#ffd166';
      ctx.font = '800 21px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(badgeLabel, width - pad - 133, 464);
    }

    ctx.fillStyle = '#fff7ed';
    ctx.font = '600 25px system-ui, sans-serif';
    ctx.textAlign = 'left';
    this.drawWrappedText(ctx, card.prompt, pad + 26, 512, width - pad * 2 - 52, 34);

    // Countdown strip
    const secLeft = Math.ceil(vote.timeRemainingSec);
    ctx.fillStyle = secLeft <= 3 && this.story.phase === 'voting' ? '#fb7185' : '#ffd166';
    ctx.font = '800 20px ui-monospace, monospace';
    ctx.fillText(
      this.story.phase === 'voting'
        ? (this.story.manualChoices ? 'KLIK ATAU KETUK KARTU PILIHAN' : `WAKTU VOTE: ${String(secLeft).padStart(2, '0')}s  •  PILIH KARTU TAKDIR!`)
        : `MEMBUKA KARTU TAKDIR ${this.story.lastWinningSide === 'left' ? 'I' : 'II'}...`,
      pad + 26,
      628,
    );

    // 2. TWO GIANT CLOSED PIXEL TAROT CARDS (Floating + 3D Flip Reveal on Outcome!)
    if (this.story.manualChoices) {
      for (const { side, x, y, w, h } of WEB_CHOICE_LAYOUT) {
        const isLeft = side === 'left';
        this.renderClosedTarotCard(ctx, {
          cx: x + w / 2, cy: y + h / 2, w, h, tiltRad: 0,
          theme: isLeft ? 'crimson' : 'indigo',
          headerLabel: isLeft ? 'PILIHAN 1' : 'PILIHAN 2',
          choice: isLeft ? card.leftChoice : card.rightChoice,
          points: 0, pct: 50, winning: false, customBack: this.getReadyImage(isLeft ? 'tarotBackLeft' : 'tarotBackRight'),
        });
      }
    } else {
      const cardW = 458;
      const cardH = 740;
      const floatL = Math.sin(this.elapsed * 2.4) * 10;
      const floatR = Math.sin(this.elapsed * 2.4 + Math.PI) * 10;
      const leftWinning = vote.leftPoints > vote.rightPoints;
      const rightWinning = vote.rightPoints > vote.leftPoints;

      this.renderClosedTarotCard(ctx, {
        cx: width * 0.275,
        cy: 1058 + floatL - (leftWinning ? 18 : 0),
        w: cardW,
        h: cardH,
        tiltRad: -0.036,
        theme: 'crimson',
        headerLabel: leftWinning ? 'KETIK "1" ★ UNGGUL' : 'KETIK "1"',
        choice: card.leftChoice,
        points: vote.leftPoints,
        pct: leftPct,
        winning: leftWinning,
        customBack: this.getReadyImage('tarotBackLeft'),
      });

      this.renderClosedTarotCard(ctx, {
        cx: width * 0.725,
        cy: 1072 + floatR - (rightWinning ? 18 : 0),
        w: cardW,
        h: cardH,
        tiltRad: 0.036,
        theme: 'indigo',
        headerLabel: rightWinning ? 'KETIK "2" ★ UNGGUL' : 'KETIK "2"',
        choice: card.rightChoice,
        points: vote.rightPoints,
        pct: rightPct,
        winning: rightWinning,
        customBack: this.getReadyImage('tarotBackRight'),
      });
    }

    if (this.story.manualChoices) return;

    // 3. Bottom Hint + NPC Consequence Toast (safely above TikTok chat!)
    const toastMsg =
      this.activeToastTimer > 0 && this.activeToast
        ? this.activeToast
        : 'KARTU TERTUTUP! CHAT "1"/"2" = +1 POIN • 1 KOIN GIFT = +1 POIN (GALAXY = +1,000!)';
    this.drawPixelCard(ctx, pad + 10, 1480, width - pad * 2 - 20, 68, 'rgba(20, 15, 32, 0.94)', '#c084fc', '#3b0764', '#e9d5ff');
    ctx.fillStyle = '#f3e8ff';
    ctx.font = '700 21px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(toastMsg, width / 2, 1522, width - pad * 2 - 70);
  }

  private renderClosedTarotCard(
    ctx: CanvasRenderingContext2D,
    cfg: {
      cx: number;
      cy: number;
      w: number;
      h: number;
      tiltRad: number;
      theme: 'crimson' | 'indigo';
      headerLabel: string;
      choice: StoryChoice;
      points: number;
      pct: number;
      winning: boolean;
      customBack: HTMLImageElement | null;
    },
  ): void {
    const { cx, cy, w, h, tiltRad, theme, headerLabel, choice, points, pct, winning, customBack } = cfg;
    const x = -w / 2;
    const y = -h / 2;
    const bgOuter = theme === 'crimson' ? '#2d132c' : '#13203d';
    const bgInner = theme === 'crimson' ? '#4a1936' : '#1c315e';
    const accent = theme === 'crimson' ? '#ffd166' : '#7dd3fc';
    const accent2 = theme === 'crimson' ? '#f43f5e' : '#38bdf8';

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tiltRad);
    if (winning) ctx.scale(1.03, 1.03);

    // Golden Aura Glow if Winning
    if (winning) {
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 32;
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 22;
    }

    if (customBack) {
      ctx.drawImage(customBack, x, y, w, h);
      ctx.shadowBlur = 0;
    } else {
      // Ornate Procedural Pixel Tarot Card Back!
      this.drawPixelCard(ctx, x, y, w, h, bgInner, winning ? '#ffd166' : accent, bgOuter, '#ffd166');
      ctx.shadowBlur = 0;

      // Inner ornate double frame
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 22, y + 22, w - 44, h - 44);

      // Center Diamond Halo & Nusantara Tarot Emblem
      const my = -46;
      ctx.fillStyle = bgOuter;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, my - 155);
      ctx.lineTo(110, my);
      ctx.lineTo(0, my + 155);
      ctx.lineTo(-110, my);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (theme === 'crimson') {
        // Javanese Gunungan Wayang Emblem
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, my - 92);
        ctx.lineTo(62, my + 18);
        ctx.lineTo(42, my + 72);
        ctx.lineTo(-42, my + 72);
        ctx.lineTo(-62, my + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.moveTo(0, my - 60);
        ctx.lineTo(28, my + 14);
        ctx.lineTo(0, my + 46);
        ctx.lineTo(-28, my + 14);
        ctx.closePath();
        ctx.fill();
      } else {
        // Mystic Crescent Moon & Star Emblem
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(-6, my, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = bgOuter;
        ctx.beginPath();
        ctx.arc(20, my - 12, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(22, my - 24, 16, 16);
        ctx.fillRect(26, my - 32, 8, 32);
        ctx.fillRect(14, my - 20, 32, 8);
      }

      // Mystery Closed Label
      ctx.fillStyle = winning ? '#ffd166' : '#cbd5e1';
      ctx.font = '800 20px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('?  KARTU TERTUTUP  ?', 0, my + 116);
    }

    // Header Ribbon [ KETIK "1" ]
    ctx.fillStyle = theme === 'crimson' ? '#e63946' : '#2563eb';
    ctx.fillRect(x + 28, y + 34, w - 56, 58);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 28, y + 34, w - 56, 58);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(headerLabel, 0, y + 72);

    // Bottom Choice Ribbon on Card
    const ribbonHeight = this.story.manualChoices ? 144 : 206;
    const ry = y + h - ribbonHeight - 28;
    ctx.fillStyle = 'rgba(18, 12, 28, 0.92)';
    ctx.fillRect(x + 24, ry, w - 48, ribbonHeight);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 24, ry, w - 48, ribbonHeight);

    ctx.fillStyle = accent;
    ctx.font = '800 25px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(choice.shortTag, 0, ry + 38, w - 68);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 20px system-ui, sans-serif';
    this.drawWrappedText(ctx, choice.label, 0, ry + 72, w - 76, 26, true);

    if (this.story.manualChoices) {
      ctx.restore();
      return;
    }

    // Live Point Bar & Giant Counter
    ctx.fillStyle = '#0f0a1a';
    ctx.fillRect(x + 42, ry + 132, w - 84, 24);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 42, ry + 132, w - 84, 24);
    ctx.fillStyle = accent2;
    ctx.fillRect(x + 45, ry + 135, Math.max(0, (w - 90) * (pct / 100)), 18);

    ctx.fillStyle = '#ffd166';
    ctx.font = '800 28px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${points.toLocaleString('id-ID')} POIN (${pct}%)`, 0, ry + 190);

    ctx.restore();
  }

  private renderImpactCard(ctx: CanvasRenderingContext2D, width: number): void {
    const { lastImpact: impact, lastWinningSide, currentCard, lastOutcomeText } = this.story;
    if (!impact) return;
    const left = lastWinningSide === 'left';
    const choice = left ? currentCard.leftChoice : currentCard.rightChoice;
    const center = width / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(12, 6, 24, 0.68)';
    ctx.fillRect(0, 250, width, 1110);
    this.drawPixelCard(ctx, 88, 376, width - 176, 902, '#19112d', '#ffd166', '#522746', '#fff1be');
    this.drawPixelCard(ctx, center - 234, 338, 468, 84, left ? '#913554' : '#254aa2', '#ffd166');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff9ed';
    ctx.font = '800 32px ui-monospace, monospace';
    ctx.fillText(`DAMPAK PILIHAN ${left ? 1 : 2}`, center, 392);
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.fillStyle = '#ffd67a';
    ctx.fillText(choice.shortTag, center, 502, 780);
    ctx.fillStyle = '#f9f4ff';
    ctx.font = '600 29px system-ui, sans-serif';
    this.drawWrappedText(ctx, lastOutcomeText, center, 560, 774, 39, true);
    ctx.font = '700 23px ui-monospace, monospace';
    ctx.fillStyle = '#cbbfdc';
    for (const [i, label] of ['STATUS', 'AWAL', 'KINI', 'DAMPAK'].entries()) {
      ctx.fillText(label, [255, 468, 672, 853][i], 716);
    }
    STAT_KEYS.forEach((key, index) => {
      const y = 738 + index * 94;
      const change = impact.delta[key];
      const color = change === 0 ? '#b5aaca' : (key === 'chaos' ? change < 0 : change > 0) ? '#6bf2c0' : '#ff96a6';
      ctx.fillStyle = index % 2 ? '#231936' : '#322346';
      ctx.fillRect(138, y, width - 276, 82);
      ctx.font = '800 31px ui-monospace, monospace';
      ctx.fillStyle = '#fff1c8';
      ctx.fillText(key.toUpperCase(), 255, y + 52);
      ctx.fillStyle = '#c9bddb';
      ctx.fillText(String(impact.before[key]), 468, y + 52);
      ctx.fillText('→', 570, y + 52);
      ctx.fillStyle = '#fff';
      ctx.fillText(String(impact.after[key]), 672, y + 52);
      ctx.fillStyle = color;
      ctx.fillText(change > 0 ? '+' + change : String(change), 853, y + 52);
    });
    ctx.fillStyle = '#ede4fd';
    ctx.font = '600 25px system-ui, sans-serif';
    ctx.fillText(impact.note || 'Hijau menguntungkan Joko. Chaos yang turun berarti situasi mereda.', center, 1164, 772);
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 23px ui-monospace, monospace';
    ctx.fillText(this.story.manualChoices ? 'LANJUT / SKIP  ▶' : 'CERITA BERLANJUT…', center, 1228);
    ctx.restore();
  }

  private getCutsceneImage(id: CutsceneId): HTMLImageElement | null {
    const { career, history } = this.story.state;
    const variant = portraitFor(id, career, history.includes(MARKET_ATTACK));
    if (variant) return this.getReadyImage(variant);
    const direct = this.getReadyImage(`cs-${id}`);
    if (direct) return direct;
    const fallbacks: Partial<Record<CutsceneId, CutsceneId>> = {
      cs03b_luka_joko: 'cs03_preman_pasar',
      cs07b_laras_selamat: 'cs01_laras_senja',
      cs08b_sumpah_rakyat: 'cs01_laras_senja',
      cs13_demo_mahasiswa: 'cs10_debat_nasional',
      cs14_sidang_dpr: 'cs09_skandal_kpk',
      cs15_penyidik_kpk: 'cs09_skandal_kpk',
      cs16_warga_nonton_tv: 'cs09_skandal_kpk',
      cs17_diplomasi_global: 'cs12_ending_epic',
    };
    const fb = fallbacks[id];
    return (fb ? this.getReadyImage(`cs-${fb}`) : null) ?? this.getReadyImage('cutsceneBetrayal');
  }

  private renderCutscene1on1(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const active = this.story.activeCutscene;
    if (!active) return;
    const cs = this.getCutsceneImage(active.cutsceneId);
    const artworkTop = 300;
    const artworkBottom = 1380;

    const zoom = 1.06 + Math.sin(this.elapsed * 0.6) * 0.025;
    const panX = -this.parallaxX * 36;

    if (cs?.complete && cs.naturalWidth > 0) {
      const showFullArtwork = FULL_FRAME_CUTSCENES.has(active.cutsceneId);
      const artworkHeight = artworkBottom - artworkTop;
      const scale = showFullArtwork
        ? Math.min(width / cs.naturalWidth, artworkHeight / cs.naturalHeight)
        : Math.max(width / cs.naturalWidth, height / cs.naturalHeight) * zoom;
      const dw = cs.naturalWidth * scale;
      const dh = cs.naturalHeight * scale;
      const x = (width - dw) / 2 + (showFullArtwork ? 0 : panX);
      const y = showFullArtwork ? artworkTop + (artworkHeight - dh) / 2 : (height - dh) / 2 - 40;
      if (showFullArtwork) {
        ctx.fillStyle = '#090710';
        ctx.fillRect(0, artworkTop, width, artworkHeight);
      }
      ctx.drawImage(cs, x, y, dw, dh);
    } else {
      ctx.fillStyle = '#140f1d';
      ctx.fillRect(0, 0, width, height);
    }

    for (const leaf of this.leaves) {
      ctx.fillStyle = '#ffd166';
      ctx.globalAlpha = 0.75;
      ctx.fillRect(leaf.x, leaf.y, leaf.size * 0.8, leaf.size * 0.45);
    }
    ctx.globalAlpha = 1;

    // Cinematic Letterbox Bars
    ctx.fillStyle = '#090710';
    ctx.fillRect(0, 0, width, artworkTop);
    ctx.fillRect(0, artworkBottom, width, height - artworkBottom);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(0, artworkTop, width, 4);
    ctx.fillRect(0, artworkBottom, width, 4);

    ctx.fillStyle = '#ffd166';
    ctx.font = '800 30px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(active.title, width / 2, 240, width - 96);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 30px ui-monospace, monospace';
    ctx.fillText(active.speaker, 76, 1450);

    ctx.fillStyle = '#fff7ed';
    ctx.font = '600 34px system-ui, sans-serif';
    this.drawWrappedText(ctx, active.dialogue, 76, 1510, width - 152, 46, false, Math.floor(this.typewriterChars));
  }

  private renderChapterRecapOverlay(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.fillStyle = 'rgba(12, 8, 22, 0.78)';
    ctx.fillRect(0, 0, width, height);

    this.drawPixelCard(ctx, 72, 560, width - 144, 560, '#1b1429', '#ffd166');
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 34px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.story.recapTitle, width / 2, 640, width - 200);

    ctx.fillStyle = '#fff7ed';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.textAlign = 'left';
    let ry = 720;
    for (const line of this.story.recapLines) {
      this.drawWrappedText(ctx, `• ${line}`, 116, ry, width - 232, 38);
      ry += 72;
    }
  }

  private renderTransitionScreen(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const tr = this.story.activeTransition;
    if (!tr) return;

    // Deep dark atmospheric interlude screen
    const bg = ctx.createRadialGradient(width / 2, height * 0.45, 80, width / 2, height * 0.45, 960);
    bg.addColorStop(0, '#1e1433');
    bg.addColorStop(1, '#07050c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    for (const leaf of this.leaves) {
      ctx.fillStyle = '#ffd166';
      ctx.globalAlpha = 0.45;
      ctx.fillRect(leaf.x, leaf.y, leaf.size * 0.7, leaf.size * 0.4);
    }
    ctx.globalAlpha = 1;

    // Gold decorative top/bottom cinema rules
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(96, 560, width - 192, 4);
    ctx.fillRect(96, 1280, width - 192, 4);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 26px ui-monospace, monospace';
    ctx.textAlign = 'center';

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 46px system-ui, sans-serif';
    ctx.fillText(tr.locationLabel, width / 2, 730, width - 160);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 34px system-ui, sans-serif';
    this.drawWrappedText(ctx, tr.narration, width / 2, 845, width - 210, 52, true, Math.floor(this.typewriterChars));

    ctx.fillStyle = 'rgba(255, 209, 102, 0.7)';
    ctx.font = '700 21px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MEMASUKI ADEGAN BERIKUTNYA...', width / 2, 1226);
  }

  private renderItemIntroScreen(ctx: CanvasRenderingContext2D, width: number, height: number, id: KeyObjectId): void {
    const item = KEY_OBJECTS[id];
    const icon = this.getReadyImage(`item-${id}`);
    ctx.fillStyle = '#100b1b';
    ctx.fillRect(0, 0, width, height);
    this.drawPixelCard(ctx, 82, 304, width - 164, 994, '#211831', item.accentColor, '#372448', item.accentColor);

    ctx.textAlign = 'center';
    ctx.font = '800 26px ui-monospace, monospace';
    ctx.fillStyle = item.accentColor;
    ctx.fillText('ITEM BARU', width / 2, 390);
    this.drawPixelCard(ctx, width / 2 - 192, 452, 384, 384, '#16111f', item.accentColor);
    if (icon) {
      const scale = 282 / Math.max(icon.naturalWidth, icon.naturalHeight);
      const iw = icon.naturalWidth * scale;
      const ih = icon.naturalHeight * scale;
      ctx.drawImage(icon, (width - iw) / 2, 644 - ih / 2, iw, ih);
    }
    ctx.font = '800 45px system-ui, sans-serif';
    ctx.fillStyle = '#fff7ed';
    ctx.fillText(item.fullName, width / 2, 947, width - 270);
    ctx.font = '600 31px system-ui, sans-serif';
    this.drawWrappedText(ctx, ITEM_INTRO_TEXT[id], width / 2, 1024, width - 300, 47, true);
  }

  private renderCharacterIntroScreen(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const bio = this.story.activeCharIntro;
    if (!bio) return;

    // Moody dramatic character spotlight backdrop
    ctx.fillStyle = '#090611';
    ctx.fillRect(0, 0, width, height);

    // Diagonal signature color accent band behind zoomed character sprite!
    ctx.save();
    ctx.fillStyle = bio.bgTint;
    ctx.beginPath();
    ctx.moveTo(0, 260);
    ctx.lineTo(width, 140);
    ctx.lineTo(width, 1080);
    ctx.lineTo(0, 1200);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = bio.accentColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 260);
    ctx.lineTo(width, 140);
    ctx.moveTo(0, 1200);
    ctx.lineTo(width, 1080);
    ctx.stroke();
    ctx.restore();

    // Glowing halo behind zoomed character
    const halo = ctx.createRadialGradient(width / 2, 660, 40, width / 2, 660, 380);
    halo.addColorStop(0, `${bio.accentColor}55`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 180, width, 960);

    // Top Tagline Header
    ctx.fillStyle = bio.accentColor;
    ctx.font = '800 26px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★  PERKENALAN TOKOH BARU  ★', width / 2, 120);

    // Smooth Zoomed-In Character Chibi Portrait!
    const img = this.getActorSprite(bio.spriteId);
    if (img) {
      const zoomPulse = 1.0 + Math.sin(this.elapsed * 2.4) * 0.025;
      const targetH = 680 * zoomPulse;
      const targetW = (img.naturalWidth / img.naturalHeight) * targetH;
      const drawY = 1040 - targetH;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(width / 2, 1030, 185, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(img, (width - targetW) / 2, drawY, targetW, targetH);
    }

    // Character Detail & Bio Card below!
    this.drawPixelCard(ctx, 56, 1150, width - 112, 560, 'rgba(18, 12, 30, 0.96)', bio.accentColor);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 50px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(bio.name, width / 2, 1236, width - 180);

    ctx.fillStyle = bio.accentColor;
    ctx.font = '800 24px ui-monospace, monospace';
    ctx.fillText(bio.role.toUpperCase(), width / 2, 1288, width - 180);

    ctx.fillStyle = '#fff7ed';
    ctx.font = '600 31px system-ui, sans-serif';
    ctx.textAlign = 'left';
    this.drawWrappedText(ctx, bio.bio, 106, 1360, width - 212, 46, false, Math.floor(this.typewriterChars));
  }

  private renderCinemaTitleCard(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const cover = this.getReadyImage('coverTitle') ?? this.getReadyImage('layerFarSky');
    const zoom = 1.04 + Math.min(0.06, this.elapsed * 0.02);
    if (cover) {
      const scale = Math.max(width / cover.naturalWidth, height / cover.naturalHeight) * zoom;
      const dw = cover.naturalWidth * scale;
      const dh = cover.naturalHeight * scale;
      ctx.drawImage(cover, (width - dw) / 2, (height - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#140f1d';
      ctx.fillRect(0, 0, width, height);
    }

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, 'rgba(12, 8, 22, 0.42)');
    grad.addColorStop(0.55, 'rgba(12, 8, 22, 0.22)');
    grad.addColorStop(1, 'rgba(12, 8, 22, 0.92)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (const leaf of this.leaves) {
      ctx.fillStyle = '#ffd166';
      ctx.globalAlpha = 0.85;
      ctx.fillRect(leaf.x, leaf.y, leaf.size, leaf.size * 0.55);
    }
    ctx.globalAlpha = 1;

    this.drawPixelCard(ctx, 64, 1290, width - 128, 390, 'rgba(20, 14, 34, 0.92)', '#ffd166');
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 26px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★  CERITA PENDEK INTERAKTIF • RUTE GOLDEN ENDING  ★', width / 2, 1362);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.fillText('JOKO: SANG PETANI SOLO', width / 2, 1452, width - 180);

    ctx.fillStyle = '#fde68a';
    ctx.font = '700 28px system-ui, sans-serif';
    this.drawWrappedText(
      ctx,
      'Dari sepetak sawah di lereng Gunung Lawu menuju tahta Istana Merdeka — tanpa pernah menjual hati nurani.',
      width / 2,
      1522,
      width - 210,
      40,
      true,
    );
  }

  private renderEndingScreen(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const ending = this.story.activeEnding;
    if (!ending) return;

    const endNum = String(ending.number).padStart(2, '0');
    const isHappyFamilyEnding = [1, 2, 35].includes(ending.number);
    const cs =
      this.getReadyImage(`ending-${endNum}`) ??
      (isHappyFamilyEnding ? this.getReadyImage('coverFamilyEnding') : null) ??
      this.getReadyImage(`cs-${ending.cutsceneId}`) ??
      this.getReadyImage('cutsceneBetrayal');

    ctx.fillStyle = '#090710';
    ctx.fillRect(0, 0, width, height);

    // Showcase the bespoke 3:4 ending pixel art CRYSTAL CLEAR across the upper showcase viewport!
    const artTop = 76;
    const artHeight = 1180;
    if (cs?.complete && cs.naturalWidth > 0) {
      const zoom = 1.02 + Math.sin(this.elapsed * 0.55) * 0.018;
      const scale = Math.max(width / cs.naturalWidth, artHeight / cs.naturalHeight) * zoom;
      const dw = cs.naturalWidth * scale;
      const dh = cs.naturalHeight * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, artTop, width, artHeight);
      ctx.clip();
      ctx.drawImage(cs, (width - dw) / 2, artTop + (artHeight - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Subtle floating golden pixel leaves over the ending scene
    for (const leaf of this.leaves) {
      ctx.fillStyle = '#ffd166';
      ctx.globalAlpha = 0.7;
      ctx.fillRect(leaf.x, leaf.y, leaf.size * 0.8, leaf.size * 0.45);
    }
    ctx.globalAlpha = 1;

    // Gold cinematic separator lines framing the ending illustration
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(0, artTop, width, 5);
    ctx.fillRect(0, artTop + artHeight, width, 5);

    // Clean Top Badge Strip
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 24px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `★  ENDING #${endNum}  •  ${ending.subtitle}  ★`,
      width / 2,
      50,
      width - 80,
    );

    // Clean Lower Pixel Card for Title + Epilogue (never covers the artwork!)
    this.drawPixelCard(ctx, 44, 1284, width - 88, 578, '#171026', '#ffd166');

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    this.drawWrappedText(ctx, ending.title, width / 2, 1362, width - 160, 52, true);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 33px ui-monospace, monospace';
    ctx.fillText(`SKOR AKHIR  ${ending.score} / 100`, width / 2, 1432);

    ctx.fillStyle = '#fff7ed';
    ctx.font = '600 29px system-ui, sans-serif';
    ctx.textAlign = 'left';
    this.drawWrappedText(ctx, ending.epilogue, 92, 1492, width - 184, 42);

    const { uang, rakyat, kuasa, chaos } = this.story.state.stats;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c5e4ff';
    ctx.font = '800 25px ui-monospace, monospace';
    ctx.fillText(`UANG ${uang}  •  RAKYAT ${rakyat}  •  KUASA ${kuasa}  •  CHAOS ${chaos}`, width / 2, 1700, width - 170);
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText('Skor = (Uang + Rakyat + Kuasa + 100 − Chaos) ÷ 4', width / 2, 1735, width - 170);

    if (ending.number === 36 && this.story.state.flags.giftPatronName) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '800 22px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `DALANG DI BALIK LAYAR: @${this.story.state.flags.giftPatronName}`,
        width / 2,
        1772,
      );
    }

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '800 23px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `KOLEKSI ENDING TERBUKA: ${this.story.getActiveUnlockCount()} / ${this.story.getTotalEndingCount()}`,
      width / 2,
      1824,
    );
  }

  private drawWrappedText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    centered = false,
    visibleChars = text.length,
  ): void {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    ctx.textAlign = centered ? 'center' : 'left';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line.slice(0, visibleChars), x, curY);
        visibleChars -= line.length + 1;
        if (visibleChars <= 0) return;
        line = word;
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line && visibleChars > 0) ctx.fillText(line.slice(0, visibleChars), x, curY);
  }

  private renderSafeZoneGuide(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.7)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.strokeRect(48, 155, width - 96, 1560);

    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
    ctx.fillRect(0, 0, width, 150);
    ctx.fillRect(0, 1720, width, height - 1720);
    ctx.restore();
  }
}
