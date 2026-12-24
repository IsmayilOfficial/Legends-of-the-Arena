import { FIGHTER_ROSTER } from '../data/characters/roster';
import { STAGE_LIST } from '../data/stages/stages';
import { SAVE_STORAGE_KEY, SAVE_VERSION } from '../game/config/constants';
import { sanitizeSavedReplays } from '../game/combat/replayRecorder';
import type {
  Difficulty,
  FighterId,
  GameMode,
  GameSettings,
  HighScoreEntry,
  PaletteVariant,
  PlayerKeyBindings,
  SaveData,
  StageId,
} from '../game/types';

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.42,
  sfxVolume: 0.72,
  muted: false,
  crtEffect: false,
  showTouchControls: 'auto',
  touchControlScale: 1.0,
  touchControlOpacity: 0.78,
  difficulty: 'normal',
  roundsToWin: 2,
  survivalHealRatio: 0.35,
  showHitboxes: false,
  announcerEnabled: true,
  jukeboxTrackOverride: 'stage_default',
};

export function createDefaultSaveData(): SaveData {
  return {
    version: SAVE_VERSION,
    selectedP1: 'kairo',
    selectedP2: 'akira',
    selectedStage: 'waterfall_forest',
    unlockedFighters: FIGHTER_ROSTER.map((f) => f.id),
    unlockedCustomPalettes: [],
    unlockedGallery: ['kairo'],
    selectedPalettes: {},
    arcadeVictories: 0,
    tournamentVictories: 0,
    unlockedAchievements: [],
    completedTrials: [],
    totalWins: 0,
    totalLosses: 0,
    bestSurvivalStreak: 0,
    highScores: [],
    savedReplays: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

const VALID_FIGHTER_IDS = new Set<string>(FIGHTER_ROSTER.map((f) => f.id));
const VALID_STAGE_IDS = new Set<string>(STAGE_LIST.map((s) => s.id));
const VALID_DIFFICULTIES = new Set<string>(['easy', 'normal', 'hard']);
const VALID_MODES = new Set<string>([
  'arcade',
  'versus',
  'training',
  'survival',
  'tournament',
  'combo_trials',
]);
const VALID_BINDING_KEYS = new Set<keyof PlayerKeyBindings>([
  'left',
  'right',
  'up',
  'down',
  'punch',
  'lightKick',
  'heavyKick',
  'throw',
  'block',
  'special',
  'super',
]);

function clamp(n: unknown, min: number, max: number, fallback: number): number {
  if (typeof n !== 'number' || Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function sanitizeSaveData(raw: unknown): SaveData {
  const defaults = createDefaultSaveData();
  if (!raw || typeof raw !== 'object') return defaults;

  const obj = raw as Record<string, unknown>;
  const rawSettings =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Record<string, unknown>)
      : {};

  const touchMode = rawSettings.showTouchControls;
  const showTouchControls: GameSettings['showTouchControls'] =
    touchMode === 'always' || touchMode === 'off' || touchMode === 'auto'
      ? touchMode
      : defaults.settings.showTouchControls;

  const roundsRaw = rawSettings.roundsToWin;
  const roundsToWin: 1 | 2 | 3 =
    roundsRaw === 1 || roundsRaw === 2 || roundsRaw === 3
      ? roundsRaw
      : defaults.settings.roundsToWin;

  const difficulty: Difficulty =
    typeof rawSettings.difficulty === 'string' && VALID_DIFFICULTIES.has(rawSettings.difficulty)
      ? (rawSettings.difficulty as Difficulty)
      : defaults.settings.difficulty;

  const unlocked = Array.isArray(obj.unlockedFighters)
    ? obj.unlockedFighters.filter(
        (id): id is FighterId => typeof id === 'string' && VALID_FIGHTER_IDS.has(id),
      )
    : [];

  const unlockedSet = new Set<FighterId>([...defaults.unlockedFighters, ...unlocked]);

  const highScores: HighScoreEntry[] = Array.isArray(obj.highScores)
    ? obj.highScores
        .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === 'object')
        .map((entry, idx) => ({
          id: typeof entry.id === 'string' ? entry.id : `score_${idx}`,
          fighterId:
            typeof entry.fighterId === 'string' && VALID_FIGHTER_IDS.has(entry.fighterId)
              ? (entry.fighterId as FighterId)
              : 'kairo',
          mode:
            typeof entry.mode === 'string' && VALID_MODES.has(entry.mode)
              ? (entry.mode as GameMode)
              : 'arcade',
          difficulty:
            typeof entry.difficulty === 'string' && VALID_DIFFICULTIES.has(entry.difficulty)
              ? (entry.difficulty as Difficulty)
              : 'normal',
          score: Math.max(0, Math.floor(typeof entry.score === 'number' ? entry.score : 0)),
          wins: Math.max(0, Math.floor(typeof entry.wins === 'number' ? entry.wins : 0)),
          dateIso: typeof entry.dateIso === 'string' ? entry.dateIso : new Date().toISOString(),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 12)
    : [];

  return {
    version: SAVE_VERSION,
    selectedP1:
      typeof obj.selectedP1 === 'string' && VALID_FIGHTER_IDS.has(obj.selectedP1)
        ? (obj.selectedP1 as FighterId)
        : defaults.selectedP1,
    selectedP2:
      typeof obj.selectedP2 === 'string' && VALID_FIGHTER_IDS.has(obj.selectedP2)
        ? (obj.selectedP2 as FighterId)
        : defaults.selectedP2,
    selectedStage:
      typeof obj.selectedStage === 'string' && VALID_STAGE_IDS.has(obj.selectedStage)
        ? (obj.selectedStage as StageId)
        : defaults.selectedStage,
    unlockedFighters: Array.from(unlockedSet),
    unlockedCustomPalettes: Array.isArray(obj.unlockedCustomPalettes)
      ? Array.from(
          new Set(
            obj.unlockedCustomPalettes.filter(
              (id): id is FighterId => typeof id === 'string' && VALID_FIGHTER_IDS.has(id),
            ),
          ),
        )
      : [],
    unlockedGallery: Array.from(
      new Set<FighterId>([
        'kairo',
        ...(Array.isArray(obj.unlockedGallery)
          ? obj.unlockedGallery.filter(
              (id): id is FighterId => typeof id === 'string' && VALID_FIGHTER_IDS.has(id),
            )
          : []),
        ...(Array.isArray(obj.unlockedCustomPalettes)
          ? obj.unlockedCustomPalettes.filter(
              (id): id is FighterId => typeof id === 'string' && VALID_FIGHTER_IDS.has(id),
            )
          : []),
      ]),
    ),
    selectedPalettes: sanitizeSelectedPalettes(obj.selectedPalettes),
    arcadeVictories: Math.max(
      0,
      Math.floor(typeof obj.arcadeVictories === 'number' ? obj.arcadeVictories : 0),
    ),
    tournamentVictories: Math.max(
      0,
      Math.floor(typeof obj.tournamentVictories === 'number' ? obj.tournamentVictories : 0),
    ),
    unlockedAchievements: Array.isArray(obj.unlockedAchievements)
      ? Array.from(
          new Set(
            obj.unlockedAchievements.filter((id): id is string => typeof id === 'string'),
          ),
        )
      : [],
    completedTrials: Array.isArray(obj.completedTrials)
      ? Array.from(
          new Set(
            obj.completedTrials.filter((id): id is string => typeof id === 'string'),
          ),
        )
      : [],
    totalWins: Math.max(0, Math.floor(typeof obj.totalWins === 'number' ? obj.totalWins : 0)),
    totalLosses: Math.max(0, Math.floor(typeof obj.totalLosses === 'number' ? obj.totalLosses : 0)),
    bestSurvivalStreak: Math.max(
      0,
      Math.floor(typeof obj.bestSurvivalStreak === 'number' ? obj.bestSurvivalStreak : 0),
    ),
    highScores,
    savedReplays: sanitizeSavedReplays(obj.savedReplays),
    settings: {
      musicVolume: clamp(rawSettings.musicVolume, 0, 1, defaults.settings.musicVolume),
      sfxVolume: clamp(rawSettings.sfxVolume, 0, 1, defaults.settings.sfxVolume),
      muted: typeof rawSettings.muted === 'boolean' ? rawSettings.muted : defaults.settings.muted,
      crtEffect:
        typeof rawSettings.crtEffect === 'boolean'
          ? rawSettings.crtEffect
          : defaults.settings.crtEffect,
      showTouchControls,
      touchControlScale: clamp(
        rawSettings.touchControlScale,
        0.8,
        1.25,
        defaults.settings.touchControlScale,
      ),
      touchControlOpacity: clamp(
        rawSettings.touchControlOpacity,
        0.35,
        0.95,
        defaults.settings.touchControlOpacity,
      ),
      difficulty,
      roundsToWin,
      survivalHealRatio: clamp(
        rawSettings.survivalHealRatio,
        0,
        1,
        defaults.settings.survivalHealRatio,
      ),
      showHitboxes:
        typeof rawSettings.showHitboxes === 'boolean'
          ? rawSettings.showHitboxes
          : defaults.settings.showHitboxes,
      announcerEnabled:
        typeof rawSettings.announcerEnabled === 'boolean'
          ? rawSettings.announcerEnabled
          : defaults.settings.announcerEnabled,
      jukeboxTrackOverride:
        rawSettings.jukeboxTrackOverride === 'stage_default' ||
        (typeof rawSettings.jukeboxTrackOverride === 'string' &&
          VALID_STAGE_IDS.has(rawSettings.jukeboxTrackOverride))
          ? (rawSettings.jukeboxTrackOverride as StageId | 'stage_default')
          : 'stage_default',
      keyBindingsP1: sanitizeKeyBindings(rawSettings.keyBindingsP1),
    },
  };
}

function sanitizeSelectedPalettes(
  raw: unknown,
): Partial<Record<FighterId, PaletteVariant>> {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<FighterId, PaletteVariant>> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (
      VALID_FIGHTER_IDS.has(k) &&
      (v === 'default' || v === 'alt' || v === 'custom')
    ) {
      out[k as FighterId] = v;
    }
  }
  return out;
}

function sanitizeKeyBindings(raw: unknown): Partial<PlayerKeyBindings> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const out: Partial<PlayerKeyBindings> = {};
  for (const key of VALID_BINDING_KEYS) {
    if (typeof obj[key] === 'string' && obj[key].length > 0 && obj[key].length <= 24) {
      out[key] = obj[key] as string;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function loadSaveData(): SaveData {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDefaultSaveData();
  }
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createDefaultSaveData();
    const parsed = JSON.parse(raw);
    return sanitizeSaveData(parsed);
  } catch {
    return createDefaultSaveData();
  }
}

export function persistSaveData(data: SaveData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode failures safely.
  }
}

export function recordHighScore(
  data: SaveData,
  entry: Omit<HighScoreEntry, 'id' | 'dateIso'>,
): { next: SaveData; isNewBest: boolean } {
  const prevTop = data.highScores[0]?.score ?? 0;
  const fullEntry: HighScoreEntry = {
    ...entry,
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    dateIso: new Date().toISOString(),
  };
  const merged = [...data.highScores, fullEntry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);

  return {
    next: {
      ...data,
      highScores: merged,
    },
    isNewBest: entry.score > 0 && entry.score > prevTop,
  };
}

export function resetSaveData(): SaveData {
  const defaults = createDefaultSaveData();
  persistSaveData(defaults);
  return defaults;
}
