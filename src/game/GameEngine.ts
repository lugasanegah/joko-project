import { SoundEngine, type BgmTrack } from '../audio/SoundEngine';
import { StoryManager, type CinemaMode } from '../story/StoryManager';
import { KEY_OBJECTS, type CutsceneId, type KeyObjectId, type LocationId, type NpcId, type StoryChoice, type TimeOfDay } from '../story/types';
import type { ChatEventPayload, GiftEventPayload, LikeEventPayload } from '../types';

export interface RecordedAudioEvent {
  t: number;
  type: 'bgm' | 'sfx' | 'blip';
  value: string;
}

export type HeroPose = 'idle' | 'walk' | 'cheer' | 'shock';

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
  kampung_tetangga: 'KAMPUNG SOLO',
  pasar_solo: 'PASAR SOLO',
  sekolah_desa: 'SEKOLAH DESA',
  kantor_pemda: 'PEMDA SOLO',
  kota_bisnis: 'JAKARTA BISNIS',
  gedung_parlemen: 'PARLEMEN / TV',
  istana_merdeka: 'ISTANA MERDEKA',
};

const CUTSCENE_FILES: Record<CutsceneId, string> = {
  cs01_laras_senja: 'cs01-laras-senja.jpg',
  cs02_betrayal_darmo: 'cutscene-betrayal.jpg',
  cs03_preman_pasar: 'cs03-preman-pasar.jpg',
  cs04_nikah_laras: 'cs04-nikah-laras.jpg',
  cs05_hadiah_dika: 'cs05-hadiah-dika.jpg',
  cs06_deal_hendra: 'cs06-deal-hendra.jpg',
  cs07_tragedi_laras: 'cs07-tragedi-laras.jpg',
  cs08_joko_bangkit: 'cs08-joko-bangkit.jpg',
  cs09_skandal_kpk: 'cs09-skandal-kpk.jpg',
  cs10_debat_nasional: 'cs10-debat-nasional.jpg',
  cs11_kudeta_malam: 'cs11-kudeta-malam.jpg',
  cs12_ending_epic: 'cs12-ending-epic.jpg',
};

const LOCATION_BG_FILES: Partial<Record<LocationId, string>> = {
  kampung_tetangga: 'bg-kampung-tetangga.jpg',
  pasar_solo: 'bg-pasar-solo.jpg',
  sekolah_desa: 'bg-sekolah-desa.jpg',
  kantor_pemda: 'bg-kantor-pemda.jpg',
  kota_bisnis: 'bg-kota-bisnis.jpg',
  gedung_parlemen: 'bg-gedung-parlemen.jpg',
  istana_merdeka: 'bg-istana-merdeka.jpg',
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
          this.flashAlpha = phase === 'cutscene' || phase === 'ending' ? 0.72 : phase === 'title' ? 0 : 0.25;
          if (phase === 'title') {
            this.recordAudio('bgm', 'desa_senja');
            this.sound.setTrack('desa_senja');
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
          const net =
            (choice.statDelta.uang ?? 0) +
            (choice.statDelta.rakyat ?? 0) +
            (choice.statDelta.kuasa ?? 0);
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
    );

    if (cinemaMode !== 'none') {
      this.activeToast = '';
      this.activeToastTimer = 0;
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
      'slamet', 'darmi', 'dika', 'raka', 'netizen', 'trump', 'xi', 'putin',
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

    // Auto-discover optional custom Pixel Tarot Card Backs (#28), Bonus Cover Art, & all 36 Dedicated Ending Arts!
    manifest.tarotBackLeft = '/assets/hd-pixel/tarot-back-left.png';
    manifest.tarotBackRight = '/assets/hd-pixel/tarot-back-right.png';
    manifest.coverFamilyEnding = '/assets/hd-pixel/cover-family-ending.jpg';
    manifest.coverTitle = '/assets/hd-pixel/cover-title.jpg';
    for (let i = 1; i <= 36; i++) {
      const num = String(i).padStart(2, '0');
      manifest[`ending-${num}`] = `/assets/hd-pixel/ending-${num}.jpg`;
    }

    for (const [key, src] of Object.entries(manifest)) {
      const img = new Image();
      img.src = src;
      this.images[key] = img;
    }
  }

  private getReadyImage(key: string): HTMLImageElement | null {
    const img = this.images[key];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  private getHeroSprite(pose: HeroPose): HTMLImageElement | null {
    const career = this.story.state.career;
    const careerKey =
      career === 'tangan_besi'
        ? 'tangan-besi'
        : career === 'pengusaha' || career === 'pejabat' || career === 'presiden'
          ? career
          : null;
    if (careerKey) {
      const evolved = this.getReadyImage(`joko-${careerKey}-${pose}`);
      if (evolved) return evolved;
    }
    const fallbackKey =
      pose === 'walk'
        ? 'bagasWalk'
        : pose === 'cheer'
          ? 'bagasCheer'
          : pose === 'shock'
            ? 'bagasShock'
            : 'bagasIdle';
    return this.getReadyImage(fallbackKey);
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
    const s = this.story.state;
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

    if (this.story.phase === 'cutscene' && this.story.activeCutscene) {
      const rate = this.story.cinemaMode === 'golden_short' ? 68 : 40;
      this.typewriterChars += dt * rate;
      const idx = Math.floor(this.typewriterChars);
      if (idx > this.lastBlipChar && idx <= this.story.activeCutscene.dialogue.length && idx % 3 === 0) {
        this.lastBlipChar = idx;
        this.sound.playVoiceBlip(this.story.currentCard.speakerId);
        this.recordAudio('blip', this.story.currentCard.speakerId);
      }
    } else if (
      (this.story.phase === 'scene_intro' || this.story.phase === 'scene_aftermath') &&
      this.story.currentDialogueBeat
    ) {
      const rate = this.story.cinemaMode === 'golden_short' ? 76 : 46;
      this.typewriterChars += dt * rate;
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
      if (this.poseTimer <= 0) this.heroPose = 'idle';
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

  private renderTimeOfDayTint(ctx: CanvasRenderingContext2D, width: number, height: number, tod: TimeOfDay): void {
    if (tod === 'pagi') {
      ctx.fillStyle = 'rgba(255, 244, 200, 0.12)';
      ctx.fillRect(0, 0, width, height);
    } else if (tod === 'malam') {
      ctx.fillStyle = 'rgba(12, 18, 52, 0.48)';
      ctx.fillRect(0, 0, width, height);
    } else if (tod === 'hujan') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (const drop of this.rain) {
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - 8, drop.y + drop.len);
      }
      ctx.stroke();
    }
  }

  private renderGameplay25D(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const farSky = this.images.layerFarSky;
    const midVillage = this.images.layerMidVillage;
    const fgOverlay = this.images.layerForeground;
    const px = this.parallaxX;

    ctx.fillStyle = '#181024';
    ctx.fillRect(0, 0, width, height);

    const customLocBg = this.getReadyImage(`bg-${this.story.state.location}`);
    if (customLocBg) {
      const coverScale =
        Math.max(width / customLocBg.naturalWidth, height / customLocBg.naturalHeight) * 1.12;
      const drawW = customLocBg.naturalWidth * coverScale;
      const drawH = customLocBg.naturalHeight * coverScale;
      const maxPan = Math.max(40, (drawW - width) * 0.42);
      const drawX = (width - drawW) * 0.5 - px * Math.min(120, maxPan);
      const drawY = (height - drawH) * 0.5 - 40;
      ctx.drawImage(customLocBg, drawX, drawY, drawW, drawH);
    } else {
      if (farSky?.complete && farSky.naturalWidth > 0) {
        const farH = height * 0.56;
        const farW = (farSky.naturalWidth / farSky.naturalHeight) * farH;
        const farX = (width - farW) * 0.5 + 60 - px * 88;
        ctx.drawImage(farSky, farX, 30, farW, farH);
      }

      let midW = width + 180;
      let midH = height;
      let midX = -90;
      let midY = 0;
      if (midVillage?.complete && midVillage.naturalWidth > 0) {
        midW = width + 180;
        midH = (midVillage.naturalHeight / midVillage.naturalWidth) * midW;
        midX = (width - midW) * 0.5 - px * 110;
        midY = height - midH - 210;
        ctx.drawImage(midVillage, midX, midY, midW, midH);
      }

      const glowPulse = 0.25 + Math.sin(this.elapsed * 5.2) * 0.06;
      const lx = midX + midW * 0.69;
      const ly = midY + midH * 0.61;
      const lanternGrad = ctx.createRadialGradient(lx, ly, 12, lx, ly, 210);
      lanternGrad.addColorStop(0, `rgba(255, 200, 90, ${glowPulse})`);
      lanternGrad.addColorStop(1, 'rgba(255, 160, 40, 0)');
      ctx.fillStyle = lanternGrad;
      ctx.fillRect(0, 0, width, height);
    }

    const activeBeatSpeaker = this.story.currentDialogueBeat?.speakerId;
    const speakerId =
      activeBeatSpeaker && activeBeatSpeaker !== 'joko' && activeBeatSpeaker !== 'narrator'
        ? activeBeatSpeaker
        : this.story.currentCard.speakerId;
    if (speakerId !== 'joko' && speakerId !== 'narrator') {
      const npcImg = this.getReadyImage(`npc-${speakerId}`);
      if (npcImg) {
        const npcX = 760 - px * 135;
        const npcFootY = 976;
        const npcBob = Math.sin(this.elapsed * 4.2 + 1.1) * 5;
        ctx.fillStyle = 'rgba(20, 12, 28, 0.42)';
        ctx.beginPath();
        ctx.ellipse(npcX, npcFootY, 72, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        const nh = 335;
        const nw = (npcImg.naturalWidth / npcImg.naturalHeight) * nh;
        ctx.save();
        ctx.translate(npcX, npcFootY - npcBob);
        // Flip NPC horizontally so they face Joko (who stands on the left facing right!)
        ctx.scale(-1, 1);
        ctx.drawImage(npcImg, -nw / 2, -nh, nw, nh);
        ctx.restore();
      }
    }

    const sprite = this.getHeroSprite(this.heroPose);
    const heroDrawX = this.heroX - px * 145;
    const footY = 980;
    const bob =
      this.heroPose === 'cheer'
        ? Math.abs(Math.sin(this.elapsed * 11)) * 28
        : this.heroPose === 'walk'
          ? Math.abs(Math.sin(this.elapsed * 10)) * 14
          : this.heroPose === 'shock'
            ? Math.abs(Math.sin(this.elapsed * 20)) * 10
            : Math.sin(this.elapsed * 3.5) * 4;

    ctx.fillStyle = 'rgba(20, 12, 28, 0.45)';
    ctx.beginPath();
    ctx.ellipse(heroDrawX, footY, 78, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    if (sprite) {
      const targetH = 335;
      const targetW = (sprite.naturalWidth / sprite.naturalHeight) * targetH;
      const stretchX = 1 + Math.sin(this.elapsed * 6) * 0.015;
      const stretchY = 1 / stretchX;

      ctx.save();
      ctx.translate(heroDrawX, footY - bob);
      ctx.scale((this.heroFacingLeft ? -1 : 1) * stretchX, stretchY);
      ctx.drawImage(sprite, -targetW / 2, -targetH, targetW, targetH);
      ctx.restore();
    }

    // Time of Day Atmospheric Tint + Pixel Rain
    this.renderTimeOfDayTint(ctx, width, height, this.story.state.timeOfDay);

    // LAYER 4 (1.60x): Foreground Fence + Grass + Golden Rice Stalks along bottom
    if (fgOverlay?.complete && fgOverlay.naturalWidth > 0) {
      const fgW = width * 1.6;
      const fgH = (fgOverlay.naturalHeight / fgOverlay.naturalWidth) * fgW;
      const fgX = (width - fgW) * 0.5 - px * 320;
      const fgY = height - fgH + 45;
      ctx.drawImage(fgOverlay, fgX, fgY, fgW, fgH);
    }

    // LAYER 5 (1.90x): Drifting golden pixel leaves
    for (const leaf of this.leaves) {
      const x = leaf.x - px * 190 * leaf.depth;
      ctx.save();
      ctx.translate(x, leaf.y);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = leaf.color;
      ctx.globalAlpha = 0.8;
      ctx.fillRect(-leaf.size / 2, -leaf.size / 4, leaf.size, leaf.size * 0.55);
      ctx.restore();
    }

    // --- PIXEL RPG STORY UI OVERLAY (A Space for the Unbound Aesthetic!) ---
    this.renderTopHudAndObjects(ctx, width);
    if (this.story.phase === 'scene_intro' || this.story.phase === 'scene_aftermath') {
      this.renderStoryDialogueBox(ctx, width);
    } else {
      this.renderDialogueAndChoiceCards(ctx, width);
    }
  }

  private renderStoryDialogueBox(ctx: CanvasRenderingContext2D, width: number): void {
    const beat = this.story.currentDialogueBeat;
    if (!beat) return;
    const pad = 48;
    const boxY = 1130;
    const boxH = 310;

    // Special stealth/whisper tint if another NPC is scheming behind the scenes!
    const bgCol = beat.isWhisper ? 'rgba(34, 14, 48, 0.96)' : 'rgba(24, 17, 40, 0.95)';
    const borderCol = beat.isWhisper ? '#c084fc' : beat.speakerId === 'joko' ? '#ffd166' : '#f4a261';
    const tabBg = beat.isWhisper ? '#581c87' : beat.speakerId === 'joko' ? '#1d4ed8' : '#7c2d48';

    this.drawPixelCard(ctx, pad, boxY, width - pad * 2, boxH, bgCol, borderCol);

    // Speaker Nameplate Tab
    const tabW = 560;
    this.drawPixelCard(ctx, pad + 24, boxY - 34, tabW, 54, tabBg, borderCol);
    ctx.fillStyle = '#fff7ed';
    ctx.font = '800 22px ui-monospace, monospace';
    ctx.textAlign = 'left';
    const prefix = beat.isWhisper ? '👁️ DI BALIK LAYAR • ' : '';
    ctx.fillText(`${prefix}${beat.speakerName.toUpperCase()} (${beat.speakerRole})`, pad + 44, boxY, tabW - 36);

    // Phase & Beat Progress Pill on Top-Right
    const phaseTag =
      this.story.phase === 'scene_intro'
        ? `CERITA ${this.story.dialogueIndex + 1}/${this.story.activeDialogueQueue.length}`
        : `REAKSI ${this.story.dialogueIndex + 1}/${this.story.activeDialogueQueue.length}`;
    this.drawPixelCard(ctx, width - pad - 244, boxY - 34, 220, 54, '#1b1429', borderCol);
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 21px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(phaseTag, width - pad - 134, boxY);

    // Typewriter Dialogue Text
    const shown = beat.line.slice(0, Math.floor(this.typewriterChars));
    ctx.fillStyle = beat.isWhisper ? '#f3e8ff' : '#fff7ed';
    ctx.font = beat.isWhisper ? 'italic 600 30px system-ui, sans-serif' : '600 31px system-ui, sans-serif';
    ctx.textAlign = 'left';
    this.drawWrappedText(ctx, shown, pad + 32, boxY + 68, width - pad * 2 - 64, 44);

    // Blinking Continue / Next Prompt
    const blink = Math.floor(this.elapsed * 3) % 2 === 0;
    ctx.fillStyle = blink ? '#ffd166' : 'rgba(255, 209, 102, 0.45)';
    ctx.font = '800 20px ui-monospace, monospace';
    ctx.textAlign = 'right';
    const footerHint =
      this.story.cinemaMode === 'none' &&
      this.story.phase === 'scene_intro' &&
      this.story.dialogueIndex === this.story.activeDialogueQueue.length - 1
        ? 'SIAPKAN VOTE "1" ATAU "2" ▶'
        : 'LANJUT ▶';
    ctx.fillText(footerHint, width - pad - 30, boxY + boxH - 26);

    // Consequence Toast right below Dialogue Box during Aftermath!
    if (this.activeToastTimer > 0 && this.activeToast) {
      this.drawPixelCard(
        ctx,
        pad + 12,
        boxY + boxH + 24,
        width - pad * 2 - 24,
        62,
        'rgba(20, 15, 32, 0.94)',
        '#c084fc',
        '#3b0764',
        '#e9d5ff',
      );
      ctx.fillStyle = '#f3e8ff';
      ctx.font = '700 21px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.activeToast, width / 2, boxY + boxH + 63, width - pad * 2 - 72);
    }
  }

  private renderTopHudAndObjects(ctx: CanvasRenderingContext2D, width: number): void {
    const s = this.story.state;
    const pad = 48;

    // 1. Top Stats Card (y=162..294)
    this.drawPixelCard(ctx, pad, 162, width - pad * 2, 132, 'rgba(24, 17, 40, 0.92)', '#ffd166');
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 22px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `BAB ${s.act}/6 • SEC ${s.section}/${s.maxSections} • JOKO (${CAREER_LABELS[s.career] ?? s.career})`,
      pad + 26,
      198,
    );
    ctx.fillStyle = '#a7f3d0';
    ctx.textAlign = 'right';
    ctx.fillText(
      `${LOCATION_LABELS[s.location]} • END ${s.unlockedEndings.length}/${this.story.getTotalEndingCount()}`,
      width - pad - 26,
      198,
    );

    const stats = [
      { label: `UANG ${s.stats.uang}`, val: s.stats.uang / 100, col: '#ffd166' },
      { label: `RAKYAT ${s.stats.rakyat}`, val: s.stats.rakyat / 100, col: '#fb7185' },
      { label: `KUASA ${s.stats.kuasa}`, val: s.stats.kuasa / 100, col: '#38bdf8' },
      { label: `CHAOS ${s.stats.chaos}`, val: s.stats.chaos / 100, col: '#c084fc' },
    ];
    const colW = (width - pad * 2 - 52) / 4;
    stats.forEach((st, i) => {
      const sx = pad + 26 + i * colW;
      ctx.fillStyle = '#fff7ed';
      ctx.font = '800 21px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(st.label, sx, 236);

      ctx.fillStyle = '#34284a';
      ctx.fillRect(sx, 250, colW - 22, 22);
      ctx.strokeStyle = '#120c1c';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx, 250, colW - 22, 22);

      ctx.fillStyle = st.col;
      ctx.fillRect(sx + 3, 253, Math.max(0, (colW - 28) * st.val), 16);
    });

    // 2. Key Objects / Pusaka Bar (y=308..374)
    this.drawPixelCard(ctx, pad, 308, width - pad * 2, 66, 'rgba(24, 17, 40, 0.88)', '#d9a45b', '#2b1e3e');
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 19px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('PUSAKA:', pad + 22, 348);

    const slotOrder: KeyObjectId[] = [
      'selendang_laras',
      'buku_bapak',
      'sertifikat_sawah',
      'kalung_mpus',
      'flashdisk_bukti',
      'lencana_jago',
    ];
    let ix = pad + 132;
    const slotW = 132;
    for (const id of slotOrder) {
      const owned = s.inventory.includes(id);
      const meta = KEY_OBJECTS[id];
      ctx.fillStyle = owned ? '#37244e' : 'rgba(28, 22, 40, 0.78)';
      ctx.fillRect(ix, 320, slotW, 42);
      ctx.strokeStyle = owned ? meta.accentColor : '#475569';
      ctx.lineWidth = 3;
      ctx.strokeRect(ix, 320, slotW, 42);

      const itemIcon = owned ? this.getReadyImage(`item-${id}`) : null;
      if (itemIcon) {
        ctx.drawImage(itemIcon, ix + 6, 325, 32, 32);
        ctx.fillStyle = '#fff7ed';
        ctx.font = '700 15px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(meta.shortName, ix + 42, 347, slotW - 46);
      } else {
        ctx.fillStyle = owned ? '#fff7ed' : '#64748b';
        ctx.font = '700 17px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(owned ? meta.shortName : '???', ix + slotW / 2, 347);
      }
      ix += slotW + 9;
    }

    // 3. Gift Banner Alert (y=392..452)
    if (this.giftAlert) {
      const bg = this.giftAlert.isMega ? 'rgba(185, 28, 58, 0.96)' : 'rgba(124, 45, 72, 0.94)';
      this.drawPixelCard(ctx, pad + 24, 392, width - pad * 2 - 48, 60, bg, '#ffd166', '#7f1d1d', '#fff7ed');
      ctx.fillStyle = '#fff7ed';
      ctx.font = '800 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.giftAlert.text, width / 2, 430, width - pad * 2 - 96);
    }
  }

  private renderDialogueAndChoiceCards(ctx: CanvasRenderingContext2D, width: number): void {
    const pad = 44;
    const card = this.story.currentCard;
    const vote = this.story.vote;
    const totalPts = vote.leftPoints + vote.rightPoints;
    const leftPct = totalPts > 0 ? Math.round((vote.leftPoints / totalPts) * 100) : 50;
    const rightPct = totalPts > 0 ? 100 - leftPct : 50;

    // Dramatic dark veil so the 2 Giant Pixel Tarot Cards pop over the 2.5D scene!
    ctx.fillStyle = this.story.phase === 'outcome' ? 'rgba(14, 9, 24, 0.72)' : 'rgba(14, 9, 24, 0.56)';
    ctx.fillRect(0, 385, width, 1535);

    // 1. Compact Dilemma Header Banner right above the 2 Tarot Cards (y=462..648)
    this.drawPixelCard(ctx, pad, 462, width - pad * 2, 184, 'rgba(27, 20, 44, 0.96)', '#ffd166');
    this.drawPixelCard(ctx, pad + 22, 434, 510, 46, '#7c2d48', '#ffd166');
    ctx.fillStyle = '#fff7ed';
    ctx.font = '800 21px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${card.speakerName.toUpperCase()} • ${card.speakerRole}`, pad + 40, 464, 470);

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
        ? `WAKTU VOTE: ${String(secLeft).padStart(2, '0')}s  •  PILIH KARTU TAKDIR!`
        : `MEMBUKA KARTU TAKDIR ${this.story.lastWinningSide === 'left' ? 'I' : 'II'}...`,
      pad + 26,
      628,
    );

    // 2. TWO GIANT CLOSED PIXEL TAROT CARDS (Floating + 3D Flip Reveal on Outcome!)
    if (this.story.phase === 'outcome') {
      this.renderFlippedWinningTarot(ctx, width);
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
    const ry = y + h - 234;
    ctx.fillStyle = 'rgba(18, 12, 28, 0.92)';
    ctx.fillRect(x + 24, ry, w - 48, 206);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 24, ry, w - 48, 206);

    ctx.fillStyle = accent;
    ctx.font = '800 25px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(choice.shortTag, 0, ry + 38, w - 68);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 20px system-ui, sans-serif';
    this.drawWrappedText(ctx, choice.label, 0, ry + 72, w - 76, 26, true);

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

  private renderFlippedWinningTarot(ctx: CanvasRenderingContext2D, width: number): void {
    // Smooth 3D flip animation over first 0.55s of outcome phase!
    const elapsedOutcome = Math.max(0, 2.6 - this.story.phaseTimerSec);
    const flipT = Math.min(1, elapsedOutcome / 0.55);
    const scaleX = Math.max(0.06, Math.abs(Math.cos((1 - flipT) * Math.PI)));
    const isFrontRevealed = flipT >= 0.5;

    const winner = this.story.lastWinningSide;
    const choice = winner === 'left' ? this.story.currentCard.leftChoice : this.story.currentCard.rightChoice;
    const cardW = 580;
    const cardH = 740;

    ctx.save();
    ctx.translate(width / 2, 1060);
    ctx.scale(scaleX, 1);

    if (!isFrontRevealed) {
      this.drawPixelCard(ctx, -cardW / 2, -cardH / 2, cardW, cardH, '#4a1936', '#ffd166', '#2d132c', '#ffd166');
    } else {
      // REVEALED FRONT OF THE WINNING TAROT CARD!
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 36;
      this.drawPixelCard(ctx, -cardW / 2, -cardH / 2, cardW, cardH, '#1e1633', '#ffd166', '#7c2d48', '#ffd166');
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#ffd166';
      ctx.font = '800 26px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`★ TAKDIR TERBUKA — PILIHAN ${winner === 'left' ? '1' : '2'} ★`, 0, -cardH / 2 + 64);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 36px system-ui, sans-serif';
      ctx.fillText(choice.shortTag, 0, -cardH / 2 + 128, cardW - 80);

      ctx.fillStyle = '#fff7ed';
      ctx.font = '600 28px system-ui, sans-serif';
      this.drawWrappedText(ctx, this.story.lastOutcomeText, 0, -cardH / 2 + 200, cardW - 96, 40, true);

      // Revealed Stat Changes!
      const deltas: string[] = [];
      if (choice.statDelta.uang) deltas.push(`UANG ${choice.statDelta.uang > 0 ? '+' : ''}${choice.statDelta.uang}`);
      if (choice.statDelta.rakyat) deltas.push(`RAKYAT ${choice.statDelta.rakyat > 0 ? '+' : ''}${choice.statDelta.rakyat}`);
      if (choice.statDelta.kuasa) deltas.push(`KUASA ${choice.statDelta.kuasa > 0 ? '+' : ''}${choice.statDelta.kuasa}`);
      if (choice.statDelta.chaos) deltas.push(`CHAOS ${choice.statDelta.chaos > 0 ? '+' : ''}${choice.statDelta.chaos}`);

      ctx.fillStyle = '#fde047';
      ctx.font = '800 26px ui-monospace, monospace';
      ctx.fillText(deltas.join('  •  ') || 'TAKDIR BERGESER...', 0, cardH / 2 - 140, cardW - 80);

      if (choice.addObjects?.length) {
        ctx.fillStyle = '#4ade80';
        ctx.font = '800 24px ui-monospace, monospace';
        ctx.fillText(`+ PUSAKA: ${KEY_OBJECTS[choice.addObjects[0]].fullName}`, 0, cardH / 2 - 80, cardW - 80);
      } else if (choice.removeObjects?.length) {
        ctx.fillStyle = '#fb7185';
        ctx.font = '800 24px ui-monospace, monospace';
        ctx.fillText(`- HILANG: ${KEY_OBJECTS[choice.removeObjects[0]].fullName}`, 0, cardH / 2 - 80, cardW - 80);
      }
    }

    ctx.restore();
  }

  private renderCutscene1on1(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const active = this.story.activeCutscene;
    if (!active) return;
    const cs = this.getReadyImage(`cs-${active.cutsceneId}`) ?? this.getReadyImage('cutsceneBetrayal');

    const zoom = 1.06 + Math.sin(this.elapsed * 0.6) * 0.025;
    const panX = -this.parallaxX * 36;

    if (cs?.complete && cs.naturalWidth > 0) {
      const scale = Math.max(width / cs.naturalWidth, height / cs.naturalHeight) * zoom;
      const dw = cs.naturalWidth * scale;
      const dh = cs.naturalHeight * scale;
      ctx.drawImage(cs, (width - dw) / 2 + panX, (height - dh) / 2 - 40, dw, dh);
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
    ctx.fillRect(0, 0, width, 300);
    ctx.fillRect(0, 1380, width, height - 1380);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(0, 300, width, 4);
    ctx.fillRect(0, 1380, width, 4);

    ctx.fillStyle = '#ffd166';
    ctx.font = '800 30px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(active.title, width / 2, 240, width - 96);

    const shown = active.dialogue.slice(0, Math.floor(this.typewriterChars));
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 30px ui-monospace, monospace';
    ctx.fillText(active.speaker, 76, 1450);

    ctx.fillStyle = '#fff7ed';
    ctx.font = '600 34px system-ui, sans-serif';
    this.drawWrappedText(ctx, shown, 76, 1510, width - 152, 46);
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
    const isHappyFamilyEnding = [1, 2, 12, 19, 33, 35].includes(ending.number);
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
      `★  ENDING #${endNum} / ${this.story.getTotalEndingCount()}  •  ${ending.subtitle}  ★`,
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
    ctx.font = '800 22px ui-monospace, monospace';
    ctx.fillText(`${ending.rarity.toUpperCase()} ENDING  •  ${ending.category.toUpperCase()}`, width / 2, 1432);

    ctx.fillStyle = '#fff7ed';
    ctx.font = '600 29px system-ui, sans-serif';
    ctx.textAlign = 'left';
    this.drawWrappedText(ctx, ending.epilogue, 92, 1492, width - 184, 42);

    if (this.story.state.flags.giftPatronName) {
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
      `KOLEKSI ENDING TERBUKA: ${this.story.state.unlockedEndings.length} / ${this.story.getTotalEndingCount()}`,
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
  ): void {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    ctx.textAlign = centered ? 'center' : 'left';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, curY);
        line = word;
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, curY);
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
