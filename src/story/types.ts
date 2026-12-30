export type CareerTrack =
  | 'petani'
  | 'pengusaha'
  | 'pejabat'
  | 'presiden'
  | 'tangan_besi'
  | 'chaotic';

export type LocationId =
  | 'solo_sawah'
  | 'sawah_garap'
  | 'sawah_senja'
  | 'kampung_tetangga'
  | 'pasar_solo'
  | 'gudang_gabah'
  | 'sekolah_desa'
  | 'kantor_pemda'
  | 'ruang_slamet'
  | 'ruang_pelantikan'
  | 'studio_debat'
  | 'kota_bisnis'
  | 'ruang_vip_hotel'
  | 'kantor_panggilan'
  | 'kantor_kpk'
  | 'posko_warga'
  | 'dunia_maya'
  | 'alun_alun_demo'
  | 'gedung_parlemen'
  | 'ruang_sidang_dpr'
  | 'ruang_ktt_global'
  | 'istana_merdeka';

export type TimeOfDay = 'pagi' | 'senja' | 'malam' | 'hujan';

export type NpcId =
  | 'laras'   // Tokoh utama cewek / calon istri Joko (tidak pernah berkhianat!)
  | 'darmo'   // Sahabat lama / calon pengkhianat
  | 'hendra'  // Tengkulak & oligarki Jakarta
  | 'sari'    // Jurnalis investigasi Solo
  | 'retno'   // Ketua partai senior
  | 'ratih'   // Pendamping warga
  | 'karto'   // Sesepuh desa & Oyen (kucing oren)
  | 'jago'    // Bang Sura — Preman Pasar Solo
  | 'slamet'  // Pak Slamet — PNS Korup
  | 'darmi'   // Bu Darmi — Tetangga Joko di Solo
  | 'dika'    // Dika — Anak Sekolah penerima hadiah/beasiswa
  | 'raka'    // Raka — Mahasiswa / Ketua BEM (bisa demo atau mendukung!)
  | 'netizen' // Netizen +62 — opini publik & viralitas
  | 'trump'   // Presiden AS — perang tarif ekspor
  | 'xi'      // Presiden Tiongkok — mega-infrastruktur & pinjaman
  | 'putin';  // Presiden Rusia — barter pupuk & gandum global

export type NpcStatus =
  | 'ally'
  | 'married'
  | 'neutral'
  | 'suspicious'
  | 'scheming'
  | 'rival'
  | 'betrayed'
  | 'arrested'
  | 'deceased';

export type CutsceneId =
  | 'cs01_laras_senja'
  | 'cs02_betrayal_darmo'
  | 'cs03_preman_pasar'
  | 'cs03b_luka_joko'
  | 'cs04_nikah_laras'
  | 'cs05_hadiah_dika'
  | 'cs06_deal_hendra'
  | 'cs07_tragedi_laras'
  | 'cs07b_laras_selamat'
  | 'cs08_joko_bangkit'
  | 'cs08b_sumpah_rakyat'
  | 'cs09_skandal_kpk'
  | 'cs10_debat_nasional'
  | 'cs11_kudeta_malam'
  | 'cs12_ending_epic'
  | 'cs13_demo_mahasiswa'
  | 'cs14_sidang_dpr'
  | 'cs15_penyidik_kpk'
  | 'cs16_warga_nonton_tv'
  | 'cs17_diplomasi_global'
  | 'cs18_pelantikan'
  | 'cs19_retno'
  | 'cs20_warga_tertekan'
  | 'cs21_gudang'
  | 'cs22_netizen'
  | 'cs23_ratih'
  | 'cs24_debat'
  | 'cs25_rapat_kios'
  | 'cs26_keluarga_saksi'
  | 'cs27_dua_tawaran'
  | 'cs15b_buku_kas';

export type HeroPose = 'idle' | 'walk' | 'cheer' | 'shock' | 'angry' | 'hurt' | 'fallen'
  | 'plant' | 'harvest' | 'blush' | 'phone' | 'document' | 'diplomacy' | 'concerned';

export type ActorSpriteId =
  | NpcId
  | 'karto_solo'
  | 'mpus'
  | 'mpus_happy'
  | 'mpus_sneak'
  | 'mpus_lean'
  | 'darmi_kentongan'
  | 'slamet_shock'
  | 'karung_beras'
  | 'mahasiswa_flag'
  | 'preman_siluet'
  | 'laras_blush'
  | 'laras_happy'
  | 'laras_worried'
  | 'laras_listen'
  | 'jago_attack'
  | 'preman_1'
  | 'preman_2'
  | 'warga_1'
  | 'warga_2'
  | 'warga_3'
  | 'anak_sekolah_1'
  | 'anak_sekolah_2'
  | 'mahasiswa_1'
  | 'mahasiswa_2'
  | 'penyidik'
  | 'politisi'
  | 'pengawal';

export interface SceneActor {
  spriteId: ActorSpriteId;
  /** Logical NPC ID for matching active speaker highlight/bounce */
  npcId?: NpcId | 'penyidik' | 'mpus';
  /** Horizontal X inside 1080-wide canvas (safe stage 120..960) */
  x: number;
  depth: 'back' | 'mid' | 'front';
  facing?: 'left' | 'right';
  scale?: number;
  bobOffset?: number;
  enterFrom?: 'left' | 'right';
}

export interface TransitionInterlude {
  chapterTag: string;
  locationLabel: string;
  narration: string;
}

export interface DonorEntry {
  username: string;
  coins: number;
}

export interface CoreStats {
  uang: number;   // 0..100
  rakyat: number; // 0..100
  kuasa: number;  // 0..100
  chaos: number;  // 0..100
}

export interface NpcState {
  id: NpcId;
  name: string;
  role: string;
  canBetray: boolean;
  trust: number; // -100..+100
  status: NpcStatus;
  lastActionNote: string;
}

export interface HiddenFlags {
  hendraDebt: number;
  dirtyDeals: number;
  viralFame: number;
  savedVillage: boolean;
  adoptedCat: boolean;
  larasAlive: boolean;
  larasMarried: boolean;
  vengeanceMode: boolean; // True jika Laras tewas oleh preman -> Joko Gila / Tangan Besi!
  helpedDika: boolean;
  premanAllied: boolean;
  bupatiElected?: boolean;
  presidentInaugurated?: boolean;
  giftPatronName?: string;
}

export type KeyObjectId =
  | 'selendang_laras'    // Selendang Batik Laras (Emotional Anchor & penyelamat akal sehat)
  | 'buku_bapak'         // Buku Catatan Almarhum Bapak (Kunci Twist Dalang Utama)
  | 'sertifikat_sawah'   // Sertifikat Sawah Pusaka Solo (Bisa dicuri Darmo / direbut kembali!)
  | 'kalung_mpus'        // Kalung Lonceng Oyen (Pemicu jalur Chaotic & Wali Kota Kucing)
  | 'flashdisk_bukti'    // Flashdisk Rekaman Suap Pak Slamet & Pak Hendra (Kebal KPK!)
  | 'kunci_sepeda_dika'  // Foto/Kunci Sepeda Dika (Bumerang video viral pembela Joko)
  | 'lencana_jago'       // Lencana Geng Bang Sura (Perisai nyawa Laras di Malam Teror!)
  | 'pin_garuda';        // Pin Garuda Istana (Simbol puncak kekuasaan & diplomasi dunia)

export interface KeyObjectMeta {
  id: KeyObjectId;
  shortName: string;
  fullName: string;
  accentColor: string;
}

export const KEY_OBJECTS: Record<KeyObjectId, KeyObjectMeta> = {
  selendang_laras: { id: 'selendang_laras', shortName: 'Selendang', fullName: 'Selendang Batik Laras', accentColor: '#f43f5e' },
  buku_bapak: { id: 'buku_bapak', shortName: 'Buku Bapak', fullName: 'Buku Catatan Almarhum Bapak', accentColor: '#f59e0b' },
  sertifikat_sawah: { id: 'sertifikat_sawah', shortName: 'Sertifikat', fullName: 'Sertifikat Sawah Pusaka Solo', accentColor: '#10b981' },
  kalung_mpus: { id: 'kalung_mpus', shortName: 'Kalung Oyen', fullName: 'Kalung Lonceng Oyen', accentColor: '#eab308' },
  flashdisk_bukti: { id: 'flashdisk_bukti', shortName: 'Flashdisk', fullName: 'Flashdisk Rekaman Suap KPK', accentColor: '#38bdf8' },
  kunci_sepeda_dika: { id: 'kunci_sepeda_dika', shortName: 'Foto Dika', fullName: 'Foto Sepeda Juara Dika', accentColor: '#a855f7' },
  lencana_jago: { id: 'lencana_jago', shortName: 'Lencana', fullName: 'Lencana Persaudaraan Bang Sura', accentColor: '#f97316' },
  pin_garuda: { id: 'pin_garuda', shortName: 'Pin Garuda', fullName: 'Pin Garuda Istana Merdeka', accentColor: '#ffd166' },
};

export interface GameStoryState {
  section: number; // 1..36
  maxSections: number; // 36
  act: 1 | 2 | 3 | 4 | 5 | 6;
  career: CareerTrack;
  location: LocationId;
  timeOfDay: TimeOfDay;
  stats: CoreStats;
  flags: HiddenFlags;
  inventory: KeyObjectId[];
  npcs: Record<NpcId, NpcState>;
  history: string[];
  queuedCards: Array<{ triggerAtSection: number; cardId: string }>;
  unlockedEndings: string[];
}

export interface NpcReactionDelta {
  npcId: NpcId;
  trustDelta?: number;
  newStatus?: NpcStatus;
  note: string;
}

export interface StoryChoice {
  label: string;
  shortTag: string;
  statDelta: Partial<CoreStats>;
  flagDelta?: Partial<{
    hendraDebt: number;
    dirtyDeals: number;
    viralFame: number;
    savedVillage: boolean;
    adoptedCat: boolean;
    larasAlive: boolean;
    larasMarried: boolean;
    vengeanceMode: boolean;
    helpedDika: boolean;
    premanAllied: boolean;
  }>;
  setCareer?: CareerTrack;
  setLocation?: LocationId;
  setTimeOfDay?: TimeOfDay;
  addObjects?: KeyObjectId[];
  removeObjects?: KeyObjectId[];
  npcReactions?: NpcReactionDelta[];
  scheduleCard?: {
    inSections: number;
    cardId: string;
  };
  triggerCutscene?: {
    cutsceneId: CutsceneId;
    title: string;
    speaker: string;
    speakerId?: DialogueBeat['speakerId'];
    dialogue: string;
    requiresLarasAlive?: boolean;
    requiresCareer?: CareerTrack;
  };
  outcomeText: string;
  heroPoseAfter: HeroPose;
  /** Optional second cutscene played immediately after the primary cutscene (e.g. TV broadcast reaction!) */
  followUpCutscene?: {
    cutsceneId: CutsceneId;
    title: string;
    speaker: string;
    dialogue: string;
  };
}

export interface DialogueBeat {
  speakerId: NpcId | 'joko' | 'narrator';
  speakerName: string;
  speakerRole: string;
  line: string;
  heroPose?: HeroPose;
  /** Optional expression sprite override for the main NPC during this beat */
  npcExpression?: ActorSpriteId;
  /** True for secret behind-the-scenes whispers from another NPC (e.g. "Dari balik tiang listrik...") */
  isWhisper?: boolean;
  /** Optional override duration in seconds (auto-calculated from length if omitted) */
  durationSec?: number;
  /** An unnamed speaker can be heard before Joko learns their identity. */
  hideIdentity?: boolean;
  revealItems?: KeyObjectId[];
  inauguratesPresident?: boolean;
  stage?: {
    location?: LocationId;
    timeOfDay?: TimeOfDay;
    cast?: SceneActor[];
    showHero?: boolean;
    illustration?: CutsceneId;
  };
}

export interface CardDialogueScript {
  intro: DialogueBeat[];
  afterLeft: DialogueBeat[];
  afterRight: DialogueBeat[];
}

export interface StoryCard {
  id: string;
  act: 1 | 2 | 3 | 4 | 5 | 6;
  minSection?: number;
  maxSection?: number;
  /** A callback encounter unlocked by an earlier choice, outside the main section's vote. */
  scheduledOnly?: boolean;
  careers?: CareerTrack[];
  condition?: (state: GameStoryState) => boolean;
  priority?: number;
  speakerId: NpcId | 'joko' | 'narrator';
  speakerName: string;
  speakerRole: string;
  location: LocationId;
  timeOfDay: TimeOfDay;
  /** Optional dark narrative interlude shown BEFORE this scene when bridging locations/acts */
  transition?: TransitionInterlude;
  /** Optional multi-character cast rendered on stage for this scene */
  sceneCast?: SceneActor[];
  isPlotTwist?: boolean;
  isChaotic?: boolean;
  prompt: string;
  leftChoice: StoryChoice;  // Chat ketik "1"
  rightChoice: StoryChoice; // Chat ketik "2"
}

export interface EndingDefinition {
  id: string;
  number: number; // 1..36
  category: 'cinta' | 'politik' | 'bisnis' | 'solo_npc' | 'tragedi' | 'chaotic' | 'rahasia';
  title: string;
  subtitle: string;
  epilogue: string;
  cutsceneId: CutsceneId;
  rarity: 'common' | 'rare' | 'epic' | 'secret';
  closing: string;
}
