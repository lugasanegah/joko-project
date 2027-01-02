import type { Fighter, FighterRole, ItemKind } from './types';

const sheet = (name: string) => 'lf/ready/' + name + '.png';
export const fighters: Record<FighterRole, string> = {
  joko: sheet('joko'),
  sura: sheet('sura'),
  laras: sheet('laras'),
  darmi: sheet('ibu-pasar'),
  warga: sheet('warga-pria'),
  pedagang: sheet('pedagang-solo'),
  preman: sheet('preman'),
  bandit: sheet('bandit'),
  penjudi: sheet('penjudi'),
  karto: sheet('karto'),
  mpus: sheet('oyen-duel'),
};
export const heights: Record<FighterRole, number> = {
  joko: 210,
  sura: 222,
  laras: 194,
  darmi: 181,
  warga: 185,
  pedagang: 182,
  preman: 193,
  bandit: 190,
  penjudi: 204,
  karto: 186,
  mpus: 92,
};
export const props = {
  cover: 'cover-title.jpg',
  mountains: 'layer-far-sky.jpg',
  village: 'layer-mid-village.png',
  foreground: 'layer-foreground.png',
  bg: 'lf/lf-bg-pasar-loop.png',
  status: 'lf/lf-status.svg',
  rice: sheet('gudang-beras-hp'),
  gate: sheet('gerbang-pasar-hp'),
  joko: sheet('cutin-joko'),
  sura: sheet('cutin-sura'),
  karto: sheet('cutin-karto'),
  mpus: sheet('cutin-oyen'),
  bandit: sheet('cutin-bandit'),
  penjudi: sheet('cutin-penjudi'),
  items: sheet('items-sheet'),
};
export const effects = {
  hit: sheet('hit'),
  dust: sheet('dust'),
  water: sheet('tirta-suci'),
  wave: sheet('hantaman-baja'),
  quake: sheet('murka-jagat'),
  slash: sheet('renggut-sukma'),
  aura: sheet('aura-joko'),
  gold: sheet('aura-sultan'),
};
export const itemFrames: Record<ItemKind, { index: number; size: number }> = {
  pentungan: { index: 0, size: 106 },
  cangkul: { index: 1, size: 116 },
  batu: { index: 2, size: 64 },
  peti: { index: 3, size: 79 },
  susu: { index: 4, size: 58 },
  jamu: { index: 5, size: 58 },
};

// Each row in the packed atlas has four frames. Positions refer to the unmirrored body.
export const Pose = {
  guard: 0,
  step: 1,
  pass: 2,
  stride: 3,
  jab: 4,
  kick: 5,
  hurt: 6,
  floor: 7,
  reach: 8,
  lift: 9,
  overhead: 10,
  release: 11,
  gulp: 12,
  windup: 13,
  fall: 14,
  rise: 15,
  carry: 16,
  carryPass: 17,
  carryStride: 18,
  grip: 19,
  gripStep: 20,
  gripStride: 21,
  swing: 22,
  hook: 23,
} as const;

export function fighterFrame(f: Fighter): number {
  const cat = f.role === 'mpus';
  const t = f.stateTimer;
  const step = Math.floor(f.animTime * 9) % 4;
  const kind = f.heldItem?.kind;
  const heavy = kind === 'batu' || kind === 'peti';
  const armed = kind && !heavy;
  if (f.state === 'special' || f.state === 'casting') {
    switch (f.summonSkill) {
      case 'kartoDoa': return t > 0.35 ? 24 : 25;
      case 'kartoTongkat': return t > 0.31 ? 26 : 27;
      case 'kartoJerat': return t > 0.32 ? 28 : 29;
      case 'banditTebasan': return t > 0.24 ? 24 : 25;
      case 'banditGertak': return t > 0.28 ? 26 : 27;
      case 'banditSerbu': return t > 0.28 ? 28 : 29;
      case 'penjudiTaruhan': return t > 0.35 ? 24 : 25;
      case 'penjudiDadu': return t > 0.28 ? 26 : 27;
      case 'penjudiJerat': return t > 0.32 ? 28 : 29;
      case 'mpusCakar': return 8 + Math.min(3, Math.max(0, Math.floor((0.48 - t) / 0.12)));
      case 'mpusMeong': return t > 0.28 ? 12 : 13;
      case 'mpusSemangat': return t > 0.28 ? 14 : 15;
    }
  }
  switch (f.state) {
    case 'ko':
    case 'downed':
    case 'knockdown':
      if (f.y > 0 || f.vy > 0) return cat || f.vy > 260 ? Pose.hurt : Pose.fall;
      if (!cat && (f.state === 'knockdown' ? t < 0.16 : f.state === 'downed' && f.downedTimer < 0.2))
        return Pose.rise;
      return Pose.floor;
    case 'stunned':
    case 'hurt':
      return Pose.hurt;
    case 'walk':
      if (heavy) return [16, 17, 18, 17][step];
      if (armed) return [20, 19, 21, 19][step];
      return [1, 2, 3, 2][step];
    case 'pickup':
      return t > 0.12 ? Pose.reach : Pose.lift;
    case 'drinking':
      return t > 1.01 ? Pose.reach : t > 0.89 || t < 0.12 ? Pose.lift : Pose.gulp;
    case 'throwing':
      return f.heldItem ? Pose.overhead : Pose.release;
    case 'leap_slam':
      return f.vy > 0 ? Pose.overhead : Pose.swing;
    case 'casting':
      return t > 0.4 ? Pose.windup : Pose.overhead;
    case 'renggut_sukma':
      return (f.renggutHitTimer ?? 0) < 0.07 ? Pose.windup : f.renggutHitsLeft === 1 ? Pose.hook : Pose.jab;
    case 'attack':
    case 'special':
      if (!f.attackDidHit) return cat ? 8 : armed || heavy ? Pose.overhead : Pose.windup;
      if (t < 0.045) return armed ? Pose.grip : Pose.guard;
      if (armed) return Pose.swing;
      if (heavy) return Pose.release;
      if (f.state === 'special') return cat ? Pose.kick : Pose.jab;
      if (f.finisher) return Pose.kick;
      return !cat && f.comboStep === 2 ? Pose.hook : Pose.jab;
    default:
      return heavy ? Pose.lift : armed ? Pose.grip : Pose.guard;
  }
}

// Local coordinates in standing heights, with the origin between the feet.
export function handPose(f: Fighter, frame: number) {
  if (f.role === 'mpus' || frame >= 24) return;
  const kind = f.state === 'drinking' ? f.drinkKind : f.heldItem?.kind;
  if (!kind || ['ko', 'downed', 'knockdown', 'leap_slam', 'casting', 'renggut_sukma'].includes(f.state))
    return;
  const tool = kind === 'pentungan' || kind === 'cangkul';
  const bottle = kind === 'jamu' || kind === 'susu';
  if (frame === Pose.gulp) {
    return { kind, x: 0.135, y: -0.79, angle: -2.08 + Math.sin(f.animTime * 15) * 0.11 };
  }
  if (frame === Pose.release) return { kind, x: 0.365, y: -0.48, angle: 0.15 };
  if (frame === Pose.reach) return { kind, x: 0.13, y: -0.1, angle: tool ? 1.34 : 0 };
  if (frame === Pose.overhead) {
    if (tool) return { kind, x: -0.2, y: -0.81, angle: -0.92 };
    return { kind, x: -0.15, y: -0.96, angle: -0.16 };
  }
  if (frame === Pose.swing) {
    const gripX = f.role === 'joko' || f.role === 'laras' ? 0.13 : 0.17;
    return { kind, x: gripX, y: -0.32, angle: 1.56 + Math.max(0, 0.16 - f.stateTimer) * 1.7 };
  }
  if (tool) {
    if (f.role === 'karto') return { kind, x: 0.2, y: -0.32, angle: 0.21 };
    const walking = frame === Pose.gripStep || frame === Pose.gripStride;
    return { kind, x: walking ? 0.255 : 0.215, y: -0.48, angle: 0.21 };
  }
  return { kind, x: 0.21, y: bottle ? -0.49 : -0.52, angle: 0 };
}
