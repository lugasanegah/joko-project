import type { ChatEventPayload, GiftEventPayload, LikeEventPayload } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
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

const MAX_PARTICLES = 300;
const MAX_BANNERS = 24;

export class GameEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private rafId: number | null = null;
  private lastTime = 0;

  private showSafeZone = true;
  private totalLikes = 0;
  private totalDiamonds = 0;
  private comboEnergy = 0;
  private shakeTime = 0;
  private shakeIntensity = 0;

  private particles: Particle[] = [];
  private banners: FloatingBanner[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Tidak dapat menginisialisasi Canvas 2D context.');
    }
    this.ctx = context;
  }

  public setShowSafeZone(visible: boolean): void {
    this.showSafeZone = visible;
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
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
    const cleanComment = payload.comment.slice(0, 42);
    this.spawnBanner(
      `@${payload.user.uniqueId}`,
      cleanComment,
      '#38bdf8',
      540,
      780 + (Math.random() - 0.5) * 260,
    );
    this.spawnBurst(540, 820, 12, '#38bdf8');
  }

  public onLike(payload: LikeEventPayload): void {
    this.totalLikes += payload.likeCount;
    this.comboEnergy = Math.min(100, this.comboEnergy + payload.likeCount * 0.6);
    this.spawnBurst(540, 960, Math.min(20, payload.likeCount), '#fb7185');
  }

  public onGift(payload: GiftEventPayload): void {
    // Hanya tambah total reward jika non-streak atau streak sudah selesai
    if (payload.giftType !== 1 || payload.repeatEnd) {
      this.totalDiamonds += payload.totalDiamonds;
    }

    const isMega = payload.totalDiamonds >= 100;
    const color = isMega ? '#facc15' : '#a855f7';
    this.spawnBanner(
      `${payload.user.nickname} mengirim ${payload.giftName} x${payload.repeatCount}!`,
      `+${payload.totalDiamonds} koin`,
      color,
      540,
      600,
    );
    this.spawnBurst(540, 680, isMega ? 90 : 30, color);
    if (isMega) {
      this.shakeTime = 0.45;
      this.shakeIntensity = 18;
    }
  }

  private spawnBurst(x: number, y: number, count: number, color: string): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) {
        this.particles.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 420;
      const maxLife = 0.5 + Math.random() * 0.7;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 80,
        radius: 6 + Math.random() * 10,
        color,
        life: maxLife,
        maxLife,
      });
    }
  }

  private spawnBanner(text: string, subtext: string, color: string, x: number, y: number): void {
    if (this.banners.length >= MAX_BANNERS) {
      this.banners.shift();
    }
    this.banners.push({
      text,
      subtext,
      x,
      y,
      color,
      life: 2.6,
      maxLife: 2.6,
    });
  }

  private update(dt: number): void {
    this.comboEnergy = Math.max(0, this.comboEnergy - dt * 8);

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 480 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.banners.length - 1; i >= 0; i--) {
      const b = this.banners[i];
      b.y -= 55 * dt;
      b.life -= dt;
      if (b.life <= 0) {
        this.banners.splice(i, 1);
      }
    }
  }

  private render(): void {
    const { ctx, canvas } = this;
    const { width, height } = canvas;

    ctx.save();
    if (this.shakeTime > 0) {
      const dx = (Math.random() - 0.5) * this.shakeIntensity;
      const dy = (Math.random() - 0.5) * this.shakeIntensity;
      ctx.translate(dx, dy);
    }

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.5, '#1e1b4b');
    bg.addColorStop(1, '#090d16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // HUD inside safe area (y >= 290)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(70, 300, 940, 140, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`LIKES: ${this.totalLikes}`, 110, 365);

    ctx.fillStyle = '#facc15';
    ctx.textAlign = 'right';
    ctx.fillText(`DIAMONDS: ${this.totalDiamonds}`, 970, 365);

    // Energy bar
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(110, 392, 860, 24, 12);
    ctx.fill();

    ctx.fillStyle = '#fe2c55';
    ctx.beginPath();
    ctx.roundRect(110, 392, (860 * this.comboEnergy) / 100, 24, 12);
    ctx.fill();

    // Center Arena Orb
    const pulse = 1 + (this.comboEnergy / 100) * 0.22;
    ctx.save();
    ctx.translate(width / 2, 880);
    ctx.scale(pulse, pulse);
    ctx.beginPath();
    ctx.arc(0, 0, 140, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(254, 44, 85, 0.22)';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fe2c55';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('TIKTOK LIVE', 0, -10);
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('HTML5 STARTER', 0, 34);
    ctx.restore();

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating Banners
    for (const b of this.banners) {
      ctx.globalAlpha = Math.min(1, (b.life / b.maxLife) * 1.6);
      ctx.textAlign = 'center';
      ctx.fillStyle = b.color;
      ctx.font = 'bold 38px system-ui, sans-serif';
      ctx.fillText(b.text, b.x, b.y);
      ctx.fillStyle = '#ffffff';
      ctx.font = '30px system-ui, sans-serif';
      ctx.fillText(b.subtext, b.x, b.y + 42);
    }
    ctx.globalAlpha = 1;

    if (this.showSafeZone) {
      this.renderSafeZoneGuide(ctx, width, height);
    }

    ctx.restore();
  }

  private renderSafeZoneGuide(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
  ): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.65)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.strokeRect(60, 280, width - 120, 1080);

    // Top overlay zone
    ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
    ctx.fillRect(0, 0, width, 270);
    // Bottom chat zone
    ctx.fillRect(0, 1380, width, height - 1380);
    // Right action buttons zone
    ctx.fillRect(920, 960, width - 920, 420);

    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AREA UI TIKTOK (ATAS)', width / 2, 140);
    ctx.fillText('AREA CHAT TIKTOK (BAWAH)', width / 2, 1650);
    ctx.restore();
  }
}
