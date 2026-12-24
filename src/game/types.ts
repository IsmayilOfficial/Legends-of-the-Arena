export type FighterId =
  | 'kairo'
  | 'bruno'
  | 'akira'
  | 'viktor'
  | 'maya'
  | 'ryuzen'
  | 'blaze'
  | 'shadow';

export type StageId =
  | 'waterfall_forest'
  | 'ancient_temple'
  | 'city_rooftop'
  | 'mountain_dojo'
  | 'underground_arena';

export type GameMode =
  | 'arcade'
  | 'versus'
  | 'training'
  | 'survival'
  | 'tournament'
  | 'combo_trials';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type PaletteVariant = 'default' | 'alt' | 'custom';

export type AppScreen =
  | 'loading'
  | 'menu'
  | 'character_select'
  | 'stage_select'
  | 'tournament_bracket'
  | 'combo_trials'
  | 'jukebox'
  | 'gallery'
  | 'replays'
  | 'battle'
  | 'settings'
  | 'high_scores';

export type FighterPoseState =
  | 'idle'
  | 'walk_forward'
  | 'walk_back'
  | 'run'
  | 'dash_forward'
  | 'dash_back'
  | 'jump'
  | 'crouch'
  | 'punch'
  | 'light_kick'
  | 'heavy_kick'
  | 'uppercut'
  | 'sweep'
  | 'throw'
  | 'block'
  | 'hitstun'
  | 'knockdown'
  | 'special'
  | 'super'
  | 'victory'
  | 'defeat';

export type AttackKind =
  | 'punch'
  | 'light_kick'
  | 'heavy_kick'
  | 'uppercut'
  | 'sweep'
  | 'throw'
  | 'special'
  | 'ex_special'
  | 'super';

export type SpecialKind =
  | 'energy_wave'      // Kairo: glowing dragon-palm ki wave
  | 'ground_quake'     // Bruno: seismic charge slam
  | 'shuriken_dash'    // Akira: twin kunai burst + dash
  | 'bear_lariat'      // Viktor: spinning heavy lariat rush
  | 'crescent_kick'    // Maya: rising double arc kick
  | 'blade_arc'        // Ryuzen: slicing vacuum wave
  | 'inferno_fist'     // Blaze: blazing flame wave
  | 'shadow_strike';   // Shadow: phantom blink slash

export interface FighterPalette {
  skin: string;
  skinShadow: string;
  hair: string;
  primary: string;
  primaryDark: string;
  secondary: string;
  accent: string;
  boots: string;
  aura: string;
  outline: string;
}

export interface FighterConfig {
  id: FighterId;
  name: string;
  title: string;
  archetype: string;
  origin: string;
  bio: string;
  specialName: string;
  superName: string;
  specialKind: SpecialKind;
  specialCost: number;
  unlockByDefault: boolean;
  stats: {
    power: number;     // 1-10
    speed: number;     // 1-10
    defense: number;   // 1-10
    range: number;     // 1-10
  };
  maxHp: number;
  walkSpeed: number;
  runSpeed: number;
  jumpVelocity: number;
  heightScale: number;
  widthScale: number;
  palette: FighterPalette;
  visual: {
    build: 'balanced' | 'heavy' | 'lean' | 'muscular' | 'agile' | 'armored' | 'brawler' | 'stealth';
    hairStyle: 'spiky' | 'buzz' | 'ponytail' | 'mohawk' | 'high_ponytail' | 'topknot' | 'flame_sweep' | 'hood';
    headgear?: 'headband' | 'wrap' | 'mask' | 'kabuto_crest' | 'scarf' | 'none';
    hasCapeOrSash?: 'sash' | 'headband_tails' | 'scarf' | 'none';
    weapon?: 'katana' | 'gauntlets' | 'kunai' | 'none';
  };
}

export interface StageConfig {
  id: StageId;
  name: string;
  subtitle: string;
  location: string;
  imagePath: string;
  ambientType: 'waterfall' | 'temple' | 'city' | 'dojo' | 'underground';
  groundY: number;           // Y coordinate inside 1280x720 world where fighter feet rest
  musicTempoBpm: number;
  musicRootHz: number;
  ambientOverlayColor: number;
  ambientOverlayAlpha: number;
  shadowAlpha: number;
}

export interface InputFrame {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  block: boolean;
  run: boolean;
  punch: boolean;
  lightKick: boolean;
  heavyKick: boolean;
  special: boolean;
  super: boolean;
  throw: boolean;
  superDash?: boolean;
  // Edge-triggered actions
  jumpPressed: boolean;
  punchPressed: boolean;
  lightKickPressed: boolean;
  heavyKickPressed: boolean;
  specialPressed: boolean;
  superPressed: boolean;
  throwPressed: boolean;
  superDashPressed?: boolean;
}

export interface FighterSnapshot {
  id: FighterId;
  name: string;
  hp: number;
  maxHp: number;
  displayHp: number; // Trailing yellow/red bar
  energy: number;
  maxEnergy: number;
  guard: number;
  maxGuard: number;
  score: number;
  roundsWon: number;
  comboCount: number;
  comboDamage: number;
  state: FighterPoseState;
  isBlocking: boolean;
  useAltPalette?: boolean;
  paletteVariant?: PaletteVariant;
  rageActive?: boolean;
  superDashActive?: boolean;
}

export interface InputHistoryEntry {
  id: number;
  tokens: string[];
}

export interface TrainingFrameData {
  moveName: string;
  startupFrames: number;
  activeFrames: number;
  recoveryFrames: number;
  advantageFrames: number;
  isKnockdown: boolean;
  blocked: boolean;
  counterHit: boolean;
}

export interface TrainingStats {
  lastHitDamage: number;
  lastMoveName: string;
  comboHits: number;
  comboTotalDamage: number;
  maxCombo: number;
  dummyBehavior: 'stand' | 'crouch' | 'block' | 'attack';
  inputHistory?: InputHistoryEntry[];
  frameData?: TrainingFrameData;
  dummyRecordingState?: 'idle' | 'recording' | 'playing';
  dummyRecordedFrames?: number;
}

export interface TrialStepSnapshot {
  attack: AttackKind;
  label: string;
  inputHint: string;
  completed: boolean;
}

export interface ActiveTrialSnapshot {
  id: string;
  fighterId: FighterId;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  steps: TrialStepSnapshot[];
  currentStepIndex: number;
  cleared: boolean;
  alreadySaved: boolean;
  trialIndex: number;
  totalForFighter: number;
}

export interface HudSnapshot {
  mode: GameMode;
  difficulty: Difficulty;
  stageId: StageId;
  stageName: string;
  roundNumber: number;
  roundsToWin: number;
  timer: number;
  phase: 'versus_intro' | 'intro' | 'fight' | 'round_over' | 'match_over';
  bannerText: string;
  bannerSubtext: string;
  paused: boolean;
  winnerPlayer: 1 | 2 | 'draw' | null;
  arcadeStageIndex: number;
  arcadeTotalStages: number;
  survivalWins: number;
  p1: FighterSnapshot;
  p2: FighterSnapshot;
  training?: TrainingStats;
  activeTrial?: ActiveTrialSnapshot;
  versusBanter?: {
    p1Line: string;
    p2Line: string;
  };
}

export interface MatchResultSummary {
  mode: GameMode;
  difficulty: Difficulty;
  won: boolean;
  winnerName: string;
  winnerId: FighterId;
  p1Id: FighterId;
  p2Id: FighterId;
  score: number;
  roundsWon: number;
  roundsLost: number;
  maxCombo: number;
  perfectRounds: number;
  survivalWins: number;
  arcadeCompleted: boolean;
  stageId: StageId;
  newHighScore: boolean;
  parries?: number;
  guardCrushes?: number;
  wallBounces?: number;
  superFinishers?: number;
  propsBroken?: number;
  airHits?: number;
}

export interface PlayerKeyBindings {
  left: string;
  right: string;
  up: string;
  down: string;
  punch: string;
  lightKick: string;
  heavyKick: string;
  throw: string;
  block: string;
  special: string;
  super: string;
}

export interface HighScoreEntry {
  id: string;
  fighterId: FighterId;
  mode: GameMode;
  difficulty: Difficulty;
  score: number;
  wins: number;
  dateIso: string;
}

export interface GameSettings {
  musicVolume: number;      // 0..1
  sfxVolume: number;        // 0..1
  muted: boolean;
  crtEffect: boolean;
  showTouchControls: 'auto' | 'always' | 'off';
  touchControlScale: number;   // 0.8..1.25
  touchControlOpacity: number; // 0.35..0.95
  difficulty: Difficulty;
  roundsToWin: 1 | 2 | 3;
  survivalHealRatio: number;   // 0..1
  showHitboxes: boolean;
  announcerEnabled: boolean;
  jukeboxTrackOverride?: StageId | 'stage_default';
  keyBindingsP1?: Partial<PlayerKeyBindings>;
}

export interface SaveData {
  version: number;
  selectedP1: FighterId;
  selectedP2: FighterId;
  selectedStage: StageId;
  unlockedFighters: FighterId[];
  unlockedCustomPalettes: FighterId[];
  unlockedGallery: FighterId[];
  selectedPalettes: Partial<Record<FighterId, PaletteVariant>>;
  arcadeVictories: number;
  tournamentVictories: number;
  unlockedAchievements: string[];
  completedTrials: string[];
  totalWins: number;
  totalLosses: number;
  bestSurvivalStreak: number;
  highScores: HighScoreEntry[];
  savedReplays: SavedReplay[];
  settings: GameSettings;
}

export interface ReplayFighterFrame {
  x: number;
  y: number;
  facing: 1 | -1;
  state: FighterPoseState;
  stateTimer: number;
  animTime: number;
  hp: number;
  maxHp: number;
  energy: number;
  guard: number;
  comboCount: number;
  rageActive: boolean;
  hitFlash: boolean;
  superDashActive: boolean;
}

export interface ReplayFrame {
  t: number;
  roundNumber: number;
  timer: number;
  p1: ReplayFighterFrame;
  p2: ReplayFighterFrame;
  bannerText?: string;
}

export interface SavedReplay {
  id: string;
  title: string;
  createdAtIso: string;
  mode: GameMode;
  stageId: StageId;
  p1Id: FighterId;
  p2Id: FighterId;
  p1Palette: PaletteVariant;
  p2Palette: PaletteVariant;
  winnerPlayer: 1 | 2 | 'draw';
  roundsWon: number;
  roundsLost: number;
  maxCombo: number;
  durationSec: number;
  frames: ReplayFrame[];
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
