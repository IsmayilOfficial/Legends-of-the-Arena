import type { AttackKind } from '../types';

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const ARENA_LEFT = 86;
export const ARENA_RIGHT = GAME_WIDTH - 86;
export const MAX_FIGHTER_SEPARATION = 940;

export const GRAVITY = 2450;
export const MAX_DT = 0.05;

export const ROUND_TIME_SECONDS = 99;
export const MAX_ENERGY = 100;
export const EX_SPECIAL_COST = 50;
export const EX_SPECIAL_INVULN = 0.14;
export const SUPER_ENERGY_COST = 100;
export const BASE_HURTBOX_WIDTH = 72;
export const BASE_HURTBOX_HEIGHT = 178;
export const CROUCH_HURTBOX_HEIGHT = 114;

export const INPUT_BUFFER_WINDOW = 0.14;
export const DOUBLE_TAP_WINDOW = 0.24;
export const DASH_FORWARD_DURATION = 0.22;
export const DASH_BACK_DURATION = 0.20;
export const BACKDASH_INVULN_DURATION = 0.13;
export const PARRY_WINDOW = 0.14;
export const PARRY_ENERGY_BONUS = 18;
export const PARRY_ATTACKER_STUN = 0.24;
export const COUNTER_HIT_MULTIPLIER = 1.25;
export const COUNTER_HIT_BONUS_STUN = 0.12;
export const WALL_BOUNCE_MIN_VX = 260;
export const WALL_BOUNCE_VX = 260;
export const WALL_BOUNCE_VY = -440;
export const MAX_GUARD = 100;
export const GUARD_REGEN_RATE = 14;
export const GUARD_CRUSH_STUN = 1.35;
export const PARRY_GUARD_RESTORE = 20;

export const RAGE_HP_THRESHOLD = 0.25;
export const RAGE_DAMAGE_MULTIPLIER = 1.2;
export const RAGE_ENERGY_REGEN_MULT = 1.8;

export const SUPER_DASH_SPEED = 760;
export const SUPER_DASH_DURATION = 0.34;
export const SUPER_DASH_COOLDOWN = 1.4;
export const SUPER_DASH_COST = 15;

export const CORNER_HAZARD_BONUS_DMG = 8;

export const REPLAY_SAMPLE_INTERVAL = 0.066;
export const MAX_REPLAY_FRAMES = 900;
export const MAX_SAVED_REPLAYS = 6;

export const GUARD_DAMAGE: Record<AttackKind, number> = {
  punch: 10,
  light_kick: 12,
  heavy_kick: 22,
  uppercut: 20,
  sweep: 18,
  throw: 0,
  special: 28,
  ex_special: 36,
  super: 44,
};

export interface AttackFrameData {
  label: string;
  startup: number;   // seconds before hitbox activates
  active: number;    // seconds hitbox stays live
  recovery: number;  // seconds after active ends
  damage: number;
  chipDamage: number;
  knockbackX: number;
  knockbackY: number;
  hitstun: number;
  blockstun: number;
  hitstop: number;   // freeze-frame duration on connect (30-80ms)
  energyGainAttacker: number;
  energyGainDefender: number;
  scoreValue: number;
  rangeX: number;
  offsetY: number;   // offset up from feet (negative = higher)
  boxWidth: number;
  boxHeight: number;
  causesKnockdown: boolean;
  shakeIntensity: number;
  hitHeight: 'high' | 'mid' | 'low';
}

export const ATTACK_FRAME_DATA: Record<AttackKind, AttackFrameData> = {
  punch: {
    label: 'Punch',
    startup: 0.075,
    active: 0.095,
    recovery: 0.15,
    damage: 7,
    chipDamage: 1,
    knockbackX: 165,
    knockbackY: 0,
    hitstun: 0.26,
    blockstun: 0.14,
    hitstop: 0.036,
    energyGainAttacker: 9,
    energyGainDefender: 5,
    scoreValue: 150,
    rangeX: 98,
    offsetY: -124,
    boxWidth: 64,
    boxHeight: 38,
    causesKnockdown: false,
    shakeIntensity: 0.004,
    hitHeight: 'high',
  },
  light_kick: {
    label: 'Light Kick',
    startup: 0.095,
    active: 0.11,
    recovery: 0.18,
    damage: 10,
    chipDamage: 2,
    knockbackX: 215,
    knockbackY: 0,
    hitstun: 0.31,
    blockstun: 0.17,
    hitstop: 0.044,
    energyGainAttacker: 12,
    energyGainDefender: 6,
    scoreValue: 220,
    rangeX: 112,
    offsetY: -72,
    boxWidth: 74,
    boxHeight: 40,
    causesKnockdown: false,
    shakeIntensity: 0.006,
    hitHeight: 'low',
  },
  heavy_kick: {
    label: 'Heavy Kick',
    startup: 0.155,
    active: 0.125,
    recovery: 0.29,
    damage: 16,
    chipDamage: 3,
    knockbackX: 345,
    knockbackY: -360,
    hitstun: 0.44,
    blockstun: 0.22,
    hitstop: 0.068,
    energyGainAttacker: 16,
    energyGainDefender: 8,
    scoreValue: 350,
    rangeX: 126,
    offsetY: -116,
    boxWidth: 84,
    boxHeight: 50,
    causesKnockdown: true,
    shakeIntensity: 0.011,
    hitHeight: 'mid',
  },
  uppercut: {
    label: 'Anti-Air Uppercut',
    startup: 0.085,
    active: 0.145,
    recovery: 0.28,
    damage: 15,
    chipDamage: 3,
    knockbackX: 210,
    knockbackY: -590,
    hitstun: 0.5,
    blockstun: 0.21,
    hitstop: 0.066,
    energyGainAttacker: 15,
    energyGainDefender: 7,
    scoreValue: 380,
    rangeX: 96,
    offsetY: -162,
    boxWidth: 74,
    boxHeight: 112,
    causesKnockdown: true,
    shakeIntensity: 0.012,
    hitHeight: 'mid',
  },
  sweep: {
    label: 'Crouching Sweep',
    startup: 0.11,
    active: 0.125,
    recovery: 0.27,
    damage: 13,
    chipDamage: 2,
    knockbackX: 265,
    knockbackY: -340,
    hitstun: 0.45,
    blockstun: 0.2,
    hitstop: 0.056,
    energyGainAttacker: 14,
    energyGainDefender: 6,
    scoreValue: 320,
    rangeX: 138,
    offsetY: -26,
    boxWidth: 102,
    boxHeight: 36,
    causesKnockdown: true,
    shakeIntensity: 0.009,
    hitHeight: 'low',
  },
  throw: {
    label: 'Throw',
    startup: 0.08,
    active: 0.09,
    recovery: 0.28,
    damage: 16,
    chipDamage: 0,
    knockbackX: 400,
    knockbackY: -470,
    hitstun: 0.52,
    blockstun: 0,
    hitstop: 0.085,
    energyGainAttacker: 16,
    energyGainDefender: 7,
    scoreValue: 400,
    rangeX: 98,
    offsetY: -102,
    boxWidth: 84,
    boxHeight: 118,
    causesKnockdown: true,
    shakeIntensity: 0.014,
    hitHeight: 'mid',
  },
  special: {
    label: 'Special Attack',
    startup: 0.16,
    active: 0.19,
    recovery: 0.30,
    damage: 22,
    chipDamage: 5,
    knockbackX: 430,
    knockbackY: -440,
    hitstun: 0.56,
    blockstun: 0.26,
    hitstop: 0.078,
    energyGainAttacker: 0,
    energyGainDefender: 10,
    scoreValue: 600,
    rangeX: 146,
    offsetY: -112,
    boxWidth: 108,
    boxHeight: 74,
    causesKnockdown: true,
    shakeIntensity: 0.016,
    hitHeight: 'mid',
  },
  ex_special: {
    label: 'EX Special',
    startup: 0.11,
    active: 0.22,
    recovery: 0.25,
    damage: 29,
    chipDamage: 7,
    knockbackX: 485,
    knockbackY: -500,
    hitstun: 0.64,
    blockstun: 0.30,
    hitstop: 0.092,
    energyGainAttacker: 0,
    energyGainDefender: 12,
    scoreValue: 850,
    rangeX: 168,
    offsetY: -115,
    boxWidth: 128,
    boxHeight: 92,
    causesKnockdown: true,
    shakeIntensity: 0.02,
    hitHeight: 'mid',
  },
  super: {
    label: 'Super Finisher',
    startup: 0.22,
    active: 0.26,
    recovery: 0.34,
    damage: 38,
    chipDamage: 9,
    knockbackX: 540,
    knockbackY: -540,
    hitstun: 0.72,
    blockstun: 0.34,
    hitstop: 0.115,
    energyGainAttacker: 0,
    energyGainDefender: 14,
    scoreValue: 1500,
    rangeX: 196,
    offsetY: -118,
    boxWidth: 152,
    boxHeight: 118,
    causesKnockdown: true,
    shakeIntensity: 0.024,
    hitHeight: 'mid',
  },
};

export const VICTORY_SCORE_BONUS = 1500;
export const PERFECT_ROUND_BONUS = 2000;
export const COMBO_SCORE_MULTIPLIER = 120;
export const SAVE_STORAGE_KEY = 'legends_of_the_arena_save_v1';
export const SAVE_VERSION = 1;
