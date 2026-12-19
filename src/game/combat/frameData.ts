import {
  ATTACK_FRAME_DATA,
  COUNTER_HIT_BONUS_STUN,
} from '../config/constants';
import { getTrialsForFighter } from '../../data/comboTrials';
import type {
  AttackKind,
  FighterId,
  MatchResultSummary,
  SaveData,
  TrainingFrameData,
} from '../types';

export function computeMoveFrameData(
  kind: AttackKind,
  blocked: boolean,
  counterHit = false,
  attackerStateTimer?: number,
  moveNameOverride?: string,
): TrainingFrameData {
  const data = ATTACK_FRAME_DATA[kind];
  const startupFrames = Math.max(1, Math.round(data.startup * 60));
  const activeFrames = Math.max(1, Math.round(data.active * 60));
  const recoveryFrames = Math.max(1, Math.round(data.recovery * 60));
  const totalSec = data.startup + data.active + data.recovery;

  // Use exact remaining move duration when melee stateTimer is known; fallback to impact at first active frame
  const elapsedAtImpact =
    attackerStateTimer !== undefined && attackerStateTimer >= data.startup
      ? Math.min(totalSec, attackerStateTimer)
      : data.startup;

  const attackerRemainingFrames = Math.max(
    0,
    Math.round((totalSec - elapsedAtImpact) * 60),
  );

  const stunSec = blocked
    ? data.blockstun
    : data.hitstun + (counterHit ? COUNTER_HIT_BONUS_STUN : 0);
  const defenderStunFrames = Math.max(0, Math.round(stunSec * 60));

  const advantageFrames = defenderStunFrames - attackerRemainingFrames;

  return {
    moveName: moveNameOverride ?? data.label,
    startupFrames,
    activeFrames,
    recoveryFrames,
    advantageFrames,
    isKnockdown: !blocked && data.causesKnockdown,
    blocked,
    counterHit,
  };
}

export function evaluateCustomPaletteUnlocks(
  save: SaveData,
  summary?: MatchResultSummary,
): FighterId[] {
  const owned = new Set<FighterId>(save.unlockedCustomPalettes ?? []);
  const newlyUnlocked: FighterId[] = [];

  const grant = (fighterId: FighterId) => {
    if (!owned.has(fighterId)) {
      owned.add(fighterId);
      newlyUnlocked.push(fighterId);
    }
  };

  if (summary && summary.won && summary.mode !== 'training' && summary.mode !== 'combo_trials') {
    grant(summary.p1Id);
  }

  const clearedTrials = new Set(save.completedTrials ?? []);
  const fighterIds: FighterId[] = [
    'kairo',
    'bruno',
    'akira',
    'viktor',
    'maya',
    'ryuzen',
    'blaze',
    'shadow',
  ];
  for (const id of fighterIds) {
    const trials = getTrialsForFighter(id);
    if (trials.length > 0 && trials.every((t) => clearedTrials.has(t.id))) {
      grant(id);
    }
  }

  return newlyUnlocked;
}

export function evaluateGalleryUnlocks(
  save: SaveData,
  summary?: MatchResultSummary,
): FighterId[] {
  const owned = new Set<FighterId>(save.unlockedGallery ?? ['kairo']);
  const newlyUnlocked: FighterId[] = [];

  const grant = (fighterId: FighterId) => {
    if (!owned.has(fighterId)) {
      owned.add(fighterId);
      newlyUnlocked.push(fighterId);
    }
  };

  grant('kairo');

  if (summary && summary.won && summary.mode !== 'training' && summary.mode !== 'combo_trials') {
    grant(summary.p1Id);
    grant(summary.p2Id);
  }

  for (const paletteId of save.unlockedCustomPalettes ?? []) {
    grant(paletteId);
  }

  const clearedTrials = new Set(save.completedTrials ?? []);
  const fighterIds: FighterId[] = [
    'kairo',
    'bruno',
    'akira',
    'viktor',
    'maya',
    'ryuzen',
    'blaze',
    'shadow',
  ];
  for (const id of fighterIds) {
    const trials = getTrialsForFighter(id);
    if (trials.some((t) => clearedTrials.has(t.id))) {
      grant(id);
    }
  }

  return newlyUnlocked;
}

