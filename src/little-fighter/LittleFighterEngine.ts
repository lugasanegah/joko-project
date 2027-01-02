import type { ChatEventPayload, GiftEventPayload, LikeEventPayload } from '../types';
import { LittleFighterBattle } from './combat';
import { LittleFighterAudio } from './sound';
import { ARENA, HEAL_PULSE_SEC, TIRTA_DEPTH, TIRTA_RADIUS, type BaseObjective, type Fighter, type GroundItem, type ItemKind, type SkillWave, type ThrownProjectile } from './types';

import { effects, fighters, fighterFrame, handPose, heights, itemFrames, kartoSprites, Pose, props } from './animation';

const MINIMAP = { x: 140, y: 150, w: 800, h: 40 } as const;

export class LittleFighterEngine {
  readonly battle: LittleFighterBattle;
  readonly audio = new LittleFighterAudio();
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly images: Record<string, HTMLImageElement> = {};
  private rafId = 0;
  private lastTime = 0;
  private draggingMinimap = false;

  constructor(canvas: HTMLCanvasElement, mpusMode: 'support' | 'gift' = 'support') {
    this.battle = new LittleFighterBattle(mpusMode);
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');
    this.ctx = ctx;

    for (const file of [
      ...Object.values(props),
      ...Object.values(fighters),
      ...Object.values(kartoSprites),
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
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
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
    this.battle.onGift(
      payload.user.uniqueId || payload.user.nickname,
      payload.giftName,
      payload.totalDiamonds,
    );
  }

  private render(): void {
    const c = this.ctx;
    const b = this.battle;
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

    // 2. Left Base (Tumpukan Beras) & Right Base (Gerbang Pasar Solo)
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
      if (s.effect === 'dust') {
        this.drawEffect('dust', index, s.x, s.y - 12, size, size * 0.62);
      } else if (s.effect === 'quake') {
        this.drawEffect('quake', index, s.x, s.y, size, size * 0.60);
      } else if (s.effect === 'heal') {
        this.drawEffect('heal', index, s.x, s.y - 35, 275, 275);
      } else if (s.effect === 'slash') {
        this.drawEffect('slash', index, s.x, s.y, size, size, s.facing);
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

    // 6. Screen-space HUD: Base HP bars, Tug-of-War Minimap, Skill Cut-In Mini Cutscene, Intermission Queue, Bottom Panel
    this.drawHud();
    this.drawSkillCutin();
    this.drawIntermissionOverlay();
    this.drawBottomPanel();
  }

  /** 2-minute post-round lobby overlay showing winner, live countdown, and queued viewers for Joko vs Preman */
  private drawIntermissionOverlay(): void {
    const b = this.battle;
    if (b.intermissionTimer <= 0) return;

    const c = this.ctx;
    const secs = Math.ceil(b.intermissionTimer);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    const jokoQueue = b.nextRoundQueue.filter(q => q.team === 'joko');
    const suraQueue = b.nextRoundQueue.filter(q => q.team === 'sura');

    c.save();
    // Dim arena behind lobby card
    c.fillStyle = 'rgba(12, 8, 22, 0.72)';
    c.fillRect(0, 225, 1080, 1110);

    // Main Lobby Card
    const x = 64;
    const y = 320;
    const w = 952;
    const h = 760;
    c.fillStyle = 'rgba(22, 16, 38, 0.96)';
    c.strokeStyle = '#ffda82';
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(x, y, w, h, 24);
    c.fill();
    c.stroke();

    c.textAlign = 'center';
    // Winner headline
    c.font = '900 32px Arial, sans-serif';
    c.fillStyle = b.lastRoundWinner === 'joko' ? '#4de68d' : '#ff6b6b';
    const winTitle =
      b.lastRoundWinner === 'joko'
        ? `🏆 KUBU JOKO MENANG RONDE ${b.wave}!`
        : `💀 GENG BANG SURA MENANG RONDE ${b.wave}!`;
    c.fillText(winTitle, 540, y + 66, w - 60);

    // Next Round Title + Big 02:00 Countdown
    c.font = '800 24px Arial, sans-serif';
    c.fillStyle = '#fff8e5';
    c.fillText(`ANTRIAN RONDE ${b.wave + 1} DIMULAI DALAM`, 540, y + 116);

    c.font = '900 84px Arial, sans-serif';
    c.strokeStyle = '#120b1c';
    c.lineWidth = 10;
    c.strokeText(`${mm}:${ss}`, 540, y + 204);
    c.fillStyle = '#ffda82';
    c.fillText(`${mm}:${ss}`, 540, y + 204);

    // Clear TikTok CTA pill
    c.fillStyle = 'rgba(255, 218, 130, 0.14)';
    c.strokeStyle = '#ffda8288';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(x + 48, y + 230, w - 96, 54, 14);
    c.fill();
    c.stroke();
    c.font = '900 26px Arial, sans-serif';
    c.fillStyle = '#fff8e5';
    c.fillText('KETIK "JOKO" ATAU "PREMAN" UNTUK IKUT RONDE BERIKUTNYA!', 540, y + 266, w - 120);

    // Two side-by-side Queue Columns: Kubu Joko (Left) vs Kubu Preman (Right)
    const colY = y + 312;
    const colW = 416;
    const colH = 408;
    const leftX = x + 44;
    const rightX = x + w - colW - 44;

    const drawQueueCol = (cx: number, title: string, accent: string, list: typeof jokoQueue) => {
      c.save();
      c.fillStyle = 'rgba(12, 9, 24, 0.85)';
      c.strokeStyle = accent;
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(cx, colY, colW, colH, 16);
      c.fill();
      c.stroke();

      c.textAlign = 'center';
      c.font = '900 26px Arial, sans-serif';
      c.fillStyle = accent;
      c.fillText(`${title} (${list.length})`, cx + colW / 2, colY + 42, colW - 24);

      c.textAlign = 'left';
      c.font = '700 23px Arial, sans-serif';
      if (list.length === 0) {
        c.textAlign = 'center';
        c.fillStyle = 'rgba(255, 248, 229, 0.45)';
        c.fillText('Belum ada antrian...', cx + colW / 2, colY + 115);
      } else {
        list.slice(0, 9).forEach((q, idx) => {
          c.fillStyle = q.elite ? '#ffda82' : '#fff8e5';
          const prefix = q.elite ? '🌟 ' : '• ';
          c.fillText(`${prefix}${q.name}`, cx + 22, colY + 86 + idx * 34, colW - 44);
        });
        if (list.length > 9) {
          c.fillStyle = accent;
          c.fillText(`+ ${list.length - 9} lainnya...`, cx + 22, colY + 86 + 9 * 34);
        }
      }
      c.restore();
    };

    drawQueueCol(leftX, '🌾 KUBU JOKO', '#4de68d', jokoQueue);
    drawQueueCol(rightX, '💀 KUBU PREMAN', '#ff6b6b', suraQueue);

    c.restore();
  }

  /** Dramatic anime-style corner mini cutscene (left for Joko, right for Bang Sura) with portrait & battle dialogue */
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

    // Close-up character portrait inside the cut-in corner (Joko, Bang Sura, Mbah Karto, or Si Mpus!)
    const isKartoCutin = cutin.portraitRole === 'karto';
    const isMpusCutin = cutin.portraitRole === 'mpus';
    const spriteFile = isKartoCutin
      ? kartoSprites.action
      : isMpusCutin
        ? fighters.mpus
        : props[cutin.team];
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
      if (isKartoCutin) {
        const cw = portraitImg.naturalWidth / 4;
        const ch = portraitImg.naturalHeight / 2;
        const drawH = 225;
        const drawW = (drawH * cw) / ch;
        c.drawImage(portraitImg, 2 * cw, 0, cw, ch, portraitBoxX + portraitBoxW / 2 - drawW / 2, cardY + cardH - drawH + 14, drawW, drawH);
      } else if (isMpusCutin) {
        // Draw Si Mpus's fierce attack pose (frame 4 = col 0, row 1 of 4x2 256px oyen atlas)
        c.drawImage(portraitImg, 0, 256, 256, 256, portraitBoxX + 4, cardY + cardH - 196, 184, 184);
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
    c.save();
    c.fillStyle = 'rgba(20,12,30,0.44)';
    c.beginPath();
    c.ellipse(base.x, y, 157, 24, 0, 0, Math.PI * 2);
    c.fill();
    if (img.naturalWidth) {
      if (base.hitFlash > 0) c.filter = 'brightness(1.7)';
      else if (base.hp < base.maxHp * 0.35) c.filter = 'brightness(.72) sepia(.45)';
      c.drawImage(img, base.x - 185, y - 367, 370, 370);
    }
    c.restore();
    this.drawBaseHealthBar(base, rice ? '#4de68d' : '#ff5252');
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
    const img = isKarto
      ? this.images[f.state === 'walk' ? kartoSprites.walk : kartoSprites.action]
      : this.images[fighters[f.role as Exclude<typeof f.role, 'karto'>]];
    if (!img?.naturalWidth) return;

    const isSultan = f.sultanTimer > 0;
    const isTopDonor = Boolean(f.ownerId && f.ownerId === this.battle.getTopDonorId());
    const scale = isSultan ? 1.36 : f.isElite && !isKarto ? 1.14 : 1;
    const drawH = heights[f.role] * scale;
    const drawW = drawH * 0.79;
    const size = drawH * 256 / (f.role === 'mpus' ? 250 : 216);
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
    if (isSultan || isRagaAbadi || isRenggut || f.state === 'drinking' || f.state === 'casting' || f.isElite || f.isBoss) {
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
      c.lineWidth = isSultan || isRagaAbadi || isRenggut ? 8 : f.state === 'drinking' || f.state === 'casting' ? 6 : f.isElite ? 5 : 4;
      c.beginPath();
      c.ellipse(f.x, f.z - 4, drawW * (isSultan || isRagaAbadi || isRenggut ? 0.44 : 0.34), isSultan || isRagaAbadi || isRenggut ? 20 : 15, 0, 0, Math.PI * 2);
      c.stroke();
    }

    const drawY = f.z - f.y;
    // Draw auras behind silhouettes. Projectiles and contacts remain independent of body frames.
    if (f.state !== 'downed' && f.state !== 'ko') {
      const aura = isSultan ? 'gold' : isRagaAbadi ? 'shield'
        : f.state === 'special' || f.state === 'casting' || isRenggut || f.state === 'leap_slam'
          ? f.team === 'joko' ? 'aura' : 'shield' : undefined;
      if (aura) this.drawEffect(aura, Math.floor(f.animTime * 10) % 4,
        f.x, drawY - drawH * 0.51, drawH * 1.34, drawH * 1.35);
    }
    c.save();
    c.translate(Math.round(f.x), Math.round(drawY));
    c.scale(f.facing, 1);
    if (f.hitFlash > 0) {
      c.filter = 'brightness(1.9) saturate(0.45)';
    } else if (f.healTimer > 0) {
      // Subtle blink once per 1.0s pulse: crimson-red for Lifesteal, soft emerald-green for regular Heal
      const pulseAge = Math.max(0, HEAL_PULSE_SEC - f.healTimer);
      if (pulseAge < 0.24) {
        const blink = Math.sin((pulseAge / 0.24) * Math.PI);
        const glow = Math.round(2 + blink * 4);
        const isRed = f.healTone === 'red';
        const hue = isRed ? -35 : 78;
        const glowColor = isRed ? 'rgba(255, 77, 109, 0.72)' : 'rgba(77, 230, 141, 0.65)';
        c.filter = `brightness(${(1.03 + blink * 0.13).toFixed(2)}) sepia(${(blink * (isRed ? 0.34 : 0.2)).toFixed(2)}) hue-rotate(${hue}deg) saturate(${(1.08 + blink * (isRed ? 0.85 : 0.42)).toFixed(2)}) drop-shadow(0 0 ${glow}px ${glowColor})`;
      }
    }
    if (isKarto) {
      const cw = img.naturalWidth / 4;
      const ch = img.naturalHeight / 2;
      const kFrame =
        f.state === 'walk'
          ? Math.floor(f.animTime * 9) % 8
          : f.state === 'attack' || f.state === 'special' || f.state === 'casting'
            ? 2
            : f.state === 'hurt' || f.state === 'knockdown' || f.state === 'ko'
              ? 5
              : 0;
      const ksx = (kFrame % 4) * cw;
      const ksy = Math.floor(kFrame / 4) * ch;
      const kDrawW = (drawH * cw) / ch;
      if (f.state === 'knockdown' || f.state === 'ko') c.rotate(-1.1);
      c.drawImage(img, ksx, ksy, cw, ch, -kDrawW / 2, -drawH, kDrawW, drawH);
    } else {
      c.drawImage(img, sx, sy, 256, 256, -size / 2, -size * 254 / 256, size, size);
    }
    const hand = isKarto ? undefined : handPose(f, frame);
    if (hand) {
      c.filter = 'none';
      c.translate(drawH * hand.x, drawH * hand.y);
      c.rotate(hand.angle);
      this.drawItemGraphic(hand.kind, scale, true);
    }
    c.restore();

    if (f.healTimer > 0 && f.healTone !== 'red' && f.state !== 'ko' && f.state !== 'downed') {
      // Follow each recipient's feet. Keep faces and nameplates clear, even on the cat.
      const phase = 1 - f.healTimer / HEAL_PULSE_SEC;
      const diameter = drawH * 0.89;
      c.save();
      c.globalAlpha *= 0.88 * Math.min(1, (1 - phase) * 4);
      this.drawEffect('heal', Math.min(3, Math.floor(phase * 4)), f.x,
        drawY - diameter * 0.39, diameter, diameter * 0.85);
      c.restore();
    }

    // Tangled golden-brown root/vine rings around feet while rooted by Mbah Karto's Jerat Akar (5s)!
    if (f.rootTimer > 0 && f.state !== 'ko' && f.state !== 'downed') {
      c.save();
      c.strokeStyle = '#1b1429';
      c.lineWidth = 9;
      c.beginPath();
      c.ellipse(f.x, f.z - 8, drawW * 0.36, 15, 0, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = '#d9a441';
      c.lineWidth = 5;
      c.beginPath();
      c.ellipse(f.x, f.z - 8, drawW * 0.36, 15, 0, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = '#6b4226';
      c.lineWidth = 4;
      c.beginPath();
      c.ellipse(f.x, f.z - 22, drawW * 0.28, 11, 0, 0, Math.PI * 2);
      c.stroke();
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
      const labelY = drawY - drawH * (overhead ? 1.24 : frame === Pose.floor ? 0.58 : 1) - 10;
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

      const isNamedSupport = f.role === 'darmi' || f.role === 'laras' || f.role === 'mpus' || f.role === 'karto';
      const showPill =
        f.isBoss ||
        f.isViewer ||
        f.isElite ||
        isNamedSupport ||
        f.state === 'stunned' ||
        f.state === 'downed' ||
        f.rootTimer > 0;

      if (showPill) {
        const crownPrefix = isSultan || isTopDonor ? '👑 ' : '';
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
                  : isSultan
                    ? `👑 ${baseName} (${Math.ceil(f.sultanTimer)})`
                    : crownPrefix + baseName;
        c.font = `800 ${f.isBoss ? 23 : 19}px Arial, sans-serif`;
        c.textAlign = 'center';
        const tw = c.measureText(displayName).width;
        const pillW = Math.min(250, tw + 20);
        c.fillStyle = f.state === 'downed'
          ? 'rgba(55, 36, 18, 0.92)'
          : f.isElite
            ? 'rgba(130, 82, 10, 0.92)'
            : f.team === 'joko'
              ? 'rgba(18, 66, 94, 0.88)'
              : 'rgba(104, 22, 32, 0.88)';
        c.beginPath();
        c.roundRect(f.x - pillW / 2, labelY - 32, pillW, 26, 8);
        c.fill();
        c.fillStyle = f.state === 'downed' || f.isElite ? '#ffe380' : '#fff8e5';
        c.fillText(displayName, f.x, labelY - 12, 232);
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

      if (f.shoutTimer > 0 && f.shoutText) {
        c.font = '800 20px Arial, sans-serif';
        const sw = Math.min(260, c.measureText(f.shoutText).width + 24);
        c.fillStyle = 'rgba(255, 248, 229, 0.95)';
        c.beginPath();
        c.roundRect(f.x - sw / 2, labelY - 70, sw, 30, 10);
        c.fill();
        c.fillStyle = '#1b1429';
        c.fillText(f.shoutText, f.x, labelY - 48, 240);
      }
    }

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
    c.strokeStyle = `rgba(105, 241, 255, ${0.5 + 0.16 * Math.sin(this.battle.elapsed * 5)})`;
    c.lineWidth = 3;
    c.stroke();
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
    c.fillText(`LITTLE FIGHTER • PASAR SOLO (RONDE ${b.wave})`, 540, 56);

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
      sura_fight: '📷 FOKUS: BANG SURA BERTARUNG',
    };
    c.font = '800 19px Arial, sans-serif';
    c.fillStyle = b.cameraReason === 'manual' ? '#63e6ff' : '#ffda82cc';
    c.fillText(`${reasonLabel[b.cameraReason]}  •  Geser map di atas untuk intip arena`, 540, 214);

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

    // Fighter dots (Joko & Bang Sura bigger!)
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

  private drawBottomPanel(): void {
    const c = this.ctx;
    const b = this.battle;
    c.save();

    c.fillStyle = 'rgba(34, 24, 54, 0.92)';
    c.strokeStyle = '#ffda82';
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(36, 1345, 1008, 122, 18);
    c.fill();
    c.stroke();

    c.textAlign = 'center';
    c.font = '900 30px Arial, sans-serif';
    c.fillStyle = '#ffda82';
    c.fillText('KETIK "JOKO" = PEDAGANG SOLO  •  KETIK "PREMAN" = KUBU SURA!', 540, 1390, 960);
    c.font = '800 22px Arial, sans-serif';
    c.fillStyle = '#fff8e5';
    c.fillText('🌹 Rose = ELITE  •  🍩 Donut = Pasukan + Repair  •  🎩 50+ = Revive/Jurus  •  🌌 300+ = SULTAN!', 540, 1436, 975);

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
