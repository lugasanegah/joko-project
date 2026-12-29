import type { BgmTrack } from '../audio/SoundEngine';
import { REELS_EPISODES, type ReelsActorSpec, type ReelsBeat, type ReelsEpisode } from './episodes';

export interface ReelsAudioCue {
  t: number;
  type: 'bgm' | 'sfx' | 'voice';
  value: string;
}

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

const VIEW_TOP = 188;
const VIEW_H = 1048; // y = 188..1236 -> huge clean cinema stage!
const GROUND_Y: Record<'back' | 'mid' | 'front', number> = {
  back: 1098,
  mid: 1142,
  front: 1190,
};
const DEPTH_SCALE: Record<'back' | 'mid' | 'front', number> = {
  back: 0.76,
  mid: 0.88,
  front: 1.04,
};

export class ReelsEngine {
  public readonly episode: ReelsEpisode;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private beatIndex = 0;
  private beatElapsed = 0;
  private finished = false;

  private beatDurations: Record<string, number> = {};
  private lastBgm: BgmTrack | null = null;
  public audioCues: ReelsAudioCue[] = [];

  private images: Record<string, HTMLImageElement> = {};
  private leaves: LeafParticle[] = [];

  constructor(canvas: HTMLCanvasElement, episodeId = 'ep01') {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D unavailable');
    this.ctx = context;
    this.episode = REELS_EPISODES[episodeId] ?? REELS_EPISODES.ep01;

    for (const b of this.episode.beats) {
      this.beatDurations[b.id] = b.fallbackDurationSec + (b.tailPauseSec ?? 0.4);
    }

    this.preloadAssets();
    this.initParticles();
    this.emitBeatAudio(this.episode.beats[0], 0);
  }

  public setVoiceDurations(voiceSecondsByBeatId: Record<string, number>): void {
    for (const b of this.episode.beats) {
      const voiceSec = voiceSecondsByBeatId[b.id];
      if (typeof voiceSec === 'number' && voiceSec > 0) {
        this.beatDurations[b.id] = voiceSec + (b.tailPauseSec ?? 0.45);
      }
    }
    // Reset playback timeline cleanly with exact synced durations
    this.elapsed = 0;
    this.beatIndex = 0;
    this.beatElapsed = 0;
    this.finished = false;
    this.lastBgm = null;
    this.audioCues = [];
    this.emitBeatAudio(this.episode.beats[0], 0);
  }

  private emitBeatAudio(beat: ReelsBeat, atTime: number): void {
    const t = Number(atTime.toFixed(3));
    if (beat.bgm && beat.bgm !== this.lastBgm) {
      this.lastBgm = beat.bgm;
      this.audioCues.push({ t, type: 'bgm', value: beat.bgm });
    }
    if (beat.sfx) {
      this.audioCues.push({ t, type: 'sfx', value: beat.sfx });
    }
    this.audioCues.push({ t: Number((atTime + 0.12).toFixed(3)), type: 'voice', value: beat.id });
  }

  private preloadAssets(): void {
    const files = new Set<string>(['tarot-back-left.png', 'tarot-back-right.png']);
    for (const b of this.episode.beats) {
      if (b.bgAsset) files.add(b.bgAsset);
      if (b.cutsceneAsset) files.add(b.cutsceneAsset);
      if (b.spotlight?.asset) files.add(b.spotlight.asset);
      if (b.actors) {
        for (const a of b.actors) files.add(a.asset);
      }
    }
    for (const fname of files) {
      const img = new Image();
      img.src = `/assets/hd-pixel/${fname}`;
      this.images[fname] = img;
    }
  }

  public areAssetsLoaded(): boolean {
    const imgs = Object.values(this.images);
    return imgs.length > 0 && imgs.every((img) => img.complete);
  }

  private getImg(fname?: string): HTMLImageElement | null {
    if (!fname) return null;
    const img = this.images[fname];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  private initParticles(): void {
    const colors = ['#ffd166', '#f4a261', '#fde68a', '#fff3b0'];
    for (let i = 0; i < 24; i++) {
      this.leaves.push({
        x: (i * 97) % 1080,
        y: (i * 151) % 1920,
        vx: -24 - (i % 5) * 8,
        vy: 14 + (i % 4) * 5,
        size: 7 + (i % 4) * 2,
        rot: (i * 0.7) % (Math.PI * 2),
        vrot: (i % 2 === 0 ? 1 : -1) * 1.4,
        color: colors[i % colors.length],
        depth: 0.5 + (i % 3) * 0.3,
      });
    }
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.stepFixed(dt);
      if (!this.finished) {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stepFixed(dt: number): {
    done: boolean;
    elapsed: number;
    beatIndex: number;
    beatId: string;
    totalBeats: number;
  } {
    this.elapsed += dt;
    this.beatElapsed += dt;

    for (const leaf of this.leaves) {
      leaf.x += leaf.vx * dt * leaf.depth;
      leaf.y += leaf.vy * dt * leaf.depth;
      leaf.rot += leaf.vrot * dt;
      if (leaf.x < -30) leaf.x = 1110;
      if (leaf.y > 1950) {
        leaf.y = -30;
        leaf.x = (leaf.x + 317) % 1080;
      }
    }

    const currentBeat = this.episode.beats[this.beatIndex];
    const dur = this.beatDurations[currentBeat.id] ?? currentBeat.fallbackDurationSec;
    if (this.beatElapsed >= dur) {
      if (this.beatIndex + 1 < this.episode.beats.length) {
        this.beatIndex += 1;
        this.beatElapsed = 0;
        this.emitBeatAudio(this.episode.beats[this.beatIndex], this.elapsed);
      } else {
        this.finished = true;
      }
    }

    this.render();
    const active = this.episode.beats[this.beatIndex];
    return {
      done: this.finished,
      elapsed: this.elapsed,
      beatIndex: this.beatIndex,
      beatId: active.id,
      totalBeats: this.episode.beats.length,
    };
  }

  private render(): void {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    ctx.imageSmoothingEnabled = false;

    const beat = this.episode.beats[this.beatIndex];
    const dur = this.beatDurations[beat.id] ?? beat.fallbackDurationSec;
    const progress = Math.max(0, Math.min(1, this.beatElapsed / Math.max(0.1, dur)));

    // Clean deep cinematic matte backdrop
    ctx.fillStyle = '#08060e';
    ctx.fillRect(0, 0, width, height);

    if (beat.mode === 'title') {
      this.renderTitleBeat(ctx, width, height, beat, progress);
    } else if (beat.mode === 'stage') {
      this.renderStageBeat(ctx, width, height, beat, progress);
    } else if (beat.mode === 'spotlight') {
      this.renderSpotlightBeat(ctx, width, height, beat, progress);
    } else if (beat.mode === 'cutscene') {
      this.renderCutsceneBeat(ctx, width, height, beat, progress);
    } else if (beat.mode === 'cliffhanger') {
      this.renderCliffhangerBeat(ctx, width, height, beat, progress);
    }

    // Minimalist Top Cinema Header (ZERO game HUD clutter!)
    this.renderTopCinemaBar(ctx, width, beat);

    // Clean Cinematic Storytelling Subtitles (Reels/TikTok Safe Zone!)
    if (beat.mode !== 'cliffhanger') {
      this.renderReelsSubtitle(ctx, width, beat, progress);
    }

    // Smooth cinematic crossfade at beat start/end
    let fadeAlpha = 0;
    if (this.beatElapsed < 0.32) {
      fadeAlpha = 1 - this.beatElapsed / 0.32;
    } else if (dur - this.beatElapsed < 0.28 && this.beatIndex < this.episode.beats.length - 1) {
      fadeAlpha = 1 - (dur - this.beatElapsed) / 0.28;
    }
    if (fadeAlpha > 0) {
      ctx.fillStyle = `rgba(8, 6, 14, ${Math.min(1, fadeAlpha * 0.85)})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  private renderTopCinemaBar(ctx: CanvasRenderingContext2D, width: number, beat: ReelsBeat): void {
    // Subtle dark gradient top safe zone for Reels/TikTok
    const grad = ctx.createLinearGradient(0, 0, 0, 195);
    grad.addColorStop(0, 'rgba(8, 6, 14, 0.96)');
    grad.addColorStop(0.85, 'rgba(8, 6, 14, 0.86)');
    grad.addColorStop(1, 'rgba(8, 6, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, 195);

    ctx.fillStyle = '#ffd166';
    ctx.font = '800 24px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `★  PART ${String(this.episode.partNumber).padStart(2, '0')}  •  ${this.episode.seriesTitle}  ★`,
      width / 2,
      106,
      width - 100,
    );

    if (beat.sceneLabel) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 21px ui-monospace, monospace';
      ctx.fillText(beat.sceneLabel, width / 2, 148, width - 120);
    }
  }

  private renderTitleBeat(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    beat: ReelsBeat,
    progress: number,
  ): void {
    const cover = this.getImg(beat.bgAsset);
    const zoom = (beat.zoomFrom ?? 1.02) + ((beat.zoomTo ?? 1.1) - (beat.zoomFrom ?? 1.02)) * progress;
    if (cover) {
      const scale = Math.max(width / cover.naturalWidth, height / cover.naturalHeight) * zoom;
      const dw = cover.naturalWidth * scale;
      const dh = cover.naturalHeight * scale;
      ctx.drawImage(cover, (width - dw) / 2, (height - dh) / 2, dw, dh);
    }

    const vignette = ctx.createLinearGradient(0, 0, 0, height);
    vignette.addColorStop(0, 'rgba(8, 6, 14, 0.55)');
    vignette.addColorStop(0.45, 'rgba(8, 6, 14, 0.15)');
    vignette.addColorStop(0.75, 'rgba(8, 6, 14, 0.72)');
    vignette.addColorStop(1, 'rgba(8, 6, 14, 0.96)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);

    this.drawLeaves(ctx, 0, 0, width, height);

    // Bold Epic Title Emblem centered cleanly above subtitle zone
    ctx.save();
    ctx.textAlign = 'center';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#120c1c';
    ctx.font = '900 66px system-ui, sans-serif';
    ctx.strokeText('JOKO', width / 2, 920);
    ctx.fillStyle = '#ffd166';
    ctx.fillText('JOKO', width / 2, 920);

    ctx.font = '900 44px system-ui, sans-serif';
    ctx.strokeText('SANG PETANI SOLO', width / 2, 986);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('SANG PETANI SOLO', width / 2, 986);

    ctx.fillStyle = '#fde68a';
    ctx.font = '800 26px ui-monospace, monospace';
    ctx.strokeText(`PART 01 • ${this.episode.episodeTitle}`, width / 2, 1044);
    ctx.fillText(`PART 01 • ${this.episode.episodeTitle}`, width / 2, 1044);
    ctx.restore();
  }

  private renderStageBeat(
    ctx: CanvasRenderingContext2D,
    width: number,
    _height: number,
    beat: ReelsBeat,
    progress: number,
  ): void {
    const bg = this.getImg(beat.bgAsset);
    const zoom = (beat.zoomFrom ?? 1.03) + ((beat.zoomTo ?? 1.08) - (beat.zoomFrom ?? 1.03)) * progress;
    const pan = (beat.panFrom ?? -0.15) + ((beat.panTo ?? 0.15) - (beat.panFrom ?? -0.15)) * progress;

    // Clipped Full-Width Cinema Stage (y = 188..1236)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, VIEW_TOP, width, VIEW_H);
    ctx.clip();

    if (bg) {
      const coverScale = Math.max(width / bg.naturalWidth, VIEW_H / bg.naturalHeight) * zoom * 1.06;
      const dw = bg.naturalWidth * coverScale;
      const dh = bg.naturalHeight * coverScale;
      const maxPan = Math.max(30, (dw - width) * 0.45);
      const dx = (width - dw) * 0.5 - pan * Math.min(95, maxPan);
      // Anchor bottom so ground plane aligns right under the characters' feet!
      const dy = VIEW_TOP + VIEW_H - dh + Math.min(44, (dh - VIEW_H) * 0.25);
      ctx.drawImage(bg, dx, dy, dw, dh);
    }

    // Subtle ground darkening gradient so characters pop cleanly
    const floorGrad = ctx.createLinearGradient(0, VIEW_TOP + VIEW_H - 180, 0, VIEW_TOP + VIEW_H);
    floorGrad.addColorStop(0, 'rgba(10, 7, 18, 0)');
    floorGrad.addColorStop(1, 'rgba(10, 7, 18, 0.48)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, VIEW_TOP + VIEW_H - 180, width, 180);

    // Draw grounded actors back -> mid -> front
    const order: Record<'back' | 'mid' | 'front', number> = { back: 0, mid: 1, front: 2 };
    const actors = [...(beat.actors ?? [])].sort((a, b) => order[a.depth] - order[b.depth]);
    for (const actor of actors) {
      this.drawReelsActor(ctx, actor, pan, progress);
    }

    // Atmospheric time-of-day tint
    if (beat.tint === 'pagi') {
      ctx.fillStyle = 'rgba(255, 245, 200, 0.08)';
      ctx.fillRect(0, VIEW_TOP, width, VIEW_H);
    } else if (beat.tint === 'senja') {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.11)';
      ctx.fillRect(0, VIEW_TOP, width, VIEW_H);
    } else if (beat.tint === 'malam') {
      ctx.fillStyle = 'rgba(12, 16, 46, 0.36)';
      ctx.fillRect(0, VIEW_TOP, width, VIEW_H);
    }

    this.drawLeaves(ctx, 0, VIEW_TOP, width, VIEW_H);
    ctx.restore();

    // Crisp gold cinema letterbox rules
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(0, VIEW_TOP, width, 4);
    ctx.fillRect(0, VIEW_TOP + VIEW_H, width, 4);
  }

  private drawReelsActor(
    ctx: CanvasRenderingContext2D,
    actor: ReelsActorSpec,
    pan: number,
    beatProgress: number,
  ): void {
    const img = this.getImg(actor.asset);
    if (!img) return;
    const parallax = actor.depth === 'back' ? 28 : actor.depth === 'mid' ? 46 : 64;
    const x = actor.x - pan * parallax;
    const footY = GROUND_Y[actor.depth];
    const sc = DEPTH_SCALE[actor.depth] * (actor.scale ?? 1);
    const isSpeakingNow =
      Boolean(actor.speaking) &&
      (!actor.speakingWindow ||
        (beatProgress >= actor.speakingWindow[0] && beatProgress <= actor.speakingWindow[1]));
    const bob =
      isSpeakingNow
        ? Math.abs(Math.sin(this.elapsed * 10)) * 12
        : actor.bobStyle === 'cheer'
          ? Math.abs(Math.sin(this.elapsed * 9.5)) * 18
          : actor.bobStyle === 'talk'
            ? Math.abs(Math.sin(this.elapsed * 7.2)) * 7
            : actor.bobStyle === 'tense'
              ? Math.sin(this.elapsed * 14) * 3
              : Math.sin(this.elapsed * 3.2) * 3.5;

    ctx.fillStyle = actor.depth === 'back' ? 'rgba(10, 7, 18, 0.36)' : 'rgba(10, 7, 18, 0.54)';
    ctx.beginPath();
    ctx.ellipse(x, footY - 4, 68 * sc, 16 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    const h = 320 * sc;
    const w = (img.naturalWidth / img.naturalHeight) * h;
    ctx.save();
    ctx.translate(x, footY - bob);
    if (actor.depth === 'back') ctx.globalAlpha = 0.9;
    ctx.scale(actor.facing === 'left' ? -1 : 1, 1);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();

    if (isSpeakingNow) {
      this.drawSpeakerIndicator(ctx, x, footY - h - bob - 26, actor.speakerColor ?? '#ffd586');
    }
  }

  /** Animated pixel-art 3-bar sound-wave bubble above the speaking character's head (matches TikTok LIVE GameEngine) */
  private drawSpeakerIndicator(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
    ctx.save();
    // Crisp dark pixel bubble + subtle gold/color rim so it pops over bright skies too
    ctx.fillStyle = '#0d0816';
    ctx.fillRect(x - 31, y - 22, 62, 34);
    ctx.fillStyle = color;
    ctx.fillRect(x - 29, y - 20, 58, 30);
    ctx.fillStyle = '#171221';
    ctx.fillRect(x - 26, y - 17, 52, 24);
    // Tail pointer pointing down toward character head
    ctx.fillStyle = '#0d0816';
    ctx.fillRect(x - 7, y + 12, 14, 7);
    ctx.fillStyle = '#171221';
    ctx.fillRect(x - 5, y + 10, 10, 6);
    // 3 animated sound-wave bars
    ctx.fillStyle = color;
    for (let i = 0; i < 3; i++) {
      const barH = 6 + Math.round(Math.abs(Math.sin(this.elapsed * 9.5 + i * 1.4)) * 11);
      ctx.fillRect(x - 15 + i * 12, y + 4 - barH, 6, barH);
    }
    ctx.restore();
  }

  private renderSpotlightBeat(
    ctx: CanvasRenderingContext2D,
    width: number,
    _height: number,
    beat: ReelsBeat,
    progress: number,
  ): void {
    const sp = beat.spotlight;
    if (!sp) return;

    ctx.save();
    ctx.fillStyle = sp.bgTint;
    ctx.beginPath();
    ctx.moveTo(0, 240);
    ctx.lineTo(width, 160);
    ctx.lineTo(width, 1188);
    ctx.lineTo(0, 1236);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = sp.accentColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 240);
    ctx.lineTo(width, 160);
    ctx.moveTo(0, 1236);
    ctx.lineTo(width, 1188);
    ctx.stroke();
    ctx.restore();

    const halo = ctx.createRadialGradient(width / 2, 620, 40, width / 2, 620, 400);
    halo.addColorStop(0, `${sp.accentColor}66`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 180, width, 1020);

    const img = this.getImg(sp.asset);
    if (img) {
      const zoom = 0.96 + progress * 0.08;
      const h = 650 * zoom;
      const w = (img.naturalWidth / img.naturalHeight) * h;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(width / 2, 975, 190, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(img, (width - w) / 2, 985 - h, w, h);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.fillText(sp.name, width / 2, 1068);

    ctx.fillStyle = sp.accentColor;
    ctx.font = '800 24px ui-monospace, monospace';
    ctx.fillText(sp.role, width / 2, 1110);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'italic 700 25px system-ui, sans-serif';
    ctx.fillText(`"${sp.tagline}"`, width / 2, 1154);
  }

  private renderCutsceneBeat(
    ctx: CanvasRenderingContext2D,
    width: number,
    _height: number,
    beat: ReelsBeat,
    progress: number,
  ): void {
    const cs = this.getImg(beat.cutsceneAsset);
    const zoom = (beat.zoomFrom ?? 1.02) + ((beat.zoomTo ?? 1.09) - (beat.zoomFrom ?? 1.02)) * progress;
    const csH = 1090;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, VIEW_TOP, width, csH);
    ctx.clip();

    if (cs) {
      const scale = Math.max(width / cs.naturalWidth, csH / cs.naturalHeight) * zoom;
      const dw = cs.naturalWidth * scale;
      const dh = cs.naturalHeight * scale;
      ctx.drawImage(cs, (width - dw) / 2, VIEW_TOP + (csH - dh) / 2, dw, dh);
    }

    this.drawLeaves(ctx, 0, VIEW_TOP, width, csH);
    ctx.restore();

    ctx.fillStyle = '#ffd166';
    ctx.fillRect(0, VIEW_TOP, width, 5);
    ctx.fillRect(0, VIEW_TOP + csH, width, 5);
  }

  private renderCliffhangerBeat(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    beat: ReelsBeat,
    progress: number,
  ): void {
    const ch = beat.cliffhanger;
    if (!ch) return;

    const bg = this.getImg(beat.bgAsset);
    if (bg) {
      const scale = Math.max(width / bg.naturalWidth, height / bg.naturalHeight) * (1.04 + progress * 0.04);
      const dw = bg.naturalWidth * scale;
      const dh = bg.naturalHeight * scale;
      ctx.drawImage(bg, (width - dw) / 2, (height - dh) / 2, dw, dh);
    }

    ctx.fillStyle = 'rgba(9, 6, 18, 0.78)';
    ctx.fillRect(0, 0, width, height);
    this.drawLeaves(ctx, 0, 0, width, height);

    // Dramatic Question Headline
    this.drawPixelCard(ctx, 44, 210, width - 88, 140, 'rgba(24, 16, 42, 0.96)', '#ffd166');
    ctx.fillStyle = '#ffd166';
    ctx.font = '900 33px system-ui, sans-serif';
    this.drawWrappedText(ctx, ch.headline, width / 2, 272, width - 160, 44, true);

    // Two Giant Glowing Pixel Tarot Cards (PILIHAN 1 vs PILIHAN 2!)
    const floatL = Math.sin(this.elapsed * 2.6) * 12;
    const floatR = Math.sin(this.elapsed * 2.6 + Math.PI) * 12;
    const cardW = 468;
    const cardH = 770;
    this.renderCliffhangerCard(ctx, {
      cx: width * 0.27,
      cy: 800 + floatL,
      w: cardW,
      h: cardH,
      tilt: -0.032,
      ribbonBg: '#dc2626',
      accent: '#ffd166',
      header: 'KOMEN "1"',
      tag: ch.leftTag,
      label: ch.leftLabel,
      art: this.getImg('tarot-back-left.png'),
    });
    this.renderCliffhangerCard(ctx, {
      cx: width * 0.73,
      cy: 812 + floatR,
      w: cardW,
      h: cardH,
      tilt: 0.032,
      ribbonBg: '#2563eb',
      accent: '#7dd3fc',
      header: 'KOMEN "2"',
      tag: ch.rightTag,
      label: ch.rightLabel,
      art: this.getImg('tarot-back-right.png'),
    });

    // High-Converting Marketing CTA Banner (Safely inside Reels/TikTok safe zone!)
    const pulse = 1 + Math.sin(this.elapsed * 5.2) * 0.018;
    ctx.save();
    ctx.translate(width / 2, 1348);
    ctx.scale(pulse, pulse);
    this.drawPixelCard(ctx, -492, -74, 984, 148, 'rgba(124, 45, 72, 0.96)', '#ffd166', '#450a0a', '#fff7ed');
    ctx.fillStyle = '#ffd166';
    ctx.font = '900 32px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TULIS "1" ATAU "2" DI KOMENTAR!', 0, -14);
    ctx.fillStyle = '#fff7ed';
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.fillText('Suara terbanyak jadi PART 2 • Main langsung di TikTok LIVE kami!', 0, 36);
    ctx.restore();
  }

  private renderCliffhangerCard(
    ctx: CanvasRenderingContext2D,
    cfg: {
      cx: number;
      cy: number;
      w: number;
      h: number;
      tilt: number;
      ribbonBg: string;
      accent: string;
      header: string;
      tag: string;
      label: string;
      art: HTMLImageElement | null;
    },
  ): void {
    const x = -cfg.w / 2;
    const y = -cfg.h / 2;
    ctx.save();
    ctx.translate(cfg.cx, cfg.cy);
    ctx.rotate(cfg.tilt);
    ctx.shadowColor = cfg.accent;
    ctx.shadowBlur = 28;
    if (cfg.art) {
      ctx.drawImage(cfg.art, x, y, cfg.w, cfg.h);
    } else {
      this.drawPixelCard(ctx, x, y, cfg.w, cfg.h, '#1e1633', cfg.accent);
    }
    ctx.shadowBlur = 0;

    // Top Header Badge
    ctx.fillStyle = cfg.ribbonBg;
    ctx.fillRect(x + 26, y + 32, cfg.w - 52, 62);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 26, y + 32, cfg.w - 52, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(cfg.header, 0, y + 74);

    // Bottom Choice Box
    const ry = y + cfg.h - 228;
    ctx.fillStyle = 'rgba(14, 10, 26, 0.94)';
    ctx.fillRect(x + 22, ry, cfg.w - 44, 200);
    ctx.strokeStyle = cfg.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 22, ry, cfg.w - 44, 200);

    ctx.fillStyle = cfg.accent;
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.fillText(cfg.tag, 0, ry + 48, cfg.w - 64);

    ctx.fillStyle = '#fff7ed';
    ctx.font = '700 24px system-ui, sans-serif';
    this.drawWrappedText(ctx, cfg.label, 0, ry + 94, cfg.w - 68, 34, true);
    ctx.restore();
  }

  private renderReelsSubtitle(
    ctx: CanvasRenderingContext2D,
    width: number,
    beat: ReelsBeat,
    progress: number,
  ): void {
    const fullText = beat.subtitle ?? beat.narration;
    // Split long narration into crisp 2-line viral subtitle chunks synced cleanly with progress!
    const sentences = fullText
      .split(/(?<=[.!?—])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const totalChars = sentences.reduce((acc, s) => acc + s.length, 0) || 1;
    let activeChunk = sentences[0] ?? fullText;
    const targetChar = progress * totalChars;
    let acc = 0;
    for (const s of sentences) {
      acc += s.length;
      if (targetChar <= acc) {
        activeChunk = s;
        break;
      }
      activeChunk = s;
    }

    const boxX = 52;
    const boxY = 1288;
    const boxW = width - 104;
    const boxH = 264;

    this.drawPixelCard(ctx, boxX, boxY, boxW, boxH, 'rgba(15, 10, 26, 0.90)', '#ffd166', '#2e1d44', '#ffd166');

    ctx.fillStyle = '#ffd166';
    ctx.font = '800 20px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NARATOR', width / 2, boxY + 42);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 34px system-ui, sans-serif';
    this.drawWrappedText(ctx, activeChunk, width / 2, boxY + 96, boxW - 76, 48, true);
  }

  private drawLeaves(ctx: CanvasRenderingContext2D, ox: number, oy: number, w: number, h: number): void {
    for (const leaf of this.leaves) {
      const lx = ox + ((leaf.x % w) + w) % w;
      const ly = oy + ((leaf.y % h) + h) % h;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = leaf.color;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(-leaf.size / 2, -leaf.size / 4, leaf.size, leaf.size * 0.55);
      ctx.restore();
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
    ctx.fillStyle = '#0d0816';
    ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
    ctx.fillStyle = borderColor;
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = innerColor;
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.fillStyle = bgColor;
    ctx.fillRect(x + 7, y + 7, w - 14, h - 14);

    const cs = 9;
    ctx.fillStyle = cornerColor;
    ctx.fillRect(x + 3, y + 3, cs, cs);
    ctx.fillRect(x + w - cs - 3, y + 3, cs, cs);
    ctx.fillRect(x + 3, y + h - cs - 3, cs, cs);
    ctx.fillRect(x + w - cs - 3, y + h - cs - 3, cs, cs);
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
}
