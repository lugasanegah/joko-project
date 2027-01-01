import type { ReelsActorSpec } from './episodes';
import type { Frame } from './timeline';

// Registration points in source pixels, measured at the knees or standing foot.
// The artist's sheets have four columns. A second row continues the action.
interface Sheet {
  rows: 1 | 2;
  splitY?: number;
  head: number | Partial<Record<ReelsActorSpec['who'], number>>;
  x: number[];
  floor: number[];
}
const sheets: Record<string, Sheet> = {
  'reels/ep03-joko-malam.png': {
    rows: 2, head: 132, x: [189, 179, 152, 142, 185, 165, 160, 140], floor: [362, 362, 362, 362, 355, 355, 355, 355],
  },
  'reels/ep03-karto-malam.png': {
    rows: 2, head: 140, x: [159, 157, 168, 152, 163, 169, 160, 149], floor: [362, 362, 362, 361, 361, 361, 361, 361],
  },
  'reels/ep02-siluet.png': {
    rows: 1, head: { priaMisterius: 260, priaKedua: 273 }, x: [274, 274, 272, 296], floor: [708],
  },
  'reels/joko-liontin.png': { rows: 1, head: 255, x: [287], floor: [680] },
  'reels/ep02-panen.png': {
    rows: 2, head: { joko: 173, karto: 192 }, x: [209,198,185,175,200,186,172,161], floor: [456,456,456,456,458,458,458,458],
  },
  'reels/ep02-sura.png': {
    rows: 2, head: { sura: 184, anakBuah: 187 }, x: [180,172,172,167,188,182,126,215], floor: [476,476,475,475,492,489,486,489],
  },
  'reels/ep02-langkah-sura.png': {
    rows: 2, head: 172, x: [187,189,181,186,190,189,187,190], floor: [466,466,466,466,469,469,469,469],
  },
  'reels/ep02-reaksi-liontin.png': {
    rows: 2, head: { sura: 182, anakBuah: 187 }, x: [180,181,182,186,188,188,187,190], floor: [470,470,470,470,484,484,484,484],
  },
  'reels/ep02-langkah-rekan.png': {
    rows: 2, head: 174, x: [196,198,185,172,190,184,173,169], floor: [467,467,467,467,463,463,463,463],
  },
  'reels/ep02-joko-pasar.png': {
    rows: 2, head: 181, x: [233,202,182,160,233,202,182,161], floor: [470],
  },
  'reels/ep02-darmi-pasar.png': {
    rows: 2, head: 201, x: [219,202,188,176,220,199,182,163], floor: [488,488,488,488,486,486,486,486],
  },
  'reels/ep02-lapak.png': {
    rows: 2, head: { darmi: 201, laras: 184 }, x: [221,198,174,148,199,153,172,144], floor: [471,471,471,472,486,486,486,486],
  },
  'reels/ep02-luka.png': { rows: 1, head: 271, x: [324,304,272,243], floor: [710] },
  'reels/ep02-tersungkur.png': { rows: 1, head: 282, x: [268], floor: [648] },
  'reels/rawat-padi-v5.png': {
    // The clear strip between the two characters sits above the geometric midpoint.
    rows: 2, splitY: 500, head: { joko: 190, laras: 201 }, x: [159, 151, 140, 137, 216, 210, 203, 198], floor: [469, 468, 468, 468, 529, 529, 529, 529],
  },
  'reels/joko-rehat-v4.png': {
    rows: 2, head: 193, x: [185, 160, 149, 145, 198, 175, 163, 165], floor: [487],
  },
  'reels/tanam-v2.png': {
    rows: 2, head: 202, x: [195, 176, 151, 143, 140, 143, 142, 142], floor: [451, 451, 451, 450, 450, 450, 450, 450],
  },
  'reels/langkah-joko-v2.png': {
    rows: 2, head: 180, x: [205, 203, 204, 203, 209, 203, 202, 207], floor: [466, 465, 465, 465, 468, 468, 466, 467],
  },
  'reels/langkah-karto-v2.png': {
    rows: 2, head: 210, x: [199, 200, 200, 201, 199, 198, 198, 198], floor: [469, 466, 465, 457, 468, 465, 465, 468],
  },
  'reels/langkah-laras-v2.png': {
    rows: 2, head: 164, x: [205, 206, 206, 206, 208, 206, 206, 206], floor: [469, 464, 464, 465, 467, 465, 464, 461],
  },
  'reels/pangku-tatap-v3.png': { rows: 2, head: 234, x: [197], floor: [454, 454, 454, 454, 456, 456, 456, 456] },
  'reels/tatap-jerami-v1.png': {
    rows: 2, head: 234, x: [200, 201, 200, 197, 193, 192, 194, 193], floor: [457, 458, 458, 458, 458, 459, 458, 458],
  },
  'reels/menoleh-v2.png': { rows: 2, head: 229, x: [205], floor: [458, 458, 458, 458, 463, 463, 463, 463] },
  'reels/sapa-karto-v2.png': { rows: 1, head: 302, x: [265], floor: [710] },
  'reels/jaga-joko-v2.png': { rows: 1, head: 336, x: [291, 280, 227, 227], floor: [700] },
  'reels/oyen-meringkuk-v3.png': { rows: 1, head: 244, x: [263], floor: [527, 526, 526, 526] },
  'reels/jaga-oyen-v2.png': {
    rows: 2, head: 158, x: [195, 200, 202, 209, 203, 201, 201, 201], floor: [403, 398, 398, 403, 400, 400, 400, 400],
  },
  'reels/joko-pematang.png': { rows: 1, head: 333, x: [272], floor: [699] },
  'reels/karto-pematang.png': { rows: 1, head: 336, x: [272], floor: [706] },
  'reels/laras-pematang.png': { rows: 1, head: 261, x: [314, 269, 234, 234], floor: [701] },
  'reels/laras-tatap-joko-v3.png': { rows: 1, head: 265, x: [293, 249, 249, 248], floor: [701] },
};

// Source pixels below the last opaque foot on single-frame PNGs.
const padding: Record<string, number> = {
  'reels/bapak-chibi-v4.png': 44,
  'v5/joko-petani-idle-v4.png': 12,
  'v5/joko-petani-concerned.png': 12,
  'v5/npc-karto-berpikir.png': 5,
  'v5/npc-darmi-walk.png': 15,
  'reels/darmi.png': 5,
  'reels/sura.png': 13,
};
export const soleInset = (file: string) => padding[file] ?? 0;

// Use head width in world pixels as the scale reference across all poses.
// Measurements exclude hands, hats on backs, and props. Never fit a crouch to standing height.
export const headWidth = {
  bapak: 187, joko: 186, karto: 182, laras: 180, oyen: 69, darmi: 189, sura: 193, anakBuah: 177,
  priaMisterius: 193, priaKedua: 188,
};
const singleHead: Record<string, number> = {
  'v5/joko-petani-idle-v4.png': 222,
  'v5/joko-petani-concerned.png': 226,
  'joko-petani-harvest.png': 265,
  'reels/bapak-chibi-v4.png': 578,
  'joko-petani-blush.png': 237,
  'joko-fallen.png': 226,
  'npc-jago-walk.png': 232,
  'v5/npc-jago-attack.png': 273,
};

export function spriteScale(actor: ReelsActorSpec, file: string, sourceHeight: number) {
  // Older episodes have explicit staging heights.
  if (actor.height !== undefined) return actor.height / sourceHeight;
  const head = sheets[file]?.head ?? singleHead[file];
  const width = typeof head === 'number' ? head : head?.[actor.who];
  if (!width) throw new Error('Missing sprite scale: ' + file);
  return headWidth[actor.who] / width;
}

export function spriteRect(file: string, frame: number, width: number, height: number) {
  const sheet = sheets[file];
  const col = frame % 4;
  const sx = Math.round(width * col / 4);
  const row = Math.floor(frame / 4);
  const split = sheet.splitY ?? Math.round(height / sheet.rows);
  const sy = row * split;
  const h = row === 0 ? split : height - sy;
  return {
    sx, sy, w: Math.round(width * (col + 1) / 4) - sx, h,
    pivot: sheet.x[frame] ?? sheet.x[0], floor: sheet.floor[frame] ?? sheet.floor[0],
  };
}

export function actorMotion(a: ReelsActorSpec, f: Pick<Frame, 'local' | 'progress'>) {
  const before = a.beforeReaction;
  if (before && f.local < before.untilSec) return { entry: 1, file: before.pose, frame: before.frame };
  let frame: number | undefined;
  for (const [from, pose] of a.frames ?? []) if (f.progress >= from) frame = pose;
  if (a.enter === undefined) return { entry: 1, file: a.pose, frame };
  const t = Math.min(1, Math.max(0, a.arrival ? f.local / a.arrival :
    a.who === 'oyen' ? (f.progress - 0.12) / 0.72 : f.local / 1.02));
  if (t === 1) return { entry: 1, file: a.pose, frame };
  if (a.stride && a.walk) {
    // Ease into and out of a mostly even pace. Advance soles by distance, not wall-clock ticks.
    const entry = t + 0.45 * t * (1 - t) * (2 * t - 1);
    const { cycle, repeats } = a.stride;
    return { entry, file: a.walk, frame: cycle[Math.floor(entry * repeats * cycle.length) % cycle.length] };
  }
  return { entry: 0.5 - 0.5 * Math.cos(Math.PI * t), file: a.walk ?? a.pose, frame: a.walk ? undefined : frame };
}

// World pixels on the 1080 × 1920 canvas. Only endpoints snap, so walks stay smooth.
export const stageGrid = { step: 10, floor: 1110, vote: 720, lap: 55, pan: 93 } as const;
const column = (x: number) => Math.round(x / stageGrid.step) * stageGrid.step;

export function stagePoint(a: ReelsActorSpec, actors: ReelsActorSpec[], f: Frame, ground: number, pan: number):
  ReturnType<typeof actorMotion> & { x: number; y: number } {
  const motion = actorMotion(a, f);
  if (a.lap) {
    const host = actors.find(other => other.who === 'joko' && !other.lap);
    if (!host) throw new Error('Missing Joko for lap pose in ' + f.beatId);
    const seat = stagePoint(host, actors, f, ground, pan);
    return { ...motion, x: seat.x + a.x, y: seat.y - stageGrid.lap };
  }
  const start = column(a.enter ?? a.x);
  const x = start + (column(a.x) - start) * motion.entry - pan * stageGrid.pan;
  return { ...motion, x, y: ground };
}
