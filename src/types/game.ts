export type AttackType = 'jab' | 'hook' | 'heavy' | 'uppercut';
export type AttackTarget = 'head' | 'body';
export type CameraMode = 'broadcast' | 'closeup' | 'shoulder';

export type ArenaId =
  | 'iron_garden'
  | 'old_school_gym'
  | 'tokyo_korakuen'
  | 'vegas_grand'
  | 'underground_warehouse'
  | 'rooftop_skyline'
  | 'beachfront_resort'
  | 'london_historic_hall'
  | 'mexico_plaza_open'
  | 'cyber_neon_dome';

export interface ArenaInfo {
  id: ArenaId;
  name: string;
  shortName: string;
  location: string;
  category: string;
  description: string;
  accentHex: string;
  previewColors: [string, string, string];
  backdropUrl: string;
}

export type HairStyle =
  | 'buzz_fade'
  | 'burst_fade'
  | 'two_block_mullet'
  | 'two_block_comma'
  | 'wolf_cut'
  | 'curly_two_block'
  | 'spiky_crop'
  | 'bald';

export type BeardStyle = 'none' | 'stubble' | 'goatee' | 'full';

export type FaceShapeId =
  | 'chiseled'
  | 'square_jaw'
  | 'oval_lean'
  | 'broad_power'
  | 'angular_hawk'
  | 'rugged'
  | 'athletic_round'
  | 'classic_sculpted';

export interface BoxerStats {
  power: number;
  speed: number;
  defense: number;
  footwork: number;
  stamina: number;
  chin: number;
}

export interface BoxerAppearance {
  skinColor: string;
  trunksColor: string;
  trunksTrimColor: string;
  trunksWaistbandColor?: string;
  trunksWaistbandPatch?: boolean;
  trunksLegEmblem?: string;
  trunksSideStripeWidth?: number;
  gloveColor: string;
  gloveTrimColor: string;
  gloveStyle?: 'standard' | 'laced';
  bootColor: string;
  bootStyle?: 'standard' | 'tall_laced';
  hairStyle: HairStyle;
  hairColor: string;
  beardStyle: BeardStyle;
  faceShape?: FaceShapeId;
  eyeColor?: string;
  hideNecklace?: boolean;
  heightScale: number;
  bulkScale: number;
  shoulderScale?: number;
}

export type WeightClassId =
  | 'flyweight'
  | 'super_flyweight'
  | 'bantamweight'
  | 'featherweight'
  | 'super_featherweight'
  | 'lightweight'
  | 'super_lightweight'
  | 'middleweight'
  | 'heavyweight';

export interface WeightClassInfo {
  id: WeightClassId;
  name: string;
  label: string;
  shortLabel: string;
  weightRange: string;
  description: string;
  accentHex: string;
  statFocus: string;
}

export interface FighterProfile {
  id: string;
  name: string;
  nickname: string;
  origin: string;
  styleLabel: string;
  postureStyle?: BoxingPostureId;
  weightClass: WeightClassId;
  stance: 'Orthodox' | 'Southpaw';
  heightDisplay: string;
  weightDisplay: string;
  reachDisplay: string;
  bio: string;
  baseStats: BoxerStats;
  appearance: BoxerAppearance;
  aiTendency?: AiTendency;
}

export interface AiTendency {
  aggression: number; // 0.3 - 0.95
  guardRate: number; // 0.2 - 0.85
  dodgeRate: number; // 0.1 - 0.75
  comboRate: number; // 0.2 - 0.85
  heavyBias: number; // 0.15 - 0.65
}

export interface OpponentProfile extends FighterProfile {
  leagueId: number;
  rankInLeague: number; // 3, 2, 1 (1 = Champ)
  purse: number;
  winBonus: number;
  koBonus: number;
  aiTendency: AiTendency;
}

export interface LeagueInfo {
  id: number;
  name: string;
  tierLabel: string;
  rounds: number;
  roundSeconds: number;
  beltName: string;
  accentHex: string;
  opponents: OpponentProfile[];
}

export type UpgradeCategory = 'gloves' | 'boots' | 'coach' | 'conditioning';

export interface UpgradeItem {
  id: string;
  category: UpgradeCategory;
  tier: number;
  name: string;
  description: string;
  cost: number;
  statBonuses: Partial<BoxerStats>;
  trainingBonusPct?: number;
  energyRecoveryBonus?: number;
}

export interface TrainingDrill {
  id: string;
  name: string;
  subtitle: string;
  energyCost: number; // negative = restores energy
  moneyCost: number;
  statGains: Partial<BoxerStats>;
  sharpnessGain: number;
}

export interface FightRecordEntry {
  id: string;
  week: number;
  opponentName: string;
  opponentNickname: string;
  leagueName: string;
  result: 'WIN' | 'LOSS';
  method: 'KO' | 'TKO' | 'UD';
  round: number;
  purseEarned: number;
}

export interface SocialComment {
  id: string;
  author: string;
  handle: string;
  text: string;
  verified?: boolean;
}

export interface SocialPost {
  id: string;
  week: number;
  authorName: string;
  authorHandle: string;
  authorRole: 'player' | 'opponent' | 'promoter' | 'media' | 'fan';
  verified?: boolean;
  text: string;
  likes: number;
  comments: number;
  likedByPlayer?: boolean;
  repliedByPlayer?: boolean;
  tag?: string;
  sampleComments?: SocialComment[];
}

export interface CareerSocialState {
  handle: string;
  followers: number;
  hype: number; // 0..100
  lastPostedWeek: number;
  posts: SocialPost[];
}

export interface CareerState {
  fighterId: string;
  customName: string;
  customNickname?: string;
  customStance?: 'Orthodox' | 'Southpaw';
  customAppearance?: BoxerAppearance;
  week: number;
  money: number;
  energy: number;
  sharpness: number;
  leagueIndex: number;
  opponentIndexInLeague: number; // 0 = #3, 1 = #2, 2 = #1 Champ
  beltsWon: string[];
  wins: number;
  losses: number;
  kos: number;
  stats: BoxerStats;
  ownedUpgrades: Record<UpgradeCategory, number>;
  history: FightRecordEntry[];
  isHallOfFame: boolean;
  entranceTrack?: SongTrackMode;
  social?: CareerSocialState;
}

export type FightPhase =
  | 'arena_intro'
  | 'tale_of_the_tape'
  | 'walkout'
  | 'intro'
  | 'fighting'
  | 'highlight'
  | 'knockdown'
  | 'between_rounds'
  | 'celebration'
  | 'finished';

export type WalkoutStyleId =
  | 'champ_swagger'
  | 'shadow_combo'
  | 'brawler_march'
  | 'slick_groove'
  | 'stoic_warrior'
  | 'explosive_sprint'
  | 'crowd_conductor'
  | 'tight_focus'
  | 'showboat_strut'
  | 'royal_salute';

export type CelebrationStyleId =
  | 'double_fist_jump'
  | 'belt_waist_flex'
  | 'shadow_flurry_roar'
  | 'kneel_prayer_rise'
  | 'crowd_ear_cup'
  | 'chest_beat_roar'
  | 'spin_fist_pump'
  | 'corner_salute_bow'
  | 'gloves_high_march'
  | 'coach_arm_raise';

export type BoxingPostureId =
  | 'classic_euro'
  | 'philly_shell'
  | 'peekaboo'
  | 'long_guard'
  | 'high_fortress'
  | 'low_sling'
  | 'mummy_cross'
  | 'crouch_brawler'
  | 'slugger_wide'
  | 'hitman_flicker'
  | 'soviet_pendulum'
  | 'mexican_stalker';

export type FaceOffSwitchStyleId =
  | 'step_in_jab_cross'
  | 'glove_bang_roar'
  | 'shoulder_roll_snap'
  | 'uppercut_taunt'
  | 'spin_pivot_lock'
  | 'hook_whip_glare'
  | 'bow_and_guard'
  | 'bounce_flurry'
  | 'neck_crack_flex'
  | 'raised_fist_salute';

export interface FightSummaryStats {
  landed: number;
  thrown: number;
  counters: number;
  blocks: number;
  dodges: number;
  oppLanded: number;
  oppThrown: number;
  bodyShotsLanded: number;
  parries: number;
}

export interface RoundScoreEntry {
  round: number;
  judges: [number, number][];
  playerLanded: number;
  oppLanded: number;
  playerKnockdowns: number;
  oppKnockdowns: number;
}

export interface TapeFighterInfo {
  name: string;
  nickname: string;
  origin: string;
  styleLabel: string;
  stance: 'Orthodox' | 'Southpaw';
  heightDisplay: string;
  weightDisplay: string;
  reachDisplay: string;
  power: number;
  speed: number;
  defense: number;
}

export interface TaleOfTheTapeCorner {
  name: string;
  origin: string;
  record: string;
  age: number;
  heightDisplay: string;
  weightDisplay: string;
  reachDisplay: string;
}

export interface TaleOfTheTapeData {
  divisionTitle: string;
  isTitleBout: boolean;
  boutSubtitle: string;
  arenaName: string;
  arenaLocation: string;
  arenaCategory: string;
  left: TaleOfTheTapeCorner;
  right: TaleOfTheTapeCorner;
}

export interface CombatHudSnapshot {
  playerHp: number;
  playerMaxHp: number;
  playerStamina: number;
  playerMaxStamina: number;
  playerGuard: number;
  playerMaxGuard: number;
  playerKnockdowns: number;
  oppHp: number;
  oppMaxHp: number;
  oppStamina: number;
  oppMaxStamina: number;
  oppGuard: number;
  oppMaxGuard: number;
  oppKnockdowns: number;
  round: number;
  maxRounds: number;
  roundTimer: number;
  phase: FightPhase;
  phaseProgress: number;
  knockdownTarget: 'player' | 'opponent' | null;
  knockdownCount: number;
  refereeCountdown: number;
  calloutText: string | null;
  calloutTone: 'gold' | 'red' | 'cyan' | 'white';
  playerCombo: number;
  isCounterWindow: boolean;
  isPlayerGuarding: boolean;
  isClinching: boolean;
  bodyShotsMode: AttackTarget;
  roundScores: RoundScoreEntry[];
  cornerAdvice: string | null;
  cornerFocusUsed: boolean;
  betweenRoundsTimer: number;
  highlightPunch: AttackType | null;
  highlightAttacker: 'player' | 'opponent' | null;
  highlightIsCounter: boolean;
  highlightProgress: number;
  winner: 'player' | 'opponent' | null;
  winMethod: 'KO' | 'TKO' | 'UD' | null;
  playerHitPulse?: number;
  playerHitSide?: number;
  statsSummary: FightSummaryStats;
}

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'custom';
export type ShadowQuality = 'off' | 'low' | 'medium' | 'high';
export type BloomQuality = 'off' | 'low' | 'high';
export type MotionBlurQuality = 'off' | 'low' | 'high';
export type CrowdDensity = 'low' | 'medium' | 'high';
export type LightingQuality = 'low' | 'medium' | 'high';
export type CameraShakeLevel = 'off' | 'low' | 'high';

export type SongTrackMode =
  | 'auto'
  | 'sucker_for_pain'
  | 'body_pata_pata'
  | 'vendetta_rap'
  | 'big_youth'
  | 'number_one_candidate'
  | 'track1'
  | 'track2';

export type TouchControlId =
  | 'stick'
  | 'block'
  | 'jab'
  | 'straight'
  | 'hookHead'
  | 'dash'
  | 'hookBody'
  | 'uppercut';

export interface TouchControlSlotConfig {
  offsetX: number;
  offsetY: number;
  scale: number;
}

export interface TouchControlsConfig {
  globalButtonScale: number;
  globalStickScale: number;
  opacity: number; // 35..100
  slots: Record<TouchControlId, TouchControlSlotConfig>;
}

export const DEFAULT_TOUCH_CONTROLS: TouchControlsConfig = {
  globalButtonScale: 1,
  globalStickScale: 1,
  opacity: 95,
  slots: {
    stick: { offsetX: 0, offsetY: 0, scale: 1 },
    block: { offsetX: 0, offsetY: 0, scale: 1 },
    jab: { offsetX: 0, offsetY: 0, scale: 1 },
    straight: { offsetX: 0, offsetY: 0, scale: 1 },
    hookHead: { offsetX: 0, offsetY: 0, scale: 1 },
    dash: { offsetX: 0, offsetY: 0, scale: 1 },
    hookBody: { offsetX: 0, offsetY: 0, scale: 1 },
    uppercut: { offsetX: 0, offsetY: 0, scale: 1 },
  },
};

export type AppLanguage = 'en' | 'id' | 'ja' | 'es';

export interface GameSettings {
  // Language
  language: AppLanguage;
  // Audio & Music
  songVolume: number; // 0..100
  sfxVolume: number; // 0..100
  crowdVolume: number; // 0..100
  muted: boolean;
  songTrack: SongTrackMode;
  musicDucking: boolean;
  musicInFight: boolean;
  announcerVoice: boolean;
  // Graphics
  graphicsQuality: GraphicsQuality;
  resolutionScale: number; // 50 | 75 | 100 | 125 | 150
  shadowQuality: ShadowQuality;
  bloom: BloomQuality;
  motionBlur: MotionBlurQuality;
  antiAliasing: boolean;
  crowdDensity: CrowdDensity;
  lightingQuality: LightingQuality;
  brightness: number; // 75..135 (%)
  // Gameplay
  cameraMode: CameraMode;
  cameraShake: CameraShakeLevel;
  hitSlowMo: boolean;
  gameplayTips: boolean;
  simpleControls: boolean;
  // Touch Controls Layout
  touchControls: TouchControlsConfig;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  language: 'en',
  songVolume: 65,
  sfxVolume: 85,
  crowdVolume: 85,
  muted: false,
  songTrack: 'sucker_for_pain',
  musicDucking: true,
  musicInFight: true,
  announcerVoice: true,
  graphicsQuality: 'high',
  resolutionScale: 100,
  shadowQuality: 'high',
  bloom: 'low',
  motionBlur: 'low',
  antiAliasing: true,
  crowdDensity: 'high',
  lightingQuality: 'high',
  brightness: 100,
  cameraMode: 'broadcast',
  cameraShake: 'high',
  hitSlowMo: true,
  gameplayTips: true,
  simpleControls: false,
  touchControls: {
    ...DEFAULT_TOUCH_CONTROLS,
    slots: {
      stick: { ...DEFAULT_TOUCH_CONTROLS.slots.stick },
      block: { ...DEFAULT_TOUCH_CONTROLS.slots.block },
      jab: { ...DEFAULT_TOUCH_CONTROLS.slots.jab },
      straight: { ...DEFAULT_TOUCH_CONTROLS.slots.straight },
      hookHead: { ...DEFAULT_TOUCH_CONTROLS.slots.hookHead },
      dash: { ...DEFAULT_TOUCH_CONTROLS.slots.dash },
      hookBody: { ...DEFAULT_TOUCH_CONTROLS.slots.hookBody },
      uppercut: { ...DEFAULT_TOUCH_CONTROLS.slots.uppercut },
    },
  },
};

export interface TournamentFighterSlot {
  id: string;
  name: string;
  nickname: string;
  isPlayer: boolean;
  overall: number;
  profile?: FighterProfile;
  opponent?: OpponentProfile;
}

export interface TournamentMatch {
  id: string;
  roundIndex: number; // 0 = QF, 1 = SF, 2 = Final
  matchIndex: number;
  fighterA: TournamentFighterSlot | null;
  fighterB: TournamentFighterSlot | null;
  winnerId: string | null;
  method: 'KO' | 'TKO' | 'UD' | null;
}

export interface TournamentState {
  tierId: 'club' | 'continental' | 'world';
  tierName: string;
  roundsPerBout: number;
  roundSeconds: number;
  playerFighterId: string;
  currentRoundIndex: number; // 0, 1, 2
  status: 'active' | 'won' | 'eliminated';
  matches: TournamentMatch[]; // 7 matches: [0..3]=QF, [4..5]=SF, [6]=Final
}

