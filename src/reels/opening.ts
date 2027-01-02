import type { ReelsEpisode } from './episodes';

const ease = (x: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;

export const openingFlashSec = 4.62;

export function openingMotion(t: number) {
  // The two camera setups meet at peak light. The final shot shares the planting pose.
  const cut = openingFlashSec;
  return {
    t, landed: t >= cut,
    dive: ease((t - 3.46) / 1.32),
    flash: t < cut ? ease((t - cut + 0.18) / 0.18) : 1 - ease((t - cut) / 0.28),
    settle: (1 - Math.min(1, Math.max(0, (t - cut) / 1.38))) ** 3,
  };
}
type Motion = ReturnType<typeof openingMotion>;
type OpeningTitle = ReelsEpisode | ((c: Pen, t: number, dive: number) => void);
type Pen = CanvasRenderingContext2D;

function gleam(c: Pen, x: number, y: number, radius: number) {
  c.fillStyle = '#fff9cf';
  c.fillRect(x - radius * 0.12, y - radius, radius * 0.24, radius * 2);
  c.fillRect(x - radius * 0.73, y - radius * 0.12, radius * 1.46, radius * 0.24);
  c.fillRect(x - radius * 0.29, y - radius * 0.29, radius * 0.58, radius * 0.58);
}

// Stepped silhouettes on a 12 × 16 grid, including the counter of each O.
function wordmark() {
  const path = new Path2D('M1 0H12V13H11V15H10V16H2V15H1V14H0V9H4V12H7V4H1Z');
  const ring = new Path2D('M2 0H10V1H11V2H12V14H11V15H10V16H2V15H1V14H0V2H1V1H2Z M4 4H8V12H4Z');
  for (const x of [14, 42]) path.addPath(ring, new DOMMatrix().translate(x, 0));
  const k = new Path2D('M0 0H4V6H5V4H6V2H7V0H12V3H11V5H10V7H9V9H10V11H11V13H12V16H7V14H6V12H5V10H4V16H0Z');
  path.addPath(k, new DOMMatrix().translate(28, 0));
  return path;
}
let logo: Path2D | undefined;

function drawJokoLogo(c: Pen, t: number) {
  logo ??= wordmark();
  c.save();
  c.scale(14, 15);
  c.translate(-27, 0);
  c.lineJoin = 'miter';
  for (const [offset, width, color] of [[1.6, 2.4, '#29132a'], [0, 2.4, '#29132a'],
    [1.15, 1.3, '#a7421d'], [0, 1.25, '#743118'], [0, 0.6, '#fff1ac']] as const) {
    c.save();
    c.translate(0, offset);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(logo);
    c.restore();
  }
  const gold = c.createLinearGradient(0, 0, 0, 16);
  gold.addColorStop(0, '#fffcd2');
  gold.addColorStop(0.36, '#ffe88a');
  gold.addColorStop(0.49, '#ffd454');
  gold.addColorStop(0.5, '#f5a32b');
  gold.addColorStop(0.88, '#ffca45');
  gold.addColorStop(1, '#ffed84');
  c.fillStyle = gold;
  c.fill(logo, 'evenodd');
  c.clip(logo, 'evenodd');
  c.transform(1, 0, -0.42, 1, (t - 1.86) * 67, 0);
  c.fillStyle = '#fffbd3a8';
  c.fillRect(0, 0, 4, 17);
  c.fillRect(5, 0, 1.5, 17);
  c.restore();
}

function rice(c: Pen, side: number) {
  c.save();
  c.scale(side, 1);
  c.translate(405, 256);
  c.rotate(0.09);
  c.strokeStyle = '#633622';
  c.lineWidth = 12;
  c.beginPath();
  c.moveTo(-12, 92);
  c.quadraticCurveTo(112, -32, 30, -232);
  c.stroke();
  c.strokeStyle = '#ffc653';
  c.lineWidth = 5;
  c.stroke();
  for (let i = 0; i < 9; i++) {
    const u = 0.25 + i * 0.09;
    c.save();
    c.translate(-12 + 248 * u - 206 * u * u, 92 - 248 * u - 76 * u * u);
    c.rotate(0.74 - u);
    for (const s of [-1, 1]) {
      c.save();
      c.rotate(s * 0.78);
      c.fillStyle = '#60301a';
      c.fillRect(-10, -35, 20, 32);
      c.fillStyle = '#fcb034';
      c.fillRect(-7, -33, 14, 27);
      c.fillStyle = '#fff19c';
      c.fillRect(-6, -33, 7, 19);
      c.restore();
    }
    c.restore();
  }
  c.restore();
}

export function drawJokoCrest(c: Pen, t: number) {
  drawJokoLogo(c, t);
  rice(c, -1);
  rice(c, 1);
}

function title(c: Pen, episode: ReelsEpisode, t: number, dive: number) {
  if (t <= 1.05 || t >= 3.97) return;
  const enter = ease((t - 1.05) / 0.48);
  c.save();
  c.translate(540, 600 + (1 - enter) * 45 - dive * 1610);
  const scale = 0.9 + 0.1 * enter + 0.025 * ease((t - 1.53) / 2);
  c.scale(scale, scale);
  c.globalAlpha = enter * (1 - ease((t - 3.47) / 0.5));
  drawJokoCrest(c, t);
  gleam(c, -303, -8, 30 * Math.sin(Math.PI * ease((t - 1.45) / 0.82)));
  gleam(c, 339, 222, 38 * Math.sin(Math.PI * ease((t - 2.46) / 0.98)));
  c.textAlign = 'center';
  c.lineJoin = 'round';
  c.shadowColor = '#331b36';
  c.shadowBlur = 9;
  c.shadowOffsetY = 5;
  c.strokeStyle = '#34182b';
  c.lineWidth = 15;
  c.font = '900 83px Arial, sans-serif';
  const subtitle = episode.seriesTitle.replace(/^JOKO /, '');
  c.strokeText(subtitle, 0, 383, 740);
  c.fillStyle = '#fff4ce';
  c.fillText(subtitle, 0, 383, 740);
  c.globalAlpha *= ease((t - 1.6) / 0.42);
  c.fillStyle = '#ffe28d';
  c.fillRect(-324, 461, 139, 4);
  c.fillRect(185, 461, 139, 4);
  c.font = 'bold 48px monospace';
  const part = 'EPISODE ' + String(episode.partNumber).padStart(2, '0');
  c.lineWidth = 7;
  c.strokeText(part, 0, 478);
  c.fillText(part, 0, 478);
  c.fillStyle = '#fff8e5';
  c.font = 'italic bold 71px Georgia, serif';
  c.strokeText(episode.episodeTitle, 0, 570, 900);
  c.fillText(episode.episodeTitle, 0, 570, 900);
  c.restore();
}

function sky(c: Pen, { t, dive }: Motion, mountains: HTMLImageElement) {
  const horizon = 1530 - dive * 850 - t * 8;
  const dawn = c.createLinearGradient(0, horizon - 1530, 0, horizon - 970);
  dawn.addColorStop(0, '#141739');
  dawn.addColorStop(1, '#434377');
  c.fillStyle = dawn;
  c.fillRect(0, 0, 1080, 1920);
  c.drawImage(mountains, -309 - t * 8, horizon - 962, 2489, 1400);
  // Carry the violet sky down over the painted clouds without a horizon seam.
  const veil = c.createLinearGradient(0, horizon - 970, 0, horizon - 105);
  veil.addColorStop(0, '#434377');
  veil.addColorStop(0.61, '#51335ca8');
  veil.addColorStop(1, '#853b5400');
  c.fillStyle = veil;
  c.fillRect(0, horizon - 970, 1080, 880);
  const haze = c.createLinearGradient(0, horizon + 218, 0, horizon + 434);
  haze.addColorStop(0, '#b6848200');
  haze.addColorStop(1, '#b68482');
  c.fillStyle = haze;
  c.fillRect(0, horizon + 218, 1080, 1200);
  for (let row = 0; row < 2; row++) {
    c.fillStyle = row ? '#675776' : '#896b80';
    for (let x = 0; x < 1080; x += 6) {
      const u = x + t * (13 + row * 10);
      const y = horizon + 382 + row * 84 - dive * (60 + row * 80)
        + 52 * Math.sin(u / 228 + row * 3) + 10 * Math.sin(u / 51) + 5 * Math.sin(u);
      c.fillRect(x, Math.round(y / 5) * 5, 6, 1120);
    }
  }
  c.save();
  const sunY = horizon - 58 - 54 * ease(t / 3.6);
  const flare = c.createRadialGradient(221, sunY, 26, 221, sunY, 255);
  flare.addColorStop(0, '#ffdd89e0');
  flare.addColorStop(1, '#ffba4600');
  c.fillStyle = flare;
  c.fillRect(0, sunY - 260, 490, 520);
  c.fillStyle = '#fff7c5';
  for (let y = -9; y <= 9; y++) {
    const w = Math.round(Math.sqrt(90 - y * y)) * 5;
    c.fillRect(221 - w, Math.round(sunY) + y * 5, w * 2, 5);
  }
  for (let i = 1; i < 100; i++) {
    c.globalAlpha = (0.55 + 0.38 * Math.sin(2.7 * t + i * 13)) * (1 - ease((t - 1.2) / 2.6));
    const x = (i * 197) % 1080;
    const y = (i * i * 73) % 760 - dive * 285;
    if (i % 9 === 0) gleam(c, x, y, 9 + 3 * Math.sin(i + t));
    else c.fillRect(x, y, i % 4 + 2, i % 4 + 2);
  }
  c.restore();
}

// Stepped banks of mist at three distances. Each passes the camera independently.
function clouds(c: Pen, { t, dive }: Motion) {
  c.save();
  for (let i = 0; i < 6; i++) {
    const depth = 1 + Math.floor(i / 2);
    const side = i % 2 ? 1 : -1;
    const x = side > 0 ? 1020 - depth * 17 * t : -80 + depth * 12 * t;
    const y = 58 + depth * 319 + side * 102 - dive * (300 + depth * 552);
    const mist = c.createLinearGradient(0, y - 80, 0, y + 54);
    mist.addColorStop(0, '#b598d716');
    mist.addColorStop(0.8, '#f2a5a52a');
    mist.addColorStop(1, '#ffbe8112');
    c.fillStyle = mist;
    for (let j = -45; j < 45; j++) {
      const shape = (1 + Math.cos(Math.PI * j / 45)) / 2;
      const h = Math.round(shape * (10 + 5 * Math.sin(j / 5 + i) + 2 * Math.cos(j / 2)));
      c.fillRect(Math.floor(x) + j * 6, Math.floor(y) + 54 - h * 6, 6, h * 6);
    }
  }
  c.restore();
}

function birds(c: Pen, { t, dive }: Motion) {
  c.fillStyle = '#24182e';
  for (let i = 0; i < 6; i++) {
    const x = t * 296 - 60 - i * 78;
    const y = 472 - 74 * Math.sin(t * 0.86) - dive * 1020 + (i % 2 ? -1 : 1) * i * 14;
    const flap = 14 * Math.sin(t * 9 + i * 2);
    for (let j = -5; j <= 5; j++) {
      const dy = Math.round((flap * Math.sin(Math.abs(j) / 4) - j * j * 0.32) / 4);
      c.fillRect(Math.round(x) + j * 5, Math.round(y) - dy * 4, 5, 9);
    }
  }
}

export function drawOpening(c: Pen, heading: OpeningTitle, m: Motion, mountains: HTMLImageElement,
  village: HTMLImageElement, foreground: HTMLImageElement) {
  c.save();
  const { dive, t } = m;
  if (!m.landed) {
    sky(c, m, mountains);
    clouds(c, m);
    birds(c, m);
    c.drawImage(village, -t * 16, 1040 - dive * 1810 - t * 15, 1600, 2844);
    // Close rice passes the lens faster than the village roof behind it.
    for (const side of [-1, 1]) {
      c.save();
      c.translate(540, 3270 - dive * 2280);
      c.scale(side, 1);
      c.drawImage(foreground, 950, 0, 394, 370, 124, 0, 1110, 1042);
      c.restore();
    }
    if (typeof heading === 'function') heading(c, t, dive);
    else title(c, heading, t, dive);
    if (t < 0.55) {
      c.globalAlpha = 1 - ease(t / 0.55);
      c.fillStyle = '#080719';
      c.fillRect(0, 0, 1080, 1920);
    }
  }
  if (m.flash > 0) {
    c.globalAlpha = m.flash;
    c.fillStyle = '#fff6d5';
    c.fillRect(0, 0, 1080, 1920);
  }
  c.restore();
}
