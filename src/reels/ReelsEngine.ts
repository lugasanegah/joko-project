import { choiceCards, drawChoiceCards, type PreviewChoice } from './choiceCards';
import { REELS_EPISODES, type Actor, type ReelsActorSpec, type ReelsBeat, type ReelsEpisode } from './episodes';
import { soleInset, spriteRect, spriteScale, stageGrid, stagePoint } from './motion';
import { drawPaddy, drawTerrace, lunchRows, plantingRoot, plantingSpot, seedOffsets } from './paddy';
import { timeline, usesCaptionTiming, weekShot, type Frame } from './timeline';
import { drawOpening, openingMotion } from './opening';

const sets = {
  kebakaran: 'reels/ep02-rumah-terbakar.png',
  rumah_karto: 'reels/ep03-rumah-karto.png',
  pemakaman: 'reels/ep03-pemakaman-tua.png',
  jemuran: 'reels/halaman-jemur-v2.png',
  dalam_lumbung: 'reels/dalam-lumbung-v3.png',
  sawah: 'bg-sawah-garap.jpg', senja: 'bg-sawah-senja.jpg', kampung: 'bg-kampung-tetangga.jpg',
  pasar: 'bg-pasar-solo-revisi.jpg', lumbung: 'layer-far-sky.jpg',
};
const foreground = 'layer-foreground.png';
const fronds = 'layer-sawah-depan.png';
const cemeteryParallax = 'reels/ep03-parallax-pohon-malam.png';
const village = 'layer-mid-village.png';
const stall = 'reels/lapak.png';
const soloMarket = 'reels/ep02-pasar-solo.png';
const riceStall = 'reels/ep02-lapak-beras.png';
const hay = 'reels/jerami.png';
const sacks = 'prop-karung-beras.png';
const book = 'item-buku_bapak.png';
const ticket = 'v5/prop-karcis-timbang.png';
const lunch = 'reels/bekal-pematang.png';
const scene = 'cs01-laras-senja.jpg';
const names: Record<Actor, string> = {
  bapak: 'Bapak', joko: 'Joko', karto: 'Mbah Karto', darmi: 'Bu Darmi', laras: 'Laras', sura: 'Bang Sura', oyen: 'Oyen',
  anakBuah: 'Anak buah Sura',
  priaMisterius: 'Pria misterius', priaKedua: 'Pria kedua',
};
const gold = '#ffda82';
const white = '#fff8e5';
const ease = (p: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, p)));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

const memoryWeight = (frame: Frame) => ease(Math.min(frame.progress, 1 - frame.progress) / 0.095);

export function assetsFor(episode: ReelsEpisode) {
  const files = new Set<string>();
  for (const b of episode.beats) {
    if (b.mode === 'intertitle') continue;
    if (b.mode === 'opening') {
      files.add(sets.lumbung);
      files.add(village);
    }
    files.add(b.illustration ?? (b.mode === 'cutscene' ? scene : b.prop === 'riceStall' ? soloMarket : sets[b.location]));
    if (b.location === 'pasar') {
      if (b.mode !== 'cutscene') files.add(b.prop === 'riceStall' ? riceStall : stall);
    }
    else if (b.location === 'pemakaman') {
      if (b.mode !== 'cutscene') files.add(cemeteryParallax);
    }
    else if (b.location !== 'dalam_lumbung' && b.location !== 'kebakaran' && b.location !== 'rumah_karto') {
      files.add(foreground); files.add(fronds);
    }
    if (b.location === 'lumbung') files.add(village);
    if (b.lunch) files.add(lunch);
    if (b.cliffhanger) {
      for (const card of choiceCards) files.add(card.back);
    }
    if (b.prop === 'straw') files.add(hay);
    if (b.prop === 'seedlings' || b.prop === 'crookedRows') files.add(plantingSpot.pose);
    if (b.prop === 'rice' || b.prop === 'ticket') files.add(sacks);
    if (b.prop === 'ticket') files.add(ticket);
    if (b.prop === 'book') files.add(book);
  }
  for (const beat of episode.beats) for (const actor of [...beat.actors, ...(beat.weeks?.actors ?? [])]) {
    files.add(actor.pose);
    if (actor.beforeReaction) files.add(actor.beforeReaction.pose);
    if (actor.walk) files.add(actor.walk);
  }
  return files;
}

export class ReelsEngine {
  readonly episode: ReelsEpisode;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly images: Record<string, HTMLImageElement> = {};
  private clock: ReturnType<typeof timeline>;
  private elapsed = 0;
  showGrid = false;
  previewChoice?: PreviewChoice;

  constructor(canvas: HTMLCanvasElement, id = 'ep01') {
    this.episode = Object.hasOwn(REELS_EPISODES, id) ? REELS_EPISODES[id] : REELS_EPISODES.ep01;
    this.clock = timeline(this.episode);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');
    this.ctx = ctx;
    for (const file of assetsFor(this.episode)) {
      const img = new Image();
      img.src = '/assets/hd-pixel/' + file;
      this.images[file] = img;
    }
  }

  areAssetsLoaded() {
    return Object.values(this.images).every(i => i.complete && i.naturalWidth > 0);
  }

  async ready() {
    await Promise.all(Object.values(this.images).map(i => i.decode()));
  }

  get audioCues() { return this.clock.cues; }
  get starts() { return this.clock.starts; }
  get duration() { return this.clock.duration; }

  setVoiceDurations(map: Record<string, number>) {
    this.clock = timeline(this.episode, map);
    this.elapsed = 0;
  }

  stepFixed(dt: number) {
    return this.seek(this.elapsed + dt);
  }

  seek(seconds: number) {
    const state = this.clock.at(seconds);
    this.elapsed = state.elapsed;
    this.paint(this.episode.beats[state.beatIndex], state);
    return state;
  }

  // Props and actors share a foot anchor, so zoom never lifts them from the ground.
  private image(file: string, x: number, bottom: number, height: number, flip = false) {
    const c = this.ctx;
    const img = this.images[file];
    const width = height * img.naturalWidth / img.naturalHeight;
    c.save();
    c.translate(Math.round(x), Math.round(bottom));
    if (flip) c.scale(-1, 1);
    c.drawImage(img, -width / 2, -height, width, height);
    c.restore();
  }

  private fade(y: number, end: number, color: string, opacity = 1) {
    const c = this.ctx;
    const gradient = c.createLinearGradient(0, y, 0, end);
    gradient.addColorStop(0, color + '00');
    gradient.addColorStop(1, color);
    c.save();
    c.globalAlpha = opacity;
    c.fillStyle = gradient;
    c.fillRect(0, end < y ? 0 : y, 1080, end < y ? y : 1920 - y);
    c.restore();
  }

  private paint(beat: ReelsBeat, f: Frame) {
    if (beat.mode === 'intertitle') {
      const c = this.ctx;
      c.save();
      c.fillStyle = '#000';
      c.fillRect(0, 0, 1080, 1920);
      if (f.speech > 0 && f.speech < 1) {
        c.textBaseline = 'middle';
        const speaker = beat.speaker ? names[beat.speaker] : beat.offscreenSpeaker;
        const centerY = speaker ? 1000 : 960;
        if (speaker) {
          c.textAlign = 'center';
          this.text(speaker.toUpperCase(), 540, 852, 40, gold);
        }
        // Anchor each complete line before revealing its letters, even after a seek.
        c.textAlign = 'left';
        c.font = '900 70px Arial, sans-serif';
        const lines = this.balancedLines(beat.narration);
        const elapsed = f.local - (beat.leadSec ?? 0) - (speaker ? 0.15 : 0);
        let remaining = Math.floor(elapsed * 26);
        for (let i = 0; i < lines.length && remaining > 0; i++) {
          const line = lines[i];
          const x = 540 - c.measureText(line).width / 2;
          const y = centerY + (i - (lines.length - 1) / 2) * 88;
          this.text(line.slice(0, remaining), x, y, 70, '#fff');
          remaining -= line.length + 1;
        }
      }
      c.restore();
      return;
    }
    if (beat.mode === 'opening') {
      const motion = openingMotion(f.local);
      if (motion.landed) this.stage(beat, f, motion.settle);
      drawOpening(this.ctx, this.episode, motion, this.images[sets.lumbung], this.images[village], this.images[foreground]);
      return;
    }
    this.stage(beat, f, 0);
  }

  private stage(beat: ReelsBeat, f: Frame, settle: number) {
    const shot = weekShot(beat, f);
    const b = beat.weeks ? { ...beat, actors: shot.actors, growth: shot.growth, daylight: shot.daylight,
      sceneLabel: 'Minggu ke-' + shot.week } : beat;
    const c = this.ctx;
    const t = f.elapsed;
    const p = ease(f.progress);
    const pan = mix(b.camera[0], b.camera[1], p);
    const market = b.location === 'pasar';
    const atStall = b.prop === 'riceStall';
    const indoors = b.location === 'dalam_lumbung' || b.location === 'rumah_karto';
    const cemetery = b.location === 'pemakaman';
    const fire = b.location === 'kebakaran';
    const final = b.mode === 'cliffhanger';
    const close = b.mode === 'cutscene';
    const ground = final ? stageGrid.vote : stageGrid.floor;
    c.fillStyle = '#25172d';
    c.fillRect(0, 0, 1080, 1920);
    c.save();
    // Use the same lens at both sides of a continuous dialogue cut.
    const zoom = b.zoom ? mix(b.zoom[0], b.zoom[1], f.progress)
      : b.mode === 'hook' ? 1.03 - 0.03 * p
      : b.mode === 'cutscene' ? 1 + 0.055 * p
      : 1 + (pan + 1) * (atStall ? 0.025 : market ? 0.054 : 0.046);
    c.translate(540, ground + settle * 174);
    c.scale(1 + settle * 0.09, 1 + settle * 0.09);
    c.scale(zoom, zoom);
    c.translate(-540, -ground);

    if (close) {
      if (b.illustration) {
        this.image(b.illustration, 540, 1440, 1440);
        if (b.illustration === 'reels/kalung-senja.png') {
          // One sunset reflection on the upper rim, in the same camera space as the art.
          const glint = Math.sin(Math.PI * Math.min(1, f.local / 1.25)) ** 2;
          c.save();
          c.translate(373, 1131);
          c.globalAlpha = glint;
          c.shadowColor = gold;
          c.shadowBlur = 22;
          c.fillStyle = white;
          c.fillRect(-2, -29 * glint, 4, 58 * glint);
          c.fillRect(-19 * glint, -2, 38 * glint, 4);
          c.restore();
        }
      } else this.image(scene, 540 - pan * 65, 1480, 1550);
    } else {
      const barn = b.location === 'lumbung';
      const alley = b.location === 'kampung';
      const h = barn ? 2100 : alley ? 1680 : 1520;
      const top = alley ? -164 : final ? ground - 1079 : -30;
      this.image(atStall ? soloMarket : sets[b.location], 540 - pan * (barn ? 22 : 52), h + top, h);
      if (fire) {
        this.firelight(t, pan);
        this.rain(t, pan, false);
      } else if (!indoors && !cemetery) this.sky(t, pan, market);
      if (barn) this.image(village, 540 - pan * 75, 1620, 2270);
      if (atStall) {
        const x = 155 - pan * 78, y = ground - 85;
        this.groundShadow(x, y - 8, 242, 38);
        // The sack rests 69 source pixels above the bottom of the transparent sheet.
        this.image(riceStall, x, y + 69 * 340 / 1096, 340);
      } else if (market) this.image(stall, 440 - pan * 138, final ? ground + 178 : 1240, 1300);
      if (b.prop === 'rice' || b.prop === 'ticket') {
        this.image(sacks, 165 - pan * 78, ground - 15, 215);
      }
      const growth = b.location === 'sawah' ? b.growth : undefined;
      if (growth !== undefined) drawTerrace(c, t, pan, growth);
      if (b.effect === 'ripples') this.ripples(f.local, pan);
      const rows = b.prop === 'crookedRows' ? lunchRows(pan) : [];
      for (const shoot of rows) if (shoot.y <= ground) this.drawShoot(shoot, t);
      for (const actor of b.actors) this.actor(actor, b, shot.motion, ground, pan);
      if (cemetery) this.image(cemeteryParallax, 540 - pan * 115, h + top, h);
      if (fire) this.rain(t, pan, true);
      if (b.pendant) this.pendant(b.pendant, f.local, ground, pan);
      for (const shoot of rows) if (shoot.y > ground) this.drawShoot(shoot, t);
      if (b.location === 'sawah') {
        if (growth !== undefined) {
          drawPaddy(c, t, pan, growth, { planting: b.actors.some(a => a.pose === plantingSpot.pose), harvestX: b.harvestX });
        } else if (b.prop !== 'crookedRows') {
          this.rice(t, pan, Number(Boolean(b.actors[0]?.pose.includes('harvest'))), !!b.daylight);
        }
      }
      if (b.prop === 'seedlings') this.seedlings(plantingRoot - pan * stageGrid.pan, ground, t);
      if (b.lunch) this.image(lunch, b.lunch - pan * 101, ground + 29, 147);
      if (b.prop === 'straw') this.image(hay, 895 - pan * 133, ground + 35, 292);
      if (b.prop === 'book') this.ledger(pan, f.progress);
      if (b.prop === 'ticket') {
        c.save();
        c.translate(514 - pan * 102, ground - (b.mode === 'hook' ? 193 : 146) - ease(f.local / 0.45) * 40);
        c.rotate(-0.14);
        this.image(ticket, 0, 0, 145 + p * 12);
        c.restore();
      }
    }
    const guideTransform = this.showGrid && !close ? c.getTransform() : undefined;
    c.restore();

    if (b.daylight && !close && !indoors) {
      const colors = {
        morning: ['#86cdfb', '#ffe2a7', '#95c8fc12'],
        noon: ['#64bdf2', '#d5f2ff', '#ffdf6a0d'],
        evening: ['#955396', '#ff9555', '#bd482c38'],
      };
      const [sky, glow, tint] = colors[b.daylight];
      const light = c.createLinearGradient(0, 0, 0, final ? 390 : 720);
      light.addColorStop(0, sky);
      light.addColorStop(0.46, sky + '99');
      light.addColorStop(0.64, glow + '78');
      light.addColorStop(1, tint);
      c.save();
      if (atStall) c.globalAlpha = 0.25;
      c.fillStyle = light;
      c.fillRect(0, 0, 1080, 1920);
      c.restore();
      const previous = this.episode.beats[f.beatIndex - 1];
      const next = this.episode.beats[f.beatIndex + 1];
      const flash = b.weeks ? shot.flash : previous?.weeks ? 0.94 * (1 - ease(f.local / 0.18))
        : next?.weeks ? 0.94 * (1 - ease((f.duration - f.local) / 0.18)) : 0;
      if (flash > 0) {
        c.save();
        c.globalAlpha = flash;
        c.fillStyle = '#ffedbc';
        c.fillRect(0, 0, 1080, 1920);
        c.restore();
      } else if (b.pendant !== 'fall' && !b.weeks && previous && !previous.weeks
        && (previous.illustration || previous.daylight !== b.daylight) && f.local < 0.85) {
        c.save();
        c.globalAlpha = 0.68 * (1 - ease(f.local / 0.85));
        c.fillStyle = glow;
        c.fillRect(0, 0, 1080, 1920);
        c.restore();
      }
    }
    this.fade(final ? 830 : b.illustration ? 1220 : 1000, final ? 1150 : 1430, market ? '#241325' : '#21162c');
    c.save();
    c.globalAlpha = 0.66;
    if (market && !close && !atStall) {
      this.image(sacks, 70 - pan * 192, 2075, 714);
      this.image(sacks, 1070 - pan * 175, 1970, 571, true);
    } else if (!market && !indoors && !fire && !cemetery) {
      this.image(foreground, 540 - pan * 165, 1975, 621);
      this.image(fronds, 510 - pan * 245 + 23 * Math.sin(t * 1.3), 1845, 562);
      this.grass(t, pan);
    }
    c.restore();
    this.fade(b.illustration ? 1250 : 1070, b.illustration ? 1380 : 1280, '#100e20', 0.51);
    this.fade(1680, 1920, '#100e20', 0.7);
    this.fade(final ? 480 : fire ? 365 : b.mode === 'hook' ? 790 : 635, 0, '#191127');
    if (!fire) this.dust(t, pan, b.location === 'senja');
    if (b.effect === 'memory') {
      // Desaturate the composited scene, leaving captions and progress in full colour.
      c.save();
      c.globalCompositeOperation = 'saturation';
      c.globalAlpha = memoryWeight(f);
      c.fillStyle = '#808080';
      c.fillRect(0, 0, 1080, 1920);
      c.restore();
    }
    if (b.effect === 'lanternReveal') {
      // Sweep warm lantern illumination across a shrouded night tombstone so the inscription emerges from darkness.
      const sweep = ease(Math.min(1, Math.max(0, (f.progress - 0.08) / 0.72)));
      const flicker = 1 + 0.03 * Math.sin(t * 11) + 0.02 * Math.sin(t * 19);
      const lx = mix(220, 480, sweep);
      const ly = mix(1180, 740, sweep);
      const innerR = mix(75, 420, sweep) * flicker;
      const outerR = mix(230, 960, sweep) * flicker;
      c.save();
      const shadow = c.createRadialGradient(lx, ly, innerR, lx, ly, outerR);
      shadow.addColorStop(0, 'rgba(6, 8, 18, 0)');
      shadow.addColorStop(0.55, `rgba(6, 8, 18, ${(0.88 - 0.56 * sweep).toFixed(3)})`);
      shadow.addColorStop(1, `rgba(5, 6, 16, ${(0.96 - 0.30 * sweep).toFixed(3)})`);
      c.fillStyle = shadow;
      c.fillRect(0, 0, 1080, 1440);
      // Subtle warm amber lantern bloom as the light reaches the carved plaque.
      c.globalCompositeOperation = 'lighter';
      const bloom = c.createRadialGradient(lx, ly, 0, lx, ly, outerR * 0.65);
      bloom.addColorStop(0, `rgba(255, 198, 96, ${(0.18 * sweep * flicker).toFixed(3)})`);
      bloom.addColorStop(1, 'rgba(255, 160, 40, 0)');
      c.fillStyle = bloom;
      c.fillRect(0, 0, 1080, 1440);
      c.restore();
    }
    if (guideTransform) {
      c.save();
      c.setTransform(guideTransform);
      this.guides(b, shot.motion, ground, pan);
      c.restore();
    }
    if (b.mode !== 'opening') this.titles(b, f);
    if (f.local < 0.65 && this.episode.beats[f.beatIndex - 1]?.effect === 'cutToBlack') {
      c.save();
      c.globalAlpha = 1 - ease(f.local / 0.65);
      c.fillStyle = this.episode.beats[f.beatIndex - 1].location === 'kebakaran' ? '#000' : '#050410';
      c.fillRect(0, 0, 1080, 1920);
      c.restore();
    }
    if (b.effect === 'blackout' || b.effect === 'cutToBlack') {
      c.save();
      const elapsed = f.local - f.duration + b.tailPauseSec;
      c.globalAlpha = b.effect === 'cutToBlack' ? Number(elapsed >= 0) : ease(elapsed / 1.15);
      c.fillStyle = fire ? '#000' : '#050410';
      c.fillRect(0, 0, 1080, 1920);
      c.restore();
    }
  }

  // Both layers run on episode time so dialogue changes and scrubbing preserve the storm.
  private rain(t: number, pan: number, near: boolean) {
    const c = this.ctx;
    c.save();
    c.strokeStyle = near ? '#d6e6ff66' : '#aabfea59';
    c.lineWidth = near ? 2.8 : 1.5;
    c.beginPath();
    for (let i = 0; i < (near ? 54 : 185); i++) {
      const depth = (i * 0.61803) % 1;
      const speed = (near ? 1470 : 820) + 360 * depth;
      const length = (near ? 52 : 22) * (0.7 + depth);
      const y = (i * 313 + speed * t) % 1550 - 120;
      const x = (i * 733 % 1420) - 35 - y * 0.16 - pan * (near ? 185 : 62);
      c.moveTo(x, y);
      c.lineTo(x - length * 0.16, y + length);
    }
    c.stroke();
    c.restore();
  }

  private firelight(t: number, pan: number) {
    const c = this.ctx;
    const center = 540 - pan * 52;
    c.save();
    c.globalCompositeOperation = 'lighter';
    // Independent pulses for the roof, doorway and their reflections in the road.
    for (const [dx, y, radius] of [[125, 405, 300], [0, 750, 235], [0, 1045, 330]]) {
      const x = center + dx;
      const glow = c.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, '#ff751e');
      glow.addColorStop(1, '#ff490000');
      c.globalAlpha = 0.21 + 0.08 * Math.sin(t * 8 + y) + 0.055 * Math.sin(t * 17 + dx);
      c.fillStyle = glow;
      c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    for (let i = 0; i < 60; i++) {
      const age = (i * 0.317 + t * (0.42 + (i % 7) * 0.068)) % 1;
      const x = center + (i * 137 % 760) - 340 - age * 95 + 19 * Math.sin(7 * age + i);
      c.globalAlpha = Math.sin(Math.PI * age);
      c.fillStyle = i % 2 ? '#ff862b' : '#ffbc53';
      c.fillRect(x, 537 - age * 420 + 65 * Math.sin(i), 2 + i % 3, 4 + i % 5);
    }
    c.restore();
  }

  private pendant(action: NonNullable<ReelsBeat['pendant']>, local: number, ground: number, pan: number) {
    const c = this.ctx;
    const fromJoko = action === 'fall';
    // His collar is close to the ground in the first collapsed pose.
    const drop = action === 'floor' ? 1 : Math.min(1, local / (fromJoko ? 0.62 : 0.52));
    const x = mix(fromJoko ? 415 : 597, 550, drop) - pan * stageGrid.pan;
    const y = ground - 13 - (fromJoko ? 80 : 260) * (1 - drop * drop);
    c.save();
    c.translate(x, y);
    c.rotate((1 - drop) * (fromJoko ? -2 : 2));
    c.beginPath();
    c.moveTo(-56, -6);
    c.bezierCurveTo(-42, 12, -28, -30, 0, -13);
    c.quadraticCurveTo(15, -23, 43, -6);
    c.lineWidth = 5;
    c.strokeStyle = '#391f28';
    c.stroke();
    c.shadowColor = '#ffd36c';
    c.shadowBlur = 13 + Math.sin(local * 5) * 5;
    for (const [radius, color] of [[19, '#522434'], [16, gold], [11, '#07869e'], [7, '#59e4ed']] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(0, 0, radius, 0, 2 * Math.PI);
      c.fill();
      c.shadowBlur = 0;
    }
    c.fillStyle = white;
    c.fillRect(-6, -7, 5, 5);
    c.restore();
  }

  private guides(b: ReelsBeat, f: Frame, ground: number, pan: number) {
    const c = this.ctx;
    c.fillStyle = '#77fff8';
    c.fillRect(-100, ground - 1, 1280, 3);
    for (let i = -10; i <= 120; i++) {
      const x = i * stageGrid.step - pan * stageGrid.pan;
      c.fillRect(x, ground - (i % 10 ? 5 : 24), 2, i % 10 ? 10 : 48);
    }
    c.fillStyle = '#ff6eac';
    for (const actor of b.actors) {
      const { x, y } = stagePoint(actor, b.actors, f, ground, pan);
      c.fillRect(x - 7, y - 7, 14, 14);
    }
  }

  private rice(t: number, pan: number, growth: number, wide: boolean) {
    const ripe = growth > 0.72;
    const c = this.ctx;
    // Separate rows flank the actor. The nearest row moves fastest with the camera.
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 20; i++) {
        const world = i * 75 - 165;
        if (world > (wide ? 60 : 245) && world < (wide ? 970 : 799)) continue;
        const x = world - pan * (row ? 154 : 111);
        const y = 1032 + row * 98 + Math.sin(i * 37) * 14;
        const height = (66 + growth * 88) * (1 + row * 0.33 + Math.sin(i) * 0.17);
        c.fillStyle = '#50372466';
        c.fillRect(x - 18, y, 53, 8);
        for (let stalk = -2; stalk <= 2; stalk++) {
          const wind = 0.13 * Math.sin(t * 2 - i * 0.5 + row);
          c.fillStyle = ripe ? '#929030' : '#628725';
          for (let j = 0; j <= 14; j++) {
            const u = j / 14;
            const dx = height * u * u * (wind + stalk * 0.17);
            const dy = height * (u - 0.05 * Math.abs(stalk) * u);
            if (j === 10) c.fillStyle = ripe ? '#f6c444' : '#adc83b';
            c.fillRect(Math.round(x + dx), Math.round(y - dy), j > 10 && ripe ? 11 : 6, Math.ceil(height / 14) + 2);
          }
        }
      }
    }
  }

  private ledger(pan: number, progress: number) {
    const c = this.ctx;
    const x = 513 - pan * 96;
    const open = ease((progress - 0.19) / 0.19);
    if (!open) {
      this.image(book, x, 990, 202);
      return;
    }
    c.save();
    c.translate(x, 893);
    c.rotate(-0.08);
    c.scale(0.55 + open * 0.37, 0.92);
    c.fillStyle = '#35182a';
    c.fillRect(-157, -112, 314, 237);
    c.fillStyle = '#733829';
    c.fillRect(-151, -108, 302, 226);
    c.fillStyle = '#bf8451';
    c.fillRect(-145, -94, 288, 207);
    for (const left of [-142, 4]) {
      c.fillStyle = '#ffe6ac';
      c.fillRect(left, -100, 138, 206);
      c.fillStyle = '#dab477';
      c.fillRect(left + (left < 0 ? 127 : 0), -100, 10, 206);
      c.fillStyle = '#825333';
      c.fillRect(left + 17, -81, 55, 8);
      if (left < 0) {
        for (let i = 0; i < 8; i++) {
          c.fillRect(left + 13, -59 + i * 19, 44 + (i * 17 % 28), 4);
          c.fillRect(left + 94, -59 + i * 19, 23, 4);
        }
      } else {
        for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
          c.fillStyle = ['#cd9b5f', '#87914b', '#b7ac5b'][(i + j * 2) % 3];
          c.fillRect(21 + i * 35, -60 + j * 33, 31, 28);
        }
        c.fillStyle = '#825333';
        c.fillRect(21, 82, 77, 4);
      }
    }
    c.strokeStyle = '#b83025';
    c.lineWidth = 9;
    c.beginPath();
    c.ellipse(72, 17, 40, 33, -0.18, -1, 6.65 * ease((progress - 0.4) / 0.33) - 1);
    c.stroke();
    c.restore();
  }

  private ripples(local: number, pan: number) {
    const c = this.ctx;
    c.save();
    c.lineWidth = 3;
    c.strokeStyle = '#fff5c2';
    for (let i = 0; i < 5; i++) {
      const x = 650 + i * 74 - pan * 52;
      const y = 963 + Math.cos(i * 4) * 47;
      const cycle = (local * 0.58 + i * 0.38) % 1;
      c.globalAlpha = 0.84 * Math.sin(Math.PI * cycle);
      c.beginPath();
      c.ellipse(x, y, 9 + cycle * 62, 2 + cycle * 9, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  private sky(t: number, pan: number, market: boolean) {
    const c = this.ctx;
    c.save();
    c.fillStyle = '#fff8d320';
    // Different wind speeds keep the horizon moving on long lines.
    for (let i = 0; i < 5; i++) {
      const x = ((i * 379 + t * 17) % 1570) - 315 - pan * 20;
      const y = 96 + (i * 59) % 195;
      c.fillRect(x, y, 218, 6);
      c.fillRect(x + 75, y - 7, 106, 7);
    }
    if (!market) {
      c.strokeStyle = '#44324eb9';
      c.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const x = (t * 63 % 1480) - 220 + i * 47 - pan * 38;
        const y = 278 + 38 * Math.sin(t * 0.68 + i) + 8 * i;
        const dy = 7 * Math.sin(t * 5 + i);
        c.beginPath();
        c.moveTo(x - 12, y - dy);
        c.lineTo(x, y);
        c.lineTo(x + 12, y - dy);
        c.stroke();
      }
    }
    c.restore();
  }

  private grass(t: number, pan: number) {
    const c = this.ctx;
    c.save();
    for (const side of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const x = (side < 0 ? -60 : 1140) + side * (i * 13 - 65) - pan * 124;
        const sway = 32 * Math.sin(t * 1.25 + i * 0.45);
        const length = 265 + (i * 237 % 380);
        c.fillStyle = i % 2 ? '#75572d' : '#b6823a';
        for (let j = 0; j < 54; j++) {
          const u = j / 53;
          const bx = x + (sway - side * (100 + i * 9)) * u * u;
          const by = 1700 - length * u * (1.52 - 0.57 * u);
          c.fillRect(Math.round(bx), Math.round(by), 7, 21);
          if (j > 42) c.fillRect(Math.round(bx) - (j % 2 ? 9 : 0), Math.round(by), 15, 15);
        }
      }
    }
    c.restore();
  }

  private dust(t: number, pan: number, glow: boolean) {
    const c = this.ctx;
    c.save();
    for (let i = 0; i < 68; i++) {
      const z = (i % 4 + 1) / 4;
      const x = ((i * 547 + 37 * z * t) % 1540) - 230 - pan * z * 232;
      const y = 1910 - (i * 281 + t * z * 66) % 1870 + 16 * Math.sin(i + t);
      const size = 2 + 6 * z;
      c.globalAlpha = (0.5 + 0.38 * Math.sin(i + t * 2)) * z;
      c.fillStyle = glow ? '#ffed81' : '#ffdfa7';
      if (glow) {
        c.shadowColor = '#ffab28';
        c.shadowBlur = 19;
      }
      c.fillRect(Math.round(x), Math.round(y), size, size);
    }
    c.restore();
  }

  private groundShadow(x: number, y: number, rx: number, ry: number) {
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, '#331921bc');
    shade.addColorStop(0.56, '#3319218a');
    shade.addColorStop(1, '#33192100');
    c.fillStyle = shade;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  private actor(a: ReelsActorSpec, b: ReelsBeat, f: Frame, ground: number, pan: number) {
    const c = this.ctx;
    const cat = a.who === 'oyen';
    const { file, frame, x, y, entry } = stagePoint(a, b.actors, f, ground, pan);
    const talking = b.speaker === a.who && f.speech > 0 && f.speech < 1;
    const sheet = this.images[file];
    const rect = frame === undefined ? undefined : spriteRect(file, frame, sheet.naturalWidth, sheet.naturalHeight);
    const scale = spriteScale(a, file, sheet.naturalHeight);
    const base = scale * (rect?.h ?? sheet.naturalHeight);
    const breath = Math.sin(f.elapsed * 2.4 + a.x) * 2;
    c.save();
    if (a.who === 'bapak' && b.effect === 'memory') c.globalAlpha = memoryWeight(f);
    if (b.prop === 'riceStall') {
      this.groundShadow(x, y - 4, base * 0.31, base * 0.047);
    } else if (!a.lap) {
      c.fillStyle = '#29152f66';
      c.beginPath();
      c.ellipse(x, y - 4, base * (cat ? 0.4 : 0.26), base * 0.041, 0, 0, Math.PI * 2);
      c.fill();
    }
    if (talking) {
      c.shadowColor = '#ffce73';
      c.shadowBlur = 17;
    }
    c.translate(x, y);
    if (talking) c.rotate(0.009 * Math.sin(f.local * 7));
    if (rect) {
      const r = rect;
      const left = entry < 1 ? a.stride?.left ?? a.left : a.left;
      if (left) c.scale(-1, 1);
      c.drawImage(sheet, r.sx, r.sy, r.w, r.h, -r.pivot * scale, -r.floor * scale - breath, r.w * scale, r.h * scale + breath);
    } else {
      const height = base * (b.cliffhanger ? 0.7 : 1) + breath + (talking ? 5 * Math.sin(f.local * 12) : 0);
      this.image(file, 0, soleInset(file) * height / sheet.naturalHeight, height, a.left);
    }
    c.restore();
    if (file === plantingSpot.pose && frame !== undefined) {
      this.seedlings(x + (plantingRoot - plantingSpot.x), y, f.elapsed, frame);
    }
  }

  private drawShoot({ x, y, scale, phase }: ReturnType<typeof lunchRows>[number], t: number) {
    this.sprout(x, y, scale, 0.06 * Math.sin(t * 1.7 + phase) + Math.sin(phase) * 0.09);
  }

  // Reuse the isolated seedling from the last planting pose, pivoted at its root.
  private sprout(x: number, y: number, scale: number, lean = 0) {
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    c.rotate(lean);
    c.scale(scale, scale);
    c.drawImage(this.images[plantingSpot.pose], 1430, 830, 92, 120, -42, -116, 92, 120);
    c.restore();
  }

  private seedlings(x: number, y: number, time: number, frame?: number) {
    const c = this.ctx;
    c.save();
    // Two neighbours stay planted when Joko pulls the middle seedling back out.
    for (const dx of seedOffsets) {
      const cx = Math.round(x + dx);
      const cy = Math.round(y + dx * 0.12);
      if (dx === 0 && frame === undefined) {
        this.sprout(cx, cy, spriteScale(plantingSpot, plantingSpot.pose, 0));
        continue;
      }
      if (dx !== 0) {
        for (let i = 0; i < 15; i++) {
          const sway = i * Math.sin(time * 2 + dx) * 0.22;
          for (const side of [-1, 0, 1]) {
            c.fillStyle = side === 0 ? '#bad739' : '#73992b';
            c.fillRect(cx + Math.round(sway + side * i * i * 0.1), cy - i * (side ? 4 : 5), 5, 6);
          }
        }
      }
      if (dx === 0 && frame !== undefined && (frame < 3 || frame > 5)) continue;
      const pulse = (time * 1.45 + dx) % 1;
      c.strokeStyle = '#ffefaf';
      c.globalAlpha = dx ? 0.22 : 0.75 * (1 - pulse);
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(cx, cy, dx ? 26 : 14 + 37 * pulse, dx ? 4 : 3 + 6 * pulse, 0, 0, Math.PI * 2);
      c.stroke();
      c.globalAlpha = 1;
    }
    c.restore();
  }

  private text(str: string, x: number, y: number, size: number, color = white, width = 930) {
    const c = this.ctx;
    c.font = '900 ' + size + 'px Arial, sans-serif';
    c.fillStyle = color;
    c.fillText(str, x, y, width);
  }

  private titles(b: ReelsBeat, f: Frame) {
    const c = this.ctx;
    c.save();
    c.shadowColor = '#110919dc';
    c.shadowBlur = 14;
    c.shadowOffsetY = 4;
    c.textAlign = 'center';
    if (b.mode === 'hook') {
      this.text(this.episode.seriesTitle, 522, 310, 35, gold);
      this.text('Sudah bayar.', 522, 388, 79);
      this.text('Kenapa masih diusir?', 522, 459, 73, gold);
      this.text('TEASER', 495, 1212, 34, gold);
      this.text(this.episode.episodeTitle, 495, 1292, 65, white, 819);
    } else if (b.cliffhanger) {
      this.fade(780, 1075, '#171126', 0.68);
      drawChoiceCards(c, b.cliffhanger, this.images, f, this.episode.seriesTitle,
        this.episode.silent ? b.narration : 'Kalau kamu jadi Joko…', this.previewChoice);
    } else {
      const labelY = b.illustration || b.location === 'kebakaran' || b.location === 'rumah_karto' || b.location === 'pemakaman' ? 200 : 329;
      this.text(b.sceneLabel.toUpperCase(), 525, labelY, 36, white, 850);
      c.fillStyle = gold;
      c.fillRect(452, labelY + 28, 146, 4);
      c.fillRect(452, labelY + 28, 146 * f.progress, 10);
      this.caption(b, f);
    }
    c.restore();
  }

  private caption(b: ReelsBeat, f: Frame) {
    const c = this.ctx;
    const speaker = b.speaker ? names[b.speaker] : b.offscreenSpeaker;
    if (speaker) {
      this.text(speaker.toUpperCase(), usesCaptionTiming(this.episode) ? 527 : 490, b.illustration ? 1310 : 1163, 37, gold);
    }
    c.font = '900 54px Arial, sans-serif';
    const pages = b.captions;
    if (!pages.length) return;
    let page = 0;
    let offset = f.speech * b.narration.length;
    while (page < pages.length - 1 && offset > pages[page].length) {
      offset -= pages[page].length + 1;
      page++;
    }
    const lines = this.balancedLines(pages[f.page ?? page]);
    lines.forEach((line, i) => this.text(line, usesCaptionTiming(this.episode) ? 527 : 490, (b.illustration ? 1390 : 1242) + i * 65, 54, white, 835));
  }

  private balancedLines(text: string) {
    const c = this.ctx;
    const words = text.split(' ');
    let lines = [text];
    if (c.measureText(lines[0]).width > 830) {
      let best = Infinity;
      for (let i = 1; i < words.length; i++) {
        const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
        const width = Math.max(...pair.map(s => c.measureText(s).width));
        if (width < best) {
          best = width;
          lines = pair;
        }
      }
    }
    return lines;
  }
}
