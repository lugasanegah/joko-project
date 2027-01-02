import type { SoundEvent } from './sound';
import {
  ARENA, HEAL_PULSE_SEC, TIRTA_RADIUS, TIRTA_DEPTH,
  type BaseObjective,
  type DonorEntry,
  type FeedEntry,
  type Fighter,
  type FighterRole,
  type FloatingText,
  type GroundItem,
  type HitSpark,
  type ItemKind,
  type QueuedViewer,
  type SkillCutin,
  type SkillWave,
  type Team,
  type ThrownProjectile,
} from './types';

const ITEM_SPECS: Record<ItemKind, { label: string; durability: number; bonusAtk: number; throwable: boolean }> = {
  pentungan: { label: 'Pentungan', durability: 6, bonusAtk: 14, throwable: false },
  cangkul: { label: 'Cangkul', durability: 5, bonusAtk: 20, throwable: false },
  batu: { label: 'Batu', durability: 2, bonusAtk: 32, throwable: true },
  peti: { label: 'Peti Kayu', durability: 1, bonusAtk: 48, throwable: true },
  susu: { label: 'Susu Segar', durability: 1, bonusAtk: 0, throwable: false },
  jamu: { label: 'Jamu MP', durability: 1, bonusAtk: 0, throwable: false },
};
const ITEM_KINDS: ItemKind[] = ['pentungan', 'cangkul', 'batu', 'peti', 'susu', 'jamu'];
const ITEM_EDGE_LANES = [ARENA.minZ + 18, ARENA.maxZ - 18]; // Upper & lower street edges so NPCs move up/down!

const MAX_ACTIVE_PER_TEAM = 12;
const GRAVITY = 1850;
const HERO_REVIVE_SEC = 30;
const HERO_REVIVE_SECOND_SEC = 60;
const INTERMISSION_SEC = 120; // 2-minute viewer queue lobby between rounds!
const WARGA_ROLES: FighterRole[] = ['warga', 'pedagang'];
const SUPPORT_ROLES = new Set<FighterRole>(['darmi', 'laras', 'mpus']);
const Z_LANES = [905, 1000, 1095, 1175];

const SKILL_DIALOGUES: Record<string, string[]> = {
  ajiRaga: [
    'Napas baru! Selama aku berdiri, pasar ini tak akan jatuh!',
    'Tarik napas... tenaga petani tak pernah habis semudah itu!',
    'Luka ini belum seberapa! Aku masih kuat menjaga warga!',
    'Aji Raga! Selama masih ada beras di gudang, aku tak tumbang!',
    'Bangkit lagi! Semangat orang Solo tak pernah padam!',
  ],
  hantamanBaja: [
    'Rasakan badai dari tanah Solo! HANTAMAN BAJA!!',
    'Angin sawah berubah jadi badai! Minggir kalian semua!',
    'Satu pukulan untuk semua pedagang yang kalian tindas!',
    'Terhempaslah! Hantaman ini tak bisa kau tahan!',
    'Maju satu langkah lagi, rasakan tekanan angin bajaku!',
  ],
  tirtaSuci: [
    'Air suci merestui warga! Bangkit dan bertahan bersamaku!',
    'Jangan gentar! Di lingkaran Tirta Suci, kita tak terkalahkan!',
    'Merapat ke sini, warga! Tenaga kita menyatu sekarang!',
    'Berkah bumi Solo mengalir! Saatnya kita pukul balik!',
    'Selama kita berdiri bersama, preman takkan menang!',
  ],
  ragaAbadi: [
    'Pukul sekuatmu! Tubuhku baja, tak mempan oleh siapapun!',
    'Hahaha! Serangan kalian cuma seperti gigitan nyamuk!',
    'Raga Abadi! Lima belas detik ini, aku tak tersentuh!',
    'Maju semua sekaligus! Tak ada yang bisa menggoresku!',
    'Percuma! Mau seribu orang pun, takkan goyahkan tubuhku!',
  ],
  murkaJagat: [
    'Minggir semua! Tanah Pasar Solo ini akan kubelah!',
    'Kalian terlalu berisik! Rasakan amarah Bang Sura dari langit!',
    'Gemetarlah! Satu hantaman ini cukup membungkam seluruh pasar!',
    'Murka Jagat! Tak ada tempat berlindung buat kalian!',
    'Lihat ke atas! Hari ini pasar ini tunduk padaku!',
  ],
  renggutSukma: [
    'Nyawamu jadi tenagaku! Jangan harap bisa kabur!',
    'Tiga hantaman maut! Setiap pukulan menguras habis tenagamu!',
    'Sini! Biar kuisap semangat juangmu sampai tetes terakhir!',
    'Renggut Sukma! Makin kau melawan, makin kuat aku!',
    'Tiga kali beruntun! Berlututlah di depan penguasa pasar!',
  ],
  jokoSpecial: [
    'Demi warga Solo, aku tak akan mundur selangkah pun!',
    'Ini kekuatan doa seluruh pedagang Pasar Solo!',
    'Cukup sudah kesewenangan kalian! Terima ini!',
    'Pasar Solo bukan milik preman! MAJUUU!!',
  ],
  suraSpecial: [
    'Pasar ini milikku! Rasakan amukan Bang Sura!',
    'Siapa berani melawanku, terima akibatnya!',
    'Hancurkan barisan mereka! Jangan sisakan satu pun!',
    'Inilah penguasa sejati Pasar Solo!',
  ],
  titahKetua: [
    'Pasukan Pasar! Gerbang kita terancam — keluar semua, sapu bersih mereka!',
    'Titah Ketua! Jangan biarkan satu pun pedagang melangkah ke gerbangku!',
    'Semua anak buahku, TURUN SEKARANG! Hancurkan barisan Joko!',
    'Berani menggempur Gerbang Pasar?! Rasakan gelombang penuh Geng Sura!',
    'Keluar dari sarang kalian! Tunjukkan siapa penguasa Pasar Solo!',
  ],
  murkaRakyat: [
    'Warga Solo! Gudang beras kita diserang — saatnya rakyat bersatu melawan!',
    'Murka Rakyat! Jangan biarkan preman merampas nafkah pasar kita!',
    'Ayo pedagang, warga, semua keluar! Hari ini Solo tidak akan tunduk!',
    'Cukup sudah! Kalau gudang ini jatuh, kita semua kelaparan — SERBU!!',
    'Dengar panggilan ini, warga Solo! Kita rebut kembali pasar kita sekarang!',
  ],
  kartoSummon: [
    'Cukup sudah! Jangan usik anak-cucu Pasar Solo!',
    'Mbah Karto turun tangan! Hormati tanah yang memberi kalian makan!',
    'Kalian terlalu jauh melangkah! Kini hadapi sesepuh Solo!',
    'Tenang, Le... Mbah datang membawa restu warga!',
  ],
  kartoDoa: [
    'Tarik napas, Le! Selama Mbah di sini, pasar ini tak akan runtuh!',
    'Doa Sesepuh! Bangkitlah, luka kalian bukan akhir perjuangan!',
    'Restu bumi Solo menyertai kalian! Hilangkan gentar di dada!',
    'Kuatkan hati, anak-anakku! Doa Mbah melindungi barisan kita!',
  ],
  kartoTongkat: [
    'Tongkat tua ini masih cukup keras untuk mengusir kalian semua!',
    'Hentakan Tongkat! Jangan remehkan tenaga orang tua Solo!',
    'Minggir dari pasar ini! Rasakan getaran tanah Jawa!',
    'Satu hentakan untuk menyadarkan preman yang lupa sopan santun!',
  ],
  kartoJerat: [
    'Tanah Leluhur! Berdiri diam di tempat kalian selama lima detik!',
    'Bumi Solo mengikat langkah kalian! Tak ada yang bisa kabur!',
    'Restu Tanah Leluhur menahan amarah kalian di sini!',
    'Kaki kalian terpaku di Tanah Leluhur! Saatnya warga membalas!',
  ],
  mpusSummon: [
    'MEOOOONG!! MRRROW!! HSSS!!',
    'NYAAA!! MEOONG!! PURRRR!!',
    'HSSSS!! MEONG MEONG!! GRRR!!',
    'MRRROOOW!! NYAA!! MEOOONG!!',
  ],
  mpusCakar: [
    'HSSSS!! NYAAA!! MEOOONG!!',
    'GRRR!! KRRR!! MEOONG!!',
    'MEONG!! HSSS!! NYAAA!!',
    'KRRAA!! HSSSS!! MEOOONG!!',
  ],
  mpusMeong: [
    'MEOOOOOOONG!! HSSSS!!',
    'MRRROOOOW!! NYAAA!!',
    'HSSSS!! MEOONG!! MEOONG!!',
    'NYAAAA!! GRRRR!! MEOONG!!',
  ],
  mpusSemangat: [
    'PURRRR~!! MRRROW~!! MEONG~!',
    'MEONG~!! NYAA~!! PURRRR~!',
    'MRRROW~!! PRRRRT~!! MEONG~!',
    'NYAA~!! PURRRR~!! MRRROW~!',
  ],
};

export type CameraFocusReason =
  | 'manual'
  | 'hero_skill'
  | 'rice_hit'
  | 'gate_hit'
  | 'spawn'
  | 'joko_fight'
  | 'sura_fight';

export class LittleFighterBattle {
  fighters: Fighter[] = [];
  items: GroundItem[] = [];
  projectiles: ThrownProjectile[] = [];
  skillWaves: SkillWave[] = [];
  sparks: HitSpark[] = [];
  texts: FloatingText[] = [];
  feed: FeedEntry[] = [];
  donors = new Map<string, DonorEntry>();
  tirtaSuciBuffIds = new Set<string>();
  soundEvents: SoundEvent[] = [];
  activeCutin?: SkillCutin;
  intermissionTimer = 0;
  lastRoundWinner?: Team;
  nextRoundQueue: QueuedViewer[] = [];
  riceBase!: BaseObjective;
  gateBase!: BaseObjective;
  wave = 1;
  jokoScore = 0;
  suraScore = 0;
  elapsed = 0;
  hitStop = 0;
  shake = 0;
  bannerText = '';
  bannerTimer = 0;
  autoCrowd = true;

  // Dynamic 6-event + manual minimap camera director
  cameraX = (ARENA.worldWidth - ARENA.viewWidth) / 2;
  cameraTargetX = (ARENA.worldWidth - ARENA.viewWidth) / 2;
  cameraReason: CameraFocusReason = 'joko_fight';
  cameraPriority = 0;
  spotlightTargetId?: string;
  spotlightX?: number;
  spotlightTimer = 0;
  spotlightBanner = '';
  manualHoldTimer = 0;
  heroCameraToggleTimer = 4.5;
  heroCameraFocusTeam: Team = 'joko';

  private nextId = 1;
  private spawnTimer = 0;
  private suraOutnumberedTimer = 0;
  private gateTitahStage = 0;
  private riceMurkaStage = 0;
  private itemSpawnTimer = 10;
  private demoTimer = 2.6;
  private rngState = 1337;
  private lastCutinIdx: Record<string, number> = {};

  constructor(readonly mpusMode: 'support' | 'gift' = 'support') {
    this.reset();
  }

  private rand(): number {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 0xffffffff;
  }

  reset(): void {
    this.fighters = [];
    this.items = [];
    this.projectiles = [];
    this.skillWaves = [];
    this.sparks = [];
    this.texts = [];
    this.feed = [];
    this.donors.clear();
    this.tirtaSuciBuffIds.clear();
    this.soundEvents = [];
    this.activeCutin = undefined;
    this.intermissionTimer = 0;
    this.lastRoundWinner = undefined;
    this.nextRoundQueue = [];
    this.wave = 1;
    this.jokoScore = 0;
    this.suraScore = 0;
    this.elapsed = 0;
    this.hitStop = 0;
    this.shake = 0;
    this.spawnTimer = 1.8;
    this.suraOutnumberedTimer = 0;
    this.gateTitahStage = 0;
    this.riceMurkaStage = 0;
    this.itemSpawnTimer = 10;
    this.spotlightTimer = 0;
    this.spotlightTargetId = undefined;
    this.spotlightX = undefined;
    this.spotlightBanner = '';
    this.cameraPriority = 0;
    this.manualHoldTimer = 0;
    this.cameraX = (ARENA.worldWidth - ARENA.viewWidth) / 2;
    this.cameraTargetX = this.cameraX;
    this.spawnWave(1);
    this.pushFeed('BENTROK PASAR SOLO! Lindungi Gudang Beras & jebol Gerbang Preman!', '#ffda82');
  }

  /** Called when user drags or clicks on the top minimap to inspect any area of Pasar Solo */
  setManualCameraCenter(worldX: number, holdSeconds = 3.5): void {
    const maxCamX = ARENA.worldWidth - ARENA.viewWidth;
    const clamped = Math.max(0, Math.min(maxCamX, worldX - ARENA.viewWidth / 2));
    this.cameraX = clamped;
    this.cameraTargetX = clamped;
    this.manualHoldTimer = holdSeconds;
    this.cameraReason = 'manual';
    this.spotlightTimer = 0;
    this.cameraPriority = 0;
  }

  private requestCameraFocus(opts: {
    reason: CameraFocusReason;
    priority: number;
    duration: number;
    banner: string;
    fighterId?: string;
    worldX?: number;
  }): void {
    if (this.manualHoldTimer > 0) return;
    if (this.spotlightTimer > 0 && opts.priority < this.cameraPriority) return;
    this.cameraReason = opts.reason;
    this.cameraPriority = opts.priority;
    this.spotlightTimer = opts.duration;
    this.spotlightBanner = opts.banner;
    this.spotlightTargetId = opts.fighterId;
    this.spotlightX = opts.worldX;
  }

  private createFighter(opts: {
    name: string;
    team: Team;
    role: FighterRole;
    x: number;
    z: number;
    isBoss?: boolean;
    immortal?: boolean;
    isViewer?: boolean;
    isElite?: boolean;
    ownerId?: string;
  }): Fighter {
    const isBoss = Boolean(opts.isBoss);
    const isElite = Boolean(opts.isElite);
    const scale = isBoss ? 1 : isElite ? 1.5 : 1;
    const summonedCat = opts.role === 'mpus' && this.mpusMode === 'gift';
    const baseHp = isBoss
      ? 900 + (this.wave - 1) * 100
      : opts.role === 'karto'
        ? 750 + (this.wave - 1) * 80
        : summonedCat
          ? 520 + (this.wave - 1) * 50
          : 155;
    const baseAtk = isBoss ? 36 : opts.role === 'karto' ? 32 : summonedCat ? 26 : 16;
    const baseSpeed = isBoss ? 195 : opts.role === 'karto' ? 178 : opts.role === 'mpus' ? 275 : 190 + (this.rand() * 28 - 14);
    const maxHp = Math.round(baseHp * (opts.role === 'karto' || summonedCat ? 1 : scale));
    const lane = Z_LANES[Math.floor(this.rand() * Z_LANES.length)];

    return {
      id: 'lf_' + this.nextId++,
      ownerId: opts.ownerId,
      name: opts.name,
      team: opts.team,
      role: opts.role,
      x: opts.x,
      z: opts.z,
      y: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      facing: opts.team === 'joko' ? 1 : -1,
      hp: maxHp,
      maxHp,
      stagger: 0,
      mp: isBoss ? 45 : isElite ? 65 : 20,
      maxMp: 100,
      atk: Math.round(baseAtk * (isElite ? 1.45 : 1)),
      speed: baseSpeed * (isElite ? 1.15 : 1),
      state: 'idle',
      stateTimer: 0,
      downedTimer: 0,
      downedDuration: HERO_REVIVE_SEC,
      downedCount: 0,
      attackCooldown: 0.25 + this.rand() * 0.35,
      attackDidHit: false,
      comboStep: 0,
      passiveHitCount: 0,
      animTime: this.rand() * 4,
      hitFlash: 0,
      healTimer: 0,
      koFade: 1,
      isBoss,
      immortal: opts.immortal ?? SUPPORT_ROLES.has(opts.role),
      isViewer: Boolean(opts.isViewer),
      isElite,
      sultanTimer: 0,
      ragaAbadiTimer: 0,
      tirtaSuciTimer: 0,
      rootTimer: 0,
      oyenFrenzyTimer: 0,
      skillCooldowns: {},
      kills: 0,
      preferredZ: lane,
      flankSide: opts.team === 'joko' ? -1 : 1,
      targetLockTimer: 0,
      clashHits: 0,
      disengageTimer: 0,
      breatherTimer: 0,
      retreatedOnce: false,
      retreatTimer: 0,
      shoutTimer: 0,
    };
  }

  spawnWave(waveNum: number): void {
    this.wave = waveNum;
    this.suraOutnumberedTimer = 0;
    this.gateTitahStage = 0;
    this.riceMurkaStage = 0;
    this.bannerText = `RONDE ${waveNum} — BENTROK PASAR SOLO!`;
    this.bannerTimer = 2.6;

    const baseHp = 8400 + (waveNum - 1) * 1400;
    this.riceBase = {
      team: 'joko',
      name: 'GUDANG BERAS',
      x: ARENA.riceBaseX,
      z: 1035,
      hp: baseHp,
      maxHp: baseHp,
      hitFlash: 0,
    };
    this.gateBase = {
      team: 'sura',
      name: 'GERBANG PASAR',
      x: ARENA.gateBaseX,
      z: 1035,
      hp: baseHp,
      maxHp: baseHp,
      hitFlash: 0,
    };

    const centerX = ARENA.worldWidth / 2;
    this.cameraTargetX = centerX - ARENA.viewWidth / 2;

    // Keep surviving viewers, respawn them at their own base corner!
    this.fighters = this.fighters.filter(f => f.isViewer && f.state !== 'ko');
    for (const v of this.fighters) {
      v.hp = v.maxHp;
      v.healTimer = 0;
      v.x = v.team === 'joko' ? ARENA.riceBaseX + 90 + this.rand() * 80 : ARENA.gateBaseX - 90 - this.rand() * 80;
      v.z = v.preferredZ;
      v.state = 'idle';
      v.targetId = undefined;
      v.targetLockTimer = 0;
    }

    // Immortal main characters: JOKO & BANG SURA
    this.fighters.push(
      this.createFighter({
        name: 'JOKO',
        team: 'joko',
        role: 'joko',
        x: centerX - 180,
        z: 1020,
        isBoss: true,
        immortal: true,
      }),
    );
    this.fighters.push(
      this.createFighter({
        name: 'BANG SURA',
        team: 'sura',
        role: 'sura',
        x: centerX + 180,
        z: 1020,
        isBoss: true,
        immortal: true,
      }),
    );

    // Initial allies emerge from Gudang Beras (left) & thugs from Gerbang Pasar (right)
    const defaultAllies: Array<[string, FighterRole, number]> = [
      ['BU DARMI', 'darmi', Z_LANES[0]],
      ['LARAS', 'laras', Z_LANES[1]],
      this.mpusMode === 'support' ? ['SI OYEN', 'mpus', Z_LANES[2]] : ['Warga Solo', 'warga', Z_LANES[2]],
      ['Pedagang Solo', 'pedagang', Z_LANES[3]],
    ];
    defaultAllies.forEach(([name, role, z], i) => {
      this.fighters.push(
        this.createFighter({ name, team: 'joko', role, x: ARENA.riceBaseX + 90 + i * 75, z }),
      );
    });

    const thugs = Math.min(5, 3 + Math.floor(waveNum * 0.5));
    for (let i = 0; i < thugs; i++) {
      this.fighters.push(
        this.createFighter({
          name: `Preman #${i + 1}`,
          team: 'sura',
          role: 'preman',
          x: ARENA.gateBaseX - 90 - i * 75,
          z: Z_LANES[i % Z_LANES.length],
        }),
      );
    }

    // Drop 3 starter LF2 items on the UPPER & LOWER street edges so fighters move up & down to grab them!
    this.spawnGroundItem('pentungan', centerX - 150, ITEM_EDGE_LANES[0]);
    this.spawnGroundItem('batu', centerX + 150, ITEM_EDGE_LANES[1]);
    this.spawnGroundItem('susu', centerX, ITEM_EDGE_LANES[0]);

    // Spawn all viewers who queued up during the 2-minute intermission lobby!
    if (this.nextRoundQueue.length > 0) {
      const queued = [...this.nextRoundQueue];
      this.nextRoundQueue = [];
      for (const q of queued) {
        this.joinViewer(q.name, q.comment, {
          team: q.team,
          elite: q.elite,
          giftName: q.giftName,
          spotlight: false,
        });
      }
      this.pushFeed(`🚀 ${queued.length} penonton dari antrian resmi turun ke Ronde ${waveNum}!`, '#ffda82');
    }
  }

  spawnGroundItem(kind?: ItemKind, x?: number, z?: number): GroundItem {
    const chosen: ItemKind = kind ?? ITEM_KINDS[Math.floor(this.rand() * ITEM_KINDS.length)];
    const spec = ITEM_SPECS[chosen];
    const dropX = x ?? Math.max(ARENA.minX + 140, Math.min(ARENA.maxX - 140, this.cameraX + 160 + this.rand() * 760));
    // Bias spawns to top & bottom Z-edges so NPCs actively move up & down across the street!
    const dropZ = z ?? ITEM_EDGE_LANES[Math.floor(this.rand() * ITEM_EDGE_LANES.length)];
    const item: GroundItem = {
      id: 'item_' + this.nextId++,
      kind: chosen,
      x: dropX,
      z: dropZ,
      y: 260,
      vy: 0,
      durability: spec.durability,
      maxDurability: spec.durability,
      life: 32,
    };
    this.items.push(item);
    return item;
  }

  private dropHeldItem(f: Fighter): void {
    if (!f.heldItem) return;
    if (f.heldItem.durability > 0) {
      this.items.push({
        id: 'item_' + this.nextId++,
        kind: f.heldItem.kind,
        x: f.x,
        z: f.z,
        y: 65,
        vy: 240,
        durability: f.heldItem.durability,
        maxDurability: f.heldItem.maxDurability,
        life: 24,
      });
    }
    f.heldItem = undefined;
  }

  private emitSound(ev: SoundEvent): void {
    if (this.soundEvents.length < 24) {
      this.soundEvents.push(ev);
    }
  }

  drainSoundEvents(): SoundEvent[] {
    if (this.soundEvents.length === 0) return [];
    const out = this.soundEvents;
    this.soundEvents = [];
    return out;
  }

  getHero(team: Team): Fighter | undefined {
    return this.fighters.find(f => f.team === team && f.isBoss);
  }

  getMbahKarto(): Fighter | undefined {
    return this.fighters.find(f => f.role === 'karto' && f.state !== 'ko');
  }

  getSiMpus(): Fighter | undefined {
    return this.fighters.find(f => f.role === 'mpus' && f.state !== 'ko');
  }

  /** Only the optional gift ruleset summons an elite cat with active skills. */
  summonSiMpus(sponsorName?: string): Fighter | undefined {
    const existing = this.getSiMpus();
    if (this.mpusMode !== 'gift') return existing;
    if (existing) {
      this.heal(existing, existing.maxHp);
      this.castMpusCakarKilat(true);
      return existing;
    }
    const mpus = this.createFighter({
      name: 'SI OYEN',
      team: 'joko',
      role: 'mpus',
      x: ARENA.riceBaseX + 90,
      z: 1095,
      isBoss: false,
      immortal: false,
      isElite: true,
    });
    mpus.atk = 26;
    this.fighters.push(mpus);
    this.shake = Math.max(this.shake, 10);
    this.sparks.push({
      x: mpus.x,
      y: mpus.z - 55,
      radius: 20,
      maxRadius: 170,
      life: 0.45,
      maxLife: 0.45,
      color: '#ffae42',
      ring: true,
    });
    this.pushFeed(
      `🐱 SI OYEN melompat masuk ke arena${sponsorName ? ` atas panggilan ${sponsorName}` : ''}! (Sekali panggil, tanpa revive)`,
      '#ffda82',
    );
    this.triggerSkillCutin('joko', 'SI OYEN TIBA', 'mpusSummon', '#ffae42', 'mpus');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.2,
      banner: '🐱 SI OYEN TURUN KE PASAR!',
      fighterId: mpus.id,
    });
    return mpus;
  }

  /**
   * Big-Gift Legendary Guardian: MBAH KARTO (one-shot summon, immortal=false — cannot self-revive!).
   * If already alive on the field, heals him to 100% and triggers Hentakan Tongkat.
   */
  summonMbahKarto(sponsorName?: string): Fighter {
    const existing = this.getMbahKarto();
    if (existing) {
      this.heal(existing, existing.maxHp);
      this.castKartoHentakanTongkat(true);
      return existing;
    }
    const karto = this.createFighter({
      name: 'MBAH KARTO',
      team: 'joko',
      role: 'karto',
      x: ARENA.riceBaseX + 95,
      z: 1020,
      isBoss: false,
      immortal: false,
      isElite: true,
    });
    karto.atk = 32;
    this.fighters.push(karto);
    this.shake = Math.max(this.shake, 14);
    this.sparks.push({
      x: karto.x,
      y: karto.z - 80,
      radius: 24,
      maxRadius: 210,
      life: 0.55,
      maxLife: 0.55,
      color: '#ffda82',
      ring: true,
    });
    this.pushFeed(
      `👴 MBAH KARTO turun ke arena${sponsorName ? ` atas panggilan ${sponsorName}` : ''}! (Sekali panggil, tanpa revive)`,
      '#ffda82',
    );
    this.triggerSkillCutin('joko', 'MBAH KARTO TIBA', 'kartoSummon', '#ffda82', 'karto');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.4,
      banner: '👴 MBAH KARTO TURUN TANGAN!',
      fighterId: karto.id,
    });
    return karto;
  }

  livingByTeam(team: Team): Fighter[] {
    return this.fighters.filter(f => f.team === team && f.state !== 'ko' && f.state !== 'downed');
  }

  pushFeed(text: string, color = '#fff8e5'): void {
    this.feed.unshift({ text, color, time: this.elapsed });
    if (this.feed.length > 4) this.feed.length = 4;
  }

  /** Host/dev helper to skip the 2-minute lobby countdown and immediately start the next round with queued viewers */
  startNextRoundNow(): void {
    if (this.intermissionTimer <= 0) return;
    this.intermissionTimer = 0;
    this.spawnWave(this.wave + 1);
  }

  private enqueueForNextRound(
    username: string,
    team: Team,
    comment = '',
    options: { elite?: boolean; giftName?: string } = {},
  ): QueuedViewer {
    const cleanName = username.startsWith('@') ? username : '@' + username;
    const ownerId = cleanName.toLowerCase();
    const existing = this.nextRoundQueue.find(q => q.ownerId === ownerId);
    if (existing) {
      existing.team = team;
      if (options.elite) existing.elite = true;
      if (options.giftName) existing.giftName = options.giftName;
      if (comment) existing.comment = comment;
      this.pushFeed(`📝 ${cleanName} update antrian → ${team === 'joko' ? 'Kubu Joko' : 'Kubu Preman'}!`, '#ffda82');
      return existing;
    }
    const entry: QueuedViewer = {
      ownerId,
      name: cleanName,
      team,
      elite: Boolean(options.elite),
      giftName: options.giftName,
      comment,
    };
    this.nextRoundQueue.push(entry);
    const sideLabel = team === 'joko' ? 'Kubu Joko (Pedagang Solo)' : 'Kubu Bang Sura (Preman)';
    this.pushFeed(
      `📝 ${options.elite ? '🌟 ' : ''}${cleanName} masuk antrian Ronde ${this.wave + 1} (${sideLabel})!`,
      team === 'joko' ? '#8deaff' : '#ff9494',
    );
    return entry;
  }

  /**
   * TikTok LIVE chat command parser:
   * - Comment containing "joko"   -> spawns Pedagang Solo (Kubu Joko, from Gudang Beras)
   * - Comment containing "preman" -> spawns Preman (Kubu Bang Sura, from Gerbang Pasar)
   * - During the 2-minute intermission between rounds, queues the viewer for the next round!
   * - Other comments are ignored.
   */
  handleChatComment(username: string, comment: string): Fighter | undefined {
    const lower = comment.toLowerCase();
    const team: Team | undefined = /\bpreman\b/.test(lower)
      ? 'sura'
      : /\bjoko\b/.test(lower)
        ? 'joko'
        : undefined;
    if (!team) return undefined;

    if (this.intermissionTimer > 0) {
      this.enqueueForNextRound(username, team, comment);
      return undefined;
    }
    return this.joinViewer(username, comment, { team });
  }

  /**
   * TikTok viewer ALWAYS spawns from their own base edge:
   * - Kubu Joko -> Gudang Beras (left side)
   * - Kubu Bang Sura -> Gerbang Pasar (right side)
   */
  joinViewer(
    username: string,
    comment = '',
    options: { team?: Team; elite?: boolean; giftName?: string; spotlight?: boolean } = {},
  ): Fighter {
    const cleanName = username.startsWith('@') ? username : '@' + username;
    const ownerId = cleanName.toLowerCase();
    const lower = comment.toLowerCase();
    const team: Team =
      options.team ??
      (/\b(preman|sura|musuh|2)\b/.test(lower) ? 'sura' : 'joko');

    const existing = this.fighters.find(f => f.ownerId === ownerId && f.state !== 'ko');
    if (existing) {
      const heal = options.elite ? 95 : 40;
      let restored = this.heal(existing, heal);
      existing.mp = Math.min(existing.maxMp, existing.mp + (options.elite ? 65 : 30));
      if (options.elite && !existing.isElite) {
        existing.isElite = true;
        existing.maxHp = Math.round(existing.maxHp * 1.45);
        restored += this.heal(existing, existing.maxHp);
        existing.atk = Math.round(existing.atk * 1.4);
      }
      existing.shoutText = options.giftName ? `⚡ ${options.giftName}!` : comment.slice(0, 22) || 'SERBU!!';
      existing.shoutTimer = 1.4;
      if (restored) this.spawnText(existing.x, existing.z - 165, `+${restored} HP`, '#6effa0', 32);
      if (options.elite || options.spotlight) {
        this.requestCameraFocus({
          reason: 'spawn',
          priority: options.elite ? 4 : 3,
          duration: 1.9,
          banner: `🌟 ${cleanName} POWER UP!`,
          fighterId: existing.id,
        });
      }
      return existing;
    }

    const teamLiving = this.livingByTeam(team);
    if (teamLiving.length >= MAX_ACTIVE_PER_TEAM) {
      const npc = teamLiving.find(f => !f.immortal && !f.isViewer) ?? teamLiving.find(f => !f.immortal);
      if (npc) npc.state = 'ko';
    }

    const role: FighterRole =
      team === 'sura'
        ? 'preman'
        : WARGA_ROLES[Math.floor(this.rand() * WARGA_ROLES.length)];

    // STRICTLY spawn from each side's base corner (Gudang Beras left or Gerbang Pasar right!)
    const spawnX =
      team === 'joko'
        ? ARENA.riceBaseX + 55 + this.rand() * 75
        : ARENA.gateBaseX - 55 - this.rand() * 75;
    const z = Z_LANES[Math.floor(this.rand() * Z_LANES.length)];

    const fighter = this.createFighter({
      name: cleanName,
      ownerId,
      team,
      role,
      x: spawnX,
      z,
      isViewer: true,
      isElite: Boolean(options.elite),
    });
    fighter.shoutText = options.giftName
      ? `🌟 ${options.giftName}!`
      : comment.trim().slice(0, 22) || (team === 'joko' ? 'Dari Gudang!' : 'Dari Gerbang!');
    fighter.shoutTimer = 1.5;
    this.fighters.push(fighter);
    this.emitSound('spawn');

    this.sparks.push({
      x: fighter.x,
      y: fighter.z - 50,
      radius: 14,
      maxRadius: options.elite ? 130 : 80,
      life: 0.4,
      maxLife: 0.4,
      color: options.elite ? '#ffd95e' : team === 'joko' ? '#63e6ff' : '#ff6b6b',
      ring: true,
    });

    if (options.spotlight !== false) {
      const fromPlace = team === 'joko' ? 'GUDANG BERAS' : 'GERBANG PASAR';
      this.requestCameraFocus({
        reason: 'spawn',
        priority: options.elite ? 4 : 3,
        duration: options.elite ? 2.3 : 1.6,
        banner: options.elite ? `🌟 ELITE ${cleanName} DARI ${fromPlace}!` : `👤 ${cleanName} MASUK DARI ${fromPlace}!`,
        fighterId: fighter.id,
      });
    }

    const badge = options.elite ? '🌟 ELITE ' : '';
    const sideLabel = team === 'joko' ? 'Gudang Beras (Joko)' : 'Gerbang Pasar (Sura)';
    this.pushFeed(
      `${badge}${cleanName} turun dari ${sideLabel}!`,
      options.elite ? '#ffda82' : team === 'joko' ? '#8deaff' : '#ff9494',
    );
    return fighter;
  }

  /** Pick a varied battle dialogue line for a skill without repeating the exact same line twice in a row */
  private pickSkillDialogue(skillKey: string): string {
    const pool = SKILL_DIALOGUES[skillKey];
    if (!pool || pool.length === 0) return 'JURUS PAMUNGKAS!!';
    if (pool.length === 1) return pool[0];
    const prev = this.lastCutinIdx[skillKey] ?? -1;
    let idx = Math.floor(this.rand() * pool.length);
    if (idx === prev) {
      idx = (idx + 1) % pool.length;
    }
    this.lastCutinIdx[skillKey] = idx;
    return pool[idx];
  }

  /** Trigger dramatic anime-style corner mini cutscene (left for Joko/Mbah Karto/Si Mpus, right for Bang Sura) with slow-motion */
  triggerSkillCutin(
    team: Team,
    skillName: string,
    skillKeyOrDialogue: string,
    accentColor: string,
    portraitRole?: 'joko' | 'sura' | 'karto' | 'mpus',
  ): void {
    const dialogue = SKILL_DIALOGUES[skillKeyOrDialogue]
      ? this.pickSkillDialogue(skillKeyOrDialogue)
      : skillKeyOrDialogue;
    const role = portraitRole ?? (team === 'joko' ? 'joko' : 'sura');
    this.activeCutin = {
      team,
      heroName:
        role === 'karto'
          ? 'MBAH KARTO'
          : role === 'mpus'
            ? 'SI OYEN'
            : team === 'joko'
              ? 'JOKO'
              : 'BANG SURA',
      portraitRole: role,
      skillName,
      dialogue,
      accentColor,
      timer: 2.85,
      duration: 2.85,
    };
    this.emitSound('cutin');
  }

  /** Returns current simulation time scale (0.14x slow-motion during mini cutscene, easing smoothly back to 1.0x) */
  getTimeScale(): number {
    if (!this.activeCutin) return 1.0;
    const remaining = this.activeCutin.timer;
    if (remaining > 0.3) return 0.14;
    const t = 1 - Math.max(0, remaining / 0.3);
    return 0.14 + 0.86 * t;
  }

  triggerHeroSpecial(team: Team, sponsorName?: string): void {
    const hero = this.getHero(team);
    if (!hero || hero.state === 'downed' || hero.state === 'ko') return;
    hero.mp = hero.maxMp;
    hero.state = 'special';
    hero.stateTimer = 0.65;
    hero.attackDidHit = false;
    hero.shoutText = sponsorName ? `JURUS ${sponsorName}!` : team === 'joko' ? 'JURUS PETANI SOLO!' : 'HANTAMAN SURA!';
    hero.shoutTimer = 2.5;
    this.shake = Math.max(this.shake, 14);
    this.triggerSkillCutin(
      team,
      team === 'joko' ? 'JURUS PETANI SOLO' : 'HANTAMAN SURA',
      team === 'joko' ? 'jokoSpecial' : 'suraSpecial',
      team === 'joko' ? '#ffda82' : '#ff5252',
    );
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6, // Highest auto-camera priority!
      duration: 2.2,
      banner: `🔥 ${hero.name} KELUARKAN JURUS PAMUNGKAS!`,
      fighterId: hero.id,
    });
    this.pushFeed(
      `🔥 ${hero.name} melepaskan JURUS PAMUNGKAS${sponsorName ? ` dari ${sponsorName}` : ''}!`,
      '#ffda82',
    );
  }

  onLike(username: string, likeCount: number): void {
    const joko = this.getHero('joko');
    if (joko && joko.state !== 'downed' && joko.state !== 'ko') {
      const heal = Math.min(45, Math.max(10, Math.round(likeCount * 1.5)));
      const restored = this.heal(joko, heal);
      joko.mp = Math.min(joko.maxMp, joko.mp + 15);
      if (restored) this.spawnText(joko.x, joko.z - 180, `❤️ +${restored}`, '#ff85b3', 30);
    }
    if (this.riceBase.hp > 0 && this.riceBase.hp < this.riceBase.maxHp) {
      const repair = Math.min(140, Math.max(35, Math.round(likeCount * 4)));
      this.riceBase.hp = Math.min(this.riceBase.maxHp, this.riceBase.hp + repair);
    }
    if (likeCount >= 10) {
      this.joinViewer(username, '❤️ Support!', { team: 'joko', spotlight: false });
    }
  }

  /**
   * 4-Tier TikTok Gift Reward System + 2-Faction Gift War:
   * - Tier 1 (1-9 coins): Elite Fighter + spotlight camera
   * - Tier 2 (10-49 coins): Squad of 3 fighters + Base Repair (+150 HP)
   * - Tier 3 (50-299 coins): Instant Hero Revive (if downed) + Hero Special Skill!
   * - Tier 4 (300+ coins): SULTAN MODE (giant golden fighter invulnerable 20s + Instant Revive + +250 Base Repair!)
   */
  onGift(username: string, giftName: string, totalDiamonds: number, teamOverride?: Team): void {
    const cleanName = username.startsWith('@') ? username : '@' + username;
    const ownerId = cleanName.toLowerCase();
    const lowerGift = giftName.toLowerCase();
    const team: Team =
      teamOverride ??
      (/\b(ice\s*cream|gg|glove|boxing|fire|preman|sura)\b/.test(lowerGift) ? 'sura' : 'joko');

    // Update persistent Top Sultan donor leaderboard
    const prev = this.donors.get(ownerId);
    this.donors.set(ownerId, {
      ownerId,
      name: cleanName,
      totalCoins: (prev?.totalCoins ?? 0) + Math.max(1, totalDiamonds),
      team,
    });

    // During 2-minute intermission lobby, queue gift sender as Elite for next round!
    if (this.intermissionTimer > 0) {
      this.enqueueForNextRound(cleanName, team, giftName, { elite: true, giftName });
      return;
    }

    const ownBase = team === 'joko' ? this.riceBase : this.gateBase;
    const hero = this.getHero(team);

    // Tier 1+: Spawn / Power-Up Elite Fighter
    const leader = this.joinViewer(cleanName, giftName, { team, elite: true, giftName, spotlight: true });

    // Tier 2 (10+ coins): Spawn 2 extra squadmates + Repair own base (+900 HP / +2000 HP for Sultan)!
    if (totalDiamonds >= 10) {
      const repair = totalDiamonds >= 300 ? 2000 : 900;
      if (ownBase.hp > 0) {
        ownBase.hp = Math.min(ownBase.maxHp, ownBase.hp + repair);
        this.spawnText(ownBase.x, ownBase.z - 190, `🛠️ +${repair} HP`, '#6effa0', 34);
      }
      for (let i = 0; i < 2; i++) {
        const allyRole: FighterRole = team === 'sura' ? 'preman' : i === 0 ? 'pedagang' : 'warga';
        const sx = team === 'joko' ? ARENA.riceBaseX + 55 + i * 45 : ARENA.gateBaseX - 55 - i * 45;
        const sz = Z_LANES[(i + 1) % Z_LANES.length];
        const guard = this.createFighter({
          name: `Pasukan ${cleanName}`,
          team,
          role: allyRole,
          x: sx,
          z: sz,
          isViewer: false,
          isElite: totalDiamonds >= 50,
        });
        guard.shoutText = `Bantu ${cleanName}!`;
        guard.shoutTimer = 2.0;
        this.fighters.push(guard);
      }
      this.pushFeed(`⚔️ PASUKAN ${cleanName} turun + ${ownBase.name} pulih +${repair} HP!`, '#ffda82');
    }

    // Tier 3 (50+ coins): Instant Hero Revive (if downed) + Hero Special Skill + Summon SI MPUS (for Kubu Joko)!
    if (totalDiamonds >= 50 && hero) {
      if (hero.state === 'downed') {
        this.resurrectHero(hero, cleanName);
      }
      this.triggerHeroSpecial(team, cleanName);
    }
    if (totalDiamonds >= 50 && team === 'joko' && this.mpusMode === 'gift') {
      this.summonSiMpus(cleanName);
    }

    // Big Gift (100+ coins for Kubu Joko): Summon Legendary Guardian MBAH KARTO (one-shot, no self-revive!)
    if (totalDiamonds >= 100 && team === 'joko') {
      this.summonMbahKarto(cleanName);
    }

    // Tier 4 (300+ coins): MODE SULTAN — Giant Golden Boss for 20 seconds (invulnerable + AoE hits)!
    if (totalDiamonds >= 300) {
      leader.sultanTimer = 20;
      leader.isElite = true;
      leader.maxHp = Math.max(leader.maxHp, 600);
      this.heal(leader, leader.maxHp);
      leader.atk = Math.max(leader.atk, 52);
      leader.mp = leader.maxMp;
      leader.shoutText = `👑 SULTAN ${giftName}!`;
      leader.shoutTimer = 3.5;
      this.shake = Math.max(this.shake, 18);
      this.sparks.push({
        x: leader.x,
        y: leader.z - 80,
        radius: 24,
        maxRadius: 210,
        life: 0.55,
        maxLife: 0.55,
        color: '#ffda82',
        ring: true,
      });
      this.requestCameraFocus({
        reason: 'hero_skill',
        priority: 7,
        duration: 2.8,
        banner: `👑 SULTAN ${cleanName} (${giftName}) TURUN TANGAN!`,
        fighterId: leader.id,
      });
      this.pushFeed(`👑 SULTAN ${cleanName} (${totalDiamonds} koin) MENGAMUK 20 DETIK!`, '#ffe380');
    }
  }

  getTopDonors(limit = 3): DonorEntry[] {
    return [...this.donors.values()]
      .sort((a, b) => b.totalCoins - a.totalCoins)
      .slice(0, limit);
  }

  getTopDonorId(): string | undefined {
    return this.getTopDonors(1)[0]?.ownerId;
  }

  private spawnText(x: number, y: number, text: string, color: string, size = 26, replaceKey?: string): void {
    const cleanSize = Math.max(20, Math.min(28, Math.round(size * 0.8)));
    if (replaceKey) this.texts = this.texts.filter(t => t.replaceKey !== replaceKey);
    const jitterX = replaceKey ? 0 : (this.rand() - 0.5) * 34;
    this.texts.push({ x: x + jitterX, y, vy: -95, text, color, size: cleanSize, life: 0.58, maxLife: 0.58, replaceKey });
    if (this.texts.length > 7) {
      this.texts.splice(0, this.texts.length - 7);
    }
  }

  step(rawDt: number): void {
    const realDt = Math.min(0.05, Math.max(0, rawDt));
    if (this.activeCutin) {
      this.activeCutin.timer -= realDt;
      if (this.activeCutin.timer <= 0) {
        this.activeCutin = undefined;
      }
    }
    const dt = realDt * this.getTimeScale();
    this.elapsed += dt;

    if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 42);
    if (this.riceBase.hitFlash > 0) this.riceBase.hitFlash = Math.max(0, this.riceBase.hitFlash - dt);
    if (this.gateBase.hitFlash > 0) this.gateBase.hitFlash = Math.max(0, this.gateBase.hitFlash - dt);
    if (this.manualHoldTimer > 0) this.manualHoldTimer = Math.max(0, this.manualHoldTimer - dt);

    for (const s of this.sparks) {
      s.life -= dt;
      const p = 1 - Math.max(0, s.life / s.maxLife);
      s.radius = s.maxRadius * (0.2 + 0.8 * p);
    }
    this.sparks = this.sparks.filter(s => s.life > 0);

    for (const t of this.texts) {
      t.life -= dt;
      t.y += t.vy * dt;
      t.vy *= 0.94;
    }
    this.texts = this.texts.filter(t => t.life > 0);

    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - dt);
      return;
    }

    // 2-Minute Intermission Lobby between rounds: pause combat & let viewers queue ("joko" / "preman")!
    if (this.intermissionTimer > 0) {
      this.intermissionTimer = Math.max(0, this.intermissionTimer - realDt);
      if (this.intermissionTimer <= 0) {
        this.spawnWave(this.wave + 1);
      }
      return;
    }

    // Periodic reinforcements ALWAYS from each base corner!
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = Math.max(3.0, 5.2 - this.wave * 0.2);
      if (this.livingByTeam('sura').length < Math.min(7, 4 + Math.floor(this.wave / 2))) {
        const z = Z_LANES[Math.floor(this.rand() * Z_LANES.length)];
        this.fighters.push(
          this.createFighter({
            name: 'Preman Pasar',
            team: 'sura',
            role: 'preman',
            x: ARENA.gateBaseX - 65,
            z,
          }),
        );
      }
      if (this.livingByTeam('joko').length < 4) {
        const role = WARGA_ROLES[Math.floor(this.rand() * WARGA_ROLES.length)];
        const label = role === 'warga' ? 'Warga Solo' : 'Pedagang Solo';
        const z = Z_LANES[Math.floor(this.rand() * Z_LANES.length)];
        this.fighters.push(
          this.createFighter({
            name: label,
            team: 'joko',
            role,
            x: ARENA.riceBaseX + 65,
            z,
          }),
        );
      }
    }

    // Anti-snowball balance: if Kubu Preman is outnumbered for 15 consecutive seconds, auto-spawn 2 Preman!
    const jokoLiving = this.livingByTeam('joko').length;
    const suraLiving = this.livingByTeam('sura').length;
    if (suraLiving < jokoLiving) {
      this.suraOutnumberedTimer += dt;
      if (this.suraOutnumberedTimer >= 15) {
        this.suraOutnumberedTimer = 0;
        const slots = Math.min(2, MAX_ACTIVE_PER_TEAM - suraLiving);
        for (let i = 0; i < slots; i++) {
          const z = Z_LANES[Math.floor(this.rand() * Z_LANES.length)];
          this.fighters.push(
            this.createFighter({
              name: 'Preman Pasar',
              team: 'sura',
              role: 'preman',
              x: ARENA.gateBaseX - 65 - i * 35,
              z,
            }),
          );
        }
        if (slots > 0) {
          this.pushFeed(`💀 Kubu Preman kalah jumlah — ${slots} Preman tambahan turun dari Gerbang Pasar!`, '#ff9494');
        }
      }
    } else {
      this.suraOutnumberedTimer = 0;
    }

    if (this.autoCrowd) {
      this.demoTimer -= dt;
      if (this.demoTimer <= 0) {
        this.demoTimer = 5.2 + this.rand() * 3.5;
        const sampleNames = [
          'budi_solo', 'siti_batik', 'raka_warga', 'dika_07', 'agus_tani',
          'ayu_pasar', 'mas_eko', 'mbak_ning', 'bang_jono', 'warga_lawu',
        ];
        const pick = sampleNames[Math.floor(this.rand() * sampleNames.length)];
        if (this.livingByTeam('joko').length < 8) {
          const isGift = this.rand() < 0.22;
          this.joinViewer(pick, 'Bantu Joko!', {
            team: 'joko',
            elite: isGift,
            giftName: isGift ? 'Rose' : undefined,
            spotlight: isGift,
          });
        }
      }
    }

    // Periodic LF2 item drops every 10 seconds on the Pasar Solo street (weapons, throwables, milk, jamu!)
    this.itemSpawnTimer -= dt;
    if (this.itemSpawnTimer <= 0) {
      this.itemSpawnTimer = 10;
      if (this.items.length < 6) {
        const dropped = this.spawnGroundItem();
        this.pushFeed(`📦 ${ITEM_SPECS[dropped.kind].label} jatuh di arena Pasar Solo!`, '#ffda82');
      }
    }

    // Update falling/resting ground items, flying projectiles & traveling skill waves (Hantaman Baja!)
    this.updateItemsAndProjectiles(dt);
    this.updateSkillWaves(dt);
    this.applyTirtaSuciZone(dt);

    const claimedCounts = new Map<string, number>();
    for (const f of this.fighters) {
      if (f.state !== 'ko' && f.targetId) {
        claimedCounts.set(f.targetId, (claimedCounts.get(f.targetId) ?? 0) + 1);
      }
    }

    for (const f of this.fighters) {
      this.updateFighter(f, dt, claimedCounts);
    }

    this.fighters = this.fighters.filter(f => f.immortal || f.koFade > 0);
    this.checkBaseDefenseThresholds();
    this.updateCamera(dt);

    // Check Base Objective victory -> start 2-minute intermission lobby for next round queue!
    if (this.gateBase.hp <= 0 && this.intermissionTimer <= 0) {
      this.jokoScore += 1;
      this.lastRoundWinner = 'joko';
      this.intermissionTimer = INTERMISSION_SEC;
      this.activeCutin = undefined;
      this.bannerText = `GERBANG PREMAN JEBOL! KUBU JOKO MENANG RONDE ${this.wave}!`;
      this.bannerTimer = 3.2;
      this.pushFeed(`🏆 Kubu Joko menang Ronde ${this.wave}! Antrian Ronde ${this.wave + 1} dibuka 2 menit!`, '#ffda82');
    } else if (this.riceBase.hp <= 0 && this.intermissionTimer <= 0) {
      this.suraScore += 1;
      this.lastRoundWinner = 'sura';
      this.intermissionTimer = INTERMISSION_SEC;
      this.activeCutin = undefined;
      this.bannerText = `GUDANG BERAS HANCUR! GENG BANG SURA MENANG RONDE ${this.wave}!`;
      this.bannerTimer = 3.2;
      this.pushFeed(`⚠️ Bang Sura menang Ronde ${this.wave}! Antrian Ronde ${this.wave + 1} dibuka 2 menit!`, '#ff9494');
    }
  }

  private updateCamera(dt: number): void {
    const maxCamX = ARENA.worldWidth - ARENA.viewWidth;
    if (this.manualHoldTimer > 0) {
      this.cameraReason = 'manual';
      return;
    }

    if (this.spotlightTimer > 0) {
      this.spotlightTimer = Math.max(0, this.spotlightTimer - dt);
      if (this.spotlightX !== undefined) {
        this.cameraTargetX = Math.max(0, Math.min(maxCamX, this.spotlightX - ARENA.viewWidth / 2));
      } else if (this.spotlightTargetId) {
        const focus = this.fighters.find(f => f.id === this.spotlightTargetId && f.state !== 'ko');
        if (focus) {
          this.cameraTargetX = Math.max(0, Math.min(maxCamX, focus.x - ARENA.viewWidth / 2));
        } else {
          this.spotlightTimer = 0;
        }
      }
      if (this.spotlightTimer <= 0) {
        this.cameraPriority = 0;
        this.spotlightBanner = '';
        this.spotlightX = undefined;
        this.spotlightTargetId = undefined;
      }
    } else {
      // Alternate cleanly between Focus #2 (Joko bertarung) and Focus #3 (Bang Sura bertarung)!
      this.heroCameraToggleTimer -= dt;
      if (this.heroCameraToggleTimer <= 0) {
        this.heroCameraToggleTimer = 4.5;
        this.heroCameraFocusTeam = this.heroCameraFocusTeam === 'joko' ? 'sura' : 'joko';
      }
      const hero = this.getHero(this.heroCameraFocusTeam) ?? this.getHero('joko') ?? this.getHero('sura');
      this.cameraReason = this.heroCameraFocusTeam === 'joko' ? 'joko_fight' : 'sura_fight';
      const targetWorldX = hero ? hero.x : ARENA.worldWidth / 2;
      this.cameraTargetX = Math.max(0, Math.min(maxCamX, targetWorldX - ARENA.viewWidth / 2));
    }

    const lerp = 1 - Math.exp(-3.4 * dt);
    this.cameraX += (this.cameraTargetX - this.cameraX) * lerp;
  }

  // Match living main characters in roster order. Extra heroes share a rival
  // until another opponent revives. Support and viewer fighters never pair.
  private duelRival(f: Fighter): Fighter | undefined {
    if (!f.isBoss || f.state === 'downed' || f.state === 'ko') return;
    let slot = 0;
    const opponents: Fighter[] = [];
    let found = false;
    for (const other of this.fighters) {
      if (!other.isBoss || other.state === 'downed' || other.state === 'ko') continue;
      if (other.team !== f.team) opponents.push(other);
      else if (other === f) found = true;
      else if (!found) slot++;
    }
    return opponents.length ? opponents[slot % opponents.length] : undefined;
  }

  private updateFighter(f: Fighter, dt: number, claimedCounts: Map<string, number>): void {
    f.animTime += dt;
    if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt);
    if (f.shoutTimer > 0) f.shoutTimer = Math.max(0, f.shoutTimer - dt);
    if (f.attackCooldown > 0) f.attackCooldown = Math.max(0, f.attackCooldown - dt);
    if (f.targetLockTimer > 0) f.targetLockTimer = Math.max(0, f.targetLockTimer - dt);
    if (f.sultanTimer > 0) f.sultanTimer = Math.max(0, f.sultanTimer - dt);
    if (f.ragaAbadiTimer > 0) f.ragaAbadiTimer = Math.max(0, f.ragaAbadiTimer - dt);
    if (f.tirtaSuciTimer > 0) f.tirtaSuciTimer = Math.max(0, f.tirtaSuciTimer - dt);
    if (f.rootTimer > 0) f.rootTimer = Math.max(0, f.rootTimer - dt);
    if (f.oyenFrenzyTimer > 0) f.oyenFrenzyTimer = Math.max(0, f.oyenFrenzyTimer - dt);
    if (f.oyenFrenzyTimer > 0 && f.attackCooldown > 0) {
      f.attackCooldown = Math.max(0, f.attackCooldown - dt * 0.55);
    }
    for (const key of Object.keys(f.skillCooldowns)) {
      if (f.skillCooldowns[key] > 0) {
        f.skillCooldowns[key] = Math.max(0, f.skillCooldowns[key] - dt);
      }
    }

    if (f.state !== 'ko' && f.state !== 'downed') {
      f.mp = Math.min(f.maxMp, f.mp + (f.isBoss ? 12 : 7.5) * dt);
    }

    f.x += f.vx * dt;
    f.z += f.vz * dt;
    if (f.y > 0 || f.vy > 0) {
      // Integrate displacement at mid-step so low rebounds lose energy even at 20 fps.
      f.y += (f.vy - 0.5 * GRAVITY * dt) * dt;
      f.vy -= GRAVITY * dt;
      if (f.y <= 0) {
        f.y = 0;
        if (f.state !== 'leap_slam' && f.vy < -260) {
          this.sparks.push({ x: f.x, y: f.z - 12, radius: 12, maxRadius: 90,
            life: 0.32, maxLife: 0.32, color: '#c88b4b', effect: 'dust' });
          f.vy = -f.vy * 0.34;
          f.vx *= 0.6;
        } else {
          f.vy = 0;
        }
      }
    }
    f.vx *= Math.pow(0.06, dt);
    f.vz *= Math.pow(0.06, dt);

    f.x = Math.max(ARENA.minX, Math.min(ARENA.maxX, f.x));
    f.z = Math.max(ARENA.minZ, Math.min(ARENA.maxZ, f.z));

    if (f.state === 'downed') {
      f.downedTimer -= dt;
      if (f.downedTimer <= 0 && f.y <= 0) {
        this.resurrectHero(f);
      }
      return;
    }

    if (f.state === 'ko') {
      f.koFade = Math.max(0, f.koFade - dt * 0.65);
      return;
    }

    const rival = this.duelRival(f);
    const pursuing = rival && Math.hypot(rival.x - f.x, rival.z - f.z) > 400;
    if (rival) {
      f.targetId = rival.id;
      f.flankSide = f.x <= rival.x ? -1 : 1;
      f.targetLockTimer = 1;
      if (pursuing) f.retreatTimer = f.disengageTimer = f.breatherTimer = 0;
    }

    if (f.state === 'pickup' || f.state === 'throwing') {
      f.stateTimer -= dt;
      if (f.state === 'throwing' && f.stateTimer <= 0.16 && f.heldItem) {
        this.releaseItem(f);
      }
      if (f.stateTimer <= 0) f.state = 'idle';
      return;
    }

    if (f.state === 'drinking') {
      f.vx = 0;
      f.vz = 0;
      f.retreatTimer = 0;
      f.disengageTimer = 0;
      f.breatherTimer = 0;
      f.stateTimer -= dt;
      // Smoothly gulp HP/MP during the drinking pause (invincible!)
      const duration = 1.15;
      if (f.drinkKind === 'susu') {
        this.heal(f, (160 / duration) * dt);
      } else if (f.drinkKind === 'jamu') {
        this.heal(f, (80 / duration) * dt);
        f.mp = Math.min(f.maxMp, f.mp + (65 / duration) * dt);
      }
      if (f.stateTimer <= 0) {
        f.hp = Math.round(f.hp);
        f.state = 'idle';
        f.drinkKind = undefined;
      }
      return;
    }

    if (f.state === 'casting') {
      f.vx = 0;
      f.vz = 0;
      f.stateTimer -= dt;
      if (f.stateTimer <= 0) f.state = 'idle';
      return;
    }

    if (f.state === 'leap_slam') {
      // Bang Sura's Murka Jagat leap into enemy crowd -> AoE 100% ATK + 3s Stun on landing!
      if (f.leapTargetX !== undefined && f.leapTargetZ !== undefined) {
        f.x += (f.leapTargetX - f.x) * Math.min(1, dt * 5.2);
        f.z += (f.leapTargetZ - f.z) * Math.min(1, dt * 5.2);
      }
      if (f.y <= 0 && f.vy <= 0) {
        this.executeMurkaJagatImpact(f);
        f.leapTargetX = undefined;
        f.leapTargetZ = undefined;
        f.state = 'idle';
        f.attackCooldown = 0.7;
      }
      return;
    }

    if (f.state === 'renggut_sukma') {
      // Bang Sura's Renggut Sukma: 3 rapid consecutive strikes (+50% ATK each) with 50% lifesteal!
      f.renggutHitTimer = (f.renggutHitTimer ?? 0) - dt;
      if ((f.renggutHitsLeft ?? 0) > 0 && f.renggutHitTimer <= 0) {
        const hitNum = 4 - (f.renggutHitsLeft ?? 1);
        f.renggutHitsLeft = (f.renggutHitsLeft ?? 1) - 1;
        f.renggutHitTimer = 0.2;
        this.executeRenggutSukmaStrike(f, hitNum);
      }
      f.stateTimer -= dt;
      if (f.stateTimer <= 0) {
        f.renggutHitsLeft = 0;
        f.renggutHitTimer = 0;
        f.state = 'idle';
        f.attackCooldown = 0.65;
      }
      return;
    }

    if (f.state === 'stunned') {
      f.vx = 0;
      f.vz = 0;
      f.stateTimer -= dt;
      if (f.stateTimer <= 0) f.state = 'idle';
      return;
    }

    if (f.state === 'hurt' || f.state === 'knockdown') {
      if (f.state === 'knockdown' && f.heldItem) {
        this.dropHeldItem(f);
      }
      // During knockdown, only count down the ground-rest delay AFTER landing on the floor!
      if (f.state === 'hurt' || (f.y <= 0 && Math.abs(f.vy) < 10)) {
        f.stateTimer -= dt;
      }
      if (f.stateTimer <= 0 && f.y <= 0) {
        f.state = 'idle';
      }
      return;
    }

    if (f.state === 'attack' || f.state === 'special') {
      f.stateTimer -= dt;
      const hitWindow = f.state === 'special' ? 0.36 : 0.16;
      if (!f.attackDidHit && f.stateTimer <= hitWindow) {
        f.attackDidHit = true;
        this.resolveStrike(f, f.state === 'special');
      }
      if (f.stateTimer <= 0) {
        f.state = 'idle';
      }
      return;
    }

    if (rival && Math.abs(rival.x - f.x) > 18) f.facing = rival.x > f.x ? 1 : -1;
    // Signature Main Hero, Mbah Karto & Si Mpus Skills (Auto-cast with cooldowns!)
    if (f.role === 'joko' && f.isBoss && this.tryAutoCastJokoSkill(f, rival)) return;
    if (f.role === 'sura' && f.isBoss && this.tryAutoCastSuraSkill(f, rival)) return;
    if (f.role === 'karto' && this.tryAutoCastKartoSkill(f)) return;
    if (f.role === 'mpus' && this.mpusMode === 'gift' && this.tryAutoCastMpusSkill(f)) return;

    // Rooted by Mbah Karto's Jerat Akar (5s): cannot walk/disengage/retreat — can only attack if enemy is already in melee reach!
    if (f.rootTimer > 0) {
      f.vx = 0;
      f.vz = 0;
      const nearby = this.fighters.find(
        o =>
          (!rival || o === rival) &&
          o.team !== f.team &&
          o.state !== 'ko' &&
          o.state !== 'downed' &&
          Math.abs(o.x - f.x) <= (f.isBoss ? 124 : 108) &&
          Math.abs(o.z - f.z) <= 48,
      );
      if (nearby && f.attackCooldown <= 0) {
        if (Math.abs(nearby.x - f.x) > 12) f.facing = nearby.x >= f.x ? 1 : -1;
        f.state = 'attack';
        f.stateTimer = 0.32;
        f.attackCooldown = 0.45 + this.rand() * 0.25;
        f.attackDidHit = false;
      } else {
        f.state = 'idle';
      }
      return;
    }

    // Combat Pacing: after landing 3-4 hits in a clash, step back -> brief pause -> pick a new opponent!
    if (f.disengageTimer > 0) {
      f.disengageTimer = Math.max(0, f.disengageTimer - dt);
      const retreatDir = rival ? f.flankSide : f.team === 'joko' ? -1 : 1;
      f.facing = -retreatDir as 1 | -1; // keep eyes on enemy while backing off!
      f.state = 'walk';
      f.x += retreatDir * f.speed * 0.78 * dt;
      // Shift gently toward a fresh Z-lane while stepping back
      const dz = f.preferredZ - f.z;
      if (Math.abs(dz) > 8) f.z += Math.sign(dz) * f.speed * 0.45 * dt;
      return;
    }

    if (f.breatherTimer > 0) {
      f.breatherTimer = Math.max(0, f.breatherTimer - dt);
      f.state = 'idle';
      return;
    }

    // Tactical Low-HP Retreat (< 10% HP, first time only!):
    // Disengage & hunt for a Drink (Susu/Jamu) first; if none, hunt for a Throwable (Batu/Peti); else fall back!
    if (!pursuing && !f.retreatedOnce && f.hp > 0 && f.hp / f.maxHp < 0.1 && f.role !== 'mpus') {
      f.retreatedOnce = true;
      f.retreatTimer = 3.2;
      if (!rival) f.targetId = undefined;
    }

    if (f.retreatTimer > 0 && f.role !== 'mpus') {
      f.retreatTimer = Math.max(0, f.retreatTimer - dt);
      // Priority 1: nearest Drink (Susu / Jamu) within wide 1400px radius
      let seekItem: GroundItem | undefined;
      let bestDist = 1400;
      for (const item of this.items) {
        if (item.y > 12 || (item.kind !== 'susu' && item.kind !== 'jamu')) continue;
        const d = Math.hypot(item.x - f.x, item.z - f.z);
        if (d < bestDist) {
          bestDist = d;
          seekItem = item;
        }
      }
      // Priority 2: if no drink & not holding a throwable yet, seek nearest Batu / Peti within 1200px!
      if (!seekItem && !(f.heldItem && ITEM_SPECS[f.heldItem.kind].throwable)) {
        bestDist = 1200;
        for (const item of this.items) {
          if (item.y > 12 || (item.kind !== 'batu' && item.kind !== 'peti')) continue;
          const d = Math.hypot(item.x - f.x, item.z - f.z);
          if (d < bestDist) {
            bestDist = d;
            seekItem = item;
          }
        }
      }

      if (seekItem) {
        const idx = seekItem.x - f.x;
        const idz = seekItem.z - f.z;
        if (Math.abs(idx) > 12) f.facing = idx >= 0 ? 1 : -1;
        if (Math.abs(idx) <= 55 && Math.abs(idz) <= 42) {
          this.pickupItem(f, seekItem);
          f.retreatTimer = 0; // found drink or throwable — done retreating!
          return;
        }
        f.state = 'walk';
        const d = Math.hypot(idx, idz) || 1;
        f.x += (idx / d) * f.speed * 1.18 * dt;
        f.z += (idz / d) * f.speed * 0.95 * dt;
        return;
      }

      // Priority 3: already holding throwable? Stop retreating so normal throw AI hurls it from range!
      if (f.heldItem && ITEM_SPECS[f.heldItem.kind].throwable) {
        f.retreatTimer = 0;
      } else {
        // Fallback: retreat backward toward own base to escape melee briefly
        const safeX = f.team === 'joko' ? ARENA.riceBaseX + 120 : ARENA.gateBaseX - 120;
        const rdx = safeX - f.x;
        if (Math.abs(rdx) > 45) {
          f.facing = rdx >= 0 ? 1 : -1;
          f.state = 'walk';
          f.x += Math.sign(rdx) * f.speed * 1.15 * dt;
          return;
        }
      }
    }

    // LF2 Item Pickup AI: fighters actively move UP & DOWN across Z-lanes to grab Milk (HP), Jamu (MP), or weapons!
    if (f.role !== 'mpus' && this.items.length > 0) {
      let bestItem: GroundItem | undefined;
      let bestScore = Infinity;
      for (const item of this.items) {
        if (item.y > 12) continue;
        // During duels only grab items already within reach.
        if (rival && (Math.abs(item.x - f.x) > 55 || Math.abs(item.z - f.z) > 42)) continue;
        const isHeal = item.kind === 'susu' || item.kind === 'jamu';
        if (isHeal && f.hp > f.maxHp * 0.88 && (item.kind === 'susu' || f.mp > 70)) continue;
        if (!isHeal && f.heldItem) continue;
        const d = Math.hypot(item.x - f.x, item.z - f.z);
        const maxRange = isHeal ? 460 : 370;
        if (d < maxRange) {
          const score = isHeal ? d * 0.72 : d; // wounded fighters prioritize Milk/Jamu!
          if (score < bestScore) {
            bestScore = score;
            bestItem = item;
          }
        }
      }
      if (bestItem) {
        const idx = bestItem.x - f.x;
        const idz = bestItem.z - f.z;
        if (Math.abs(idx) > 12) f.facing = idx >= 0 ? 1 : -1;
        if (Math.abs(idx) <= 55 && Math.abs(idz) <= 42) {
          this.pickupItem(f, bestItem);
          return;
        }
        f.state = 'walk';
        const d = Math.hypot(idx, idz) || 1;
        f.x += (idx / d) * f.speed * dt;
        f.z += (idz / d) * f.speed * 0.92 * dt;
        return;
      }
    }

    // STABLE TARGET LOCK: Keep current locked enemy until KO/downed or timer expires (eliminates left-right jitter!)
    let target = rival ?? (f.targetId
      ? this.fighters.find(other => other.id === f.targetId && other.state !== 'ko' && other.state !== 'downed')
      : undefined);
    if (!target || f.targetLockTimer <= 0) {
      target = this.pickSpreadTarget(f, claimedCounts);
      if (target) {
        f.targetId = target.id;
        f.targetLockTimer = 1.6 + this.rand() * 1.1;
        // Lock flank side to the side we are approaching from so we never walk past & flip back!
        f.flankSide = f.x <= target.x ? -1 : 1;
      } else {
        f.targetId = undefined;
      }
    }

    const enemyBase = f.team === 'joko' ? this.gateBase : this.riceBase;
    const attackRangeX = f.isBoss ? 124 : f.role === 'mpus' ? 92 : 108;
    const attackRangeZ = 48;

    const distToBaseX = Math.abs(enemyBase.x - f.x);
    const shouldHitBase = !rival && (!target || (distToBaseX < 185 && Math.abs(target.x - f.x) > 280));

    if (shouldHitBase && enemyBase.hp > 0) {
      const dx = enemyBase.x - f.x;
      const dz = enemyBase.z - f.z;
      if (Math.abs(dx) > 18) f.facing = dx >= 0 ? 1 : -1;

      if (Math.abs(dx) <= 135 && Math.abs(dz) <= 90) {
        if (f.attackCooldown <= 0) {
          f.state = 'attack';
          f.finisher = f.comboStep >= 2 || f.sultanTimer > 0;
          f.stateTimer = 0.34;
          f.attackCooldown = 0.48 + this.rand() * 0.2;
          f.attackDidHit = false;
          f.vx = f.facing * 85;
        } else {
          f.state = 'idle';
        }
        return;
      }

      f.state = 'walk';
      const dist = Math.hypot(dx, dz) || 1;
      f.x += (dx / dist) * f.speed * dt;
      f.z += (dz / dist) * f.speed * 0.6 * dt;
      this.applyAllySeparation(f, dt);
      return;
    }

    if (!target) {
      f.state = 'idle';
      return;
    }

    const dx = target.x - f.x;
    const dz = target.z - f.z;
    // Facing hysteresis (> 18px deadzone) prevents rapid left-right sprite flipping!
    if (Math.abs(dx) > 18) {
      f.facing = dx >= 0 ? 1 : -1;
    }

    // LF2 Throw AI: Batu can be hurled from LONG range (140..780px), Peti from mid-range (130..520px)!
    const maxThrowRange = f.heldItem?.kind === 'batu' ? 780 : 520;
    if (
      f.heldItem &&
      ITEM_SPECS[f.heldItem.kind].throwable &&
      f.attackCooldown <= 0 &&
      Math.abs(dx) >= 130 &&
      Math.abs(dx) <= maxThrowRange &&
      Math.abs(dz) <= 72
    ) {
      f.state = 'throwing';
      f.stateTimer = 0.38;
      f.vx = f.vz = 0;
      return;
    }

    if (Math.abs(dx) <= attackRangeX && Math.abs(dz) <= attackRangeZ) {
      if (f.attackCooldown <= 0) {
        if (f.mp >= f.maxMp && (f.isBoss || f.isElite)) {
          f.mp = 0;
          f.state = 'special';
          f.stateTimer = 0.58;
          f.attackCooldown = 0.9;
          f.attackDidHit = false;
          f.vx = f.facing * 260;
          this.sparks.push({
            x: f.x + f.facing * 40,
            y: f.z - 80,
            radius: 16,
            maxRadius: 155,
            life: 0.34,
            maxLife: 0.34,
            color: f.team === 'joko' ? '#ffda82' : '#ff5e5e',
            ring: true,
          });
          if (f.isBoss) {
            this.requestCameraFocus({
              reason: 'hero_skill',
              priority: 6,
              duration: 2.0,
              banner: `🔥 ${f.name} KELUARKAN JURUS!`,
              fighterId: f.id,
            });
          }
        } else {
          f.state = 'attack';
          f.finisher = f.comboStep >= 2 || f.sultanTimer > 0;
          f.stateTimer = 0.32;
          f.attackCooldown = 0.42 + this.rand() * 0.25;
          f.attackDidHit = false;
          f.vx = f.facing * 110;
        }
      } else {
        // Hold steady fighting stance while waiting for attack cooldown (NO jittering!)
        f.state = 'idle';
      }
      return;
    }

    const desiredX = target.x + f.flankSide * (attackRangeX * 0.8);
    const desiredZ = rival ? rival.z : target.z * 0.82 + f.preferredZ * 0.18;
    const moveDx = desiredX - f.x;
    const moveDz = desiredZ - f.z;
    const dist = Math.hypot(moveDx, moveDz);
    if (dist < 16) {
      f.state = 'idle';
      return;
    }

    const moveSpeed = f.oyenFrenzyTimer > 0 ? f.speed * 1.55 : f.speed;
    f.state = 'walk';
    f.x += (moveDx / dist) * moveSpeed * dt;
    f.z += (moveDz / dist) * moveSpeed * 0.72 * dt;
    this.applyAllySeparation(f, dt);
  }

  private applyAllySeparation(f: Fighter, dt: number): void {
    let pushX = 0;
    let pushZ = 0;
    for (const other of this.fighters) {
      if (other.id === f.id || other.team !== f.team || other.state === 'ko') continue;
      const dx = f.x - other.x;
      const dz = f.z - other.z;
      const d = Math.hypot(dx, dz * 1.6);
      if (d > 2 && d < 84) {
        const force = (84 - d) / 84;
        pushX += (dx / d) * force * 85;
        pushZ += (dz / d) * force * 70;
      }
    }
    f.x += pushX * dt;
    f.z += pushZ * dt;
  }

  private pickSpreadTarget(f: Fighter, claimedCounts: Map<string, number>): Fighter | undefined {
    let best: Fighter | undefined;
    let bestScore = Infinity;
    for (const other of this.fighters) {
      if (other.team === f.team || other.state === 'ko' || other.state === 'downed') continue;
      const dist = Math.hypot(other.x - f.x, (other.z - f.z) * 1.4);
      const crowdPenalty = (claimedCounts.get(other.id) ?? 0) * 340;
      const lanePenalty = Math.abs(other.z - f.preferredZ) * 0.4;
      const repeatPenalty = f.lastTargetId && other.id === f.lastTargetId ? 480 : 0;
      const score = dist + crowdPenalty + lanePenalty + repeatPenalty;
      if (score < bestScore) {
        bestScore = score;
        best = other;
      }
    }
    return best;
  }

  private pickupItem(f: Fighter, item: GroundItem): void {
    this.items = this.items.filter(it => it.id !== item.id);
    if (item.kind === 'susu' || item.kind === 'jamu') {
      f.state = 'drinking';
      f.stateTimer = 1.15;
      f.drinkKind = item.kind;
      f.vx = 0;
      f.vz = 0;
      this.emitSound('drink');
      this.spawnText(
        f.x,
        f.z - 165,
        item.kind === 'susu' ? '🥛 +160 HP' : '🍵 +80 HP',
        item.kind === 'susu' ? '#ffffff' : '#6effa0',
        26,
      );
      return;
    }
    f.state = 'pickup';
    f.stateTimer = 0.26;
    f.vx = f.vz = 0;
    this.emitSound('pickup');
    f.heldItem = {
      kind: item.kind,
      durability: item.durability,
      maxDurability: item.maxDurability,
    };
  }

  private releaseItem(f: Fighter): void {
    if (!f.heldItem) return;
    const kind = f.heldItem.kind;
    if (kind !== 'batu' && kind !== 'peti') return;
    const spec = ITEM_SPECS[kind];
    f.attackCooldown = 0.49;
    const remaining = f.heldItem.durability - 1;
    f.heldItem = undefined;

    this.projectiles.push({
      id: 'proj_' + this.nextId++,
      kind,
      team: f.team,
      ownerId: f.id,
      ownerName: f.name,
      isViewerOwner: f.isViewer,
      x: f.x + f.facing * 82,
      z: f.z,
      y: 110,
      vx: f.facing * (kind === 'batu' ? 920 : 580),
      vy: kind === 'batu' ? 290 : 210,
      rot: 0,
      dmg: spec.bonusAtk + Math.round(f.atk * 0.5),
      durabilityLeft: remaining,
      rolling: false,
      rollLife: kind === 'peti' ? 1.15 : 0,
      hitIds: [],
    });
    this.emitSound('throw');
    this.spawnText(f.x, f.z - 165, kind === 'peti' ? '🪵 GELINDING!' : '💨 LEMPAR!', '#ffe380', 26);
  }

  private updateItemsAndProjectiles(dt: number): void {
    for (const item of this.items) {
      item.life -= dt;
      if (item.y > 0 || item.vy !== 0) {
        item.y += item.vy * dt;
        item.vy -= GRAVITY * dt;
        if (item.y <= 0) {
          item.y = 0;
          if (item.vy < -220) item.vy = -item.vy * 0.35;
          else item.vy = 0;
        }
      }
    }
    this.items = this.items.filter(it => it.life > 0);

    const aliveProj: ThrownProjectile[] = [];
    for (const p of this.projectiles) {
      p.x += p.vx * dt;
      if (p.rolling) {
        p.y = 0;
        p.vy = 0;
        p.vx *= Math.pow(0.42, dt); // smooth rolling friction
        p.rollLife -= dt;
        p.rot += (p.vx >= 0 ? 1 : -1) * Math.max(4, Math.abs(p.vx) / 38) * dt;
      } else {
        p.y += p.vy * dt;
        p.vy -= GRAVITY * (p.kind === 'batu' ? 0.52 : 0.78) * dt;
        p.rot += (p.vx >= 0 ? 1 : -1) * 11 * dt;
      }

      let consumed = false;
      for (const target of this.fighters) {
        if (
          target.team === p.team ||
          target.state === 'ko' ||
          target.state === 'downed' ||
          target.state === 'drinking' ||
          p.hitIds.includes(target.id)
        ) {
          continue;
        }
        if (Math.abs(target.x - p.x) <= 72 && Math.abs(target.z - p.z) <= 58 && p.y <= 155) {
          p.hitIds.push(target.id);
          const knockDir = p.vx >= 0 ? 1 : -1;
          const owner = this.fighters.find(f => f.id === p.ownerId);
          const hit = this.applyDamage(target, p.dmg, {
            attacker: owner,
            knockDir,
            knockVx: p.kind === 'peti' ? 420 : 300,
            knockVy: p.kind === 'peti' ? 460 : 340,
            cc: { type: 'knockdown', duration: p.kind === 'peti' ? 1.25 : 0.95 },
          });
          if (!hit.blockedBySultan) {
            this.shake = Math.max(this.shake, 10);
            this.hitStop = Math.max(this.hitStop, 0.045);
            this.sparks.push({
              x: p.x,
              y: p.z - p.y,
              radius: 16,
              maxRadius: p.kind === 'peti' ? 105 : 70,
              life: 0.26,
              maxLife: 0.26,
              color: '#ffda82',
            });
            if (!hit.blockedByRagaAbadi && !hit.defeated) {
              this.spawnText(target.x, target.z - 150, `-${hit.finalDamage}!`, '#ffda82', 36);
            }
          }

          // Peti kayu keeps rolling through multiple enemies! Batu stops on first hit (and bounces if durability > 0).
          if (p.kind === 'batu') {
            consumed = true;
            if (p.durabilityLeft > 0) {
              this.items.push({
                id: 'item_' + this.nextId++,
                kind: p.kind,
                x: p.x,
                z: p.z,
                y: Math.max(20, p.y),
                vy: 200,
                durability: p.durabilityLeft,
                maxDurability: ITEM_SPECS[p.kind].durability,
                life: 20,
              });
            }
            break;
          }
        }
      }
      if (consumed) continue;

      if (p.x < ARENA.minX || p.x > ARENA.maxX) continue;

      if (p.rolling) {
        if (p.rollLife <= 0 || Math.abs(p.vx) < 70) {
          // Crate shatters at end of roll
          this.sparks.push({ x: p.x, y: p.z - 22, radius: 18, maxRadius: 75, life: 0.22, maxLife: 0.22, color: '#c88b4b' });
          continue;
        }
      } else if (p.y <= 0) {
        if (p.kind === 'peti') {
          // Transition smoothly into multi-hit ground rolling!
          p.y = 0;
          p.vy = 0;
          p.rolling = true;
          p.vx *= 0.85;
        } else {
          if (p.durabilityLeft > 0) {
            this.items.push({
              id: 'item_' + this.nextId++,
              kind: p.kind,
              x: p.x,
              z: p.z,
              y: 0,
              vy: 0,
              durability: p.durabilityLeft,
              maxDurability: ITEM_SPECS[p.kind].durability,
              life: 20,
            });
          }
          continue;
        }
      }
      aliveProj.push(p);
    }
    this.projectiles = aliveProj;
  }

  // ================= CENTRALIZED DAMAGE, DOWNED & RESURRECTION =================

  getEffectiveAtk(f: Fighter, weaponBonus = 0): number {
    const tirtaAtkMult = this.isInTirtaSuci(f) ? 1.25 : 1.0;
    return (f.atk + weaponBonus) * tirtaAtkMult;
  }

  private enterDownedState(hero: Fighter, knockDir: number): void {
    const retreatDir = hero.team === 'joko' ? -1 : 1;
    hero.downedCount += 1;
    const reviveSec = hero.downedCount >= 2 ? HERO_REVIVE_SECOND_SEC : HERO_REVIVE_SEC;
    this.dropHeldItem(hero);
    this.tirtaSuciBuffIds.delete(hero.id);
    hero.targetId = hero.lastTargetId = undefined;
    hero.targetLockTimer = hero.disengageTimer = hero.breatherTimer = hero.clashHits = 0;
    hero.hp = 0;
    hero.state = 'downed';
    hero.downedTimer = reviveSec;
    hero.downedDuration = reviveSec;
    hero.stateTimer = 0;
    hero.tirtaSuciTimer = 0;
    hero.ragaAbadiTimer = 0;
    hero.rootTimer = 0;
    hero.sultanTimer = 0;
    hero.renggutHitsLeft = 0;
    hero.renggutHitTimer = 0;
    hero.leapTargetX = undefined;
    hero.leapTargetZ = undefined;
    hero.drinkKind = undefined;
    if (hero.role === 'joko') {
      this.tirtaSuciBuffIds.clear();
    }
    hero.vx = (knockDir || retreatDir) * 440;
    hero.vy = 480;
    this.hitStop = Math.max(this.hitStop, 0.06);
    this.shake = Math.max(this.shake, 14);
    this.spawnText(hero.x, hero.z - 175, `TUMBANG ${reviveSec}`, '#ffda82', 28);
    this.pushFeed(
      `⚡ ${hero.name} TUMBANG${hero.downedCount >= 2 ? ' (ke-2)' : ''}! Bangkit lagi dalam ${reviveSec} detik!`,
      hero.team === 'joko' ? '#ff9494' : '#8deaff',
    );
  }

  private resurrectHero(hero: Fighter, sponsorName?: string): void {
    hero.downedTimer = 0;
    hero.hp = hero.maxHp;
    hero.healTimer = HEAL_PULSE_SEC;
    hero.healTone = 'green';
    hero.mp = hero.maxMp;
    hero.retreatedOnce = false;
    hero.retreatTimer = 0;
    hero.renggutHitsLeft = 0;
    hero.renggutHitTimer = 0;
    hero.tirtaSuciTimer = 0;
    hero.ragaAbadiTimer = 0;
    hero.rootTimer = 0;
    hero.vx = 0;
    hero.vy = 0;
    hero.vz = 0;
    hero.state = 'idle';
    hero.shoutText = sponsorName ? `REVIVE ${sponsorName}!` : 'BANGKIT KEMBALI!';
    hero.shoutTimer = 2.4;
    this.sparks.push({
      x: hero.x,
      y: hero.z - 70,
      radius: 18,
      maxRadius: 165,
      life: 0.42,
      maxLife: 0.42,
      color: '#ffda82',
      ring: true,
    });
    if (sponsorName) {
      this.spawnText(hero.x, hero.z - 195, 'REVIVE INSTAN!', '#ffda82', 40);
      this.pushFeed(`⚡ ${sponsorName} MEMBANGKITKAN ${hero.name} SECARA INSTAN!`, '#ffda82');
    } else {
      this.spawnText(hero.x, hero.z - 180, 'BANGKIT!', '#ffda82', 38);
      this.pushFeed(`🔥 ${hero.name} BANGKIT KEMBALI dengan HP penuh!`, '#ffda82');
      if (!hero.isBoss) return;
      this.requestCameraFocus({
        reason: 'hero_skill',
        priority: 5,
        duration: 2.0,
        banner: `🔥 ${hero.name} BANGKIT KEMBALI!`,
        fighterId: hero.id,
      });
    }
  }

  /**
   * Centralized damage + CC calculation so Tirta Suci (-30% incoming damage)
   * and Raga Abadi (immunity to damage and CC)
   * apply consistently across every damage source.
   */
  applyDamage(
    target: Fighter,
    rawDamage: number,
    opts: {
      attacker?: Fighter;
      knockDir?: number;
      knockVx?: number;
      knockVy?: number;
      cc?: { type: 'stun' | 'knockdown' | 'hurt'; duration: number };
    } = {},
  ): { finalDamage: number; defeated: boolean; blockedBySultan: boolean; blockedByRagaAbadi: boolean } {
    if (target.state === 'ko' || target.state === 'downed') {
      return { finalDamage: 0, defeated: false, blockedBySultan: false, blockedByRagaAbadi: false };
    }
    if (target.sultanTimer > 0) {
      this.spawnText(target.x, target.z - 160 - target.y, '👑 KEBAL!', '#ffe380', 28);
      return { finalDamage: 0, defeated: false, blockedBySultan: true, blockedByRagaAbadi: false };
    }

    const ragaAbadi = target.ragaAbadiTimer > 0;
    if (ragaAbadi) {
      this.spawnText(target.x, target.z - 282 - target.y, 'BLOCKED', '#ffe380', 30, 'block-' + target.id);
      return { finalDamage: 0, defeated: false, blockedBySultan: false, blockedByRagaAbadi: true };
    }

    const damageReductionMult = this.isInTirtaSuci(target) ? 0.7 : 1.0;
    const finalDamage = Math.max(0, Math.round(rawDamage * damageReductionMult));

    target.hp = Math.max(0, target.hp - finalDamage);
    target.hitFlash = 0.16;

    const knockDir = opts.knockDir ?? 1;
    if (target.hp <= 0) {
      target.healTimer = 0;
      if (target.immortal) {
        this.enterDownedState(target, knockDir);
      } else {
        target.state = 'ko';
        target.vx = knockDir * (opts.knockVx ?? 440);
        target.vy = opts.knockVy ?? 520;
        if (opts.attacker) {
          opts.attacker.kills += 1;
          if (opts.attacker.isViewer) {
            this.pushFeed(`💥 ${opts.attacker.name} menjatuhkan ${target.name}! (${opts.attacker.kills} KO)`, '#ffda82');
          }
        }
        this.hitStop = Math.max(this.hitStop, 0.055);
        this.shake = Math.max(this.shake, 12);
        this.emitSound('ko');
        if (target.isViewer || target.isElite) {
          this.spawnText(target.x, target.z - 165, 'KO!', '#ffda82', 28);
        }
      }
      return { finalDamage, defeated: true, blockedBySultan: false, blockedByRagaAbadi: ragaAbadi };
    }

    // Immunity checks above also block crowd control.
    if (opts.cc) {
      if (opts.cc.type === 'stun') {
        target.state = 'stunned';
        target.stateTimer = Math.max(target.state === 'stunned' ? target.stateTimer : 0, opts.cc.duration);
        this.emitSound('stun');
      } else if (target.state === 'stunned') {
        // Keep existing stun active instead of overwriting with shorter hurt/knockdown
        target.vx = knockDir * 60;
      } else if (opts.cc.type === 'knockdown') {
        target.state = 'knockdown';
        target.stateTimer = opts.cc.duration;
        target.vx = knockDir * (opts.knockVx ?? 380);
        target.vy = opts.knockVy ?? 420;
        this.emitSound('knockdown');
      } else if (opts.cc.type === 'hurt') {
        target.state = 'hurt';
        target.stateTimer = opts.cc.duration;
        target.vx = knockDir * (opts.knockVx ?? 145);
        this.emitSound('hit');
      }
    }

    return { finalDamage, defeated: false, blockedBySultan: false, blockedByRagaAbadi: ragaAbadi };
  }

  // ================= SIGNATURE HERO SKILLS =================

  /** Refresh Tirta Suci's active buffed unit set: Joko + up to 7 closest living allies within 260px (max 8 units). */
  refreshTirtaSuciTargets(): void {
    this.tirtaSuciBuffIds.clear();
    const joko = this.getHero('joko');
    if (!joko || joko.tirtaSuciTimer <= 0 || joko.state === 'downed' || joko.state === 'ko') return;

    this.tirtaSuciBuffIds.add(joko.id);
    const candidates: Array<{ id: string; dist: number }> = [];
    for (const ally of this.fighters) {
      if (ally.id === joko.id || ally.team !== 'joko' || ally.state === 'ko' || ally.state === 'downed') continue;
      const dist = Math.hypot(ally.x - joko.x, (ally.z - joko.z) * TIRTA_RADIUS / TIRTA_DEPTH);
      if (dist <= TIRTA_RADIUS) {
        candidates.push({ id: ally.id, dist });
      }
    }
    candidates.sort((a, b) => a.dist - b.dist);
    for (const c of candidates.slice(0, 7)) {
      this.tirtaSuciBuffIds.add(c.id);
    }
  }

  /** Check if a fighter is currently buffed by Joko's active Tirta Suci zone (max 8 units, closest prioritized) */
  isInTirtaSuci(f: Fighter): boolean {
    if (f.team !== 'joko') return false;
    return this.tirtaSuciBuffIds.has(f.id);
  }

  // Keep fractional HP in the simulation, report only the change visible on the HP bar.
  private heal(f: Fighter, amount: number, tone: 'green' | 'red' = 'green'): number {
    if (amount <= 0 || f.hp >= f.maxHp || f.state === 'ko' || f.state === 'downed') return 0;
    const before = Math.round(f.hp);
    f.hp = Math.min(f.maxHp, f.hp + amount);
    if (f.healTimer <= 0 || tone === 'red') {
      f.healTimer = HEAL_PULSE_SEC;
      f.healTone = tone;
      this.emitSound(tone === 'red' ? 'lifesteal' : 'heal');
    }
    return Math.round(f.hp) - before;
  }

  private applyTirtaSuciZone(dt: number): void {
    this.refreshTirtaSuciTargets();
    for (const ally of this.fighters) {
      ally.healTimer = Math.max(0, ally.healTimer - dt);
      if (ally.state === 'ko' || ally.state === 'downed') continue;
      if (this.isInTirtaSuci(ally)) this.heal(ally, 10 * dt);
    }
  }

  private checkBaseDefenseThresholds(): void {
    // Bang Sura: Titah Ketua triggers every 30% drop of Gerbang Pasar HP (70%, 40%, 10%)
    if (this.gateBase.hp > 0 && this.gateBase.maxHp > 0) {
      const gateLostPct = 1 - this.gateBase.hp / this.gateBase.maxHp;
      const targetStage = Math.min(3, Math.floor(gateLostPct / 0.3 + 1e-6));
      if (targetStage > this.gateTitahStage) {
        this.gateTitahStage = targetStage;
        this.castSuraTitahKetua();
      }
    }

    // Joko: Murka Rakyat triggers every 40% drop of Gudang Beras / Gubuk Padi HP (60%, 20%)
    if (this.riceBase.hp > 0 && this.riceBase.maxHp > 0) {
      const riceLostPct = 1 - this.riceBase.hp / this.riceBase.maxHp;
      const targetStage = Math.min(2, Math.floor(riceLostPct / 0.4 + 1e-6));
      if (targetStage > this.riceMurkaStage) {
        this.riceMurkaStage = targetStage;
        this.castJokoMurkaRakyat();
      }
    }
  }

  /** Bang Sura base-defense rally: spawns Preman equal to Kubu Joko's living fighters! */
  castSuraTitahKetua(): number {
    const enemyCount = this.livingByTeam('joko').length;
    const spawnCount = Math.max(2, Math.min(12, enemyCount));
    for (let i = 0; i < spawnCount; i++) {
      const z = Z_LANES[i % Z_LANES.length];
      this.fighters.push(
        this.createFighter({
          name: 'Preman Pasar',
          team: 'sura',
          role: 'preman',
          x: ARENA.gateBaseX - 55 - (i % 4) * 32,
          z,
        }),
      );
    }
    this.shake = Math.max(this.shake, 16);
    this.sparks.push({
      x: this.gateBase.x,
      y: this.gateBase.z - 80,
      radius: 28,
      maxRadius: 230,
      life: 0.55,
      maxLife: 0.55,
      color: '#ff5252',
      ring: true,
    });
    this.pushFeed(`👑 BANG SURA: TITAH KETUA! ${spawnCount} Preman serentak menyerbu dari Gerbang Pasar!`, '#ff6b6b');
    this.emitSound('skillRally');
    this.triggerSkillCutin('sura', 'TITAH KETUA', 'titahKetua', '#ff5252');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.4,
      banner: `👑 TITAH KETUA! +${spawnCount} PREMAN!`,
      worldX: this.gateBase.x - 140,
    });
    return spawnCount;
  }

  /** Joko base-defense rally: spawns Warga/Pedagang Solo equal to Kubu Preman's living fighters! */
  castJokoMurkaRakyat(): number {
    const enemyCount = this.livingByTeam('sura').length;
    const spawnCount = Math.max(2, Math.min(12, enemyCount));
    for (let i = 0; i < spawnCount; i++) {
      const role = WARGA_ROLES[i % WARGA_ROLES.length];
      const label = role === 'warga' ? 'Warga Solo' : 'Pedagang Solo';
      const z = Z_LANES[i % Z_LANES.length];
      this.fighters.push(
        this.createFighter({
          name: label,
          team: 'joko',
          role,
          x: ARENA.riceBaseX + 55 + (i % 4) * 32,
          z,
        }),
      );
    }
    this.shake = Math.max(this.shake, 16);
    this.sparks.push({
      x: this.riceBase.x,
      y: this.riceBase.z - 80,
      radius: 28,
      maxRadius: 230,
      life: 0.55,
      maxLife: 0.55,
      color: '#4de68d',
      ring: true,
    });
    this.pushFeed(`🔥 JOKO: MURKA RAKYAT! ${spawnCount} Warga & Pedagang Solo serentak membela Gudang Beras!`, '#6effa0');
    this.emitSound('skillRally');
    this.triggerSkillCutin('joko', 'MURKA RAKYAT', 'murkaRakyat', '#4de68d');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.4,
      banner: `🔥 MURKA RAKYAT! +${spawnCount} WARGA SOLO!`,
      worldX: this.riceBase.x + 140,
    });
    return spawnCount;
  }

  castJokoAjiRaga(force = false): boolean {
    const joko = this.getHero('joko');
    if (!joko || joko.state === 'downed' || joko.state === 'ko') return false;
    if (!force && (joko.skillCooldowns.ajiRaga ?? 0) > 0) return false;

    joko.skillCooldowns.ajiRaga = 80;
    const heal = this.heal(joko, Math.round(joko.maxHp * 0.2));
    joko.state = 'casting';
    joko.stateTimer = 0.85;
    if (heal) this.spawnText(joko.x, joko.z - 185, `+${heal} HP`, '#6effa0', 28);
    this.pushFeed(`✨ JOKO mengaktifkan AJI RAGA! Pulih +${heal} HP!`, '#6effa0');
    this.emitSound('skillWater');
    this.triggerSkillCutin('joko', 'AJI RAGA', 'ajiRaga', '#6effa0');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.0,
      banner: '✨ JOKO: AJI RAGA (+20% HP)!',
      fighterId: joko.id,
    });
    return true;
  }

  castJokoHantamanBaja(force = false): boolean {
    const joko = this.getHero('joko');
    if (!joko || joko.state === 'downed' || joko.state === 'ko') return false;
    if (!force && (joko.skillCooldowns.hantamanBaja ?? 0) > 0) return false;

    joko.skillCooldowns.hantamanBaja = 40;
    joko.state = 'special';
    joko.stateTimer = 0.45;
    joko.attackDidHit = true;
    const dmg = Math.round(this.getEffectiveAtk(joko) * 2.0); // 200% effective ATK!
    this.skillWaves.push({
      id: 'wave_' + this.nextId++,
      team: 'joko',
      ownerId: joko.id,
      x: joko.x + joko.facing * 60,
      z: joko.z,
      vx: joko.facing * 780,
      dmg,
      distanceLeft: 620,
      hitIds: [],
    });
    this.shake = Math.max(this.shake, 14);
    this.pushFeed('💨 JOKO melepaskan HANTAMAN BAJA! Gelombang angin menghantam musuh!', '#8deaff');
    this.emitSound('skillWind');
    this.triggerSkillCutin('joko', 'HANTAMAN BAJA', 'hantamanBaja', '#58e1ff');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.0,
      banner: '💨 JOKO: HANTAMAN BAJA!',
      fighterId: joko.id,
    });
    return true;
  }

  castJokoTirtaSuci(force = false): boolean {
    const joko = this.getHero('joko');
    if (!joko || joko.state === 'downed' || joko.state === 'ko') return false;
    if (!force && (joko.skillCooldowns.tirtaSuci ?? 0) > 0) return false;

    joko.skillCooldowns.tirtaSuci = 60;
    joko.tirtaSuciTimer = 15;
    joko.state = 'casting';
    joko.stateTimer = 0.65;
    this.refreshTirtaSuciTargets();
    this.sparks.push({
      x: joko.x,
      y: joko.z - 60,
      radius: 30,
      maxRadius: 260,
      life: 0.6,
      maxLife: 0.6,
      color: '#58e1ff',
      ring: true,
    });
    this.spawnText(joko.x, joko.z - 190, '🌊 TIRTA SUCI (15)!', '#58e1ff', 36);
    this.pushFeed('🌊 JOKO mengaktifkan TIRTA SUCI! Area +25% ATK, -30% DMG & +10 HP/d (maks 8 unit)!', '#58e1ff');
    this.emitSound('skillWater');
    this.triggerSkillCutin('joko', 'TIRTA SUCI', 'tirtaSuci', '#58e1ff');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.2,
      banner: '🌊 JOKO: TIRTA SUCI (+25% ATK, -30% DMG & HEAL)!',
      fighterId: joko.id,
    });
    return true;
  }

  castSuraRagaAbadi(force = false): boolean {
    const sura = this.getHero('sura');
    if (!sura || sura.state === 'downed' || sura.state === 'ko') return false;
    if (!force && (sura.skillCooldowns.ragaAbadi ?? 0) > 0) return false;

    sura.skillCooldowns.ragaAbadi = 60;
    sura.ragaAbadiTimer = 15;
    sura.state = 'casting';
    sura.stateTimer = 0.65;
    this.sparks.push({
      x: sura.x,
      y: sura.z - 75,
      radius: 22,
      maxRadius: 195,
      life: 0.55,
      maxLife: 0.55,
      color: '#ff6b6b',
      ring: true,
    });
    this.pushFeed('🛡️ BANG SURA mengaktifkan RAGA ABADI! Kebal semua damage & anti-CC selama 15 detik!', '#ff9494');
    this.emitSound('skillShield');
    this.triggerSkillCutin('sura', 'RAGA ABADI', 'ragaAbadi', '#ff6b6b');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.1,
      banner: '🛡️ BANG SURA: RAGA ABADI (KEBAL DMG & CC 15)!',
      fighterId: sura.id,
    });
    return true;
  }

  castSuraMurkaJagat(force = false): boolean {
    const sura = this.getHero('sura');
    if (!sura || sura.state === 'downed' || sura.state === 'ko') return false;
    if (!force && (sura.skillCooldowns.murkaJagat ?? 0) > 0) return false;

    const enemies = this.livingByTeam('joko');
    if (!force && enemies.length === 0) return false;

    const rival = this.duelRival(sura);
    let targetX = sura.x - 220;
    let targetZ = sura.z;
    if (rival) {
      targetX = rival.x;
      targetZ = rival.z;
    } else if (enemies.length > 0) {
      targetX = enemies.reduce((s, e) => s + e.x, 0) / enemies.length;
      targetZ = enemies.reduce((s, e) => s + e.z, 0) / enemies.length;
    }

    sura.skillCooldowns.murkaJagat = 40;
    sura.state = 'leap_slam';
    sura.leapTargetX = Math.max(ARENA.minX + 60, Math.min(ARENA.maxX - 60, targetX));
    sura.leapTargetZ = Math.max(ARENA.minZ + 20, Math.min(ARENA.maxZ - 20, targetZ));
    sura.facing = sura.leapTargetX >= sura.x ? 1 : -1;
    sura.vy = 760;
    sura.y = 12;
    this.pushFeed('🌋 BANG SURA melompat ke tengah musuh dengan MURKA JAGAT!', '#ff6b6b');
    this.emitSound('skillQuake');
    this.triggerSkillCutin('sura', 'MURKA JAGAT', 'murkaJagat', '#ff5252');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.4,
      banner: '🌋 BANG SURA: MURKA JAGAT (150% AoE + STUN 3)!',
      fighterId: sura.id,
    });
    return true;
  }

  private executeMurkaJagatImpact(sura: Fighter): void {
    this.shake = Math.max(this.shake, 20);
    this.hitStop = Math.max(this.hitStop, 0.07);
    this.sparks.push({
      x: sura.x,
      y: sura.z - 25,
      effect: 'quake',
      radius: 30,
      maxRadius: 270,
      life: 0.55,
      maxLife: 0.55,
      color: '#ff5252',
      ring: true,
    });
    this.spawnText(sura.x, sura.z - 190, '🌋 MURKA JAGAT!', '#ff5252', 40);

    const rawDmg = this.getEffectiveAtk(sura) * 1.5; // 150% effective ATK AoE!
    for (const target of this.fighters) {
      if (target.team === sura.team || target.state === 'ko' || target.state === 'downed' || target.state === 'drinking') continue;
      if (Math.hypot(target.x - sura.x, (target.z - sura.z) * 1.25) > 260) continue;

      const hit = this.applyDamage(target, rawDmg, {
        attacker: sura,
        knockDir: target.x >= sura.x ? 1 : -1,
        cc: { type: 'stun', duration: 3.0 },
      });
      if (!hit.blockedBySultan && !hit.defeated) {
        this.spawnText(target.x, target.z - 160, `💫 STUN 3 (-${hit.finalDamage})`, '#ffda82', 30);
      }
    }
  }

  castSuraRenggutSukma(force = false): boolean {
    const sura = this.getHero('sura');
    if (!sura || sura.state === 'downed' || sura.state === 'ko') return false;
    if (!force && (sura.skillCooldowns.renggutSukma ?? 0) > 0) return false;

    const rival = this.duelRival(sura);
    const enemies = rival ? [rival] : this.livingByTeam('joko');
    if (enemies.length > 0) {
      let nearest = enemies[0];
      let bestDist = Infinity;
      for (const e of enemies) {
        const d = Math.hypot(e.x - sura.x, e.z - sura.z);
        if (d < bestDist) {
          bestDist = d;
          nearest = e;
        }
      }
      if (Math.abs(nearest.x - sura.x) > 10) {
        sura.facing = nearest.x >= sura.x ? 1 : -1;
      }
    }

    sura.skillCooldowns.renggutSukma = 60;
    sura.state = 'renggut_sukma';
    sura.stateTimer = 0.66;
    sura.renggutHitsLeft = 3;
    sura.renggutHitTimer = 0.04;
    sura.renggutRestored = 0;
    this.shake = Math.max(this.shake, 14);
    this.pushFeed('🩸 BANG SURA melancarkan RENGGUT SUKMA! 3x hit (+50% ATK, 50% Lifesteal + 3% Max HP)!', '#ff6b9d');
    this.emitSound('skillDrain');
    this.triggerSkillCutin('sura', 'RENGGUT SUKMA', 'renggutSukma', '#ff2e63');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.2,
      banner: '🩸 BANG SURA: RENGGUT SUKMA (3x HIT + LIFESTEAL)!',
      fighterId: sura.id,
    });
    return true;
  }

  private executeRenggutSukmaStrike(sura: Fighter, hitNum: number): void {
    if (sura.state === 'downed' || sura.state === 'ko') return;
    sura.vx = sura.facing * 240;
    this.shake = Math.max(this.shake, 10);
    this.hitStop = Math.max(this.hitStop, 0.03);
    this.sparks.push({
      x: sura.x + sura.facing * 75,
      effect: 'slash', facing: sura.facing,
      y: sura.z - 95,
      radius: 22,
      maxRadius: 125,
      life: 0.25,
      maxLife: 0.25,
      color: hitNum === 3 ? '#ff2e63' : '#c74dff',
      ring: hitNum === 3,
    });

    const rawDmg = this.getEffectiveAtk(sura) * 1.5; // 150% effective ATK per hit!
    let totalActualDamage = 0;
    let knockedDown = false;
    for (const target of this.fighters) {
      if (
        target.team === sura.team ||
        target.state === 'ko' ||
        target.state === 'downed' ||
        target.state === 'drinking'
      ) {
        continue;
      }
      const dx = target.x - sura.x;
      const dz = Math.abs(target.z - sura.z);
      const inFront = dx * sura.facing >= -35 && Math.abs(dx) <= 200;
      if (!inFront || dz > 95) continue;

      const knockDir = dx >= 0 ? 1 : -1;
      const hit = this.applyDamage(target, rawDmg, {
        attacker: sura,
        knockDir,
        knockVx: hitNum === 3 ? 380 : 110,
        knockVy: hitNum === 3 ? 420 : 0,
        cc: hitNum === 3 ? { type: 'knockdown', duration: 1.5 } : { type: 'hurt', duration: 0.24 },
      });
      const postState: string = target.state;
      if (hit.defeated || postState === 'knockdown' || postState === 'downed') {
        knockedDown = true;
      }
      if (hit.finalDamage > 0) {
        totalActualDamage += hit.finalDamage;
        this.spawnText(target.x + sura.facing * 42, target.z - target.y - 280,
          `🩸 -${hit.finalDamage} (${hitNum}/3)`, '#ff5e8a', 32, 'drain-' + target.id);
      }
    }

    if (hitNum === 3 && knockedDown && !sura.sultanTimer) {
      sura.disengageTimer = 0.82;
      sura.breatherTimer = 0.5;
    }

    // Lifesteal (50% of total actual damage dealt on this hit) + 3% Max HP bonus healing ONCE per hit if actual damage > 0!
    if (totalActualDamage > 0) {
      const lifesteal = Math.round(totalActualDamage * 0.5);
      const bonusHeal = Math.round(sura.maxHp * 0.03);
      const restored = this.heal(sura, lifesteal + bonusHeal, 'red');
      if (restored) {
        sura.renggutRestored = (sura.renggutRestored ?? 0) + restored;
        this.spawnText(sura.x, sura.z - sura.y - 340, `LIFESTEAL +${sura.renggutRestored} HP`,
          '#ff7896', 30, 'lifesteal-' + sura.id);
      }
    }
  }

  /** Mbah Karto Skill 1: Doa Sesepuh (+25% Max HP heal & Stun/Root cleanse for Joko & nearby allies, CD 35s) */
  castKartoDoaSesepuh(force = false): boolean {
    const karto = this.getMbahKarto();
    if (!karto) return false;
    if (!force && (karto.skillCooldowns.doaSesepuh ?? 0) > 0) return false;

    karto.skillCooldowns.doaSesepuh = 35;
    karto.state = 'casting';
    karto.stateTimer = 0.7;
    this.sparks.push({
      x: karto.x,
      y: karto.z - 70,
      radius: 26,
      maxRadius: 280,
      life: 0.6,
      maxLife: 0.6,
      color: '#6effa0',
      ring: true,
    });
    for (const ally of this.fighters) {
      if (ally.team !== 'joko' || ally.state === 'ko' || ally.state === 'downed') continue;
      if (Math.hypot(ally.x - karto.x, (ally.z - karto.z) * 1.2) > 280) continue;
      const restored = this.heal(ally, Math.round(ally.maxHp * 0.25));
      if (ally.state === 'stunned') {
        ally.state = 'idle';
        ally.stateTimer = 0;
      }
      ally.rootTimer = 0;
      if (restored > 0 && (ally.isBoss || ally.role === 'karto')) {
        this.spawnText(ally.x, ally.z - 175, `+${restored} HP`, '#6effa0', 26);
      }
    }
    this.pushFeed('🌿 MBAH KARTO: DOA SESEPUH! +25% HP & hilangkan Stun sekutu sekitar!', '#6effa0');
    this.emitSound('skillWater');
    this.triggerSkillCutin('joko', 'DOA SESEPUH', 'kartoDoa', '#6effa0', 'karto');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.2,
      banner: '🌿 MBAH KARTO: DOA SESEPUH!',
      fighterId: karto.id,
    });
    return true;
  }

  /** Mbah Karto Skill 2: Hentakan Tongkat (160% ATK golden AoE + 1.5s Knockdown, CD 25s) */
  castKartoHentakanTongkat(force = false): boolean {
    const karto = this.getMbahKarto();
    if (!karto) return false;
    if (!force && (karto.skillCooldowns.hentakanTongkat ?? 0) > 0) return false;

    karto.skillCooldowns.hentakanTongkat = 25;
    karto.state = 'special';
    karto.stateTimer = 0.55;
    karto.attackDidHit = true;
    this.shake = Math.max(this.shake, 16);
    this.sparks.push({
      x: karto.x,
      y: karto.z - 28,
      radius: 28,
      maxRadius: 260,
      life: 0.5,
      maxLife: 0.5,
      color: '#ffda82',
      ring: true,
      effect: 'quake',
    });

    const rawDmg = this.getEffectiveAtk(karto) * 1.6;
    for (const target of this.fighters) {
      if (target.team === karto.team || target.state === 'ko' || target.state === 'downed' || target.state === 'drinking') continue;
      if (Math.hypot(target.x - karto.x, (target.z - karto.z) * 1.25) > 260) continue;
      const hit = this.applyDamage(target, rawDmg, {
        attacker: karto,
        knockDir: target.x >= karto.x ? 1 : -1,
        knockVx: 420,
        knockVy: 440,
        cc: { type: 'knockdown', duration: 1.5 },
      });
      if (!hit.blockedBySultan && !hit.blockedByRagaAbadi && !hit.defeated) {
        this.spawnText(target.x, target.z - 155, `⚡ -${hit.finalDamage}!`, '#ffda82', 26);
      }
    }
    this.pushFeed('⚡ MBAH KARTO: HENTAKAN TONGKAT! Gelombang emas menghempaskan preman!', '#ffda82');
    this.emitSound('skillQuake');
    this.triggerSkillCutin('joko', 'HENTAKAN TONGKAT', 'kartoTongkat', '#ffda82', 'karto');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.2,
      banner: '⚡ MBAH KARTO: HENTAKAN TONGKAT!',
      fighterId: karto.id,
    });
    return true;
  }

  /** Mbah Karto Skill 3: Tanah Leluhur (binds/roots all enemies within 280px for 5.0 seconds, CD 45s) */
  castKartoTanahLeluhur(force = false): boolean {
    const karto = this.getMbahKarto();
    if (!karto) return false;
    if (!force && (karto.skillCooldowns.tanahLeluhur ?? 0) > 0) return false;

    karto.skillCooldowns.tanahLeluhur = 45;
    karto.state = 'casting';
    karto.stateTimer = 0.65;
    this.shake = Math.max(this.shake, 12);
    this.sparks.push({
      x: karto.x,
      y: karto.z - 25,
      radius: 30,
      maxRadius: 280,
      life: 0.6,
      maxLife: 0.6,
      color: '#d9a441',
      ring: true,
    });

    let boundCount = 0;
    for (const target of this.fighters) {
      if (target.team === karto.team || target.state === 'ko' || target.state === 'downed' || target.state === 'drinking') continue;
      if (Math.hypot(target.x - karto.x, (target.z - karto.z) * 1.25) > 280) continue;
      if (target.sultanTimer > 0 || target.ragaAbadiTimer > 0) {
        this.spawnText(target.x, target.z - 160, 'BLOCKED', '#ffe380', 24);
        continue;
      }
      target.rootTimer = 5.0;
      target.vx = 0;
      target.vz = 0;
      boundCount += 1;
    }
    this.pushFeed(`🪢 MBAH KARTO: TANAH LELUHUR! Mengikat ${boundCount} musuh di sekitar selama 5 detik!`, '#ffda82');
    this.emitSound('skillRoot');
    this.triggerSkillCutin('joko', 'TANAH LELUHUR', 'kartoJerat', '#d9a441', 'karto');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.3,
      banner: '🪢 MBAH KARTO: TANAH LELUHUR (IKAT 5)!',
      fighterId: karto.id,
    });
    return true;
  }

  /** Si Mpus Skill 1: Cakar Kilat (dashes & slashes up to 3 nearest enemies for 180% ATK + knockdown, CD 20s) */
  castMpusCakarKilat(force = false): boolean {
    if (this.mpusMode !== 'gift') return false;
    const mpus = this.getSiMpus();
    if (!mpus) return false;
    if (!force && (mpus.skillCooldowns.cakarKilat ?? 0) > 0) return false;

    const enemies = this.livingByTeam('sura')
      .map(e => ({ e, d: Math.hypot(e.x - mpus.x, e.z - mpus.z) }))
      .filter(x => x.d <= 460)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    if (!force && enemies.length === 0) return false;

    mpus.skillCooldowns.cakarKilat = 20;
    mpus.state = 'special';
    mpus.stateTimer = 0.48;
    mpus.attackDidHit = true;
    this.shake = Math.max(this.shake, 10);

    const rawDmg = this.getEffectiveAtk(mpus) * 1.8;
    for (const { e } of enemies) {
      mpus.x = Math.max(ARENA.minX, Math.min(ARENA.maxX, e.x - 45));
      mpus.z = e.z;
      mpus.facing = e.x >= mpus.x ? 1 : -1;
      const hit = this.applyDamage(e, rawDmg, {
        attacker: mpus,
        knockDir: mpus.facing,
        knockVx: 360,
        knockVy: 380,
        cc: { type: 'knockdown', duration: 1.0 },
      });
      this.sparks.push({ x: e.x, y: e.z - 75, radius: 16, maxRadius: 85, life: 0.25, maxLife: 0.25, color: '#ffae42' });
      if (!hit.blockedBySultan && !hit.blockedByRagaAbadi && !hit.defeated) {
        this.spawnText(e.x, e.z - 145, `🐾 -${hit.finalDamage}!`, '#ffae42', 26);
      }
    }
    this.pushFeed('🐾 SI OYEN: CAKAR KILAT! Melesat mencakar barisan preman!', '#ffae42');
    this.emitSound('skillCat');
    this.triggerSkillCutin('joko', 'CAKAR KILAT', 'mpusCakar', '#ffae42', 'mpus');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.0,
      banner: '🐾 SI OYEN: CAKAR KILAT!',
      fighterId: mpus.id,
    });
    return true;
  }

  /** Si Mpus Skill 2: Meong Pemikat (loud orange-cat battle meow -> Stuns enemies within 260px for 2.5s, CD 30s) */
  castMpusMeongPemikat(force = false): boolean {
    if (this.mpusMode !== 'gift') return false;
    const mpus = this.getSiMpus();
    if (!mpus) return false;
    if (!force && (mpus.skillCooldowns.meongPemikat ?? 0) > 0) return false;

    mpus.skillCooldowns.meongPemikat = 30;
    mpus.state = 'casting';
    mpus.stateTimer = 0.55;
    this.shake = Math.max(this.shake, 10);
    this.sparks.push({
      x: mpus.x,
      y: mpus.z - 55,
      radius: 22,
      maxRadius: 260,
      life: 0.5,
      maxLife: 0.5,
      color: '#ffda82',
      ring: true,
    });

    for (const target of this.fighters) {
      if (target.team === mpus.team || target.state === 'ko' || target.state === 'downed' || target.state === 'drinking') continue;
      if (Math.hypot(target.x - mpus.x, (target.z - mpus.z) * 1.25) > 260) continue;
      this.applyDamage(target, 0, {
        attacker: mpus,
        knockDir: target.x >= mpus.x ? 1 : -1,
        cc: { type: 'stun', duration: 2.5 },
      });
    }
    this.pushFeed('😼 SI OYEN: MEONG PEMIKAT! Preman sekitar tertegun Stun 2,5 detik!', '#ffda82');
    this.emitSound('skillCat');
    this.triggerSkillCutin('joko', 'MEONG PEMIKAT', 'mpusMeong', '#ffda82', 'mpus');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.0,
      banner: '😼 SI OYEN: MEONG PEMIKAT (STUN 2,5)!',
      fighterId: mpus.id,
    });
    return true;
  }

  /** Si Mpus Skill 3: Semangat Oyen (+55% Move Speed & +55% Attack Speed frenzy for 10s, NO heal, CD 35s) */
  castMpusSemangatOyen(force = false): boolean {
    if (this.mpusMode !== 'gift') return false;
    const mpus = this.getSiMpus();
    if (!mpus) return false;
    if (!force && (mpus.skillCooldowns.semangatOyen ?? 0) > 0) return false;

    mpus.skillCooldowns.semangatOyen = 35;
    mpus.state = 'casting';
    mpus.stateTimer = 0.55;
    this.sparks.push({
      x: mpus.x,
      y: mpus.z - 55,
      radius: 24,
      maxRadius: 280,
      life: 0.55,
      maxLife: 0.55,
      color: '#ffae42',
      ring: true,
    });

    for (const ally of this.fighters) {
      if (ally.team !== 'joko' || ally.state === 'ko' || ally.state === 'downed') continue;
      if (Math.hypot(ally.x - mpus.x, (ally.z - mpus.z) * 1.2) > 280) continue;
      ally.oyenFrenzyTimer = 10;
    }
    this.pushFeed('🐟 SI OYEN: SEMANGAT OYEN! +55% Kecepatan Gerak & Serangan selama 10 detik!', '#ffae42');
    this.emitSound('skillCat');
    this.triggerSkillCutin('joko', 'SEMANGAT OYEN', 'mpusSemangat', '#ffae42', 'mpus');
    this.requestCameraFocus({
      reason: 'hero_skill',
      priority: 6,
      duration: 2.0,
      banner: '🐟 SI OYEN: SEMANGAT OYEN (+55% SPEED)!',
      fighterId: mpus.id,
    });
    return true;
  }

  private tryAutoCastMpusSkill(mpus: Fighter): boolean {
    const nearbyEnemies = this.livingByTeam('sura').filter(
      e => Math.hypot(e.x - mpus.x, (e.z - mpus.z) * 1.25) <= 260,
    );
    if (nearbyEnemies.length >= 2 && (mpus.skillCooldowns.meongPemikat ?? 0) <= 0) {
      return this.castMpusMeongPemikat();
    }
    const alliesNearby = this.livingByTeam('joko').filter(
      a => a.id !== mpus.id && Math.hypot(a.x - mpus.x, (a.z - mpus.z) * 1.2) <= 280,
    );
    if (alliesNearby.length >= 1 && (mpus.skillCooldowns.semangatOyen ?? 0) <= 0) {
      return this.castMpusSemangatOyen();
    }
    if (nearbyEnemies.length >= 1 && (mpus.skillCooldowns.cakarKilat ?? 0) <= 0) {
      return this.castMpusCakarKilat();
    }
    return false;
  }

  private tryAutoCastKartoSkill(karto: Fighter): boolean {
    const alliesNeedHeal = this.livingByTeam('joko').some(
      a =>
        Math.hypot(a.x - karto.x, (a.z - karto.z) * 1.2) <= 280 &&
        (a.hp / a.maxHp < 0.72 || a.state === 'stunned'),
    );
    if (alliesNeedHeal && (karto.skillCooldowns.doaSesepuh ?? 0) <= 0) {
      return this.castKartoDoaSesepuh();
    }
    const nearbyEnemies = this.livingByTeam('sura').filter(
      e => Math.hypot(e.x - karto.x, (e.z - karto.z) * 1.25) <= 260,
    );
    if (nearbyEnemies.length >= 2 && (karto.skillCooldowns.tanahLeluhur ?? 0) <= 0) {
      return this.castKartoTanahLeluhur();
    }
    if (nearbyEnemies.length >= 1 && (karto.skillCooldowns.hentakanTongkat ?? 0) <= 0) {
      return this.castKartoHentakanTongkat();
    }
    return false;
  }

  private tryAutoCastJokoSkill(joko: Fighter, rival?: Fighter): boolean {
    // Aji Raga can be activated anytime off cooldown; AI auto-activates when HP < 75% Max HP
    if (joko.hp / joko.maxHp < 0.75 && (joko.skillCooldowns.ajiRaga ?? 0) <= 0 && this.elapsed > 3) {
      return this.castJokoAjiRaga();
    }
    const nearbyEnemies = this.livingByTeam('sura').filter(e => Math.abs(e.x - joko.x) < 520);
    if (nearbyEnemies.length >= 2 && (joko.skillCooldowns.tirtaSuci ?? 0) <= 0 && this.elapsed > 6) {
      return this.castJokoTirtaSuci();
    }
    const inFront = nearbyEnemies.some(e => (!rival || e === rival) && (e.x - joko.x) * joko.facing > 40 && Math.abs(e.z - joko.z) < 90);
    if (inFront && (joko.skillCooldowns.hantamanBaja ?? 0) <= 0 && this.elapsed > 4) {
      return this.castJokoHantamanBaja();
    }
    return false;
  }

  private tryAutoCastSuraSkill(sura: Fighter, rival?: Fighter): boolean {
    if (sura.hp / sura.maxHp < 0.65 && (sura.skillCooldowns.ragaAbadi ?? 0) <= 0 && this.elapsed > 5) {
      return this.castSuraRagaAbadi();
    }
    const enemies = this.livingByTeam('joko');
    const inMelee = enemies.some(e => (!rival || e === rival) && Math.abs(e.x - sura.x) <= 210 && Math.abs(e.z - sura.z) <= 95);
    if (inMelee && (sura.skillCooldowns.renggutSukma ?? 0) <= 0 && this.elapsed > 6) {
      return this.castSuraRenggutSukma();
    }
    if (enemies.length >= 2 && (!rival || Math.abs(rival.x - sura.x) < 520) && (sura.skillCooldowns.murkaJagat ?? 0) <= 0 && this.elapsed > 7) {
      return this.castSuraMurkaJagat();
    }
    return false;
  }

  private updateSkillWaves(dt: number): void {
    const alive: SkillWave[] = [];
    for (const w of this.skillWaves) {
      const stepX = w.vx * dt;
      w.x += stepX;
      w.distanceLeft -= Math.abs(stepX);
      const owner = this.fighters.find(f => f.id === w.ownerId);
      for (const target of this.fighters) {
        if (
          target.team === w.team ||
          target.state === 'ko' ||
          target.state === 'downed' ||
          target.state === 'drinking' ||
          w.hitIds.includes(target.id)
        ) {
          continue;
        }
        if (Math.abs(target.x - w.x) <= 78 && Math.abs(target.z - w.z) <= 85) {
          w.hitIds.push(target.id);
          const knockDir = w.vx >= 0 ? 1 : -1;
          const hit = this.applyDamage(target, w.dmg, {
            attacker: owner,
            knockDir,
            knockVx: 440,
            knockVy: 420,
            cc: { type: 'knockdown', duration: 1.5 },
          });
          if (!hit.blockedBySultan) {
            this.shake = Math.max(this.shake, 10);
            this.sparks.push({ x: target.x, y: target.z - 90, radius: 18, maxRadius: 95, life: 0.25, maxLife: 0.25, color: '#8deaff' });
            if (!hit.blockedByRagaAbadi && !hit.defeated) {
              this.spawnText(target.x, target.z - 155, `💨 -${hit.finalDamage}!`, '#8deaff', 36);
            }
          }
        }
      }
      if (w.distanceLeft > 0 && w.x >= ARENA.minX && w.x <= ARENA.maxX) {
        alive.push(w);
      }
    }
    this.skillWaves = alive;
  }

  private resolveStrike(attacker: Fighter, isSpecial: boolean): void {
    const weaponBonus = attacker.heldItem && !ITEM_SPECS[attacker.heldItem.kind].throwable
      ? ITEM_SPECS[attacker.heldItem.kind].bonusAtk
      : 0;
    const reachX = isSpecial ? 240 : attacker.isBoss ? 138 : weaponBonus > 0 ? 142 : 120;
    const reachZ = isSpecial ? 120 : 58;
    const rival = this.duelRival(attacker);
    let landed = false;
    let hitEnemy = false;
    let knockedDownEnemy = false;
    const isSuraPassive =
      attacker.role === 'sura' &&
      attacker.isBoss &&
      !isSpecial &&
      attacker.passiveHitCount + 1 >= 4;
    let suraPassiveDealt = 0;

    for (const target of this.fighters) {
      if (
        (rival && !isSpecial && target !== rival) ||
        target.team === attacker.team ||
        target.state === 'ko' ||
        target.state === 'downed' ||
        target.state === 'knockdown' ||
        target.state === 'drinking' ||
        target.state === 'casting' ||
        target.state === 'leap_slam'
      ) continue;
      const dx = target.x - attacker.x;
      const dz = Math.abs(target.z - attacker.z);
      const inFront = isSpecial ? Math.abs(dx) <= reachX : dx * attacker.facing >= -28 && Math.abs(dx) <= reachX;
      if (!inFront || dz > reachZ) continue;

      landed = true;
      hitEnemy = true;
      const isSultanAtk = attacker.sultanTimer > 0;
      const isFinisher = isSpecial || isSultanAtk || isSuraPassive || attacker.comboStep >= 2;
      const crit = isSpecial || isSultanAtk || isSuraPassive || this.rand() < 0.16;
      const baseAtk = this.getEffectiveAtk(attacker, weaponBonus);
      const rawDmg = baseAtk * (isSpecial ? 2.1 : isSuraPassive ? 2.0 : crit ? 1.45 : 1.0);
      target.facing = dx >= 0 ? -1 : 1;

      const knockDir = dx >= 0 ? 1 : -1;
      const hit = this.applyDamage(target, rawDmg, {
        attacker,
        knockDir,
        knockVx: isFinisher ? (isSpecial ? 490 : 360) : 145,
        knockVy: isFinisher ? (isSpecial ? 540 : 410) : 0,
        cc: isFinisher
          ? { type: 'knockdown', duration: isSpecial ? 1.35 : 1.05 }
          : { type: 'hurt', duration: 0.24 },
      });
      if (hit.blockedBySultan) continue;
      const postState: string = target.state;
      if (hit.defeated || postState === 'knockdown' || postState === 'downed') {
        knockedDownEnemy = true;
      }
      if (isSuraPassive && hit.finalDamage > 0) {
        suraPassiveDealt += hit.finalDamage;
      }

      if (isFinisher) {
        this.hitStop = Math.max(this.hitStop, 0.045);
        this.shake = Math.max(this.shake, isSpecial || isSuraPassive ? 14 : 8);
        if (crit || isSuraPassive) this.emitSound('crit');
      } else {
        this.shake = Math.max(this.shake, 4);
      }

      this.sparks.push({
        x: (attacker.x + target.x) / 2,
        y: target.z - 90 - target.y,
        radius: 12,
        maxRadius: isSpecial || isSuraPassive ? 95 : crit ? 65 : 44,
        life: 0.22,
        maxLife: 0.22,
        color: isSuraPassive ? '#ff2e63' : isSpecial ? '#ffda82' : crit ? '#ff8b42' : '#fff8e5',
      });
      if (!hit.blockedByRagaAbadi && !hit.defeated && (crit || isSpecial || attacker.isBoss)) {
        this.spawnText(
          target.x,
          target.z - 145 - target.y,
          isSuraPassive ? `🩸 -${hit.finalDamage}!` : crit ? `-${hit.finalDamage}!` : `-${hit.finalDamage}`,
          isSuraPassive ? '#ff5e8a' : crit ? '#ffda82' : '#ffffff',
          isSuraPassive || crit ? 28 : 24,
        );
      }
    }

    if (hitEnemy && attacker.role === 'sura' && attacker.isBoss && !isSpecial) {
      if (isSuraPassive) {
        attacker.passiveHitCount = 0;
        if (suraPassiveDealt > 0) {
          const restored = this.heal(attacker, Math.round(suraPassiveDealt * 0.75), 'red');
          if (restored > 0) {
            this.spawnText(attacker.x, attacker.z - 175, `+${restored} HP`, '#ff4d6d', 26);
          }
        }
      } else {
        attacker.passiveHitCount += 1;
      }
    }

    // Check hits on enemy Base Objective (Triggers Camera Focus #4 Gate Hit / #5 Rice Hit!)
    const enemyBase = attacker.team === 'joko' ? this.gateBase : this.riceBase;
    if (!rival && enemyBase.hp > 0 && Math.abs(enemyBase.x - attacker.x) <= 165) {
      landed = true;
      const baseDmg = Math.round(attacker.atk * (isSpecial ? 2.2 : 1.15));
      enemyBase.hp = Math.max(0, enemyBase.hp - baseDmg);
      enemyBase.hitFlash = 0.16;
      this.shake = Math.max(this.shake, 7);
      this.emitSound('baseHit');
      this.sparks.push({
        x: enemyBase.x,
        y: enemyBase.z - 95,
        radius: 16,
        maxRadius: 85,
        life: 0.25,
        maxLife: 0.25,
        color: '#ffda82',
      });
      this.spawnText(enemyBase.x, enemyBase.z - 170, `-${baseDmg}`, '#ff9494', 34);
      this.requestCameraFocus({
        reason: enemyBase.team === 'joko' ? 'rice_hit' : 'gate_hit',
        priority: 5,
        duration: 2.0,
        banner:
          enemyBase.team === 'joko'
            ? '⚠️ GUDANG BERAS DISERANG PREMAN!'
            : '⚔️ GERBANG PASAR DIGEMPUR!',
        worldX: enemyBase.x,
      });
    }

    if (landed) {
      attacker.comboStep = (attacker.comboStep + 1) % 3;
      attacker.mp = Math.min(attacker.maxMp, attacker.mp + 14);
      attacker.clashHits += 1;

      // Step back after knocking down/defeating an enemy (never camp wake-up!) OR after 3-4 clash hits
      const clashExhausted = !rival && attacker.clashHits >= (attacker.isBoss ? 4 : 3);
      if (!attacker.sultanTimer && (knockedDownEnemy || clashExhausted)) {
        attacker.clashHits = 0;
        if (!rival) {
          attacker.lastTargetId = attacker.targetId;
          attacker.targetId = undefined;
          attacker.targetLockTimer = 0;
          attacker.preferredZ = Z_LANES[Math.floor(this.rand() * Z_LANES.length)];
        }
        attacker.disengageTimer = knockedDownEnemy ? 0.85 : 0.72;
        attacker.breatherTimer = knockedDownEnemy ? 0.55 : 0.65;
      }

      // Reduce held melee weapon durability on hit (classic LF2 weapon breaking!)
      if (attacker.heldItem && !ITEM_SPECS[attacker.heldItem.kind].throwable) {
        attacker.heldItem.durability -= 1;
        if (attacker.heldItem.durability <= 0) {
          this.spawnText(attacker.x, attacker.z - 175, '💥 SENJATA PATAH!', '#ff9494', 24);
          attacker.heldItem = undefined;
        }
      }
    }
  }

  getTopViewers(limit = 3): Fighter[] {
    return this.fighters
      .filter(f => f.isViewer && f.kills > 0)
      .sort((a, b) => b.kills - a.kills)
      .slice(0, limit);
  }
}
