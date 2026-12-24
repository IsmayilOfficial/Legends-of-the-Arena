import {
  ATTACK_FRAME_DATA,
  COMBO_SCORE_MULTIPLIER,
  COUNTER_HIT_BONUS_STUN,
  COUNTER_HIT_MULTIPLIER,
  GUARD_CRUSH_STUN,
  GUARD_DAMAGE,
  MAX_ENERGY,
  MAX_GUARD,
  PARRY_ATTACKER_STUN,
  PARRY_ENERGY_BONUS,
  PARRY_GUARD_RESTORE,
  RAGE_DAMAGE_MULTIPLIER,
} from '../config/constants';
import type { AttackKind, InputFrame } from '../types';
import { getFighterHitbox, getFighterHurtbox, rectsOverlap } from './hitbox';
import { isActivelyGuarding, type FighterEntity } from './stateMachine';

export interface HitResolutionEvent {
  attacker: FighterEntity;
  defender: FighterEntity;
  kind: AttackKind;
  label: string;
  damage: number;
  blocked: boolean;
  hitX: number;
  hitY: number;
  hitstop: number;
  shakeIntensity: number;
  comboCount: number;
  isKo: boolean;
  clashed?: boolean;
  parried?: boolean;
  guardCrushed?: boolean;
  counterHit?: boolean;
  juggled?: boolean;
  airHit?: boolean;
}

export function computeDamage(
  attacker: FighterEntity,
  defender: FighterEntity,
  baseDamage: number,
  comboCount: number,
): number {
  const powerMult = 0.8 + attacker.config.stats.power * 0.04;
  const defenseMult = 1.15 - defender.config.stats.defense * 0.03;
  const rageMult = attacker.rageActive ? RAGE_DAMAGE_MULTIPLIER : 1;
  // Classic combo scaling so long chains feel strong but fair
  const scaling = Math.max(0.55, 1 - Math.max(0, comboCount - 1) * 0.08);
  return Math.max(2, Math.round(baseDamage * powerMult * defenseMult * rageMult * scaling));
}

export function applyHitToDefender(
  attacker: FighterEntity,
  defender: FighterEntity,
  defenderInput: InputFrame,
  kind: AttackKind,
  hitX: number,
  hitY: number,
  customLabel?: string,
  damageMultiplier = 1,
): HitResolutionEvent {
  const data = ATTACK_FRAME_DATA[kind];
  const isThrow = kind === 'throw';
  const airAttack = Boolean(attacker.isAirAttack || !attacker.grounded);
  const blocked = !isThrow && isActivelyGuarding(defender, defenderInput, data.hitHeight, airAttack);

  if (blocked) {
    // Just-frame Parry: zero damage, big SP & guard reward, brief attacker stun for punish
    if (defender.parryWindowTimer > 0) {
      defender.parryWindowTimer = 0;
      defender.invulnerableTimer = 0.16;
      defender.energy = Math.min(MAX_ENERGY, defender.energy + PARRY_ENERGY_BONUS);
      defender.guard = Math.min(MAX_GUARD, defender.guard + PARRY_GUARD_RESTORE);
      defender.state = 'block';
      defender.stateTimer = 0;
      defender.stunDuration = 0.04;
      defender.squashX = 1.12;
      defender.squashY = 0.92;

      attacker.state = 'hitstun';
      attacker.stateTimer = 0;
      attacker.stunDuration = PARRY_ATTACKER_STUN;
      attacker.activeAttack = null;
      attacker.attackHasHit = true;
      attacker.vx = -attacker.facing * 145;

      return {
        attacker,
        defender,
        kind,
        label: 'PARRY',
        damage: 0,
        blocked: true,
        parried: true,
        hitX,
        hitY,
        hitstop: 0.105,
        shakeIntensity: 0.012,
        comboCount: attacker.comboCount,
        isKo: false,
      };
    }

    const chip = Math.max(1, Math.round(data.chipDamage * damageMultiplier));
    defender.hp = Math.max(1, defender.hp - chip);
    defender.energy = Math.min(MAX_ENERGY, defender.energy + data.energyGainDefender);
    attacker.energy = Math.min(MAX_ENERGY, attacker.energy + Math.round(data.energyGainAttacker * 0.5));

    const gDmg = Math.round((GUARD_DAMAGE[kind] ?? 12) * damageMultiplier);
    defender.guard = Math.max(0, defender.guard - gDmg);

    // Guard Crush shatters defense and leaves defender wide open!
    if (defender.guard <= 0) {
      defender.guard = MAX_GUARD;
      defender.state = 'hitstun';
      defender.stateTimer = 0;
      defender.stunDuration = GUARD_CRUSH_STUN;
      defender.vx = attacker.facing * Math.max(260, data.knockbackX * 0.9);
      defender.hitFlashTimer = 0.28;
      defender.squashX = 0.82;
      defender.squashY = 1.18;
      attacker.score += 350;

      return {
        attacker,
        defender,
        kind,
        label: 'GUARD CRUSH',
        damage: chip,
        blocked: false,
        guardCrushed: true,
        hitX,
        hitY,
        hitstop: 0.13,
        shakeIntensity: 0.02,
        comboCount: attacker.comboCount,
        isKo: false,
      };
    }

    defender.vx = attacker.facing * data.knockbackX * 0.55;
    defender.state = 'block';
    defender.stateTimer = 0;
    defender.stunDuration = data.blockstun;
    attacker.score += Math.round(data.scoreValue * 0.25);

    return {
      attacker,
      defender,
      kind,
      label: customLabel ?? data.label,
      damage: chip,
      blocked: true,
      hitX,
      hitY,
      hitstop: data.hitstop * 0.72,
      shakeIntensity: data.shakeIntensity * 0.45,
      comboCount: attacker.comboCount,
      isKo: false,
    };
  }

  // Counter-hit bonus when catching opponent during their attack startup/active frames
  let counterHit = false;
  if (defender.activeAttack && !isThrow) {
    const defData = ATTACK_FRAME_DATA[defender.activeAttack];
    if (defender.stateTimer < defData.startup + defData.active) {
      counterHit = true;
    }
  }

  const effectiveDamageMult = counterHit
    ? damageMultiplier * COUNTER_HIT_MULTIPLIER
    : damageMultiplier;

  // Clean hit connects
  attacker.comboCount = attacker.comboTimer > 0 ? attacker.comboCount + 1 : 1;
  attacker.comboTimer = 1.65;
  attacker.maxCombo = Math.max(attacker.maxCombo, attacker.comboCount);

  const damage = computeDamage(
    attacker,
    defender,
    data.damage * effectiveDamageMult,
    attacker.comboCount,
  );
  attacker.comboDamage += damage;

  defender.hp = Math.max(0, defender.hp - damage);
  defender.hitFlashTimer = counterHit ? 0.2 : 0.14;
  defender.squashX = 0.88;
  defender.squashY = 1.12;

  attacker.energy = Math.min(MAX_ENERGY, attacker.energy + data.energyGainAttacker);
  defender.energy = Math.min(MAX_ENERGY, defender.energy + data.energyGainDefender);

  const comboBonus = (attacker.comboCount - 1) * COMBO_SCORE_MULTIPLIER;
  attacker.score += data.scoreValue + comboBonus + (counterHit ? 200 : 0);

  const isKo = defender.hp <= 0;
  const juggled =
    !isKo &&
    !defender.grounded &&
    (defender.state === 'hitstun' || defender.state === 'knockdown' || defender.state === 'jump');

  if (juggled) {
    defender.juggleCount++;
    const jugglePop = Math.min(130, defender.juggleCount * 28);
    defender.vx = attacker.facing * Math.max(165, data.knockbackX * 0.78);
    defender.vy = Math.min(-260, -400 + jugglePop);
    defender.state = 'knockdown';
    defender.stateTimer = 0;
    defender.stunDuration = 0.65;
  } else if (isKo || data.causesKnockdown) {
    defender.vx = attacker.facing * (counterHit ? data.knockbackX * 1.15 : data.knockbackX);
    defender.state = isKo ? 'defeat' : 'knockdown';
    defender.stateTimer = 0;
    defender.stunDuration = isKo ? 2.5 : 0.72;
    defender.vy = data.knockbackY !== 0 ? data.knockbackY : -320;
    defender.grounded = false;
  } else {
    defender.vx = attacker.facing * data.knockbackX;
    defender.state = 'hitstun';
    defender.stateTimer = 0;
    defender.stunDuration = data.hitstun + (counterHit ? COUNTER_HIT_BONUS_STUN : 0);
  }

  defender.activeAttack = null;
  defender.attackHasHit = false;

  return {
    attacker,
    defender,
    kind,
    label: customLabel ?? data.label,
    damage,
    blocked: false,
    counterHit,
    juggled,
    airHit: airAttack,
    hitX,
    hitY,
    hitstop: isKo ? 0.14 : data.hitstop + (counterHit ? 0.032 : 0),
    shakeIntensity: isKo ? 0.022 : data.shakeIntensity + (counterHit ? 0.006 : 0),
    comboCount: attacker.comboCount,
    isKo,
  };
}

export function resolveMeleeExchange(
  p1: FighterEntity,
  p2: FighterEntity,
  p1Input: InputFrame,
  p2Input: InputFrame,
): HitResolutionEvent[] {
  const events: HitResolutionEvent[] = [];

  const p1Hit = !p1.attackHasHit && p1.activeAttack ? getFighterHitbox(p1) : null;
  const p2Hit = !p2.attackHasHit && p2.activeAttack ? getFighterHitbox(p2) : null;

  const p1Hurt = getFighterHurtbox(p1);
  const p2Hurt = getFighterHurtbox(p2);

  const p1CanConnect =
    p1Hit &&
    p1.activeAttack &&
    p2.invulnerableTimer <= 0 &&
    (p1.activeAttack !== 'throw' || p2.grounded) &&
    rectsOverlap(p1Hit, p2Hurt);

  const p2CanConnect =
    p2Hit &&
    p2.activeAttack &&
    p1.invulnerableTimer <= 0 &&
    (p2.activeAttack !== 'throw' || p1.grounded) &&
    rectsOverlap(p2Hit, p1Hurt);

  // Simultaneous throw tech / clash breaks both fighters cleanly apart
  if (
    p1CanConnect &&
    p2CanConnect &&
    p1.activeAttack === 'throw' &&
    p2.activeAttack === 'throw'
  ) {
    p1.attackHasHit = true;
    p2.attackHasHit = true;
    p1.activeAttack = null;
    p2.activeAttack = null;
    p1.state = 'idle';
    p2.state = 'idle';
    p1.stateTimer = 0;
    p2.stateTimer = 0;
    p1.vx = -p1.facing * 260;
    p2.vx = -p2.facing * 260;
    const midX = (p1.x + p2.x) * 0.5;
    const midY = (p1.y + p2.y) * 0.5 - 108;
    events.push({
      attacker: p1,
      defender: p2,
      kind: 'throw',
      label: 'THROW CLASH',
      damage: 0,
      blocked: true,
      hitX: midX,
      hitY: midY,
      hitstop: 0.08,
      shakeIntensity: 0.01,
      comboCount: 0,
      isKo: false,
      clashed: true,
    });
    return events;
  }

  if (p1CanConnect && p1Hit && p1.activeAttack) {
    p1.attackHasHit = true;
    const hitX = (Math.max(p1Hit.x, p2Hurt.x) + Math.min(p1Hit.x + p1Hit.width, p2Hurt.x + p2Hurt.width)) / 2;
    const hitY = (Math.max(p1Hit.y, p2Hurt.y) + Math.min(p1Hit.y + p1Hit.height, p2Hurt.y + p2Hurt.height)) / 2;
    events.push(
      applyHitToDefender(
        p1,
        p2,
        p2Input,
        p1.activeAttack,
        hitX,
        hitY,
        p1.activeAttack === 'ex_special'
          ? `EX ${p1.config.specialName}`
          : p1.activeAttack === 'special'
            ? p1.config.specialName
            : undefined,
      ),
    );
  }

  if (p2CanConnect && p2Hit && p2.activeAttack) {
    p2.attackHasHit = true;
    const hitX = (Math.max(p2Hit.x, p1Hurt.x) + Math.min(p2Hit.x + p2Hit.width, p1Hurt.x + p1Hurt.width)) / 2;
    const hitY = (Math.max(p2Hit.y, p1Hurt.y) + Math.min(p2Hit.y + p2Hit.height, p1Hurt.y + p1Hurt.height)) / 2;
    events.push(
      applyHitToDefender(
        p2,
        p1,
        p1Input,
        p2.activeAttack,
        hitX,
        hitY,
        p2.activeAttack === 'ex_special'
          ? `EX ${p2.config.specialName}`
          : p2.activeAttack === 'special'
            ? p2.config.specialName
            : undefined,
      ),
    );
  }

  return events;
}

export function resolvePushboxSeparation(p1: FighterEntity, p2: FighterEntity): void {
  const minDistance = (p1.config.widthScale + p2.config.widthScale) * 32;
  const verticalOverlap = Math.abs(p1.y - p2.y) < 115;
  if (!verticalOverlap) return;

  const dx = p2.x - p1.x;
  const absDx = Math.abs(dx);
  if (absDx < minDistance) {
    const overlap = (minDistance - absDx) * 0.5;
    const dir = dx >= 0 ? 1 : -1;
    p1.x -= dir * overlap;
    p2.x += dir * overlap;
  }
}
