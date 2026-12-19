import { describe, expect, it } from 'vitest';
import { getFighterById } from '../../src/data/characters/roster';
import { ATTACK_FRAME_DATA } from '../../src/game/config/constants';
import { createEmptyInput } from '../../src/game/input/inputManager';
import { createFighterEntity, stepFighterState } from '../../src/game/combat/stateMachine';
import { getFighterHitbox, getFighterHurtbox, rectsOverlap } from '../../src/game/combat/hitbox';
import { applyHitToDefender, resolveMeleeExchange } from '../../src/game/combat/combatResolver';
import { FightingAIController } from '../../src/game/ai/aiController';
import { sanitizeSaveData } from '../../src/storage/saveSystem';

describe('Combat State Machine & Physics', () => {
  it('moves fighters horizontally and triggers attacks properly', () => {
    const kairo = createFighterEntity(1, getFighterById('kairo'), 400, 618, 1);
    const input = createEmptyInput();
    input.right = true;

    stepFighterState(kairo, input, 800, 0.1, true);
    expect(kairo.x).toBeGreaterThan(400);
    expect(kairo.state).toBe('walk_forward');

    const punchInput = createEmptyInput();
    punchInput.punchPressed = true;
    punchInput.punch = true;
    stepFighterState(kairo, punchInput, 800, 0.016, true);
    expect(kairo.state).toBe('punch');
    expect(kairo.activeAttack).toBe('punch');
  });

  it('activates hitbox only during active attack frames', () => {
    const kairo = createFighterEntity(1, getFighterById('kairo'), 400, 618, 1);
    kairo.state = 'punch';
    kairo.activeAttack = 'punch';

    kairo.stateTimer = ATTACK_FRAME_DATA.punch.startup * 0.5;
    expect(getFighterHitbox(kairo)).toBeNull();

    kairo.stateTimer = ATTACK_FRAME_DATA.punch.startup + 0.02;
    const hb = getFighterHitbox(kairo);
    expect(hb).not.toBeNull();
    expect(hb!.width).toBeGreaterThan(0);

    kairo.stateTimer =
      ATTACK_FRAME_DATA.punch.startup + ATTACK_FRAME_DATA.punch.active + 0.05;
    expect(getFighterHitbox(kairo)).toBeNull();
  });

  it('applies clean damage, increments combos, and triggers KO on zero HP', () => {
    const p1 = createFighterEntity(1, getFighterById('kairo'), 400, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('akira'), 470, 618, -1);
    const empty = createEmptyInput();

    const first = applyHitToDefender(p1, p2, empty, 'punch', 450, 520);
    expect(first.blocked).toBe(false);
    expect(p2.hp).toBeLessThan(p2.config.maxHp);
    expect(p1.comboCount).toBe(1);

    p2.hp = 4;
    const ko = applyHitToDefender(p1, p2, empty, 'heavy_kick', 450, 520);
    expect(ko.isKo).toBe(true);
    expect(p2.hp).toBe(0);
    expect(p2.state).toBe('defeat');
  });

  it('reduces damage to chip damage when defender blocks', () => {
    const p1 = createFighterEntity(1, getFighterById('bruno'), 400, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('kairo'), 475, 618, -1);
    const blockInput = createEmptyInput();
    blockInput.block = true;

    const hpBefore = p2.hp;
    const evt = applyHitToDefender(p1, p2, blockInput, 'heavy_kick', 455, 515);
    expect(evt.blocked).toBe(true);
    expect(hpBefore - p2.hp).toBeLessThanOrEqual(ATTACK_FRAME_DATA.heavy_kick.chipDamage + 1);
    expect(p2.state).toBe('block');
  });

  it('resolves overlapping melee exchanges accurately', () => {
    const p1 = createFighterEntity(1, getFighterById('ryuzen'), 400, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('maya'), 490, 618, -1);
    p1.state = 'punch';
    p1.activeAttack = 'punch';
    p1.stateTimer = ATTACK_FRAME_DATA.punch.startup + 0.02;

    expect(rectsOverlap(getFighterHitbox(p1)!, getFighterHurtbox(p2))).toBe(true);

    const events = resolveMeleeExchange(p1, p2, createEmptyInput(), createEmptyInput());
    expect(events.length).toBe(1);
    expect(events[0].attacker.player).toBe(1);
    expect(p1.attackHasHit).toBe(true);
  });

  it('triggers anti-air uppercut on down+punch and launches defender upward', () => {
    const p1 = createFighterEntity(1, getFighterById('kairo'), 400, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('akira'), 470, 618, -1);

    const upperInput = createEmptyInput();
    upperInput.down = true;
    upperInput.punchPressed = true;
    upperInput.punch = true;

    stepFighterState(p1, upperInput, p2.x, 0.016, true);
    expect(p1.state).toBe('uppercut');
    expect(p1.activeAttack).toBe('uppercut');
    expect(p1.vy).toBeLessThan(0);

    const evt = applyHitToDefender(p1, p2, createEmptyInput(), 'uppercut', 450, 480);
    expect(evt.blocked).toBe(false);
    expect(p2.vy).toBeLessThan(-400);
    expect(p2.state).toBe('knockdown');
  });

  it('triggers crouching sweep on down+heavy kick and hits through standing back-block', () => {
    const p1 = createFighterEntity(1, getFighterById('maya'), 400, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('bruno'), 485, 618, -1);

    const sweepInput = createEmptyInput();
    sweepInput.down = true;
    sweepInput.heavyKickPressed = true;
    sweepInput.heavyKick = true;

    stepFighterState(p1, sweepInput, p2.x, 0.016, true);
    expect(p1.state).toBe('sweep');
    expect(p1.activeAttack).toBe('sweep');
    expect(getFighterHurtbox(p1).height).toBeLessThan(130);

    // Standing back-block does NOT stop a low sweep
    const standingBack = createEmptyInput();
    standingBack.right = true; // Bruno faces left, so right = holding back
    const evt = applyHitToDefender(p1, p2, standingBack, 'sweep', 475, 595);
    expect(evt.blocked).toBe(false);
    expect(p2.state).toBe('knockdown');
  });
});

describe('AI Opponent & Save Sanitization', () => {
  it('AI generates valid InputFrame actions through the same contract', () => {
    const ai = new FightingAIController('normal');
    const p1 = createFighterEntity(1, getFighterById('kairo'), 300, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('viktor'), 700, 618, -1);

    const decision = ai.decide(p2, p1, 0.016);
    expect(decision.left).toBe(true);
    expect(typeof decision.punchPressed).toBe('boolean');

    const dummyStand = ai.decide(p2, p1, 0.016, 'stand');
    expect(dummyStand.left).toBe(false);
    expect(dummyStand.punch).toBe(false);
  });

  it('safely recovers from corrupted or missing save payloads', () => {
    const recovered = sanitizeSaveData(null);
    expect(recovered.selectedP1).toBe('kairo');
    expect(recovered.unlockedFighters.length).toBe(8);

    const clamped = sanitizeSaveData({
      selectedP1: 'invalid_id',
      settings: {
        musicVolume: 99,
        sfxVolume: -5,
        roundsToWin: 999,
      },
    });
    expect(clamped.selectedP1).toBe('kairo');
    expect(clamped.settings.musicVolume).toBe(1);
    expect(clamped.settings.sfxVolume).toBe(0);
    expect(clamped.settings.roundsToWin).toBe(2);
  });
});
