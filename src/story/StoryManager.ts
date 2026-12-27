import { STORY_DECK } from './deck';
import { CARD_DIALOGUES } from './dialogues';
import { ENDINGS, resolveEnding } from './endings';
import {
  CARD_TRANSITIONS,
  CHARACTER_SPOTLIGHTS,
  getFallbackTransition,
  type CharacterSpotlightBio,
} from './characterBios';
import type {
  CoreStats,
  CutsceneId,
  DialogueBeat,
  DonorEntry,
  EndingDefinition,
  GameStoryState,
  LocationId,
  NpcId,
  NpcState,
  StoryCard,
  StoryChoice,
  TransitionInterlude,
} from './types';

export type GamePhase =
  | 'title'
  | 'transition'
  | 'char_intro'
  | 'scene_intro'
  | 'voting'
  | 'outcome'
  | 'scene_aftermath'
  | 'cutscene'
  | 'chapter_recap'
  | 'ending';

export type CinemaMode = 'none' | 'golden' | 'golden_short';

interface CinemaSceneStep {
  cardId: string;
  choice: 'left' | 'right';
  introIndices: number[];
  afterIndices: number[];
  forceCareerBefore?: GameStoryState['career'];
  statBoost?: Partial<CoreStats>;
  addObjectsBefore?: GameStoryState['inventory'];
}

const GOLDEN_SHORT_SCRIPT: CinemaSceneStep[] = [
  {
    cardId: 'act1_s1_warisan_bapak',
    choice: 'left',
    introIndices: [0, 1, 2, 4],
    afterIndices: [0, 1],
    statBoost: { uang: 10, rakyat: 8, kuasa: 5 },
  },
  {
    cardId: 'act1_s3_laras_senja',
    choice: 'left',
    introIndices: [0, 1, 3],
    afterIndices: [0, 1],
    statBoost: { uang: 8, rakyat: 10, kuasa: 8 },
  },
  {
    cardId: 'act2_s9_konfrontasi_pasar',
    choice: 'left',
    introIndices: [0, 1, 2],
    afterIndices: [0, 1],
    statBoost: { uang: 12, rakyat: 8, kuasa: 12 },
  },
  {
    cardId: 'act2_s12_nikah_laras',
    choice: 'left',
    forceCareerBefore: 'pejabat',
    introIndices: [0, 1, 3],
    afterIndices: [0],
    statBoost: { uang: 14, rakyat: 10, kuasa: 14 },
  },
  {
    cardId: 'act3_s14_dika_sepeda_panggung',
    choice: 'left',
    introIndices: [0, 1, 3],
    afterIndices: [0, 1],
    statBoost: { uang: 16, rakyat: 8, kuasa: 10 },
  },
  {
    cardId: 'act3_s15_raka_mahasiswa',
    choice: 'left',
    introIndices: [0, 1, 3],
    afterIndices: [0, 1],
    statBoost: { uang: 8, rakyat: 10, kuasa: 10 },
  },
  {
    cardId: 'act3_s18_deal_gelap_vip',
    choice: 'right',
    introIndices: [0, 1, 2],
    afterIndices: [0, 1],
    addObjectsBefore: ['flashdisk_bukti'],
    statBoost: { uang: 14, rakyat: 8, kuasa: 12 },
  },
  {
    cardId: 'act4_s22_reaksi_bangkit',
    choice: 'left',
    introIndices: [1, 2, 3],
    afterIndices: [0, 1],
    statBoost: { uang: 12, rakyat: 10, kuasa: 10 },
  },
  {
    cardId: 'act5_s25_skandal_kpk_sari',
    choice: 'left',
    introIndices: [0, 1, 3],
    afterIndices: [0, 1],
    statBoost: { uang: 14, rakyat: 8, kuasa: 10 },
  },
  {
    cardId: 'act5_s30_debat_nasional',
    choice: 'left',
    forceCareerBefore: 'presiden',
    introIndices: [0, 1, 3],
    afterIndices: [0, 1],
    addObjectsBefore: ['pin_garuda'],
    statBoost: { uang: 12, rakyat: 10, kuasa: 14 },
  },
  {
    cardId: 'act6_s31_trump_tarif_200',
    choice: 'right',
    introIndices: [0, 1, 2],
    afterIndices: [0, 1],
    statBoost: { uang: 12, rakyat: 8, kuasa: 10 },
  },
  {
    cardId: 'act6_s33_kudeta_tengah_malam',
    choice: 'left',
    introIndices: [0, 1, 2],
    afterIndices: [0, 1],
    statBoost: { uang: 10, rakyat: 10, kuasa: 10 },
  },
  {
    cardId: 'act6_s36_keputusan_final',
    choice: 'left',
    introIndices: [0, 1, 2],
    afterIndices: [0, 1],
    statBoost: { uang: 10, rakyat: 10, kuasa: 10 },
  },
];

const GOLDEN_FULL_CHOICES: Record<string, 'left' | 'right'> = {
  act1_s1_warisan_bapak: 'left',
  act1_s2_bu_darmi_beras: 'left',
  act1_s3_laras_senja: 'left',
  act1_s4_preman_pasar: 'left',
  act1_s5_hendra_modal: 'right',
  act1_s6_dilema_darmo_klimaks: 'right',
  act2_s7_pak_slamet_pns: 'right',
  act2_s8_bang_jago_terluka: 'left',
  act2_s9_konfrontasi_pasar: 'left',
  act2_s10_dika_sekolah: 'left',
  act2_s11_persimpangan_karir: 'right',
  act2_s12_nikah_laras: 'left',
  act3_s13_netizen_viral: 'right',
  act3_s14_dika_sepeda_panggung: 'left',
  act3_s15_raka_mahasiswa: 'left',
  act3_s16_karto_kripto_gabah: 'right',
  act3_s17_darmi_lupa_daratan: 'left',
  act3_s18_deal_gelap_vip: 'right',
  act4_s19_twist_catatan_bapak: 'left',
  act4_s20_pengkhianatan_darmo_atau_slamet: 'right',
  act4_s21_malam_teror_laras: 'left',
  act4_s22_reaksi_bangkit: 'left',
  act4_s23_serangan_buzzer: 'left',
  act4_s24_kucing_viral_chaotic: 'right',
  act5_s25_skandal_kpk_sari: 'left',
  act5_s26_demo_mahasiswa_raka: 'left',
  act5_s27_boomerang_dika_atau_darmi: 'left',
  act5_s28_tawaran_capres_atau_konglomerat: 'left',
  act5_s29_kontak_global_awal: 'left',
  act5_s30_debat_nasional: 'left',
  act6_s31_trump_tarif_200: 'right',
  act6_s32_putin_barter_pupuk: 'left',
  act6_s33_kudeta_tengah_malam: 'left',
  act6_s34_pengampunan_darmo: 'left',
  act6_s35_pilihan_hati_laras: 'right',
  act6_s36_keputusan_final: 'left',
  boomerang_bu_darmi_tv: 'left',
  boomerang_dika_viral_rescue: 'left',
};

export interface VoteTally {
  leftPoints: number;
  rightPoints: number;
  leftVoters: number;
  rightVoters: number;
  timeRemainingSec: number;
  voteDurationSec: number;
}

export interface ActiveCutscene {
  cutsceneId: CutsceneId;
  title: string;
  speaker: string;
  dialogue: string;
}

export interface NpcToast {
  id: number;
  text: string;
  life: number;
  maxLife: number;
}

const STORAGE_KEY_ENDINGS = 'joko_solo_unlocked_endings_v1';

function clampStat(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function createInitialNpcs(): Record<NpcId, NpcState> {
  return {
    laras: { id: 'laras', name: 'Laras', role: 'Calon Istri Joko', canBetray: false, trust: 50, status: 'ally', lastActionNote: 'Menemani Joko dari awal.' },
    darmo: { id: 'darmo', name: 'Kang Darmo', role: 'Sahabat Lama', canBetray: true, trust: 35, status: 'ally', lastActionNote: 'Menunggu hasil panen bersama.' },
    hendra: { id: 'hendra', name: 'Pak Hendra', role: 'Tengkulak & Oligarki', canBetray: true, trust: 0, status: 'neutral', lastActionNote: 'Mengamati Sawah Pusaka Solo.' },
    sari: { id: 'sari', name: 'Mbak Sari', role: 'Jurnalis Investigasi', canBetray: true, trust: 15, status: 'neutral', lastActionNote: 'Meliput isu pangan di Solo.' },
    retno: { id: 'retno', name: 'Bu Retno', role: 'Ketua Partai Senior', canBetray: true, trust: 0, status: 'neutral', lastActionNote: 'Memantau tokoh viral baru.' },
    karto: { id: 'karto', name: 'Mbah Karto & Si Mpus', role: 'Sesepuh Desa', canBetray: false, trust: 30, status: 'ally', lastActionNote: 'Menjaga lumbung tua desa.' },
    jago: { id: 'jago', name: 'Bang Jago', role: 'Preman Pasar Solo', canBetray: true, trust: -10, status: 'neutral', lastActionNote: 'Menguasai area Pasar Solo.' },
    slamet: { id: 'slamet', name: 'Pak Slamet', role: 'PNS Korup Pemda', canBetray: true, trust: 0, status: 'neutral', lastActionNote: 'Mengurus izin di Pemda.' },
    darmi: { id: 'darmi', name: 'Bu Darmi', role: 'Tetangga Solo', canBetray: true, trust: 20, status: 'ally', lastActionNote: 'Ratu info satu kampung.' },
    dika: { id: 'dika', name: 'Dika', role: 'Anak Sekolah Desa', canBetray: false, trust: 25, status: 'ally', lastActionNote: 'Rajin belajar di sekolah desa.' },
    raka: { id: 'raka', name: 'Raka (Ketua BEM)', role: 'Aktivis Mahasiswa', canBetray: true, trust: 10, status: 'neutral', lastActionNote: 'Aktif berdiskusi di kampus.' },
    netizen: { id: 'netizen', name: 'Netizen +62', role: 'Warganet Viral', canBetray: true, trust: 10, status: 'neutral', lastActionNote: 'Selalu siap meramaikan FYP.' },
    trump: { id: 'trump', name: 'Presiden Trump', role: 'Presiden AS', canBetray: true, trust: 0, status: 'neutral', lastActionNote: 'Mengawasi neraca dagang global.' },
    xi: { id: 'xi', name: 'Presiden Xi', role: 'Presiden Tiongkok', canBetray: true, trust: 0, status: 'neutral', lastActionNote: 'Mencari mitra infrastruktur Asia.' },
    putin: { id: 'putin', name: 'Presiden Putin', role: 'Presiden Rusia', canBetray: true, trust: 0, status: 'neutral', lastActionNote: 'Menawarkan pasokan pupuk global.' },
  };
}

function loadUnlockedEndings(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_ENDINGS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveUnlockedEndings(ids: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_ENDINGS, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export interface StoryCallbacks {
  onPhaseChange?: (phase: GamePhase) => void;
  onCardChanged?: (card: StoryCard) => void;
  onDialogueBeat?: (beat: DialogueBeat, index: number, total: number) => void;
  onVoteUpdated?: (side: 'left' | 'right', pointsAdded: number, user: string, isGift: boolean, giftName?: string) => void;
  onChoiceResolved?: (side: 'left' | 'right', choice: StoryChoice) => void;
  onNpcToast?: (note: string) => void;
  onEndingReached?: (ending: EndingDefinition) => void;
}

export class StoryManager {
  public state: GameStoryState;
  public phase: GamePhase = 'scene_intro';
  public currentCard: StoryCard;
  public lastOutcomeText = '';
  public lastWinningSide: 'left' | 'right' = 'left';
  public activeCutscene: ActiveCutscene | null = null;
  public activeTransition: TransitionInterlude | null = null;
  public activeCharIntro: CharacterSpotlightBio | null = null;
  public activeEnding: EndingDefinition | null = null;
  public recapTitle = '';
  public recapLines: string[] = [];

  public activeDialogueQueue: DialogueBeat[] = [];
  public dialogueIndex = 0;
  public currentDialogueBeat: DialogueBeat | null = null;

  public vote: VoteTally = {
    leftPoints: 0,
    rightPoints: 0,
    leftVoters: 0,
    rightVoters: 0,
    timeRemainingSec: 15,
    voteDurationSec: 15,
  };

  public phaseTimerSec = 0;
  public likeMeter = 0; // 0..50 -> every 50 likes grants +2 Rakyat!
  public cinemaMode: CinemaMode = 'none';
  public cinemaStepIndex = 0;
  public topDonors: DonorEntry[] = [];

  private readonly callbacks: StoryCallbacks;
  private readonly userLastSide = new Map<string, 'left' | 'right'>();
  private readonly sectionChatVote = new Map<string, 'left' | 'right'>();
  private readonly giftStreakCount = new Map<string, number>();
  private readonly donorTotals = new Map<string, number>();
  private readonly introducedNpcs = new Set<NpcId>();
  private previousLocation: LocationId | null = null;
  private pendingCutscenes: ActiveCutscene[] = [];
  private pendingRecapAct: number | null = null;

  constructor(callbacks: StoryCallbacks = {}, cinemaMode: CinemaMode = 'none') {
    this.callbacks = callbacks;
    this.cinemaMode = cinemaMode;
    this.state = this.createFreshState();
    this.currentCard = this.pickNextCard();
    if (this.cinemaMode !== 'none') {
      this.startCinemaTitleCard();
    } else {
      this.enterCardWithTransitionAndIntro(true);
    }
  }

  private createFreshState(): GameStoryState {
    return {
      section: 1,
      maxSections: 36,
      act: 1,
      career: 'petani',
      location: 'solo_sawah',
      timeOfDay: 'pagi',
      stats: { uang: 45, rakyat: 55, kuasa: 20, chaos: 15 },
      flags: {
        hendraDebt: 0,
        dirtyDeals: 0,
        viralFame: 0,
        savedVillage: false,
        adoptedCat: false,
        larasAlive: true,
        larasMarried: false,
        vengeanceMode: false,
        helpedDika: false,
        premanAllied: false,
      },
      npcs: createInitialNpcs(),
      inventory: ['buku_bapak', 'sertifikat_sawah'],
      history: [],
      queuedCards: [],
      unlockedEndings: loadUnlockedEndings(),
    };
  }

  public resetRun(): void {
    this.state = this.createFreshState();
    this.activeCutscene = null;
    this.activeTransition = null;
    this.activeCharIntro = null;
    this.activeEnding = null;
    this.pendingCutscenes = [];
    this.pendingRecapAct = null;
    this.previousLocation = null;
    this.introducedNpcs.clear();
    this.likeMeter = 0;
    this.cinemaStepIndex = 0;
    this.sectionChatVote.clear();
    this.giftStreakCount.clear();
    this.currentCard = this.pickNextCard();
    if (this.cinemaMode !== 'none') {
      this.startCinemaTitleCard();
    } else {
      this.enterCardWithTransitionAndIntro(true);
    }
  }

  private startCinemaTitleCard(): void {
    this.phase = 'title';
    this.phaseTimerSec = 2.6;
    this.callbacks.onPhaseChange?.('title');
  }

  private beginCinemaStep(stepIdx: number): void {
    this.cinemaStepIndex = stepIdx;
    const step = GOLDEN_SHORT_SCRIPT[stepIdx];
    const found = STORY_DECK.find((c) => c.id === step.cardId) ?? STORY_DECK[0];
    this.currentCard = found;
    this.state.section = found.minSection ?? stepIdx + 1;
    this.state.act = found.act;
    this.state.location = found.location;
    this.state.timeOfDay = found.timeOfDay;
    if (step.forceCareerBefore) {
      this.state.career = step.forceCareerBefore;
    }
    if (step.addObjectsBefore) {
      for (const objId of step.addObjectsBefore) {
        if (!this.state.inventory.includes(objId)) {
          this.state.inventory.push(objId);
        }
      }
    }
    this.enterCardWithTransitionAndIntro(stepIdx === 0);
  }

  private enterCardWithTransitionAndIntro(isFirstScene = false): void {
    const card = this.currentCard;
    const locChanged = this.previousLocation !== null && this.previousLocation !== card.location;
    const customTransition = card.transition ?? CARD_TRANSITIONS[card.id];
    const shouldShowTransition = Boolean(customTransition) || (!isFirstScene && locChanged);
    this.previousLocation = card.location;

    if (shouldShowTransition) {
      this.activeTransition =
        customTransition ?? getFallbackTransition(card.act, card.location, card.location.replace(/_/g, ' ').toUpperCase());
      this.phase = 'transition';
      this.phaseTimerSec = this.cinemaMode === 'golden_short' ? 3.2 : 4.0;
      this.callbacks.onPhaseChange?.('transition');
      return;
    }
    this.checkCharacterSpotlightOrBeginIntro();
  }

  private checkCharacterSpotlightOrBeginIntro(): void {
    this.activeTransition = null;
    const speaker = this.currentCard.speakerId;
    if (
      speaker !== 'joko' &&
      speaker !== 'narrator' &&
      !this.introducedNpcs.has(speaker) &&
      CHARACTER_SPOTLIGHTS[speaker]
    ) {
      this.introducedNpcs.add(speaker);
      this.activeCharIntro = CHARACTER_SPOTLIGHTS[speaker];
      this.phase = 'char_intro';
      this.phaseTimerSec = this.cinemaMode === 'golden_short' ? 3.1 : 3.8;
      this.callbacks.onPhaseChange?.('char_intro');
      return;
    }
    this.beginIntroDialogue();
  }

  private computeBeatDuration(beat: DialogueBeat): number {
    if (this.cinemaMode === 'golden_short') {
      return Math.max(2.1, Math.min(3.4, 1.15 + beat.line.length * 0.017));
    }
    if (beat.durationSec) return beat.durationSec;
    return Math.max(3.2, Math.min(5.6, 1.8 + beat.line.length * 0.036));
  }

  private beginIntroDialogue(): void {
    const script = CARD_DIALOGUES[this.currentCard.id];
    let introBeats = script?.intro ?? [];
    if (this.cinemaMode === 'golden_short') {
      const step = GOLDEN_SHORT_SCRIPT[this.cinemaStepIndex];
      if (step && introBeats.length > 0) {
        introBeats = step.introIndices
          .map((idx) => introBeats[idx])
          .filter((b): b is DialogueBeat => Boolean(b));
      }
    }
    this.callbacks.onCardChanged?.(this.currentCard);
    if (introBeats.length === 0) {
      if (this.cinemaMode !== 'none') {
        this.applyCinemaChoiceSeamless();
      } else {
        this.startVotingPhase();
      }
      return;
    }
    this.activeDialogueQueue = introBeats;
    this.dialogueIndex = 0;
    this.phase = 'scene_intro';
    this.activateCurrentBeat();
    this.callbacks.onPhaseChange?.('scene_intro');
  }

  private beginAftermathDialogue(side: 'left' | 'right'): void {
    const script = CARD_DIALOGUES[this.currentCard.id];
    let beats = side === 'left' ? script?.afterLeft : script?.afterRight;
    if (this.cinemaMode === 'golden_short' && beats && beats.length > 0) {
      const step = GOLDEN_SHORT_SCRIPT[this.cinemaStepIndex];
      if (step) {
        beats = step.afterIndices
          .map((idx) => beats![idx])
          .filter((b): b is DialogueBeat => Boolean(b));
      }
    }
    if (!beats || beats.length === 0) {
      this.advanceAfterAftermath();
      return;
    }
    this.activeDialogueQueue = beats;
    this.dialogueIndex = 0;
    this.phase = 'scene_aftermath';
    this.activateCurrentBeat();
    this.callbacks.onPhaseChange?.('scene_aftermath');
  }

  private activateCurrentBeat(): void {
    const beat = this.activeDialogueQueue[this.dialogueIndex] ?? null;
    this.currentDialogueBeat = beat;
    if (beat) {
      this.phaseTimerSec = this.computeBeatDuration(beat);
      this.callbacks.onDialogueBeat?.(beat, this.dialogueIndex, this.activeDialogueQueue.length);
    }
  }

  private advanceDialogueBeat(): void {
    this.dialogueIndex += 1;
    if (this.dialogueIndex < this.activeDialogueQueue.length) {
      this.activateCurrentBeat();
      return;
    }
    this.currentDialogueBeat = null;
    this.activeDialogueQueue = [];
    if (this.phase === 'scene_intro') {
      if (this.cinemaMode !== 'none') {
        this.applyCinemaChoiceSeamless();
      } else {
        this.startVotingPhase();
      }
    } else if (this.phase === 'scene_aftermath') {
      this.advanceAfterAftermath();
    }
  }

  public setVoteDuration(seconds: number): void {
    this.vote.voteDurationSec = Math.max(5, Math.min(60, seconds));
    if (this.phase === 'voting') {
      this.vote.timeRemainingSec = Math.min(this.vote.timeRemainingSec, this.vote.voteDurationSec);
    }
  }

  /**
   * Chat voting: typing "1" or "2" gives +1 point (1 chat vote per user per section, switchable).
   */
  public registerChatVote(userId: string, username: string, rawComment: string): 'left' | 'right' | null {
    const trimmed = rawComment.trim().toLowerCase();
    let side: 'left' | 'right' | null = null;
    if (trimmed === '1' || trimmed.startsWith('1 ') || trimmed === 'kiri') {
      side = 'left';
    } else if (trimmed === '2' || trimmed.startsWith('2 ') || trimmed === 'kanan') {
      side = 'right';
    }
    if (!side) return null;

    this.userLastSide.set(userId, side);
    if (this.phase !== 'voting') return side;

    const prev = this.sectionChatVote.get(userId);
    if (prev === side) return side; // Already voted this side

    if (prev === 'left') {
      this.vote.leftPoints = Math.max(0, this.vote.leftPoints - 1);
      this.vote.leftVoters = Math.max(0, this.vote.leftVoters - 1);
    } else if (prev === 'right') {
      this.vote.rightPoints = Math.max(0, this.vote.rightPoints - 1);
      this.vote.rightVoters = Math.max(0, this.vote.rightVoters - 1);
    }

    this.sectionChatVote.set(userId, side);
    if (side === 'left') {
      this.vote.leftPoints += 1;
      this.vote.leftVoters += 1;
    } else {
      this.vote.rightPoints += 1;
      this.vote.rightVoters += 1;
    }

    this.callbacks.onVoteUpdated?.(side, 1, username, false);
    return side;
  }

  /**
   * Gift voting: 1 Coin = +1 Choice Point! (e.g. Rose = +1, Donut = +30, Galaxy = +1000!)
   * Tracks streak deltas cleanly so streak gifts never double-count.
   */
  public registerGiftPoints(
    userId: string,
    username: string,
    giftId: number,
    giftName: string,
    giftType: number,
    repeatCount: number,
    repeatEnd: boolean,
    diamondCount: number,
  ): { side: 'left' | 'right'; addedPoints: number } | null {
    const streakKey = `${userId}:${giftId}`;
    let deltaRepeat = repeatCount;

    if (giftType === 1) {
      const prevCount = this.giftStreakCount.get(streakKey) ?? 0;
      deltaRepeat = Math.max(0, repeatCount - prevCount);
      if (repeatEnd) {
        this.giftStreakCount.delete(streakKey);
      } else {
        this.giftStreakCount.set(streakKey, repeatCount);
      }
    }

    const coins = Math.max(1, diamondCount) * deltaRepeat;
    if (coins <= 0) return null;

    // Update Top 5 Donatur LIVE leaderboard
    const nextTotal = (this.donorTotals.get(username) ?? 0) + coins;
    this.donorTotals.set(username, nextTotal);
    this.topDonors = Array.from(this.donorTotals.entries())
      .map(([name, total]) => ({ username: name, coins: total }))
      .sort((a, b) => b.coins - a.coins)
      .slice(0, 5);

    // Track mega patron (>= 1000 coins like Galaxy) for Meta Ending #36!
    if (coins >= 500) {
      this.state.flags.giftPatronName = username;
    }

    // Decide which side gets the points:
    // 1. User's last chat vote ('1' or '2')
    // 2. Otherwise boost the current underdog side to maximize drama!
    const preferred = this.userLastSide.get(userId);
    const side: 'left' | 'right' =
      preferred ?? (this.vote.leftPoints <= this.vote.rightPoints ? 'left' : 'right');

    if (this.phase === 'voting') {
      if (side === 'left') {
        this.vote.leftPoints += coins;
      } else {
        this.vote.rightPoints += coins;
      }
    }

    this.callbacks.onVoteUpdated?.(side, coins, username, true, giftName);
    return { side, addedPoints: coins };
  }

  public registerLikes(likeCount: number): boolean {
    this.likeMeter += likeCount;
    if (this.likeMeter >= 50) {
      this.likeMeter -= 50;
      this.state.stats.rakyat = clampStat(this.state.stats.rakyat + 2);
      return true;
    }
    return false;
  }

  public update(dt: number): void {
    if (this.phase === 'title') {
      this.phaseTimerSec -= dt;
      if (this.phaseTimerSec <= 0) {
        if (this.cinemaMode === 'golden_short') {
          this.beginCinemaStep(0);
        } else {
          this.enterCardWithTransitionAndIntro(true);
        }
      }
    } else if (this.phase === 'transition') {
      this.phaseTimerSec -= dt;
      if (this.phaseTimerSec <= 0) {
        this.checkCharacterSpotlightOrBeginIntro();
      }
    } else if (this.phase === 'char_intro') {
      this.phaseTimerSec -= dt;
      if (this.phaseTimerSec <= 0) {
        this.activeCharIntro = null;
        this.beginIntroDialogue();
      }
    } else if (this.phase === 'scene_intro' || this.phase === 'scene_aftermath') {
      this.phaseTimerSec -= dt;
      if (this.phaseTimerSec <= 0) {
        this.advanceDialogueBeat();
      }
    } else if (this.phase === 'voting') {
      this.vote.timeRemainingSec = Math.max(0, this.vote.timeRemainingSec - dt);
      if (this.vote.timeRemainingSec <= 0) {
        this.resolveCurrentVote();
      }
    } else if (this.phase === 'outcome') {
      this.phaseTimerSec -= dt;
      if (this.phaseTimerSec <= 0) {
        this.advanceAfterOutcome();
      }
    } else if (this.phase === 'cutscene') {
      this.phaseTimerSec -= dt;
      if (this.phaseTimerSec <= 0) {
        this.advanceAfterCutscene();
      }
    } else if (this.phase === 'chapter_recap') {
      this.phaseTimerSec -= dt;
      if (this.phaseTimerSec <= 0) {
        this.proceedToNextSectionCard();
      }
    }
  }

  public forceResolveNow(forcedSide?: 'left' | 'right'): void {
    if (this.phase === 'title') {
      if (this.cinemaMode === 'golden_short') this.beginCinemaStep(0);
      else this.enterCardWithTransitionAndIntro(true);
    } else if (this.phase === 'transition') {
      this.checkCharacterSpotlightOrBeginIntro();
    } else if (this.phase === 'char_intro') {
      this.activeCharIntro = null;
      this.beginIntroDialogue();
    } else if (this.phase === 'scene_intro') {
      if (forcedSide) {
        this.currentDialogueBeat = null;
        this.activeDialogueQueue = [];
        this.startVotingPhase();
        this.resolveCurrentVote(forcedSide);
      } else {
        this.advanceDialogueBeat();
      }
    } else if (this.phase === 'voting') {
      this.resolveCurrentVote(forcedSide);
    } else if (this.phase === 'outcome') {
      this.advanceAfterOutcome();
    } else if (this.phase === 'scene_aftermath') {
      this.advanceDialogueBeat();
    } else if (this.phase === 'cutscene') {
      this.advanceAfterCutscene();
    } else if (this.phase === 'chapter_recap') {
      this.proceedToNextSectionCard();
    }
  }

  private applyCinemaChoiceSeamless(): void {
    let side: 'left' | 'right' = 'left';
    if (this.cinemaMode === 'golden_short') {
      const step = GOLDEN_SHORT_SCRIPT[this.cinemaStepIndex];
      side = step?.choice ?? 'left';
      if (step?.statBoost) {
        if (step.statBoost.uang) this.state.stats.uang = clampStat(this.state.stats.uang + step.statBoost.uang);
        if (step.statBoost.rakyat) this.state.stats.rakyat = clampStat(this.state.stats.rakyat + step.statBoost.rakyat);
        if (step.statBoost.kuasa) this.state.stats.kuasa = clampStat(this.state.stats.kuasa + step.statBoost.kuasa);
      }
    } else {
      side = GOLDEN_FULL_CHOICES[this.currentCard.id] ?? 'left';
    }
    this.resolveCurrentVote(side, true);
  }

  private resolveCurrentVote(forcedSide?: 'left' | 'right', skipOutcomeOverlay = false): void {
    let winner: 'left' | 'right';
    if (forcedSide) {
      winner = forcedSide;
    } else if (this.vote.leftPoints > this.vote.rightPoints) {
      winner = 'left';
    } else if (this.vote.rightPoints > this.vote.leftPoints) {
      winner = 'right';
    } else {
      winner = Math.random() < 0.5 ? 'left' : 'right';
    }

    const choice = winner === 'left' ? this.currentCard.leftChoice : this.currentCard.rightChoice;
    this.lastWinningSide = winner;
    this.lastOutcomeText = choice.outcomeText;

    // Record history
    this.state.history.push(`${this.currentCard.id}:${winner}`);
    if (this.currentCard.id === 'act6_s35_pilihan_hati_laras' && winner === 'left') {
      this.state.history.push('step_down_for_laras');
    }

    // Apply 4 Core Stat Deltas
    const sd = choice.statDelta;
    if (sd.uang) this.state.stats.uang = clampStat(this.state.stats.uang + sd.uang);
    if (sd.rakyat) this.state.stats.rakyat = clampStat(this.state.stats.rakyat + sd.rakyat);
    if (sd.kuasa) this.state.stats.kuasa = clampStat(this.state.stats.kuasa + sd.kuasa);
    if (sd.chaos) this.state.stats.chaos = clampStat(this.state.stats.chaos + sd.chaos);

    // Apply Hidden Flag Deltas
    const fd = choice.flagDelta;
    if (fd) {
      if (typeof fd.hendraDebt === 'number') this.state.flags.hendraDebt += fd.hendraDebt;
      if (typeof fd.dirtyDeals === 'number') this.state.flags.dirtyDeals += fd.dirtyDeals;
      if (typeof fd.viralFame === 'number') this.state.flags.viralFame += fd.viralFame;
      if (typeof fd.savedVillage === 'boolean') this.state.flags.savedVillage = fd.savedVillage;
      if (typeof fd.adoptedCat === 'boolean') this.state.flags.adoptedCat = fd.adoptedCat;
      if (typeof fd.larasAlive === 'boolean') this.state.flags.larasAlive = fd.larasAlive;
      if (typeof fd.larasMarried === 'boolean') this.state.flags.larasMarried = fd.larasMarried;
      if (typeof fd.vengeanceMode === 'boolean') this.state.flags.vengeanceMode = fd.vengeanceMode;
      if (typeof fd.helpedDika === 'boolean') this.state.flags.helpedDika = fd.helpedDika;
      if (typeof fd.premanAllied === 'boolean') this.state.flags.premanAllied = fd.premanAllied;
    }

    if (choice.setCareer) this.state.career = choice.setCareer;
    if (choice.setLocation) this.state.location = choice.setLocation;
    if (choice.setTimeOfDay) this.state.timeOfDay = choice.setTimeOfDay;

    // Add / Remove Key Objects (Benda Pusaka & Barang Bukti!)
    if (choice.addObjects) {
      for (const objId of choice.addObjects) {
        if (!this.state.inventory.includes(objId)) {
          this.state.inventory.push(objId);
        }
      }
    }
    if (choice.removeObjects) {
      this.state.inventory = this.state.inventory.filter(
        (id) => !choice.removeObjects?.includes(id),
      );
    }

    // Apply Dynamic NPC Autonomous Reactions!
    if (choice.npcReactions) {
      for (const rx of choice.npcReactions) {
        const npc = this.state.npcs[rx.npcId];
        if (!npc) continue;
        if (typeof rx.trustDelta === 'number') {
          npc.trust = Math.max(-100, Math.min(100, npc.trust + rx.trustDelta));
        }
        if (rx.newStatus) {
          npc.status = rx.newStatus;
        }
        npc.lastActionNote = rx.note;
        this.callbacks.onNpcToast?.(rx.note);
      }
    }

    // Schedule Future Boomerang Card!
    if (choice.scheduleCard) {
      this.state.queuedCards.push({
        triggerAtSection: this.state.section + choice.scheduleCard.inSections,
        cardId: choice.scheduleCard.cardId,
      });
    }

    this.pendingCutscenes = [];
    if (choice.triggerCutscene) {
      this.pendingCutscenes.push(choice.triggerCutscene);
    }
    if (choice.followUpCutscene) {
      this.pendingCutscenes.push(choice.followUpCutscene);
    }
    this.callbacks.onChoiceResolved?.(winner, choice);

    if (skipOutcomeOverlay) {
      this.beginAftermathDialogue(winner);
      return;
    }

    this.phase = 'outcome';
    this.phaseTimerSec = 2.6;
    this.callbacks.onPhaseChange?.('outcome');
  }

  private advanceAfterOutcome(): void {
    this.beginAftermathDialogue(this.lastWinningSide);
  }

  private advanceAfterAftermath(): void {
    if (this.pendingCutscenes.length > 0) {
      this.activeCutscene = this.pendingCutscenes.shift() ?? null;
      this.phase = 'cutscene';
      this.phaseTimerSec = this.cinemaMode === 'golden_short' ? 3.5 : 5.8;
      this.callbacks.onPhaseChange?.('cutscene');
      return;
    }
    this.advanceAfterCutscene();
  }

  private advanceAfterCutscene(): void {
    if (this.pendingCutscenes.length > 0) {
      this.activeCutscene = this.pendingCutscenes.shift() ?? null;
      this.phase = 'cutscene';
      this.phaseTimerSec = this.cinemaMode === 'golden_short' ? 3.5 : 5.8;
      this.callbacks.onPhaseChange?.('cutscene');
      return;
    }
    this.activeCutscene = null;

    if (this.cinemaMode === 'golden_short') {
      if (this.cinemaStepIndex + 1 >= GOLDEN_SHORT_SCRIPT.length) {
        this.state.career = 'presiden';
        this.state.flags.larasAlive = true;
        this.state.flags.helpedDika = true;
        this.state.flags.dirtyDeals = 0;
        this.state.stats.uang = Math.max(88, this.state.stats.uang);
        this.state.stats.rakyat = Math.max(98, this.state.stats.rakyat);
        this.state.stats.kuasa = Math.max(92, this.state.stats.kuasa);
        this.triggerEnding();
        return;
      }
      this.beginCinemaStep(this.cinemaStepIndex + 1);
      return;
    }

    // Check Early Catastrophic Collapse (only after Section 10 so runs always feel rich, or immediate if Section 36 reached!)
    const hitEarlyCollapse =
      this.state.section >= 12 &&
      (this.state.stats.uang <= 0 || this.state.stats.rakyat <= 0 || (this.state.stats.chaos >= 100 && this.state.location === 'solo_sawah'));

    if (this.state.section >= this.state.maxSections || hitEarlyCollapse) {
      this.triggerEnding();
      return;
    }

    // Check if finishing an Act (Section 6, 12, 18, 24, 30) -> show "Rekap Bab" for new TikTok LIVE viewers!
    const finishedAct =
      this.cinemaMode === 'none' &&
      this.state.section % 6 === 0 &&
      this.pendingRecapAct !== this.state.act;
    if (finishedAct) {
      this.pendingRecapAct = this.state.act;
      this.buildChapterRecap(this.state.act);
      this.phase = 'chapter_recap';
      this.phaseTimerSec = 4.5;
      this.callbacks.onPhaseChange?.('chapter_recap');
      return;
    }

    this.proceedToNextSectionCard();
  }

  private buildChapterRecap(completedAct: number): void {
    const careerNames: Record<GameStoryState['career'], string> = {
      petani: 'Petani Solo',
      pengusaha: 'Pengusaha Beras',
      pejabat: 'Pejabat / Bupati Solo',
      presiden: 'Calon / Presiden RI',
      tangan_besi: 'Joko Tangan Besi',
      chaotic: 'Tokoh Viral Nusantara',
    };
    const larasLine = !this.state.flags.larasAlive
      ? '💔 Laras: Gugur di malam badai (Mode Dendam Aktif!)'
      : this.state.flags.larasMarried
        ? '💍 Laras: Istri setia di sisi Joko'
        : '❤️ Laras: Setia menanti di Solo';

    this.recapTitle = `SELESAI BAB ${completedAct} / 6 — LANJUT BAB ${completedAct + 1}!`;
    this.recapLines = [
      `Status Joko: ${careerNames[this.state.career]}`,
      larasLine,
      `Kang Darmo: ${this.state.npcs.darmo.status.toUpperCase()} (${this.state.npcs.darmo.trust >= 0 ? '+' : ''}${this.state.npcs.darmo.trust})`,
      `Pak Hendra: ${this.state.npcs.hendra.status.toUpperCase()} • Mbak Sari: ${this.state.npcs.sari.status.toUpperCase()}`,
      `Penonton baru: Ketik "1" atau "2" (+1 poin) | 1 Koin Gift = +1 Poin!`,
    ];
  }

  private proceedToNextSectionCard(): void {
    this.state.section += 1;
    this.state.act = Math.min(6, Math.ceil(this.state.section / 6)) as 1 | 2 | 3 | 4 | 5 | 6;
    this.currentCard = this.pickNextCard();
    this.state.location = this.currentCard.location;
    this.state.timeOfDay = this.currentCard.timeOfDay;
    this.enterCardWithTransitionAndIntro(false);
  }

  private startVotingPhase(): void {
    this.phase = 'voting';
    this.sectionChatVote.clear();
    this.vote.leftPoints = 0;
    this.vote.rightPoints = 0;
    this.vote.leftVoters = 0;
    this.vote.rightVoters = 0;
    this.vote.timeRemainingSec = this.vote.voteDurationSec;
    this.callbacks.onPhaseChange?.('voting');
  }

  private pickNextCard(): StoryCard {
    const usedIds = new Set(this.state.history.map((h) => h.split(':')[0]));

    // 1. Check queued boomerang cards due at this section!
    const dueIndex = this.state.queuedCards.findIndex((q) => q.triggerAtSection <= this.state.section);
    if (dueIndex !== -1) {
      const [due] = this.state.queuedCards.splice(dueIndex, 1);
      const found = STORY_DECK.find((c) => c.id === due.cardId && !usedIds.has(c.id));
      if (found) return found;
    }

    // 2. Match exact section window first, then act pool
    const eligible = STORY_DECK.filter((card) => {
      if (usedIds.has(card.id)) return false;
      if (card.minSection !== undefined && this.state.section < card.minSection) return false;
      if (card.maxSection !== undefined && this.state.section > card.maxSection) return false;
      if (card.careers && !card.careers.includes(this.state.career)) return false;
      if (card.condition && !card.condition(this.state)) return false;
      return true;
    }).sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

    if (eligible.length > 0) return eligible[0];

    // 3. Graceful fallback: pick any unused card closest to current act
    const fallback = STORY_DECK.find((c) => !usedIds.has(c.id) && c.act === this.state.act)
      ?? STORY_DECK.find((c) => !usedIds.has(c.id))
      ?? STORY_DECK[0];
    return fallback;
  }

  private triggerEnding(): void {
    const ending = resolveEnding(this.state);
    this.activeEnding = ending;
    if (!this.state.unlockedEndings.includes(ending.id)) {
      this.state.unlockedEndings.push(ending.id);
      saveUnlockedEndings(this.state.unlockedEndings);
    }
    this.phase = 'ending';
    this.callbacks.onEndingReached?.(ending);
    this.callbacks.onPhaseChange?.('ending');
  }

  public getTotalEndingCount(): number {
    return ENDINGS.length;
  }

  public getStatHintKeys(delta: Partial<CoreStats>): Array<{ icon: string; key: keyof CoreStats; major: boolean }> {
    const map: Array<{ icon: string; key: keyof CoreStats }> = [
      { icon: '💰', key: 'uang' },
      { icon: '❤️', key: 'rakyat' },
      { icon: '🏛️', key: 'kuasa' },
      { icon: '⚡', key: 'chaos' },
    ];
    return map
      .filter((item) => typeof delta[item.key] === 'number' && delta[item.key] !== 0)
      .map((item) => ({ ...item, major: Math.abs(delta[item.key] ?? 0) >= 14 }));
  }
}
