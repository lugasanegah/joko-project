import { spriteScale, stageGrid } from './motion';

export const plantingSpot = { who: 'joko', x: 400, pose: 'reels/tanam-v2.png' } as const;
export const seedOffsets = [-82, 0, 88];
// Position of the seedling in the planting sheet, relative to Joko's knee.
export const plantingRoot = plantingSpot.x + 140 * spriteScale(plantingSpot, plantingSpot.pose, 0);

// The first row bends back towards the path. The nearer roots travel further with the camera.
export function lunchRows(pan: number) {
  const shoots = [];
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 7; i++) {
      const phase = i * 2.2 + row * 3.7;
      const x = 747 - row * 16 + i * (55 + row * 10) - pan * (72 + row * 15);
      const y = 984 + row * 60 - Math.min(i, 3) * (12 + row * 3) + 5 * Math.sin(phase);
      const scale = 0.63 + row * 0.13 + 0.06 * Math.sin(phase);
      shoots.push({ x, y, row, scale, phase });
    }
  }
  return shoots;
}

export function riceClumps(pan: number, growth: number, harvestX?: number) {
  const clumps = [];
  for (const near of [false, true]) {
    for (let i = -9; i <= 9; i++) {
      const planted = !near && Math.abs(i) <= 1;
      const phase = i * 7.7 + (near ? 2 : 0);
      const dx = planted ? seedOffsets[i + 1] : 86 * i + (near ? 43 : 0) + 7 * Math.sin(phase);
      const x = plantingRoot + dx - pan * (near ? 146 : stageGrid.pan);
      const y = planted ? stageGrid.floor + dx * 0.12 : (near ? 1164 : 1118) + 10 * Math.sin(phase);
      // Cut stems stay in their own patch as the camera moves past the harvest.
      const cut = harvestX !== undefined && Math.abs(plantingRoot + dx - harvestX) < (near ? 168 : 184);
      const height = (cut ? 38 : 80 + growth * 113) * (1 + 0.1 * Math.cos(phase)) * (near ? 0.84 : 1);
      clumps.push({ x, y, height, planted, phase, near, cut });
    }
  }
  return clumps;
}

// Smaller silhouettes at the far edge of the path, behind the actors.
export function drawTerrace(c: CanvasRenderingContext2D, time: number, pan: number, growth: number) {
  c.save();
  c.globalAlpha = 0.88;
  c.translate(-pan * 62 - 70, 1010);
  c.scale(0.62, 0.62);
  c.translate(0, -1164);
  // Repeat a twelve-clump strip without duplicating plants at the seam.
  for (let i = 0; i < 2; i++) {
    drawPaddy(c, time, 0, growth, { terrace: true });
    c.translate(12 * 86, 0);
  }
  c.restore();
}

// Wind bends the tips, never the roots.
export function drawPaddy(c: CanvasRenderingContext2D, time: number, pan: number, growth: number,
  { planting, harvestX, terrace }: { planting?: boolean; harvestX?: number; terrace?: boolean }) {
  const gold = Math.max(0, Math.min(1, (growth - 0.63) / 0.37));
  const pixel = (n: number) => Math.round(n / 4) * 4;
  c.save();
  for (const { x, y, height, planted, phase, near, cut } of riceClumps(pan, growth, harvestX)) {
    // The sheet already carries the centre sprout while Joko lowers his hand.
    if ((planting && planted) || x < -110 || x > 1190) continue;
    if (terrace && (x < 0 || x >= 12 * 86)) continue;
    const sway = Math.sin(time * 1.8 - x * 0.009 + phase * 0.12) * height * 0.09;
    const ripe = gold > 0.48 + Math.sin(phase) * 0.17;
    c.fillStyle = '#311d295e';
    c.beginPath();
    c.ellipse(x, y, 19 + 18 * growth, 5, 0, 0, Math.PI * 2);
    c.fill();
    const blades = cut ? 2 : 2 + Math.floor(growth * (terrace ? 1 : 3));
    for (let k = -blades; k <= blades; k++) {
      const side = k / blades;
      const length = height * (1 - 0.34 * Math.abs(side) + Math.sin(k * 4 + phase) * 0.08);
      const bend = side * height * 0.36 + sway;
      const shade = ripe ? '#806220' : near ? '#425d26' : '#536f22';
      const leaf = ripe ? (k % 2 ? '#daad36' : '#b49a26') : (k % 2 ? '#88ad32' : '#b1c842');
      // Merge vertical runs of equal pixels into one pair of rectangles.
      let start = 0;
      for (let j = 0; j < length; j += 4) {
        const u = j / length;
        const bx = pixel(x + k * growth * 3 + bend * u * u);
        const next = (j + 4) / length;
        if (next < 1 && pixel(x + k * growth * 3 + bend * next * next) === bx
          && (u > 0.86) === (next > 0.86) && (u > 0.76) === (next > 0.76)) continue;
        const by = pixel(y - j);
        const run = j - start + 4;
        start = j + 4;
        const width = u > 0.86 ? 4 : 8;
        c.fillStyle = shade;
        c.fillRect(bx - 4, by, width + 4, run);
        c.fillStyle = u > 0.76 && ripe ? '#ffdc63' : leaf;
        c.fillRect(bx, by, width, run);
      }
    }
    if (!gold || cut) continue;
    // Grain-bearing stems bow progressively as the field ripens.
    for (const dir of [-1, 1]) {
      const lean = dir * (42 + 10 * Math.cos(phase)) + sway;
      const tip = height * (0.84 + dir * 0.06);
      for (let j = 0; j <= 36; j++) {
        const u = j / 36;
        const bx = pixel(x + lean * u * u);
        const by = pixel(y - tip * (2 * u - u * u) + 52 * gold * u ** 6);
        c.fillStyle = '#a5741d';
        c.fillRect(bx, by, 6, 9);
        c.fillStyle = '#ffcf48';
        c.fillRect(bx, by, 4, 6);
        if (j > 36 - 13 * gold && j % 2 === 0) {
          const gx = bx + dir * (j % 4 ? -4 : 4);
          c.fillStyle = '#d5871d';
          c.fillRect(gx, by + 4, 8, 12);
          c.fillStyle = '#ffe37b';
          c.fillRect(gx, by, 8, 8);
        }
      }
    }
  }
  c.restore();
}
