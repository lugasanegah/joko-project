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
  | 'bandit'
  | 'penjudi'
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
  sponsorName?: string;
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
  summonSkill?:
    | 'kartoDoa'
    | 'kartoTongkat'
    | 'kartoJerat'
    | 'mpusCakar'
    | 'mpusMeong'
    | 'mpusSemangat'
    | 'banditTebasan'
    | 'banditGertak'
    | 'banditSerbu'
    | 'penjudiTaruhan'
    | 'penjudiDadu'
    | 'penjudiJerat';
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
  rootStyle?: 'earth' | 'chain';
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
}

export interface BaseObjective {
  team: Team;
  name: string;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
  collapseTimer: number;
}

export const BASE_COLLAPSE_SEC = 0.8;

// Row-major frame in the 2×2 base atlas. Repairs can undo damage independently of reinforcements.
export function baseDamageStage({ hp, maxHp }: Pick<BaseObjective, 'hp' | 'maxHp'>): 0 | 1 | 2 | 3 {
  const remaining = maxHp > 0 ? hp / maxHp : 0;
  if (remaining <= 0.25) return 3;
  if (remaining <= 0.5) return 2;
  if (remaining <= 0.75) return 1;
  return 0;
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
  effect?: 'blessing' | 'dust' | 'quake' | 'slash' | 'dice' | 'chain' | 'roar';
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

export type RecognitionTier = 'supporter' | 'spotlight' | 'sultan';

export interface GiftEventInput {
  username: string;
  giftName: string;
  totalDiamonds?: number;
  diamondCount?: number;
  repeatCount?: number;
  giftType?: number;
  repeatEnd?: boolean;
  eventId?: string;
  teamOverride?: Team;
}

export interface TeamGiftMeter {
  points: number;
  pendingPoints: number;
  cooldownTimer: number;
  cyclesCompleted: number;
}

export interface UnassignedGiftContribution {
  ownerId: string;
  name: string;
  giftName: string;
  coins: number;
  repeatCount: number;
  points: number;
  expiresIn: number;
}

export interface PendingMeterSpawn {
  id: string;
  team: Team;
  kind: 'squad' | 'summon';
  role: 'warga' | 'pedagang' | 'preman' | 'mpus' | 'bandit' | 'karto' | 'penjudi';
  sponsorName: string;
  waitTimer: number;
  priority: number;
}

export interface SupporterRecognition {
  ownerId: string;
  name: string;
  team?: Team;
  tier: RecognitionTier;
  coins: number;
  giftName: string;
}

export interface DonorEntry {
  ownerId: string;
  name: string;
  totalCoins: number;
  team?: Team;
  recognition?: RecognitionTier;
}

export interface SkillCutin {
  team: Team;
  heroName: string;
  portraitFrame: number;
  portraitRole?: 'joko' | 'sura' | 'karto' | 'mpus' | 'bandit' | 'penjudi';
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

// Story acts follow the master script, independently of the arena round counter.
export const ARENA_TITLE = {
  series: 'Joko Si Petani Solo',
  act: 'ACT I',
  title: 'THE FORGOTTEN CHILD',
  translation: 'Anak yang Dilupakan',
  duel: 'JOKO ⚔ SURA',
} as const;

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
