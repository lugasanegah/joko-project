import type { ChatEventPayload, GiftEventPayload, LikeEventPayload } from '../types';
import { drawJokoCrest, drawOpening, openingMotion } from '../reels/opening';
import { LittleFighterBattle, OPENING_SEC } from './combat';
import { LittleFighterAudio } from './sound';
import {
  ARENA, ARENA_TITLE, BASE_COLLAPSE_SEC, baseDamageStage, HEAL_PULSE_SEC, TIRTA_DEPTH, TIRTA_RADIUS,
  type BaseObjective, type Fighter, type GroundItem, type ItemKind, type SkillWave, type ThrownProjectile,
} from './types';

import { effects, fighters, fighterFrame, handPose, heights, itemFrames, Pose, props } from './animation';

const MINIMAP = { x: 140, y: 150, w: 800, h: 40 } as const;

function drawActTitle(c: CanvasRenderingContext2D, t: number, dive: number, cover = false) {
  const enter = cover ? 1 : Math.min(1, Math.max(0, (t - 0.65) / 0.45));
  if (!enter || (!cover && dive > 0.55)) return;
  c.save();
  c.globalAlpha = enter * Math.max(0, 1 - 2 * dive);
  c.translate(540, cover ? 72 : 460 + 32 * (1 - enter) - dive * 1610);
  const scale = cover ? 0.62 : 0.89 + 0.04 * enter;
  c.scale(scale, scale);
  drawJokoCrest(c, t % 8);
  c.textAlign = 'center';
  c.lineJoin = 'round';
  c.strokeStyle = '#29132a';
  const label = (text: string, y: number, font: string, color: string) => {
    c.font = font;
    c.lineWidth = 12;
    c.strokeText(text, 0, y);
    c.fillStyle = color;
    c.fillText(text, 0, y);
  };
  label('SI PETANI SOLO', 377, '900 83px Arial, sans-serif', '#fff5d5');
  if (!cover) c.globalAlpha *= Math.min(1, Math.max(0, (t - 1.1) / 0.45));
  label(ARENA_TITLE.act, 481, 'bold 52px monospace', '#ffdb80');
  for (const side of [-1, 1]) {
    c.fillRect(side * 252 - 121, 460, 242, 4);
    c.save();
    c.translate(side * 385, 462);
    c.rotate(Math.PI / 4);
    c.fillRect(-6, -6, 12, 12);
    c.restore();
  }
  label(ARENA_TITLE.title, 577, '900 72px Georgia, serif', '#fff2cb');
  label(ARENA_TITLE.translation, 652, 'italic bold 54px Georgia, serif', '#ffe1aa');
  c.restore();
}

export class LittleFighterEngine {
  readonly battle: LittleFighterBattle;
  readonly audio = new LittleFighterAudio();
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly images: Record<string, HTMLImageElement> = {};
  private rafId = 0;
  private lastTime = 0;
  private draggingMinimap = false;
  private readonly labels: { fighter: Fighter; top: number }[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.battle = new LittleFighterBattle('lobby');
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');
    this.ctx = ctx;

    for (const file of [
      ...Object.values(props),
      ...Object.values(fighters),
      ...Object.values(effects),
    ]) {
      const img = new Image();
      img.src = '/assets/hd-pixel/' + file;
      this.images[file] = img;
    }

    this.bindMinimapPointer();
    const unlockOnce = () => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
  }

  private canvasCoords(ev: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((ev.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  private inMinimap(x: number, y: number): boolean {
    return (
      !this.battle.intermissionTimer &&
      x >= MINIMAP.x - 16 &&
      x <= MINIMAP.x + MINIMAP.w + 16 &&
      y >= MINIMAP.y - 16 &&
      y <= MINIMAP.y + MINIMAP.h + 16
    );
  }

  private panFromMinimapX(canvasX: number): void {
    const ratio = Math.max(0, Math.min(1, (canvasX - MINIMAP.x) / MINIMAP.w));
    this.battle.setManualCameraCenter(ratio * ARENA.worldWidth, 3.8);
  }

  private bindMinimapPointer(): void {
    this.canvas.addEventListener('pointerdown', (ev) => {
      const pt = this.canvasCoords(ev);
      if (!this.inMinimap(pt.x, pt.y)) return;
      this.draggingMinimap = true;
      this.canvas.setPointerCapture(ev.pointerId);
      this.panFromMinimapX(pt.x);
      this.canvas.style.cursor = 'grabbing';
    });

    this.canvas.addEventListener('pointermove', (ev) => {
      const pt = this.canvasCoords(ev);
      if (this.draggingMinimap) {
        this.panFromMinimapX(pt.x);
        return;
      }
      this.canvas.style.cursor = this.inMinimap(pt.x, pt.y) ? 'grab' : 'default';
    });

    const release = () => {
      if (!this.draggingMinimap) return;
      this.draggingMinimap = false;
      this.canvas.style.cursor = 'default';
    };
    this.canvas.addEventListener('pointerup', release);
    this.canvas.addEventListener('pointercancel', release);
  }

  start(): void {
    this.stop();
    const images = Object.values(this.images);
    const loading = () => {
      const loaded = images.filter(img => img.complete);
      const c = this.ctx;
      c.fillStyle = '#120e1c';
      c.fillRect(0, 0, 1080, 1920);
      c.font = 'bold 35px Arial';
      c.textAlign = 'center';
      c.fillStyle = '#ffda82';
      const failed = loaded.find(img => !img.naturalWidth);
      if (failed) {
        c.fillText('Gagal memuat ' + failed.src.split('/').pop(), 540, 930);
        console.error('Little Fighter', failed.src);
        return;
      }
      if (loaded.length < images.length) {
        c.fillText('Menyiapkan Pasar Solo… ' + loaded.length + '/' + images.length, 540, 930);
        this.rafId = requestAnimationFrame(loading);
        return;
      }
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(tick);
    };
    const tick = (now: number) => {
      const dt = Math.max(0, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.battle.step(dt);
      this.audio.setDucked(Boolean(this.battle.activeCutin));
      for (const ev of this.battle.drainSoundEvents()) {
        this.audio.play(ev);
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    loading();
  }

  stop(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.audio.stop();
  }

  onChat(payload: ChatEventPayload): void {
    this.battle.handleChatComment(payload.user.uniqueId || payload.user.nickname, payload.comment);
  }

  onLike(payload: LikeEventPayload): void {
    this.battle.onLike(payload.user.uniqueId || payload.user.nickname, payload.likeCount);
  }

  onGift(payload: GiftEventPayload): void {
    this.battle.onGift({
      username: payload.user.uniqueId || payload.user.nickname,
      giftName: payload.giftName,
      totalDiamonds: payload.totalDiamonds,
      diamondCount: payload.diamondCount,
      repeatCount: payload.repeatCount,
      giftType: payload.giftType,
      repeatEnd: payload.repeatEnd,
      eventId: payload.eventId,
    });
  }

  private render(): void {
    const c = this.ctx;
    const b = this.battle;
    if (b.intermissionTimer > 0) {
      this.drawLobby();
      return;
    }
    const camX = Math.round(b.cameraX);

    c.save();
    c.fillStyle = '#120e1c';
    c.fillRect(0, 0, 1080, 1920);

    if (b.shake > 0.2) {
      c.translate((Math.random() - 0.5) * b.shake * 2, (Math.random() - 0.5) * b.shake * 2);
    }

    // 1. Seamless mirrored-tile scrolling Pasar Solo street (3240px wide!)
    this.drawScrollingBackground(camX);

    // World-space camera transform
    c.save();
    c.translate(-camX, 0);

    // 2. Gudang Beras and Gerbang Pasar
    this.drawBase(b.riceBase);
    this.drawBase(b.gateBase);

    // 2.2 Active Tirta Suci sacred water zone around Joko (15s aura!)
    const jokoHero = b.getHero('joko');
    if (jokoHero && jokoHero.tirtaSuciTimer > 0 && jokoHero.state !== 'downed' && jokoHero.state !== 'ko') {
      this.drawTirtaSuciZone(jokoHero);
    }

    // 2.5 Ground LF2 items (weapons, throwables, Jamu)
    for (const item of b.items) {
      if (item.x < camX - 150 || item.x > camX + 1230) continue;
      this.drawGroundItem(item);
    }

    // 3. Z-sorted 2.5D fighters across the wide Solo street
    this.labels.length = 0;
    const sorted = [...b.fighters].sort((a, d) => a.z - d.z);
    for (const f of sorted) {
      if (f.x < camX - 240 || f.x > camX + 1320) continue;
      this.drawFighter(f);
    }

    // 3.5 Flying thrown projectiles (Batu / Peti Kayu in parabolic arc!) & Hantaman Baja wind waves!
    for (const p of b.projectiles) {
      this.drawProjectile(p);
    }
    for (const w of b.skillWaves) {
      this.drawSkillWave(w);
    }

    // 4. Hit sparks & shockwaves
    for (const s of b.sparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      c.save();
      c.globalAlpha = s.ring && !s.effect ? alpha : Math.min(1, alpha * 2.8);
      const index = Math.min(3, Math.floor((1 - alpha) * 4));
      const size = s.maxRadius * 2;
      if (s.effect === 'blessing') {
        // One outward pulse from the cast point, even if the caster is at full HP.
        for (let i = 0; i < 8; i++) {
          const angle = i * Math.PI / 4;
          const radius = s.radius * (i % 2 ? 0.82 : 1);
          this.drawStatus('heal', s.x + Math.cos(angle) * radius,
            s.y - 20 - 50 * (1 - alpha) + Math.sin(angle) * radius * 0.32, 16, 1 - alpha);
        }
      } else if (s.effect === 'dust') {
        this.drawEffect('dust', index, s.x, s.y - 12, size, size * 0.62);
      } else if (s.effect === 'quake') {
        this.drawEffect('quake', index, s.x, s.y, size, size * 0.60);
      } else if (s.effect === 'slash') {
        this.drawEffect('slash', index, s.x, s.y, size, size, s.facing);
      } else if (s.effect === 'dice') {
        // Tumbling crimson-gold pixel dice bursting outward for Penjudi's Dadu Kematian!
        const p = 1 - alpha;
        c.strokeStyle = '#ffda82';
        c.lineWidth = 6;
        c.beginPath();
        c.ellipse(s.x, s.y + 15, s.radius, s.radius * 0.42, 0, 0, Math.PI * 2);
        c.stroke();
        for (let i = 0; i < 6; i++) {
          const angle = i * (Math.PI / 3) + p * 0.8;
          const dist = s.radius * (0.35 + 0.65 * p);
          const dx = s.x + Math.cos(angle) * dist;
          const dy = s.y - 30 - Math.sin(p * Math.PI) * 95 + Math.sin(angle) * dist * 0.35;
          c.save();
          c.translate(dx, dy);
          c.rotate(p * 10 + i * 1.1);
          c.fillStyle = '#1b1429';
          c.fillRect(-16, -16, 32, 32);
          c.fillStyle = i % 2 === 0 ? '#d92638' : '#fff5e0';
          c.fillRect(-13, -13, 26, 26);
          c.strokeStyle = '#ffda82';
          c.lineWidth = 2;
          c.strokeRect(-13, -13, 26, 26);
          c.fillStyle = i % 2 === 0 ? '#ffda82' : '#d92638';
          for (const [px, py] of [[-6, -6], [6, -6], [0, 0], [-6, 6], [6, 6]]) {
            c.fillRect(px - 2, py - 2, 4, 4);
          }
          c.restore();
        }
      } else if (s.effect === 'chain') {
        // Expanding crimson-gold chain ring for Penjudi's Jerat Hutang!
        c.strokeStyle = '#1b1429';
        c.lineWidth = 12;
        c.beginPath();
        c.ellipse(s.x, s.y, s.radius, s.radius * 0.42, 0, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = '#c81d25';
        c.lineWidth = 6;
        c.setLineDash([18, 10]);
        c.beginPath();
        c.ellipse(s.x, s.y, s.radius, s.radius * 0.42, 0, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = '#ffda82';
        c.lineWidth = 2;
        c.stroke();
        c.setLineDash([]);
      } else if (s.effect === 'roar') {
        // Double crimson sonic shockwave for Bandit's Gertak Pasar!
        for (const mult of [1, 0.72]) {
          c.strokeStyle = mult === 1 ? '#ff4242' : '#ffae42';
          c.lineWidth = mult === 1 ? 8 : 5;
          c.beginPath();
          c.ellipse(s.x, s.y, s.radius * mult, s.radius * mult * 0.44, 0, 0, Math.PI * 2);
          c.stroke();
        }
      } else if (s.ring) {
        c.strokeStyle = s.color;
        c.lineWidth = 8;
        c.beginPath();
        c.ellipse(s.x, s.y, s.radius, s.radius * 0.45, 0, 0, Math.PI * 2);
        c.stroke();
      } else {
        this.drawEffect('hit', index, s.x, s.y, size + 48, size + 48);
      }
      c.restore();
    }

    // 5. Floating damage / pushback / heal numbers
    for (const t of b.texts) {
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, t.life / (t.maxLife * 0.45)));
      c.font = `900 ${t.size}px Arial, sans-serif`;
      c.textAlign = 'center';
      c.strokeStyle = '#1b1429';
      c.lineWidth = 7;
      c.strokeText(t.text, t.x, t.y);
      c.fillStyle = t.color;
      c.fillText(t.text, t.x, t.y);
      c.restore();
    }

    this.drawSpeech(camX);
    c.restore(); // end world-space

    // Top HUD vignette + bottom comment safe-zone fade
    const topGrad = c.createLinearGradient(0, 0, 0, 320);
    topGrad.addColorStop(0, 'rgba(15, 11, 24, 0.94)');
    topGrad.addColorStop(1, 'rgba(15, 11, 24, 0)');
    c.fillStyle = topGrad;
    c.fillRect(0, 0, 1080, 320);

    const botGrad = c.createLinearGradient(0, 1220, 0, 1460);
    botGrad.addColorStop(0, 'rgba(16, 12, 26, 0)');
    botGrad.addColorStop(1, 'rgba(16, 12, 26, 0.98)');
    c.fillStyle = botGrad;
    c.fillRect(0, 1220, 1080, 260);
    c.fillStyle = '#100c1a';
    c.fillRect(0, 1460, 1080, 460);

    c.restore();

    // 6. Screen-space HUD: Base HP bars, Tug-of-War Minimap, Skill Cut-In Mini Cutscene, Bottom Panel
    this.drawHud();
    this.drawSkillCutin();
    this.drawBottomPanel();
  }

  // Paint once above the whole crowd so another fighter can't hide the dialogue.
  private drawSpeech(camX: number): void {
    const speech = this.battle.speech;
    if (!speech) return;
    const speaker = speech.speaker;
    const anchor = this.labels.find(label => label.fighter === speaker);
    if (!anchor) return;
    const c = this.ctx;
    c.save();
    c.globalAlpha = Math.min(1, speech.remaining / 0.2);
    c.font = 'bold 29px Arial, sans-serif';
    c.textAlign = 'center';
    const width = Math.ceil(c.measureText(speech.text).width) + 38;
    const x = Math.max(camX + width / 2 + 18, Math.min(camX + 1062 - width / 2, speaker.x));
    let y = anchor.top - 23;
    for (const label of this.labels) {
      if (Math.abs(label.fighter.x - x) < width / 2 + 100) y = Math.min(y, label.top - 23);
    }
    // Keep the short-lived hit and lifesteal readouts below the speech bubble.
    for (const text of this.battle.texts) {
      if (Math.abs(text.x - x) < width / 2 + 140 && text.y > y - 110) {
        y = Math.min(y, text.y - 50);
      }
    }
    c.fillStyle = speaker.team === 'joko' ? '#164136' : '#602234';
    c.beginPath();
    c.roundRect(x - width / 2 - 4, y - 85, width + 8, 90, 16);
    c.fill();
    c.fillStyle = '#fff7dc';
    c.beginPath();
    c.roundRect(x - width / 2, y - 51, width, 51, 12);
    c.fill();
    c.beginPath();
    const tip = Math.max(x - width / 2 + 24, Math.min(x + width / 2 - 24, speaker.x));
    c.moveTo(tip - 12, y - 2);
    c.lineTo(tip, y + 16);
    c.lineTo(tip + 12, y - 2);
    c.fill();
    c.fillStyle = '#21182d';
    c.fillText(speech.text, x, y - 15);
    c.font = 'bold 21px Arial, sans-serif';
    c.fillStyle = '#fff7dc';
    c.fillText(speaker.name, x, y - 60, width - 15);
    c.restore();
  }

  private drawLobby(): void {
    const c = this.ctx;
    const b = this.battle;
    c.save();
    c.fillStyle = '#110d20';
    c.fillRect(0, 0, 1080, 1920);
    c.textAlign = 'center';
    if (b.wave === 0) {
      this.drawLobbyOpening(OPENING_SEC - b.intermissionTimer);
    } else {
      this.drawScrollingBackground(Math.round(b.cameraX));
      c.fillStyle = '#10091ec7';
      c.fillRect(0, 0, 1080, 1460);
      this.drawRoundResults();
    }

    const fade = c.createLinearGradient(0, 860, 0, 1290);
    fade.addColorStop(0, '#110d2000');
    fade.addColorStop(0.55, '#110d20ef');
    fade.addColorStop(1, '#110d20');
    c.fillStyle = fade;
    c.fillRect(0, 860, 1080, 1060);
    if (b.wave === 0) {
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, (OPENING_SEC - b.intermissionTimer - 1.5) * 3));
      c.font = '900 54px Arial, sans-serif';
      c.strokeStyle = '#201025';
      c.lineWidth = 12;
      c.lineJoin = 'round';
      c.strokeText(ARENA_TITLE.duel, 540, 958);
      c.fillStyle = '#ffda82';
      c.fillText(ARENA_TITLE.duel, 540, 958);
      c.restore();
    }
    const seconds = Math.ceil(b.intermissionTimer);
    const clock = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
    c.font = 'bold 35px monospace';
    c.fillStyle = '#fff3cf';
    c.fillText('RONDE ' + (b.wave + 1) + ' DIMULAI DALAM', 540, 1050);
    c.fillStyle = seconds <= 10 ? '#ff9d72' : '#ffda82';
    c.font = '900 146px Arial, sans-serif';
    c.fillText(clock, 540, 1188);
    for (const x of [100, 802]) c.fillRect(x, 1132, 178, 4);
    c.font = 'bold 37px Arial, sans-serif';
    c.fillStyle = '#fff7e5';
    c.fillText('Ketik JOKO atau PREMAN untuk ikut bertarung', 540, 1266, 950);

    for (const team of ['joko', 'sura'] as const) {
      const queue = b.nextRoundQueue.filter(q => q.team === team);
      const x = team === 'joko' ? 62 : 556;
      const color = team === 'joko' ? '#6de9b1' : '#ff9384';
      c.fillStyle = '#231c34';
      c.fillRect(x, 1320, 462, 407);
      c.fillStyle = color;
      c.fillRect(x, 1320, 462, 6);
      c.font = '900 37px Arial, sans-serif';
      c.fillText((team === 'joko' ? 'JOKO' : 'PREMAN') + '  ·  ' + queue.length, x + 231, 1386, 425);
      c.font = 'bold 32px Arial, sans-serif';
      if (!queue.length) {
        c.fillStyle = '#c0b7d1';
        c.fillText('Antrean masih kosong', x + 231, 1548);
      }
      queue.slice(0, 5).forEach((q, i) => {
        c.fillStyle = q.elite ? '#ffda82' : '#fff8ef';
        c.fillText((q.elite ? '★ ' : '') + q.name, x + 231, 1448 + i * 51, 411);
      });
      if (queue.length > 5) {
        c.fillStyle = color;
        c.font = 'bold 28px Arial, sans-serif';
        c.fillText('+' + (queue.length - 5) + ' lainnya', x + 231, 1701);
      }
    }
    c.font = 'bold 26px Arial, sans-serif';
    c.fillStyle = '#ffda82';
    c.fillText('Ketik JOKO / PREMAN • 🌹 Pasukan • ❤️ Markas • 🍩 30 Oyen/Bandit • 60 Karto/Penjudi', 540, 1791, 1000);
    c.restore();
  }

  private drawLobbyOpening(t: number): void {
    const c = this.ctx;
    const m = openingMotion(t);
    c.save();
    if (m.landed) {
      const zoom = 1.02 + 0.018 * Math.sin(t * 0.23) + m.settle * 0.05;
      c.save();
      c.translate(540, 612);
      c.scale(zoom, zoom);
      c.drawImage(this.images[props.cover], -540, -774, 1080, 1440);
      c.restore();
      const shade = c.createLinearGradient(0, 0, 0, 580);
      shade.addColorStop(0, '#170b2bd9');
      shade.addColorStop(0.74, '#170b2b7d');
      shade.addColorStop(1, '#170b2b00');
      c.fillStyle = shade;
      c.fillRect(0, 0, 1080, 580);
      for (let i = 0; i < 26; i++) {
        c.fillStyle = i % 2 ? '#fff6bbcc' : '#ffda8288';
        c.fillRect((i * 173 + 35 * Math.sin(t + i)) % 1080, 1050 - (i * 77 + t * 24) % 1050, 6, 6);
      }
      drawActTitle(c, t, 0, true);
    }
    if (!m.landed || m.flash > 0) {
      c.translate(0, -285);
      drawOpening(c, drawActTitle, m, this.images[props.mountains], this.images[props.village], this.images[props.foreground]);
    }
    c.restore();
  }

  private drawRoundResults(): void {
    const c = this.ctx;
    const b = this.battle;
    const jokoWon = b.lastRoundWinner === 'joko';
    c.fillStyle = '#ffda82';
    c.font = 'bold 40px monospace';
    c.fillText('HASIL RONDE ' + b.wave, 540, 146);
    c.fillStyle = jokoWon ? '#6de9b1' : '#ff9384';
    c.font = '900 76px Arial, sans-serif';
    c.fillText(jokoWon ? 'KUBU JOKO MENANG!' : 'PREMAN MENANG!', 540, 248, 963);
    c.fillStyle = '#1b122bf5';
    c.fillRect(60, 310, 960, 606);
    c.fillStyle = '#ffda82';
    c.fillRect(60, 310, 960, 6);
    c.font = '900 45px Arial, sans-serif';
    c.fillText('TOP 5 DAMAGE PENONTON', 540, 396);
    if (!b.lastRoundDamage.length) {
      c.fillStyle = '#ebdfef';
      c.font = 'bold 36px Arial, sans-serif';
      c.fillText('Belum ada penonton yang menghasilkan damage.', 540, 648, 860);
    }
    b.lastRoundDamage.forEach((entry, i) => {
      const y = 493 + i * 90;
      c.fillStyle = i === 0 ? '#493047' : i % 2 ? '#281d39' : '#211830';
      c.fillRect(83, y - 55, 914, 79);
      c.textAlign = 'left';
      c.fillStyle = i === 0 ? '#ffda82' : '#c4b5d4';
      c.font = 'bold 39px monospace';
      c.fillText('#' + (i + 1), 111, y);
      c.fillStyle = entry.team === 'joko' ? '#6de9b1' : '#ff9384';
      c.font = 'bold 43px Arial, sans-serif';
      c.fillText(entry.name, 206, y, 524);
      c.textAlign = 'right';
      c.fillStyle = i === 0 ? '#ffda82' : '#fff6db';
      c.font = 'bold 44px monospace';
      c.fillText(Math.round(entry.damage).toLocaleString('id-ID'), 963, y, 207);
    });
    if (b.lastRoundSultans.length > 0) {
      c.textAlign = 'center';
      c.font = '900 28px Arial, sans-serif';
      c.fillStyle = '#ffe380';
      c.fillText(
        '👑 SULTAN RONDE INI: ' + b.lastRoundSultans.map(s => `${s.name} (${s.coins})`).join('  •  '),
        540,
        960,
        960,
      );
    }
    c.textAlign = 'center';
  }

  /** Dramatic anime-style corner mini cutscene (left for Joko, right for Sura) with portrait & battle dialogue */
  private drawSkillCutin(): void {
    const cutin = this.battle.activeCutin;
    if (!cutin) return;

    const c = this.ctx;
    const elapsed = cutin.duration - cutin.timer;
    const enterT = Math.min(1, elapsed / 0.18);
    const exitT = cutin.timer < 0.28 ? Math.max(0, cutin.timer / 0.28) : 1;
    const slideEase = (1 - Math.pow(1 - enterT, 3)) * exitT;
    const isLeft = cutin.team === 'joko';

    const cardW = 660;
    const cardH = 225;
    const cardY = 235;
    const restX = isLeft ? 22 : 1080 - cardW - 22;
    const offX = isLeft ? -cardW - 40 : 1080 + 40;
    const cardX = offX + (restX - offX) * slideEase;

    c.save();

    // Subtle dramatic slow-motion screen vignette while mini cutscene is active
    c.fillStyle = `rgba(10, 6, 18, ${(0.28 * slideEase).toFixed(3)})`;
    c.fillRect(0, 0, 1080, 1460);

    c.globalAlpha = Math.max(0, Math.min(1, slideEase * 1.15));

    // Slanted anime cut-in frame
    const slant = isLeft ? 26 : -26;
    c.beginPath();
    c.moveTo(cardX + (isLeft ? 0 : Math.abs(slant)), cardY);
    c.lineTo(cardX + cardW - (isLeft ? Math.abs(slant) : 0), cardY);
    c.lineTo(cardX + cardW - (isLeft ? 0 : Math.abs(slant)), cardY + cardH);
    c.lineTo(cardX + (isLeft ? Math.abs(slant) : 0), cardY + cardH);
    c.closePath();

    const bgGrad = c.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    if (isLeft) {
      bgGrad.addColorStop(0, 'rgba(13, 35, 62, 0.96)');
      bgGrad.addColorStop(0.65, 'rgba(20, 22, 46, 0.94)');
      bgGrad.addColorStop(1, 'rgba(12, 10, 24, 0.92)');
    } else {
      bgGrad.addColorStop(0, 'rgba(24, 10, 20, 0.92)');
      bgGrad.addColorStop(0.35, 'rgba(54, 12, 24, 0.94)');
      bgGrad.addColorStop(1, 'rgba(84, 16, 26, 0.96)');
    }
    c.fillStyle = bgGrad;
    c.fill();

    // Clip inside frame for speedlines & character portrait
    c.save();
    c.clip();

    // Animated diagonal speedlines
    c.strokeStyle = cutin.accentColor;
    c.globalAlpha = 0.22;
    c.lineWidth = 4;
    const speedShift = (elapsed * 320) % 70;
    for (let i = -2; i < 12; i++) {
      const ly = cardY + i * 26 + (isLeft ? speedShift * 0.2 : -speedShift * 0.2);
      c.beginPath();
      c.moveTo(cardX - 20, ly);
      c.lineTo(cardX + cardW + 20, ly - (isLeft ? 18 : -18));
      c.stroke();
    }
    c.globalAlpha = 1;

    // Close-up character portrait inside the cut-in corner (Joko, Sura, Mbah Karto, Si Oyen, Bandit, or Penjudi!)
    const isGridCutin =
      cutin.portraitRole === 'karto' ||
      cutin.portraitRole === 'mpus' ||
      cutin.portraitRole === 'bandit' ||
      cutin.portraitRole === 'penjudi';
    const spriteFile = props[cutin.portraitRole ?? cutin.team];
    const portraitImg = this.images[spriteFile];
    const portraitBoxX = isLeft ? cardX + 18 : cardX + cardW - 210;
    const portraitBoxW = 192;

    // Portrait aura glow behind hero
    const glowGrad = c.createRadialGradient(
      portraitBoxX + portraitBoxW / 2,
      cardY + cardH * 0.55,
      14,
      portraitBoxX + portraitBoxW / 2,
      cardY + cardH * 0.55,
      115,
    );
    glowGrad.addColorStop(0, cutin.accentColor);
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    c.save();
    c.globalAlpha = 0.42;
    c.fillStyle = glowGrad;
    c.fillRect(portraitBoxX - 20, cardY, portraitBoxW + 40, cardH);
    c.restore();

    if (portraitImg?.complete && portraitImg.naturalWidth > 0) {
      if (isGridCutin) {
        const frame = cutin.portraitFrame;
        c.drawImage(portraitImg, (frame % 2) * 256, Math.floor(frame / 2) * 256,
          256, 256, portraitBoxX - 6, cardY + cardH - 208, 208, 208);
      } else {
        c.drawImage(portraitImg, portraitBoxX - 8, cardY + cardH - 207, 208, 208);
      }
    }

    c.restore(); // end clip

    // Glowing accent border around the cut-in card
    c.strokeStyle = cutin.accentColor;
    c.lineWidth = 6;
    c.stroke();

    // Text content (hero badge, skill title, battle dialogue)
    const textX = isLeft ? cardX + 225 : cardX + 36;
    const textW = cardW - 265;
    c.textAlign = 'left';

    // Hero + SLOW-MO tag
    c.font = '900 18px Arial, sans-serif';
    c.fillStyle = '#ffda82';
    c.fillText(`${cutin.heroName} • SKILL AKTIF`, textX, cardY + 38);

    // Big Skill Name
    c.font = '900 36px Arial, sans-serif';
    c.strokeStyle = '#120b1c';
    c.lineWidth = 6;
    c.strokeText(cutin.skillName, textX, cardY + 80, textW);
    c.fillStyle = cutin.accentColor;
    c.fillText(cutin.skillName, textX, cardY + 80, textW);

    // Pre-wrap full dialogue first so words never jump lines mid-typing, then reveal with typewriter effect!
    c.font = 'italic 800 24px Arial, sans-serif';
    c.fillStyle = '#fff8e5';
    const fullText = `"${cutin.dialogue}"`;
    const words = fullText.split(' ');
    const fullLines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (c.measureText(test).width > textW && current) {
        fullLines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) fullLines.push(current);
    const cappedLines = fullLines.slice(0, 3);
    const totalChars = cappedLines.reduce((sum, l) => sum + l.length, 0);

    // Typewriter reveal starts right after slide-in (0.16s) and completes over ~1.25s, leaving >1.1s reading hold!
    const typeElapsed = Math.max(0, elapsed - 0.16);
    const typeProgress = Math.min(1, typeElapsed / 1.25);
    let charsLeft = Math.floor(totalChars * typeProgress);
    const typingDone = charsLeft >= totalChars;
    const showCursor = !typingDone || Math.floor(elapsed * 7) % 2 === 0;

    cappedLines.forEach((line, idx) => {
      if (charsLeft <= 0 && idx > 0) return;
      const visible = line.slice(0, Math.max(0, charsLeft));
      const isActiveLine = charsLeft > 0 && charsLeft <= line.length && (!typingDone || idx === cappedLines.length - 1);
      const rendered = visible + (isActiveLine && showCursor ? '▌' : '');
      charsLeft -= line.length;
      c.strokeStyle = '#120b1c';
      c.lineWidth = 5;
      c.strokeText(rendered, textX, cardY + 124 + idx * 32, textW);
      c.fillText(rendered, textX, cardY + 124 + idx * 32, textW);
    });

    c.restore();
  }

  private drawScrollingBackground(camX: number): void {
    const c = this.ctx;
    const bg = this.images[props.bg];
    if (!bg?.complete || bg.naturalWidth === 0) return;

    const targetH = 1300;
    const tileW = Math.round((targetH * bg.naturalWidth) / bg.naturalHeight);
    const firstTile = Math.floor((camX - 24) / tileW);
    const lastTile = Math.floor((camX + 1104) / tileW);

    for (let i = firstTile; i <= lastTile; i++) {
      const drawX = i * tileW - camX;
      c.save();
      const mirror = Math.abs(i) % 2 === 1;
      c.translate(drawX + (mirror ? tileW : 0), -20);
      if (mirror) c.scale(-1, 1);
      // Keep the stall line above the back lane and extend the road under the HUD fade.
      const edge = Math.round(bg.naturalHeight * 0.66);
      c.drawImage(bg, 0, 0, bg.naturalWidth, edge, 0, 0, tileW + 1, 855);
      c.drawImage(bg, 0, edge, bg.naturalWidth, bg.naturalHeight - edge, 0, 855, tileW + 1, 625);
      c.restore();
    }
  }

  private drawBase(base: BaseObjective): void {
    const c = this.ctx;
    const rice = base.team === 'joko';
    const img = this.images[rice ? props.rice : props.gate];
    const y = base.z + 30;
    const stage = baseDamageStage(base);
    const progress = 1 - base.collapseTimer / BASE_COLLAPSE_SEC;
    c.save();
    c.fillStyle = 'rgba(20,12,30,0.44)';
    c.beginPath();
    c.ellipse(base.x, y, 157, 24, 0, 0, Math.PI * 2);
    c.fill();
    if (img.naturalWidth) {
      const cell = img.naturalWidth / 2;
      // Keep both footings fixed as the roof jolts down and settles.
      const drop = progress < 0.35 ? (10 + stage * 5) * Math.sin(Math.PI * progress / 0.35) : 0;
      if (base.hitFlash > 0) c.filter = 'brightness(' + (1 + base.hitFlash * 2.8) + ')';
      c.drawImage(img, stage % 2 * cell, Math.floor(stage / 2) * cell, cell, cell,
        base.x - 177, y - 350 + drop, 354, 354 - drop);
    }
    c.restore();
    if (base.collapseTimer > 0) this.drawBaseCollapse(base.x, y, rice ? -1 : 1, stage, progress);
    this.drawBaseHealthBar(base, rice ? '#4de68d' : '#ff5252');
  }

  private drawBaseCollapse(x: number, floor: number, side: number, stage: number, t: number): void {
    const c = this.ctx;
    const roofX = x + side * (stage === 1 ? 95 : 60);
    // Only the granary loses its entire upper roof on the final stage.
    const roofY = floor - (side === -1 && stage === 3 ? 138 : 215);
    if (t < 0.32) this.drawEffect('hit', Math.floor(t * 12), roofX, roofY, 150, 150, side);

    // Fixed trajectories keep shards stable between frames and leave combat RNG untouched.
    for (let i = 0; i < 5 + stage * 3; i++) {
      const p = (t - (i % 4) * 0.035) / (0.54 + (i % 3) * 0.09);
      if (p < 0 || p >= 1) continue;
      const dx = side * ((i * 71) % 273 - 140);
      const lift = 55 + (i * 37) % 105;
      const wood = i % 3 === 0;
      const w = wood ? 27 : 15;
      c.save();
      c.translate(roofX + dx * p, roofY + (floor - roofY) * p * p - lift * p * (1 - p) * 3);
      c.rotate(i + p * (i % 2 ? 7 : -9));
      c.globalAlpha = Math.min(1, (1 - p) * 6);
      c.fillStyle = '#401c21';
      c.fillRect(-w / 2, -6, w, 12);
      c.fillStyle = wood ? '#b9773b' : '#cb4521';
      c.fillRect(2 - w / 2, -4, w - 4, 8);
      c.fillStyle = '#ffb85b';
      c.fillRect(2 - w / 2, -4, w - 6, 3);
      c.restore();
    }
    if (t > 0.35) {
      const dust = (t - 0.35) / 0.65;
      c.save();
      c.globalAlpha = Math.min(0.85, (1 - dust) * 3);
      for (const dir of [-1, 1]) {
        this.drawEffect('dust', Math.min(3, Math.floor(dust * 4)), x + dir * (68 + dust * 50),
          floor - 20, 160 + stage * 24, 110, dir);
      }
      c.restore();
    }
  }

  private drawBaseHealthBar(base: BaseObjective, color: string): void {
    const c = this.ctx;
    const w = 180;
    const x = base.x - w / 2;
    const y = base.z - 340;
    c.save();
    c.fillStyle = '#1b1429';
    c.fillRect(x - 3, y - 3, w + 6, 22);
    c.fillStyle = '#3a2232';
    c.fillRect(x, y, w, 16);
    c.fillStyle = color;
    c.fillRect(x, y, w * Math.max(0, base.hp / base.maxHp), 16);
    c.font = '900 20px Arial, sans-serif';
    c.textAlign = 'center';
    c.strokeStyle = '#1b1429';
    c.lineWidth = 5;
    c.strokeText(base.name, base.x, y - 10);
    c.fillStyle = '#ffda82';
    c.fillText(base.name, base.x, y - 10);
    c.restore();
  }

  private drawEffect(key: keyof typeof effects, frame: number, x: number, y: number,
    width: number, height: number, facing = 1): void {
    const img = this.images[effects[key]];
    if (!img.naturalWidth) return;
    const c = this.ctx;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(facing, 1);
    c.drawImage(img, frame * 256, 0, 256, 256, -width / 2, -height / 2, width, height);
    c.restore();
  }

  private drawFighter(f: Fighter): void {
    const c = this.ctx;
    const frame = fighterFrame(f);
    const isKarto = f.role === 'karto';
    const isPenjudi = f.role === 'penjudi';
    const img = this.images[fighters[f.role]];
    if (!img?.naturalWidth) return;

    const recognition = f.isViewer ? this.battle.getAccountRecognition(f.ownerId) : undefined;
    const isSultan = f.sultanTimer > 0 || recognition === 'sultan';
    const isTopDonor = Boolean(f.ownerId && f.ownerId === this.battle.getTopDonorId());
    const scale = f.sultanTimer > 0 ? 1.36 : f.isElite && !isKarto && !isPenjudi ? 1.14 : 1;
    const drawH = heights[f.role] * scale;
    const drawW = drawH * 0.79;
    const size = drawH * 256 / (f.role === 'mpus' ? 204 : 216);
    const sx = (frame % 4) * 256;
    const sy = Math.floor(frame / 4) * 256;
    c.save();
    c.globalAlpha = f.koFade;

    c.fillStyle = 'rgba(20, 12, 30, 0.48)';
    c.beginPath();
    c.ellipse(f.x, f.z - 4, drawW * 0.28, 12, 0, 0, Math.PI * 2);
    c.fill();

    const isRagaAbadi = f.ragaAbadiTimer > 0;
    const isRenggut = f.state === 'renggut_sukma';
    const oyenBuff = (f.role === 'mpus' || f.role === 'bandit') && f.oyenFrenzyTimer > 0 && f.state !== 'ko' && f.state !== 'downed';
    if (oyenBuff) {
      // Soft glowing haste aura follows Oyen (orange) or Bandit (crimson-orange) while active.
      c.save();
      c.translate(f.x, f.z - 8);
      c.scale(1, 0.48);
      const radius = drawH * (f.role === 'mpus' ? 1.55 : 0.92) * (1 + 0.06 * Math.sin(f.animTime * 5));
      const glow = c.createRadialGradient(0, 0, 0, 0, 0, radius);
      if (f.role === 'bandit') {
        glow.addColorStop(0, 'rgba(255, 82, 62, 0.65)');
        glow.addColorStop(0.55, 'rgba(220, 32, 32, 0.36)');
        glow.addColorStop(1, 'rgba(220, 32, 32, 0)');
      } else {
        glow.addColorStop(0, 'rgba(255, 174, 55, 0.66)');
        glow.addColorStop(0.55, 'rgba(255, 110, 10, 0.38)');
        glow.addColorStop(1, 'rgba(255, 110, 10, 0)');
      }
      c.fillStyle = glow;
      c.globalAlpha *= Math.min(1, f.oyenFrenzyTimer * 3);
      c.fillRect(-radius, -radius, radius * 2, radius * 2);
      c.restore();
    } else if (isSultan || isRagaAbadi || isRenggut || f.state === 'drinking' || f.state === 'casting' || f.isElite || f.isBoss) {
      c.strokeStyle = isRenggut
        ? '#ff2e63'
        : isRagaAbadi
          ? '#ff5252'
          : f.state === 'drinking' || f.state === 'casting'
            ? '#6effa0'
            : isSultan
              ? '#ffe380'
              : f.isElite
                ? '#ffda82'
                : f.team === 'joko'
                  ? '#58e1ff'
                  : '#ff5e5e';
      c.lineWidth = isRagaAbadi ? 3 : isSultan || isRenggut ? 8 : f.state === 'drinking' || f.state === 'casting' ? 6 : f.isElite ? 5 : 4;
      c.beginPath();
      c.ellipse(f.x, f.z - 4, drawW * (isSultan || isRagaAbadi || isRenggut ? 0.44 : 0.34), isSultan || isRagaAbadi || isRenggut ? 20 : 15, 0, 0, Math.PI * 2);
      c.stroke();
    }

    const hop = f.state === 'special' && f.summonSkill === 'mpusCakar'
      ? 26 * Math.sin(Math.PI * Math.min(1, f.stateTimer / 0.48)) : 0;
    const drawY = f.z - f.y - hop;
    // Draw auras behind silhouettes. Projectiles and contacts remain independent of body frames.
    if (f.state !== 'downed' && f.state !== 'ko') {
      const aura = isSultan ? 'gold'
        : f.team === 'joko' && !oyenBuff && f.summonSkill !== 'kartoDoa' && f.summonSkill !== 'mpusSemangat'
          && (f.state === 'special' || f.state === 'casting') ? 'aura' : undefined;
      if (aura) this.drawEffect(aura, Math.floor(f.animTime * 10) % 4,
        f.x, drawY - drawH * 0.51, drawH * 1.34, drawH * 1.35);
    }
    c.save();
    c.translate(Math.round(f.x), Math.round(drawY));
    c.scale(f.facing, 1);
    if (oyenBuff) {
      c.shadowColor = `rgba(255, 115, 0, ${Math.min(1, f.oyenFrenzyTimer * 3)})`;
      c.shadowBlur = 14;
    }
    if (f.hitFlash > 0) {
      c.filter = 'brightness(1.9) saturate(0.45)';
    } else if (isRagaAbadi) {
      const glow = Math.round(8 + 3 * Math.sin(f.animTime * 7));
      c.filter = 'drop-shadow(0 0 2px #ffdc88) drop-shadow(0 0 ' + glow + 'px #ff3c19)';
    } else if (isPenjudi) {
      c.filter = 'drop-shadow(0 0 2px #ffda82) drop-shadow(0 0 7px #d92638)';
    } else if (f.healTimer > 0 && f.healTone === 'red') {
      c.filter = 'drop-shadow(0 0 5px #ff4d6d)';
    }
    c.drawImage(img, sx, sy, 256, 256, -size / 2, -size * 254 / 256, size, size);
    const hand = handPose(f, frame);
    if (hand) {
      c.filter = 'none';
      c.translate(drawH * hand.x, drawH * hand.y);
      c.rotate(hand.angle);
      this.drawItemGraphic(hand.kind, scale, true);
    }
    c.restore();

    if (f.state !== 'ko' && f.state !== 'downed') {
      if (f.healTimer > 0 && f.healTone !== 'red') {
        const phase = 1 - f.healTimer / HEAL_PULSE_SEC;
        for (let i = 0; i < 2; i++) {
          const t = (phase - i * 0.16) / 0.84;
          const offset = f.role === 'mpus' ? 0.52 : 0.23;
          this.drawStatus('heal', f.x + (i ? 1 : -1) * drawH * offset,
            drawY - drawH * (0.2 + 0.34 * t), f.role === 'mpus' ? 15 : 20, t);
        }
      }
      if (f.oyenFrenzyTimer > 0) {
        const cycle = (10 - f.oyenFrenzyTimer) % 1.25;
        const x = f.x - f.facing * drawH * (f.role === 'mpus' ? 0.7 : 0.34);
        this.drawStatus('haste', x, drawY - drawH * (0.08 + 0.28 * cycle), 23, cycle);
        this.drawStatus('strike', x, drawY - drawH * (0.08 + 0.28 * cycle) - 23, 24, cycle - 0.18);
      }
    }

    // Tangled roots (Mbah Karto Tanah Leluhur) OR crimson-gold chains (Penjudi Jerat Hutang) around feet!
    if (f.rootTimer > 0 && f.state !== 'ko' && f.state !== 'downed') {
      c.save();
      const isChain = f.rootStyle === 'chain';
      c.strokeStyle = '#1b1429';
      c.lineWidth = 9;
      c.beginPath();
      c.ellipse(f.x, f.z - 8, drawW * 0.36, 15, 0, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = isChain ? '#d92638' : '#d9a441';
      c.lineWidth = 5;
      if (isChain) c.setLineDash([12, 6]);
      c.beginPath();
      c.ellipse(f.x, f.z - 8, drawW * 0.36, 15, 0, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = isChain ? '#ffda82' : '#6b4226';
      c.lineWidth = isChain ? 3 : 4;
      c.beginPath();
      c.ellipse(f.x, f.z - 22, drawW * 0.28, 11, 0, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }

    if (f.state !== 'ko') {
      // Leave room for the rival's name and HP bar when the two silhouettes overlap.
      const rival = f.isBoss && this.battle.fighters.find(o => o.id === f.targetId && o.isBoss);
      if (rival && rival.state !== 'downed' && Math.abs(drawY - (rival.z - rival.y)) < 60) {
        const separation = f.ragaAbadiTimer || rival.ragaAbadiTimer ? 198 : 150;
        const shift = Math.max(0, separation - Math.abs(f.x - rival.x)) / 2;
        const side = Math.sign(f.x - rival.x) || (f.id < rival.id ? -1 : 1);
        c.translate(side * shift, 0);
      }
      const overhead = frame === Pose.overhead && hand;
      const tallPose = f.role === 'mpus' || (isKarto && frame === 26);
      const labelScale = overhead ? 1.24 : frame === Pose.floor ? 0.58 : tallPose ? 1.14 : 1;
      const labelY = drawY - drawH * labelScale - 14;
      const barW = f.isBoss ? 120 : 88;
      const barH = 9;
      c.fillStyle = f.immortal ? '#ffda82' : '#1b1429';
      c.fillRect(f.x - barW / 2 - 2, labelY - 2, barW + 4, barH + 4);
      c.fillStyle = '#3a2232';
      c.fillRect(f.x - barW / 2, labelY, barW, barH);
      c.fillStyle = f.state === 'downed' ? '#ffda82' : f.team === 'joko' ? '#4de68d' : '#ff5252';
      const fillRatio = f.state === 'downed'
        ? Math.max(0, 1 - f.downedTimer / (f.downedDuration || 30))
        : f.hp / f.maxHp;
      c.fillRect(f.x - barW / 2, labelY, barW * fillRatio, barH);

      const isNamedSupport =
        f.role === 'darmi' || f.role === 'laras' || f.role === 'mpus' || f.role === 'karto' || f.role === 'bandit' || f.role === 'penjudi';
      const speaking = this.battle.speech?.speaker === f;
      const showPill =
        speaking ||
        f.isBoss ||
        f.isViewer ||
        f.isElite ||
        isNamedSupport ||
        f.state === 'stunned' ||
        f.state === 'downed' ||
        f.rootTimer > 0;

      if (showPill) {
        const crownPrefix =
          isPenjudi
            ? '🎲 '
            : isSultan || isTopDonor
              ? '👑 '
              : recognition === 'spotlight'
                ? '🌟 '
                : recognition === 'supporter'
                  ? '🏅 '
                  : '';
        const stunStep = Math.max(0.2, Math.ceil(f.stateTimer * 5) / 5);
        const stunLabel = Number.isInteger(stunStep) ? String(stunStep) : stunStep.toFixed(1).replace('.', ',');
        const rootStep = Math.max(0.2, Math.ceil(f.rootTimer * 5) / 5);
        const rootLabel = Number.isInteger(rootStep) ? String(rootStep) : rootStep.toFixed(1).replace('.', ',');
        const baseName = isNamedSupport ? f.name.toUpperCase() : f.name;
        const displayName =
          f.state === 'downed'
            ? `⏳ ${baseName} (${Math.ceil(f.downedTimer)})`
            : f.state === 'stunned'
              ? `💫 STUN ${stunLabel}`
              : f.rootTimer > 0
                ? `🪢 IKAT ${rootLabel}`
                : isRagaAbadi
                  ? `🛡️ ${baseName} (${Math.ceil(f.ragaAbadiTimer)})`
                  : f.sultanTimer > 0
                    ? `👑 ${baseName} (${Math.ceil(f.sultanTimer)})`
                    : crownPrefix + baseName;
        c.font = `800 ${f.isBoss ? 23 : 19}px Arial, sans-serif`;
        c.textAlign = 'center';
        const tw = c.measureText(displayName).width;
        const pillW = Math.min(250, tw + 20);
        c.fillStyle = f.state === 'downed'
          ? 'rgba(55, 36, 18, 0.92)'
          : isPenjudi
            ? 'rgba(128, 24, 34, 0.95)'
            : f.isElite || recognition === 'spotlight' || recognition === 'sultan'
              ? 'rgba(130, 82, 10, 0.92)'
              : f.team === 'joko'
                ? 'rgba(18, 66, 94, 0.88)'
                : 'rgba(104, 22, 32, 0.88)';
        c.beginPath();
        c.roundRect(f.x - pillW / 2, labelY - 32, pillW, 26, 8);
        c.fill();
        c.fillStyle = f.state === 'downed' || f.isElite || isPenjudi || recognition === 'spotlight' || recognition === 'sultan' ? '#ffe380' : '#fff8e5';
        c.fillText(displayName, f.x, labelY - 12, 232);

        // Show gift sponsor username directly above Oyen / Mbah Karto / Bandit / Penjudi!
        if (f.sponsorName) {
          const sponsorText = `🎁 ${f.sponsorName}`;
          c.font = '800 17px Arial, sans-serif';
          c.textAlign = 'center';
          const sw = Math.min(240, c.measureText(sponsorText).width + 16);
          c.fillStyle = 'rgba(20, 14, 34, 0.88)';
          c.beginPath();
          c.roundRect(f.x - sw / 2, labelY - 56, sw, 22, 6);
          c.fill();
          c.fillStyle = '#ffda82';
          c.fillText(sponsorText, f.x, labelY - 40, 224);
        }
      }

      // Durability pips when holding a weapon/throwable
      if (f.heldItem && f.state !== 'downed') {
        const pipW = 10;
        const gap = 3;
        const totalW = f.heldItem.maxDurability * (pipW + gap) - gap;
        const startX = f.x - totalW / 2;
        for (let i = 0; i < f.heldItem.maxDurability; i++) {
          c.fillStyle = i < f.heldItem.durability ? '#ffda82' : 'rgba(255,255,255,0.22)';
          c.fillRect(startX + i * (pipW + gap), labelY + 13, pipW, 5);
        }
      }

      if (this.battle.speech) this.labels.push({ fighter: f, top: labelY - (showPill ? (f.sponsorName ? 58 : 32) : 2) });
    }

    c.restore();
  }

  private drawStatus(icon: 'heal' | 'strike' | 'haste', x: number, y: number, size: number, t: number): void {
    if (t <= 0 || t >= 1) return;
    const c = this.ctx;
    const sheet = this.images[props.status];
    if (!sheet?.naturalWidth) return;
    const frame = icon === 'heal' ? 0 : icon === 'strike' ? 1 : 2;
    const pulse = Math.sin(t * Math.PI);
    const half = Math.round(size * (0.4 + 0.1 * pulse));
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.globalAlpha *= Math.min(1, pulse * 2);
    c.imageSmoothingEnabled = false;
    c.drawImage(sheet, frame * 64, 0, 64, 64, -half, -half, half * 2, half * 2);
    c.globalAlpha *= Math.sin(t * Math.PI * 2) ** 2;
    c.fillStyle = '#fffde0';
    c.fillRect(3, -7, 8, 2);
    c.fillRect(6, -10, 2, 8);
    c.restore();
  }

  private drawTirtaSuciZone(joko: Fighter): void {
    const c = this.ctx;
    c.save();
    c.translate(joko.x, joko.z);
    c.scale(1, TIRTA_DEPTH / TIRTA_RADIUS);
    const grad = c.createRadialGradient(0, 0, 25, 0, 0, TIRTA_RADIUS);
    grad.addColorStop(0, 'rgba(88, 225, 255, 0.30)');
    grad.addColorStop(0.7, 'rgba(110, 255, 160, 0.16)');
    grad.addColorStop(1, 'rgba(88, 225, 255, 0)');
    c.fillStyle = grad;
    c.beginPath();
    c.arc(0, 0, TIRTA_RADIUS, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha *= 0.3;
    this.drawEffect('water', Math.floor(this.battle.elapsed * 8) % 4, 0, -25, TIRTA_RADIUS * 2.25, TIRTA_RADIUS * 2);
    c.restore();
  }

  private drawSkillWave(w: SkillWave): void {
    this.drawEffect('wave', Math.floor(this.battle.elapsed * 16) % 4,
      w.x, w.z - 95, 225, 210, w.vx >= 0 ? 1 : -1);
  }

  private drawGroundItem(item: GroundItem): void {
    const c = this.ctx;
    const pulse = 0.65 + 0.35 * Math.sin(this.battle.elapsed * 6);
    c.save();
    // Ground shadow & subtle pickup shimmer ring
    c.fillStyle = 'rgba(20, 12, 30, 0.5)';
    c.beginPath();
    c.ellipse(item.x, item.z, 26, 9, 0, 0, Math.PI * 2);
    c.fill();
    if (item.y <= 4) {
      c.strokeStyle = `rgba(255, 218, 130, ${pulse.toFixed(2)})`;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(item.x, item.z, 34, 12, 0, 0, Math.PI * 2);
      c.stroke();
    }
    const long = item.kind === 'pentungan' || item.kind === 'cangkul';
    c.translate(Math.round(item.x), Math.round(item.z - item.y - (long ? 19 : itemFrames[item.kind].size * 0.46)));
    if (long) c.rotate(1.29);
    this.drawItemGraphic(item.kind);
    c.restore();
  }

  private drawProjectile(p: ThrownProjectile): void {
    const c = this.ctx;
    c.save();
    c.fillStyle = 'rgba(20, 12, 30, 0.42)';
    c.beginPath();
    c.ellipse(p.x, p.z, 24, 8, 0, 0, Math.PI * 2);
    c.fill();
    const clearance = itemFrames[p.kind].size * 0.53;
    c.translate(Math.round(p.x), Math.round(p.z - Math.max(clearance, p.y)));
    c.rotate(p.rot);
    this.drawItemGraphic(p.kind, 1.15);
    c.restore();
  }

  private drawItemGraphic(kind: ItemKind, scale = 1, held = false): void {
    const img = this.images[props.items];
    if (!img.naturalWidth) return;
    const { index, size } = itemFrames[kind];
    const tool = held && (kind === 'pentungan' || kind === 'cangkul');
    const side = scale * size;
    const x = tool && kind === 'cangkul' ? 0.29 : 0.5;
    const y = tool ? 0.84 : 0.5;
    this.ctx.drawImage(img, index % 3 * 256, Math.floor(index / 3) * 256,
      256, 256, -x * side, -y * side, side, side);
  }

  private drawHud(): void {
    const c = this.ctx;
    const b = this.battle;

    c.save();
    c.textAlign = 'center';
    c.font = '900 29px Arial, sans-serif';
    c.fillStyle = '#ffda82';
    c.fillText(`${ARENA_TITLE.series.toUpperCase()}  •  ${ARENA_TITLE.act}  •  RONDE ${b.wave}`, 540, 56, 990);

    c.font = '900 32px Arial, sans-serif';
    c.fillStyle = '#fff8e5';
    c.fillText(`${b.jokoScore}  VS  ${b.suraScore}`, 540, 108);

    // Base Objective HP Bars (Gudang Beras left vs Gerbang Pasar right!)
    this.drawObjectiveBar(40, 82, 395, '🌾 GUDANG BERAS', b.riceBase, '#4de68d', false);
    this.drawObjectiveBar(645, 82, 395, '⛩️ GERBANG PASAR', b.gateBase, '#ff5252', true);

    // Interactive Tug-of-War Mini-Map (click/drag with cursor to pan across 3240px street!)
    this.drawMinimap(MINIMAP.x, MINIMAP.y, MINIMAP.w, MINIMAP.h);

    // Active Camera Mode indicator
    const reasonLabel: Record<typeof b.cameraReason, string> = {
      manual: '🖱️ MANUAL VIEW (Geser Map)',
      hero_skill: '🔥 FOKUS: JURUS KARAKTER UTAMA',
      rice_hit: '⚠️ FOKUS: GUDANG BERAS DISERANG',
      gate_hit: '⚔️ FOKUS: GERBANG PASAR DIGEMPUR',
      spawn: '👤 FOKUS: PENONTON BARU MASUK',
      joko_fight: '📷 FOKUS: JOKO BERTARUNG',
      sura_fight: '📷 FOKUS: SURA BERTARUNG',
    };
    c.font = '800 19px Arial, sans-serif';
    c.fillStyle = b.cameraReason === 'manual' ? '#63e6ff' : '#ffda82cc';
    c.fillText(`${reasonLabel[b.cameraReason]}  •  Geser map di atas untuk intip arena`, 540, 214);

    // Compact Gift Legend Card on top-right (hidden while right-side Sura cutin is active)
    if (!b.activeCutin || b.activeCutin.team === 'joko') {
      this.drawGiftLegend();
    }
    this.drawSummonQueueIndicator();

    // Round / Victory Banner
    if (b.bannerTimer > 0 && b.bannerText) {
      c.save();
      c.globalAlpha = Math.min(1, b.bannerTimer * 2);
      c.fillStyle = 'rgba(20, 12, 34, 0.88)';
      c.fillRect(0, 470, 1080, 104);
      c.fillStyle = '#ffda82';
      c.fillRect(0, 470, 1080, 4);
      c.fillRect(0, 570, 1080, 4);
      c.textAlign = 'center';
      c.font = '900 40px Arial, sans-serif';
      c.fillText(b.bannerText, 540, 536, 980);
      c.restore();
    }
    c.restore();
  }

  private drawObjectiveBar(
    x: number,
    y: number,
    w: number,
    label: string,
    base: BaseObjective,
    color: string,
    rightAlign: boolean,
  ): void {
    const c = this.ctx;
    const ratio = Math.max(0, base.hp / base.maxHp);
    c.font = '900 22px Arial, sans-serif';
    c.textAlign = rightAlign ? 'right' : 'left';
    c.fillStyle = '#fff8e5';
    c.fillText(label, rightAlign ? x + w : x, y);

    c.fillStyle = '#1b1429';
    c.fillRect(x - 3, y + 10, w + 6, 26);
    c.fillStyle = '#3a2232';
    c.fillRect(x, y + 13, w, 20);
    c.fillStyle = color;
    const fillW = w * ratio;
    c.fillRect(rightAlign ? x + w - fillW : x, y + 13, fillW, 20);

    // Exact numeric HP readout inside the base bar so viewers track the 5-min siege!
    c.font = '800 15px Arial, sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#fff8e5';
    c.strokeStyle = '#1b1429';
    c.lineWidth = 4;
    const hpText = `${Math.ceil(base.hp).toLocaleString('id-ID')} / ${base.maxHp.toLocaleString('id-ID')}`;
    c.strokeText(hpText, x + w / 2, y + 29);
    c.fillText(hpText, x + w / 2, y + 29);
  }

  private drawMinimap(x: number, y: number, w: number, h: number): void {
    const c = this.ctx;
    const b = this.battle;
    c.save();
    c.fillStyle = 'rgba(20, 14, 34, 0.85)';
    c.strokeStyle = '#ffda8288';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(x, y, w, h, 10);
    c.fill();
    c.stroke();

    // Active camera viewport box on minimap
    const camLeft = x + (b.cameraX / ARENA.worldWidth) * w;
    const camW = (ARENA.viewWidth / ARENA.worldWidth) * w;
    c.fillStyle = 'rgba(255, 218, 130, 0.16)';
    c.strokeStyle = '#ffda82';
    c.lineWidth = 2;
    c.fillRect(camLeft, y + 2, camW, h - 4);
    c.strokeRect(camLeft, y + 2, camW, h - 4);

    // Base icons
    c.fillStyle = '#4de68d';
    c.fillRect(x + 8, y + 7, 14, h - 14);
    c.fillStyle = '#ff5252';
    c.fillRect(x + w - 22, y + 7, 14, h - 14);

    // Fighter dots (Joko & Sura bigger!)
    for (const f of b.fighters) {
      if (f.state === 'ko') continue;
      const fx = x + (f.x / ARENA.worldWidth) * w;
      const fy = y + h / 2 + ((f.z - 1035) / 220) * (h * 0.35);
      c.fillStyle = f.isBoss
        ? f.team === 'joko'
          ? '#63e6ff'
          : '#ff4242'
        : f.isElite
          ? '#ffda82'
          : f.team === 'joko'
            ? '#4de68d'
            : '#ff8a8a';
      c.beginPath();
      c.arc(fx, fy, f.isBoss ? 7 : f.isElite ? 5 : 3.5, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  private drawSummonQueueIndicator(): void {
    const b = this.battle;
    const entries: Array<{ label: string; sponsor: string; extra: number; team: 'joko' | 'sura' }> = [];
    const meta: Array<['mpus' | 'karto' | 'bandit' | 'penjudi', string, 'joko' | 'sura']> = [
      ['mpus', 'OYEN', 'joko'],
      ['karto', 'KARTO', 'joko'],
      ['bandit', 'BANDIT', 'sura'],
      ['penjudi', 'PENJUDI', 'sura'],
    ];
    for (const [role, label, team] of meta) {
      const q = b.summonQueues[role];
      if (q.length > 0) {
        entries.push({ label, sponsor: q[0].sponsorName, extra: q.length - 1, team });
      }
    }
    if (!entries.length) return;
    if (b.activeCutin?.team === 'joko') return; // Avoid overlapping left-side cut-in

    const c = this.ctx;
    const x = 22;
    const y = 236;
    const w = 315;
    const h = 34 + entries.length * 28;
    c.save();
    c.fillStyle = 'rgba(18, 13, 32, 0.84)';
    c.strokeStyle = 'rgba(255, 218, 130, 0.65)';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(x, y, w, h, 12);
    c.fill();
    c.stroke();

    c.textAlign = 'left';
    c.font = '900 15px Arial, sans-serif';
    c.fillStyle = '#ffda82';
    c.fillText('⏳ ANTREAN SUMMON BERIKUTNYA', x + 12, y + 22);

    entries.forEach((e, idx) => {
      const ry = y + 48 + idx * 28;
      c.font = '800 15px Arial, sans-serif';
      c.fillStyle = e.team === 'joko' ? '#6de9b1' : '#ff9494';
      const suffix = e.extra > 0 ? ` (+${e.extra})` : '';
      c.fillText(`${e.label}: ${e.sponsor}${suffix}`, x + 12, ry, w - 24);
    });
    c.restore();
  }

  private drawGiftLegend(): void {
    const c = this.ctx;
    const x = 772;
    const y = 236;
    const w = 286;
    const rows: Array<[string, string, string]> = [
      ['🌹 Rose (1)', '+Pasukan', '#8deaff'],
      ['❤️ Heart Me (1)', 'Pulih Markas', '#ff85b3'],
      ['🥀 Rosa / I❤U (10)', '+3 Pasukan', '#ffda82'],
      ['🍩 Doughnut (30)', 'Oyen / Bandit', '#ffae42'],
      ['🎲 60 Poin / 🤠 99', 'Karto / Penjudi', '#ff9494'],
    ];
    const h = 36 + rows.length * 30;
    c.save();
    c.fillStyle = 'rgba(18, 13, 32, 0.80)';
    c.strokeStyle = 'rgba(255, 218, 130, 0.55)';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(x, y, w, h, 12);
    c.fill();
    c.stroke();

    c.textAlign = 'center';
    c.font = '900 16px Arial, sans-serif';
    c.fillStyle = '#ffda82';
    c.fillText('PAPAN GIFT PASAR SOLO', x + w / 2, y + 23);

    rows.forEach(([gift, effect, color], idx) => {
      const ry = y + 50 + idx * 30;
      c.textAlign = 'left';
      c.font = '800 15px Arial, sans-serif';
      c.fillStyle = '#fff8e5';
      c.fillText(gift, x + 12, ry, 146);
      c.textAlign = 'right';
      c.fillStyle = color;
      c.fillText(effect, x + w - 12, ry, 122);
    });
    c.restore();
  }

  private drawGiftMeterBar(x: number, y: number, w: number, team: 'joko' | 'sura'): void {
    const c = this.ctx;
    const meter = this.battle.giftMeters[team];
    const isJoko = team === 'joko';
    const accent = isJoko ? '#4de68d' : '#ff6b6b';
    const title = isJoko ? 'GOTONG ROYONG JOKO' : 'GOTONG ROYONG SURA';
    const statusText =
      meter.cooldownTimer > 0
        ? `JEDA ${Math.ceil(meter.cooldownTimer)}d${meter.pendingPoints > 0 ? ` • ${meter.pendingPoints >= 60 ? 'PENUH' : '+' + meter.pendingPoints}` : ''}`
        : `${meter.points}/60`;

    c.save();
    c.font = '800 18px Arial, sans-serif';
    c.textAlign = 'left';
    c.fillStyle = accent;
    c.fillText(title, x, y);
    c.textAlign = 'right';
    c.fillStyle = meter.cooldownTimer > 0 ? '#ffda82' : '#fff8e5';
    c.fillText(statusText, x + w, y);

    c.fillStyle = '#140f24';
    c.fillRect(x, y + 7, w, 14);
    const fillRatio = meter.cooldownTimer > 0 ? meter.pendingPoints / 60 : meter.points / 60;
    c.fillStyle = meter.cooldownTimer > 0 ? '#ffda82' : accent;
    c.fillRect(x, y + 7, w * Math.max(0, Math.min(1, fillRatio)), 14);

    // Milestone ticks at 10, 20, 30 out of 60
    c.fillStyle = 'rgba(18, 12, 30, 0.85)';
    for (const mark of [10, 20, 30]) {
      c.fillRect(x + (w * mark) / 60 - 1, y + 7, 2, 14);
    }
    c.restore();
  }

  private drawBottomPanel(): void {
    const c = this.ctx;
    const b = this.battle;
    c.save();

    c.fillStyle = 'rgba(34, 24, 54, 0.92)';
    c.strokeStyle = '#ffda82';
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(36, 1326, 1008, 146, 18);
    c.fill();
    c.stroke();

    // Dual Symmetric Gotong Royong 0-60 Meters
    this.drawGiftMeterBar(62, 1358, 452, 'joko');
    this.drawGiftMeterBar(566, 1358, 452, 'sura');

    c.textAlign = 'center';
    c.font = '900 24px Arial, sans-serif';
    c.fillStyle = '#ffda82';
    c.fillText('Ketik JOKO atau PREMAN • Semua gift bantu kubumu • 30 Oyen/Bandit • 60 Karto/Penjudi', 540, 1418, 972);
    c.font = '700 19px Arial, sans-serif';
    c.fillStyle = '#e5dcf4';
    c.fillText('🌹 Rose +Pasukan  •  ❤️ Heart Me Pulih Markas  •  🥀 Rosa +3 Pasukan  •  🍩 30 Summon  •  🤠 99 Paket', 540, 1452, 972);

    // Top 3 Sultan Donatur Leaderboard bar (flexing!)
    const topDonors = b.getTopDonors(3);
    if (topDonors.length > 0) {
      const medals = ['👑', '🥈', '🥉'];
      c.textAlign = 'center';
      c.font = '900 23px Arial, sans-serif';
      c.fillStyle = '#ffe380';
      c.fillText(
        'TOP SULTAN:  ' + topDonors.map((d, idx) => `${medals[idx]} ${d.name} (${d.totalCoins})`).join('   •   '),
        540,
        1502,
        1000,
      );
    }

    c.textAlign = 'left';
    c.font = '700 23px Arial, sans-serif';
    b.feed.slice(0, 3).forEach((entry, i) => {
      c.fillStyle = entry.color;
      c.fillText(entry.text, 48, 1545 + i * 34, 980);
    });

    const mvps = b.getTopViewers(3);
    if (mvps.length > 0) {
      c.textAlign = 'right';
      c.font = '800 22px Arial, sans-serif';
      c.fillStyle = '#8deaff';
      c.fillText(
        'TOP KO: ' + mvps.map(m => `${m.name} (${m.kills} KO)`).join('  •  '),
        1032,
        1665,
        980,
      );
    }

    c.restore();
  }
}
