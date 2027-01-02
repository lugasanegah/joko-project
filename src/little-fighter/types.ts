export type Team = 'joko' | 'sura';

export type FighterRole =
  | 'joko'
  | 'sura'
  | 'warga'
  | 'pedagang'
  | 'darmi'
  | 'laras'
  | 'mpus'
  | 'karto'
  | 'preman';

export type FighterState =
  | 'idle'
  | 'walk'
  | 'attack'
  | 'special'
  | 'casting'
  | 'leap_slam'
  | 'renggut_sukma'
  | 'pickup'
  | 'throwing'
  | 'drinking'
  | 'stunned'
  | 'hurt'
  | 'knockdown'
  | 'downed'
  | 'ko';

export interface Fighter {
  id: string;
  ownerId?: string;
  name: string;
  team: Team;
  role: FighterRole;
  x: number;
  z: number;
  y: number; // height off ground (positive = airborne)
  vx: number;
  vz: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  stagger: number;
  mp: number;
  maxMp: number;
  atk: number;
  speed: number;
  state: FighterState;
  stateTimer: number;
  downedTimer: number;
  downedDuration: number;
  downedCount: number;
  attackCooldown: number;
  attackDidHit: boolean;
  comboStep: number;
  passiveHitCount: number;
  finisher?: boolean;
  animTime: number;
  hitFlash: number;
  healTimer: number;
  healTone?: 'green' | 'red';
  koFade: number;
  isBoss: boolean;
  immortal: boolean;
  isViewer: boolean;
  isElite: boolean;
  sultanTimer: number;
  ragaAbadiTimer: number;
  tirtaSuciTimer: number;
  rootTimer: number;
  oyenFrenzyTimer: number;
  skillCooldowns: Record<string, number>;
  leapTargetX?: number;
  leapTargetZ?: number;
  renggutHitsLeft?: number;
  renggutHitTimer?: number;
  renggutRestored?: number;
  kills: number;
  preferredZ: number;
  flankSide: 1 | -1;
  targetId?: string;
  lastTargetId?: string;
  targetLockTimer: number;
  clashHits: number;
  disengageTimer: number;
  breatherTimer: number;
  heldItem?: HeldItem;
  drinkKind?: 'susu' | 'jamu';
  retreatedOnce: boolean;
  retreatTimer: number;
  shoutText?: string;
  shoutTimer: number;
}

export interface BaseObjective {
  team: Team;
  name: string;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
}

export type ItemKind = 'pentungan' | 'cangkul' | 'batu' | 'peti' | 'susu' | 'jamu';

export interface GroundItem {
  id: string;
  kind: ItemKind;
  x: number;
  z: number;
  y: number;
  vy: number;
  durability: number;
  maxDurability: number;
  life: number;
}

export interface ThrownProjectile {
  id: string;
  kind: 'batu' | 'peti';
  team: Team;
  ownerId: string;
  ownerName: string;
  isViewerOwner: boolean;
  x: number;
  z: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  dmg: number;
  durabilityLeft: number;
  rolling: boolean;
  rollLife: number;
  hitIds: string[];
}

export interface HeldItem {
  kind: Exclude<ItemKind, 'jamu' | 'susu'>;
  durability: number;
  maxDurability: number;
}

export interface SkillWave {
  id: string;
  team: Team;
  ownerId: string;
  x: number;
  z: number;
  vx: number;
  dmg: number;
  distanceLeft: number;
  hitIds: string[];
}

export interface HitSpark {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  ring?: boolean;
  effect?: 'dust' | 'quake' | 'heal' | 'slash';
  facing?: 1 | -1;
}

export interface FloatingText {
  replaceKey?: string;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface FeedEntry {
  text: string;
  color: string;
  time: number;
}

export interface DonorEntry {
  ownerId: string;
  name: string;
  totalCoins: number;
  team: Team;
}

export interface SkillCutin {
  team: Team;
  heroName: string;
  portraitRole?: 'joko' | 'sura' | 'karto' | 'mpus';
  skillName: string;
  dialogue: string;
  accentColor: string;
  timer: number;
  duration: number;
}

export interface QueuedViewer {
  ownerId: string;
  name: string;
  team: Team;
  elite: boolean;
  giftName?: string;
  comment: string;
}

export interface ArenaBounds {
  worldWidth: number;
  viewWidth: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  riceBaseX: number;
  gateBaseX: number;
}

export const HEAL_PULSE_SEC = 1.0;
export const TIRTA_RADIUS = 260;
export const TIRTA_DEPTH = TIRTA_RADIUS / 1.2;

export const ARENA: ArenaBounds = {
  worldWidth: 3240, // 3x viewport width for true Little Fighter side-scrolling!
  viewWidth: 1080,
  minX: 160,
  maxX: 3080,
  minZ: 855,
  maxZ: 1215,
  riceBaseX: 250,
  gateBaseX: 2990,
};
