import { SoundEngine, type BgmTrack } from '../audio/SoundEngine';
import { StoryManager } from '../story/StoryManager';
import { KEY_OBJECTS, type CutsceneId, type KeyObjectId, type LocationId, type NpcId, type StoryChoice, type TimeOfDay } from '../story/types';
import type { ChatEventPayload, GiftEventPayload, LikeEventPayload } from '../types';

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

  constructor(canvas: HTMLCanvasElement, onStateRenderHook?: () => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Tidak dapat menginisialisasi Canvas 2D context.');
    }
    this.ctx = context;
    this.onStateRenderHook = onStateRenderHook;
    this.sound = new SoundEngine();

    this.story = new StoryManager({
      onPhaseChange: (phase) => {
        this.flashAlpha = phase === 'cutscene' || phase === 'ending' ? 0.85 : 0.3;
        if (phase === 'cutscene') {
          this.typewriterChars = 0;
          this.lastBlipChar = 0;
          this.shakeTime = 0.35;
          this.shakeIntensity = 14;
          this.sound.playPlotTwistDung();
        } else if (phase === 'voting') {
          this.lastUrgentSec = -1;
          this.sound.playCardSwipe();
          this.syncBgmToStory();
        } else if (phase === 'ending') {
          const isGood =
            this.story.activeEnding?.category === 'rahasia' ||
            this.story.activeEnding?.rarity === 'epic';
          this.sound.playEndingFanfare(Boolean(isGood));
        }
        this.onStateRenderHook?.();
      },
      onCardChanged: (card) => {
        if (card.isPlotTwist) {
          this.setHeroPose('shock', 2.0);
          this.sound.playPlotTwistDung();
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
        this.onStateRenderHook?.();
      },
      onNpcToast: (note) => {
        this.activeToast = note;
        this.activeToastTimer = 5.5;
        this.sound.playNpcNotice();
        this.onStateRenderHook?.();
      },
      onEndingReached: () => {
        this.onStateRenderHook?.();
      },
    });

    this.loadAssets();
    this.initAmbientEffects();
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
      this.typewriterChars += dt * 40;
      const idx = Math.floor(this.typewriterChars);
      if (idx > this.lastBlipChar && idx <= this.story.activeCutscene.dialogue.length && idx % 3 === 0) {
        this.lastBlipChar = idx;
        this.sound.playVoiceBlip(this.story.currentCard.speakerId);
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

    if (this.story.phase === 'cutscene' && this.story.activeCutscene) {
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
      const drawW = width + 180;
      const drawH = (customLocBg.naturalHeight / customLocBg.naturalWidth) * drawW;
      const drawX = (width - drawW) * 0.5 - px * 90;
      const drawY = Math.min(0, height - drawH - 120);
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

    const speakerId = this.story.currentCard.speakerId;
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

        const nh = 325;
        const nw = (npcImg.naturalWidth / npcImg.naturalHeight) * nh;
        ctx.drawImage(npcImg, npcX - nw / 2, npcFootY - nh - npcBob, nw, nh);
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
    this.renderDialogueAndChoiceCards(ctx, width);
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
    const pad = 48;
    const card = this.story.currentCard;
    const vote = this.story.vote;
    const totalPts = vote.leftPoints + vote.rightPoints;
    const leftPct = totalPts > 0 ? Math.round((vote.leftPoints / totalPts) * 100) : 50;
    const rightPct = totalPts > 0 ? 100 - leftPct : 50;

    // 1. Dialogue Story Card (y=1024..1242)
    this.drawPixelCard(ctx, pad, 1024, width - pad * 2, 218, 'rgba(27, 20, 44, 0.95)', '#ffd166');

    // Speaker Name Tab
    this.drawPixelCard(ctx, pad + 24, 988, 500, 52, '#7c2d48', '#ffd166');
    ctx.fillStyle = '#fff7ed';
    ctx.font = '800 22px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${card.speakerName.toUpperCase()} • ${card.speakerRole}`, pad + 44, 1021, 460);

    // Special Plot Twist / Chaotic Badge
    if (card.isPlotTwist || card.isChaotic) {
      const badgeLabel = card.isPlotTwist ? 'PLOT TWIST!' : 'CHAOTIC!';
      const badgeBg = card.isPlotTwist ? '#b91c1c' : '#7e22ce';
      this.drawPixelCard(ctx, width - pad - 246, 988, 220, 52, badgeBg, '#ffd166', '#3c2a56');
      ctx.fillStyle = '#ffd166';
      ctx.font = '800 22px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(badgeLabel, width - pad - 136, 1021);
    }

    // Main Prompt or Outcome Text
    const bodyText =
      this.story.phase === 'outcome'
        ? `HASIL PILIHAN ${this.story.lastWinningSide === 'left' ? '1' : '2'}: ${this.story.lastOutcomeText}`
        : card.prompt;

    ctx.fillStyle = this.story.phase === 'outcome' ? '#fde047' : '#fff7ed';
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    this.drawWrappedText(ctx, bodyText, pad + 28, 1076, width - pad * 2 - 56, 36);

    // Timer & Voting Formula Footer
    const secLeft = Math.ceil(vote.timeRemainingSec);
    ctx.fillStyle = secLeft <= 3 && this.story.phase === 'voting' ? '#fb7185' : '#ffd166';
    ctx.font = '800 21px ui-monospace, monospace';
    ctx.fillText(
      this.story.phase === 'voting' ? `WAKTU VOTE: ${String(secLeft).padStart(2, '0')}s` : 'MELANJUTKAN CERITA...',
      pad + 28,
      1216,
    );
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'right';
    ctx.fillText('CHAT = +1 POIN | 1 KOIN GIFT = +1 POIN', width - pad - 28, 1216);

    // 2. Dual Pixel Choice Cards (y=1262..1616)
    const gap = 24;
    const cw = (width - pad * 2 - gap) / 2;
    const cy = 1262;
    const ch = 356;

    const leftWinning = vote.leftPoints > vote.rightPoints;
    const rightWinning = vote.rightPoints > vote.leftPoints;

    this.renderSingleChoiceCard(ctx, {
      x: pad,
      y: cy,
      w: cw,
      h: ch,
      keyLabel: leftWinning ? 'KETIK "1" (UNGGUL!)' : 'KETIK "1"',
      choice: card.leftChoice,
      points: vote.leftPoints,
      pct: leftPct,
      bg: 'rgba(46, 20, 38, 0.96)',
      border: leftWinning ? '#ffd166' : '#f43f5e',
      headerBg: '#e63946',
      barCol: '#f43f5e',
      accentText: '#ffd166',
    });

    this.renderSingleChoiceCard(ctx, {
      x: pad + cw + gap,
      y: cy,
      w: cw,
      h: ch,
      keyLabel: rightWinning ? 'KETIK "2" (UNGGUL!)' : 'KETIK "2"',
      choice: card.rightChoice,
      points: vote.rightPoints,
      pct: rightPct,
      bg: 'rgba(20, 32, 52, 0.96)',
      border: rightWinning ? '#ffd166' : '#7dd3fc',
      headerBg: '#2563eb',
      barCol: '#38bdf8',
      accentText: '#7dd3fc',
    });

    // 3. NPC Consequence Toast Bar (y=1638..1700)
    if (this.activeToast) {
      this.drawPixelCard(ctx, pad + 18, 1638, width - pad * 2 - 36, 62, 'rgba(20, 15, 32, 0.93)', '#c084fc', '#3b0764', '#e9d5ff');
      ctx.fillStyle = '#f3e8ff';
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.activeToast, width / 2, 1677, width - pad * 2 - 84);
    }
  }

  private renderSingleChoiceCard(
    ctx: CanvasRenderingContext2D,
    cfg: {
      x: number;
      y: number;
      w: number;
      h: number;
      keyLabel: string;
      choice: StoryChoice;
      points: number;
      pct: number;
      bg: string;
      border: string;
      headerBg: string;
      barCol: string;
      accentText: string;
    },
  ): void {
    const { x, y, w, h, keyLabel, choice, points, pct, bg, border, headerBg, barCol, accentText } = cfg;
    this.drawPixelCard(ctx, x, y, w, h, bg, border, '#26183b', border);

    // Header pill [ KETIK "1" ]
    ctx.fillStyle = headerBg;
    ctx.fillRect(x + 18, y + 18, w - 36, 52);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 18, y + 18, w - 36, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(keyLabel, x + w / 2, y + 52);

    // Short Tag Title
    ctx.fillStyle = accentText;
    ctx.font = '800 25px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(choice.shortTag, x + 22, y + 104, w - 44);

    // Choice Description
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 22px system-ui, sans-serif';
    this.drawWrappedText(ctx, choice.label, x + 22, y + 138, w - 44, 29);

    // Reigns-style Stat Hint Row
    const hints = this.story.getStatHintKeys(choice.statDelta);
    const hintStr = hints.map((hi) => `${hi.icon}${hi.major ? '(O)' : '(.)'}`).join('  ');
    const objWarn = choice.removeObjects?.length ? '  [-PUSAKA!]' : choice.addObjects?.length ? '  [+PUSAKA!]' : '';
    ctx.fillStyle = '#fcd34d';
    ctx.font = '800 19px ui-monospace, monospace';
    ctx.fillText(`EFEK: ${hintStr}${objWarn}`, x + 22, y + 244, w - 44);

    // Live Point Progress Bar
    ctx.fillStyle = '#140c1f';
    ctx.fillRect(x + 22, y + 266, w - 44, 30);
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 22, y + 266, w - 44, 30);
    ctx.fillStyle = barCol;
    ctx.fillRect(x + 25, y + 269, Math.max(0, (w - 50) * (pct / 100)), 24);

    // Giant Live Point Counter
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 30px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${points.toLocaleString('id-ID')} POIN (${pct}%)`, x + w / 2, y + 332);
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

  private renderEndingScreen(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const ending = this.story.activeEnding;
    if (!ending) return;

    const cs = this.getReadyImage(`cs-${ending.cutsceneId}`) ?? this.getReadyImage('cutsceneBetrayal');
    if (cs?.complete && cs.naturalWidth > 0) {
      const scale = Math.max(width / cs.naturalWidth, height / cs.naturalHeight);
      ctx.drawImage(cs, (width - cs.naturalWidth * scale) / 2, 0, cs.naturalWidth * scale, cs.naturalHeight * scale);
    }
    ctx.fillStyle = 'rgba(12, 8, 22, 0.76)';
    ctx.fillRect(0, 0, width, height);

    this.drawPixelCard(ctx, 64, 420, width - 128, 920, '#1b1429', '#ffd166');

    ctx.fillStyle = '#ffd166';
    ctx.font = '800 28px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `ENDING #${String(ending.number).padStart(2, '0')} / ${this.story.getTotalEndingCount()}  •  ${ending.rarity.toUpperCase()}`,
      width / 2,
      490,
    );

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 46px system-ui, sans-serif';
    this.drawWrappedText(ctx, ending.title, width / 2, 566, width - 200, 56, true);

    ctx.fillStyle = '#fb7185';
    ctx.font = '800 24px ui-monospace, monospace';
    ctx.fillText(ending.subtitle, width / 2, 690);

    ctx.fillStyle = '#fff7ed';
    ctx.font = '600 30px system-ui, sans-serif';
    ctx.textAlign = 'left';
    this.drawWrappedText(ctx, ending.epilogue, 112, 760, width - 224, 44);

    if (this.story.state.flags.giftPatronName) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '800 24px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `DALANG DI BALIK LAYAR: @${this.story.state.flags.giftPatronName}`,
        width / 2,
        1180,
      );
    }

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '700 24px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `KOLEKSI ENDING TERBUKA: ${this.story.state.unlockedEndings.length} / ${this.story.getTotalEndingCount()}`,
      width / 2,
      1270,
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
