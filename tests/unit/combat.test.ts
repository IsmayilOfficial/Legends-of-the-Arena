import { describe, expect, it, vi } from 'vitest';
import { ACHIEVEMENTS, evaluateNewAchievements } from '../../src/data/achievements';
import { COMBO_TRIALS, getTrialsForFighter } from '../../src/data/comboTrials';
import { FIGHTER_ENDINGS } from '../../src/data/characters/endings';
import { FIGHTER_LORE } from '../../src/data/characters/lore';
import {
  FIGHTER_CUSTOM_PALETTES,
  FIGHTER_ROSTER,
  getFighterById,
  getFighterPalette,
} from '../../src/data/characters/roster';
import {
  ACTION_SHEET_FRAMES,
  TURNAROUND_ANGLES,
} from '../../src/game/characters/gallerySpriteRenderer';
import { getIntroBanter, getVictoryQuote } from '../../src/data/characters/quotes';
import { STAGE_LIST } from '../../src/data/stages/stages';
import { arcadeAudio, STAGE_TRACK_INFO } from '../../src/game/audio/audioEngine';
import { arcadeAnnouncer } from '../../src/game/audio/announcer';
import {
  ARENA_RIGHT,
  ATTACK_FRAME_DATA,
  EX_SPECIAL_COST,
  GUARD_CRUSH_STUN,
  GUARD_DAMAGE,
  MAX_GUARD,
  MAX_SAVED_REPLAYS,
  PARRY_ENERGY_BONUS,
  PARRY_GUARD_RESTORE,
  RAGE_HP_THRESHOLD,
  SUPER_DASH_COST,
  SUPER_ENERGY_COST,
} from '../../src/game/config/constants';
import { createEmptyInput } from '../../src/game/input/inputManager';
import { GamepadInputManager } from '../../src/game/input/gamepadManager';
import {
  createFighterEntity,
  isActivelyGuarding,
  stepFighterState,
} from '../../src/game/combat/stateMachine';
import { getFighterHitbox, getFighterHurtbox, rectsOverlap } from '../../src/game/combat/hitbox';
import { applyHitToDefender, resolveMeleeExchange } from '../../src/game/combat/combatResolver';
import {
  computeMoveFrameData,
  evaluateCustomPaletteUnlocks,
  evaluateGalleryUnlocks,
} from '../../src/game/combat/frameData';
import { ReplayRecorder, sanitizeSavedReplays } from '../../src/game/combat/replayRecorder';
import {
  checkPropHitOverlap,
  createArenaProps,
  damageArenaProp,
} from '../../src/game/stages/stageProps';
import { FightingAIController } from '../../src/game/ai/aiController';
import {
  advanceTournamentBracket,
  createTournamentBracket,
  getNextPlayerMatch,
} from '../../src/game/tournament/bracket';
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

  it('throws break guard, whiff on airborne foes, and clash symmetrically', () => {
    const p1 = createFighterEntity(1, getFighterById('viktor'), 400, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('kairo'), 468, 618, -1);

    const blockInput = createEmptyInput();
    blockInput.block = true;
    p2.state = 'block';

    // Throw triggers from dedicated throw input and breaks explicit guard
    const throwInput = createEmptyInput();
    throwInput.throwPressed = true;
    throwInput.throw = true;
    stepFighterState(p1, throwInput, p2.x, 0.016, true);
    expect(p1.state).toBe('throw');

    const thrown = applyHitToDefender(p1, p2, blockInput, 'throw', 450, 520);
    expect(thrown.blocked).toBe(false);
    expect(p2.state).toBe('knockdown');

    // Throw whiffs against airborne opponents
    const a1 = createFighterEntity(1, getFighterById('kairo'), 400, 618, 1);
    const a2 = createFighterEntity(2, getFighterById('maya'), 468, 520, -1);
    a2.grounded = false;
    a1.state = 'throw';
    a1.activeAttack = 'throw';
    a1.stateTimer = ATTACK_FRAME_DATA.throw.startup + 0.02;
    expect(resolveMeleeExchange(a1, a2, createEmptyInput(), createEmptyInput())).toHaveLength(0);

    // Simultaneous throws trigger a symmetric clash
    const c1 = createFighterEntity(1, getFighterById('kairo'), 400, 618, 1);
    const c2 = createFighterEntity(2, getFighterById('ryuzen'), 468, 618, -1);
    c1.state = 'throw';
    c1.activeAttack = 'throw';
    c1.stateTimer = ATTACK_FRAME_DATA.throw.startup + 0.02;
    c2.state = 'throw';
    c2.activeAttack = 'throw';
    c2.stateTimer = ATTACK_FRAME_DATA.throw.startup + 0.02;
    const clashEvents = resolveMeleeExchange(c1, c2, createEmptyInput(), createEmptyInput());
    expect(clashEvents).toHaveLength(1);
    expect(clashEvents[0].clashed).toBe(true);
    expect(clashEvents[0].damage).toBe(0);
    expect(c1.state).toBe('idle');
    expect(c2.state).toBe('idle');
  });

  it('triggers forward dash and invulnerable backdash with afterimages on double-tap', () => {
    const p1 = createFighterEntity(1, getFighterById('akira'), 400, 618, 1);
    const empty = createEmptyInput();
    const rightTap = createEmptyInput();
    rightTap.right = true;

    // First tap -> release -> second tap within DOUBLE_TAP_WINDOW
    stepFighterState(p1, rightTap, 800, 0.016, true);
    stepFighterState(p1, empty, 800, 0.05, true);
    stepFighterState(p1, rightTap, 800, 0.016, true);
    expect(p1.state).toBe('dash_forward');
    expect(p1.vx).toBeGreaterThan(p1.config.runSpeed);

    // Next step spawns an afterimage silhouette
    stepFighterState(p1, empty, 800, 0.016, true);
    expect(p1.afterimages.length).toBeGreaterThan(0);

    // Backdash grants brief invulnerability
    const p2 = createFighterEntity(1, getFighterById('shadow'), 500, 618, 1);
    const leftTap = createEmptyInput();
    leftTap.left = true;
    stepFighterState(p2, leftTap, 800, 0.016, true);
    stepFighterState(p2, empty, 800, 0.05, true);
    stepFighterState(p2, leftTap, 800, 0.016, true);
    expect(p2.state).toBe('dash_back');
    expect(p2.invulnerableTimer).toBeGreaterThan(0);
  });
});

describe('AI Opponent & Save Sanitization', () => {
  it('AI generates valid InputFrame actions through the same contract', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    try {
      const ai = new FightingAIController('normal');
      const p1 = createFighterEntity(1, getFighterById('kairo'), 300, 618, 1);
      const p2 = createFighterEntity(2, getFighterById('viktor'), 700, 618, -1);

      const decision = ai.decide(p2, p1, 0.016);
      expect(decision.left).toBe(true);
      expect(typeof decision.punchPressed).toBe('boolean');

      const dummyStand = ai.decide(p2, p1, 0.016, 'stand');
      expect(dummyStand.left).toBe(false);
      expect(dummyStand.punch).toBe(false);
    } finally {
      randomSpy.mockRestore();
    }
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

  it('defines distinct mirror-match alternate palettes for all 8 fighters', async () => {
    const { FIGHTER_ROSTER, getFighterPalette } = await import('../../src/data/characters/roster');
    expect(FIGHTER_ROSTER).toHaveLength(8);
    for (const fighter of FIGHTER_ROSTER) {
      const def = getFighterPalette(fighter.id, false);
      const alt = getFighterPalette(fighter.id, true);
      expect(alt.primary).not.toBe(def.primary);
    }
  });

  it('triggers Super Finisher only at max SP, drains meter, grants invulnerability, and deals super damage', () => {
    const p1 = createFighterEntity(1, getFighterById('kairo'), 400, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('blaze'), 500, 618, -1);

    const superInput = createEmptyInput();
    superInput.super = true;
    superInput.superPressed = true;

    // Below 100 SP: must NOT trigger super
    p1.energy = SUPER_ENERGY_COST - 1;
    stepFighterState(p1, superInput, p2.x, 0.016, true);
    expect(p1.state).not.toBe('super');
    expect(p1.energy).toBeGreaterThanOrEqual(SUPER_ENERGY_COST - 1);
    expect(p1.energy).toBeLessThan(SUPER_ENERGY_COST);

    // At 100 SP: triggers super, drains energy to 0, grants startup invulnerability
    p1.energy = SUPER_ENERGY_COST;
    let triggered = false;
    stepFighterState(p1, superInput, p2.x, 0.016, true, {
      onSuperTrigger: () => {
        triggered = true;
      },
    });
    expect(p1.state).toBe('super');
    expect(p1.activeAttack).toBe('super');
    expect(p1.energy).toBe(0);
    expect(p1.invulnerableTimer).toBeGreaterThan(0);
    expect(triggered).toBe(false);

    stepFighterState(p1, createEmptyInput(), p2.x, ATTACK_FRAME_DATA.super.startup + 0.02, true, {
      onSuperTrigger: () => {
        triggered = true;
      },
    });
    expect(triggered).toBe(true);

    // Super hit deals heavy super damage
    const hpBefore = p2.hp;
    const evt = applyHitToDefender(p1, p2, createEmptyInput(), 'super', 480, 510);
    expect(evt.blocked).toBe(false);
    expect(evt.damage).toBeGreaterThanOrEqual(30);
    expect(hpBefore - p2.hp).toBe(evt.damage);
  });

  it('returns rival-specific banter and valid general victory quotes for all 8 fighters', () => {
    expect(getVictoryQuote('kairo', 'blaze')).toContain('Blaze');
    expect(getVictoryQuote('bruno', 'viktor')).toContain('Viktor');
    for (const winner of FIGHTER_ROSTER) {
      for (const loser of FIGHTER_ROSTER) {
        const quote = getVictoryQuote(winner.id, loser.id);
        expect(typeof quote).toBe('string');
        expect(quote.length).toBeGreaterThan(10);
      }
    }
  });

  it('GamepadInputManager safely returns an empty InputFrame when no gamepad API is present', () => {
    const gm = new GamepadInputManager();
    const frame = gm.readPlayer(0);
    expect(frame.left).toBe(false);
    expect(frame.right).toBe(false);
    expect(frame.punch).toBe(false);
    expect(frame.super).toBe(false);
    expect(frame.superPressed).toBe(false);
    expect(gm.consumePausePressed()).toBe(false);
  });

  it('triggers Just-Frame Parry with zero damage, SP gain, and attacker stun', () => {
    const attacker = createFighterEntity(1, getFighterById('bruno'), 400, 618, 1);
    const defender = createFighterEntity(2, getFighterById('kairo'), 470, 618, -1);

    const blockTap = createEmptyInput();
    blockTap.block = true;
    stepFighterState(defender, blockTap, attacker.x, 0.016, true);
    expect(defender.parryWindowTimer).toBeGreaterThan(0);

    const hpBefore = defender.hp;
    const spBefore = defender.energy;
    const evt = applyHitToDefender(attacker, defender, blockTap, 'heavy_kick', 455, 520);
    expect(evt.parried).toBe(true);
    expect(evt.damage).toBe(0);
    expect(defender.hp).toBe(hpBefore);
    expect(defender.energy).toBeCloseTo(spBefore + PARRY_ENERGY_BONUS, 0);
    expect(attacker.state).toBe('hitstun');
    expect(attacker.stunDuration).toBeGreaterThan(0);
  });

  it('applies Counter-Hit bonus damage and extra hitstun during attack startup', () => {
    const attacker = createFighterEntity(1, getFighterById('ryuzen'), 400, 618, 1);
    const idleDef = createFighterEntity(2, getFighterById('kairo'), 470, 618, -1);
    const startupDef = createFighterEntity(2, getFighterById('kairo'), 470, 618, -1);
    startupDef.activeAttack = 'heavy_kick';
    startupDef.state = 'heavy_kick';
    startupDef.stateTimer = ATTACK_FRAME_DATA.heavy_kick.startup * 0.5;

    const normalEvt = applyHitToDefender(
      createFighterEntity(1, getFighterById('ryuzen'), 400, 618, 1),
      idleDef,
      createEmptyInput(),
      'punch',
      455,
      510,
    );
    const counterEvt = applyHitToDefender(
      attacker,
      startupDef,
      createEmptyInput(),
      'punch',
      455,
      510,
    );
    expect(counterEvt.counterHit).toBe(true);
    expect(counterEvt.damage).toBeGreaterThan(normalEvt.damage);
    expect(startupDef.stunDuration).toBeGreaterThan(idleDef.stunDuration);
  });

  it('triggers Wall Bounce once per airborne combo and supports air juggle relaunches', () => {
    const defender = createFighterEntity(2, getFighterById('akira'), ARENA_RIGHT - 4, 520, -1);
    defender.grounded = false;
    defender.state = 'knockdown';
    defender.vx = 420;
    defender.vy = -100;

    let bounced = 0;
    stepFighterState(defender, createEmptyInput(), 400, 0.05, true, {
      onWallBounce: () => {
        bounced++;
      },
    });
    expect(bounced).toBe(1);
    expect(defender.wallBounceUsed).toBe(true);
    expect(defender.vx).toBeLessThan(0);
    expect(defender.vy).toBeLessThan(-300);

    // Airborne juggle relaunch from second strike
    const attacker = createFighterEntity(1, getFighterById('maya'), defender.x - 70, 618, 1);
    const juggleEvt = applyHitToDefender(
      attacker,
      defender,
      createEmptyInput(),
      'punch',
      defender.x - 20,
      defender.y - 80,
    );
    expect(juggleEvt.juggled).toBe(true);
    expect(defender.juggleCount).toBe(1);
    expect(defender.vy).toBeLessThan(-250);
  });

  it('provides pre-fight rival banter and mirror-match lines for all 8 fighters', () => {
    const rival = getIntroBanter('kairo', 'blaze');
    expect(rival.p1Line.length).toBeGreaterThan(8);
    expect(rival.p2Line.length).toBeGreaterThan(8);
    const mirror = getIntroBanter('kairo', 'kairo');
    expect(mirror.p2Line.toLowerCase()).toContain('mirror');
  });

  it('drains Guard Meter on block, restores on parry, and triggers Guard Crush stun at zero', () => {
    const attacker = createFighterEntity(1, getFighterById('bruno'), 400, 618, 1);
    const defender = createFighterEntity(2, getFighterById('kairo'), 470, 618, -1);
    const blockInput = createEmptyInput();
    blockInput.block = true;

    expect(defender.guard).toBe(MAX_GUARD);
    const blockEvt = applyHitToDefender(attacker, defender, blockInput, 'heavy_kick', 455, 520);
    expect(blockEvt.blocked).toBe(true);
    expect(defender.guard).toBe(MAX_GUARD - GUARD_DAMAGE.heavy_kick);

    // Parry restores guard gauge
    const guardAfterBlock = defender.guard;
    defender.parryWindowTimer = 0.1;
    const parryEvt = applyHitToDefender(attacker, defender, blockInput, 'punch', 455, 520);
    expect(parryEvt.parried).toBe(true);
    expect(defender.guard).toBe(Math.min(MAX_GUARD, guardAfterBlock + PARRY_GUARD_RESTORE));

    // Guard Crush triggers when remaining guard drops to zero
    defender.guard = GUARD_DAMAGE.heavy_kick - 1;
    defender.parryWindowTimer = 0;
    defender.invulnerableTimer = 0;
    const crushEvt = applyHitToDefender(attacker, defender, blockInput, 'heavy_kick', 455, 520);
    expect(crushEvt.guardCrushed).toBe(true);
    expect(crushEvt.blocked).toBe(false);
    expect(defender.stunDuration).toBeGreaterThanOrEqual(GUARD_CRUSH_STUN);
    expect(defender.guard).toBe(MAX_GUARD);
  });

  it('advances an 8-fighter Tournament Bracket to crown player champion or CPU champion on loss', () => {
    let bracket = createTournamentBracket('kairo');
    expect(bracket.quarters).toHaveLength(4);
    expect(getNextPlayerMatch(bracket)?.round).toBe('quarter');

    // Win Quarterfinal -> Semifinal -> Grand Final
    bracket = advanceTournamentBracket(bracket, true);
    expect(getNextPlayerMatch(bracket)?.round).toBe('semi');
    bracket = advanceTournamentBracket(bracket, true);
    expect(getNextPlayerMatch(bracket)?.round).toBe('final');
    bracket = advanceTournamentBracket(bracket, true);
    expect(bracket.champion).toBe('kairo');
    expect(bracket.eliminated).toBe(false);
    expect(getNextPlayerMatch(bracket)).toBeNull();

    // Losing in Quarterfinal simulates a valid CPU champion
    let loseBracket = createTournamentBracket('maya');
    loseBracket = advanceTournamentBracket(loseBracket, false);
    expect(loseBracket.eliminated).toBe(true);
    expect(loseBracket.champion).not.toBeNull();
    expect(loseBracket.champion).not.toBe('maya');
  });

  it('evaluates new achievements without duplicates and defines endings for all 8 fighters', () => {
    const baseSave = sanitizeSaveData({ unlockedAchievements: ['first_victory'] });
    const summary = {
      mode: 'tournament' as const,
      difficulty: 'normal' as const,
      won: true,
      p1Id: 'kairo' as const,
      p2Id: 'shadow' as const,
      winnerId: 'kairo' as const,
      winnerName: 'Kairo',
      stageId: 'waterfall_forest' as const,
      roundsWon: 2,
      roundsLost: 0,
      score: 12000,
      maxCombo: 6,
      perfectRounds: 1,
      survivalWins: 0,
      arcadeCompleted: false,
      newHighScore: false,
      parries: 1,
      guardCrushes: 1,
      wallBounces: 1,
      superFinishers: 1,
    };

    const newly = evaluateNewAchievements(baseSave, summary, true);
    expect(newly).not.toContain('first_victory');
    expect(newly).toContain('combo_artist');
    expect(newly).toContain('parry_master');
    expect(newly).toContain('guard_shatter');
    expect(newly).toContain('wall_breaker');
    expect(newly).toContain('superstar');
    expect(newly).toContain('untouchable');
    expect(newly).toContain('tournament_victor');
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(10);

    for (const fighter of FIGHTER_ROSTER) {
      const ending = FIGHTER_ENDINGS[fighter.id];
      expect(ending.epilogueTitle.length).toBeGreaterThan(3);
      expect(ending.story.length).toBeGreaterThan(20);
      expect(ending.closingLine.length).toBeGreaterThan(8);
    }
  });

  it('sanitizes tournament victories, unlocked achievements, and custom P1 key bindings', () => {
    const clean = sanitizeSaveData({
      tournamentVictories: 3,
      unlockedAchievements: ['first_victory', 123, 'parry_master'],
      settings: {
        keyBindingsP1: {
          punch: 'KeyJ',
          invalidAction: 'KeyZ',
          block: 42,
        },
      },
    });
    expect(clean.tournamentVictories).toBe(3);
    expect(clean.unlockedAchievements).toEqual(['first_victory', 'parry_master']);
    expect(clean.settings.keyBindingsP1).toEqual({ punch: 'KeyJ' });
  });

  it('triggers EX Special on Forward+Special at 50 SP with bonus damage, invulnerability, and callback', () => {
    const p1 = createFighterEntity(1, getFighterById('kairo'), 400, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('akira'), 480, 618, -1);

    const exInput = createEmptyInput();
    exInput.right = true;
    exInput.special = true;
    exInput.specialPressed = true;

    // Below 50 SP: falls back to regular special (not ex_special)
    p1.energy = EX_SPECIAL_COST - 1;
    stepFighterState(p1, exInput, p2.x, 0.016, true);
    expect(p1.activeAttack).toBe('special');

    // Reset and test at 50 SP
    const exFighter = createFighterEntity(1, getFighterById('kairo'), 400, 618, 1);
    exFighter.energy = EX_SPECIAL_COST;
    let exTriggered = false;
    stepFighterState(exFighter, exInput, p2.x, 0.016, true, {
      onExSpecialTrigger: () => {
        exTriggered = true;
      },
    });
    expect(exFighter.activeAttack).toBe('ex_special');
    expect(exFighter.state).toBe('special');
    expect(exFighter.energy).toBe(0);
    expect(exFighter.invulnerableTimer).toBeGreaterThan(0);

    stepFighterState(exFighter, createEmptyInput(), p2.x, ATTACK_FRAME_DATA.ex_special.startup + 0.02, true, {
      onExSpecialTrigger: () => {
        exTriggered = true;
      },
    });
    expect(exTriggered).toBe(true);
    expect(ATTACK_FRAME_DATA.ex_special.damage).toBeGreaterThan(ATTACK_FRAME_DATA.special.damage);
    expect(GUARD_DAMAGE.ex_special).toBeGreaterThan(GUARD_DAMAGE.special);
  });

  it('defines 3 valid unique Combo Trials for every fighter (24 total)', () => {
    expect(COMBO_TRIALS).toHaveLength(24);
    const ids = new Set<string>();
    for (const fighter of FIGHTER_ROSTER) {
      const trials = getTrialsForFighter(fighter.id);
      expect(trials).toHaveLength(3);
      for (const trial of trials) {
        expect(ids.has(trial.id)).toBe(false);
        ids.add(trial.id);
        expect(trial.steps.length).toBeGreaterThanOrEqual(2);
        for (const step of trial.steps) {
          expect(ATTACK_FRAME_DATA[step.attack]).toBeDefined();
          expect(step.inputHint.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('safely executes Web Speech announcer calls in headless mode and sanitizes new save fields', () => {
    arcadeAnnouncer.configure(0.8, false, true);
    expect(() => arcadeAnnouncer.announceRound(1, false)).not.toThrow();
    expect(() => arcadeAnnouncer.announceKo(true)).not.toThrow();
    expect(() => arcadeAnnouncer.announceCallout('trial_clear')).not.toThrow();

    const clean = sanitizeSaveData({
      completedTrials: ['kairo_1', 99, 'kairo_1', 'bruno_2'],
      settings: { announcerEnabled: false },
    });
    expect(clean.completedTrials).toEqual(['kairo_1', 'bruno_2']);
    expect(clean.settings.announcerEnabled).toBe(false);
  });

  it('computes 60fps Training frame advantage accurately on hit, block, and counter-hit', () => {
    const punchHit = computeMoveFrameData('punch', false, false);
    const punchBlock = computeMoveFrameData('punch', true, false);
    const punchCounter = computeMoveFrameData('punch', false, true);
    const sweepHit = computeMoveFrameData('sweep', false, false);

    expect(punchHit.startupFrames).toBe(Math.round(ATTACK_FRAME_DATA.punch.startup * 60));
    expect(punchHit.activeFrames).toBe(Math.round(ATTACK_FRAME_DATA.punch.active * 60));
    expect(punchHit.recoveryFrames).toBe(Math.round(ATTACK_FRAME_DATA.punch.recovery * 60));
    expect(punchHit.advantageFrames).toBeGreaterThan(0);
    expect(punchBlock.advantageFrames).toBeLessThan(punchHit.advantageFrames);
    expect(punchCounter.advantageFrames).toBeGreaterThan(punchHit.advantageFrames);
    expect(sweepHit.isKnockdown).toBe(true);
  });

  it('provides Master custom palettes for all 8 fighters and unlocks via win or 3-trial mastery', () => {
    for (const fighter of FIGHTER_ROSTER) {
      expect(FIGHTER_CUSTOM_PALETTES[fighter.id].name.length).toBeGreaterThan(3);
      expect(getFighterPalette(fighter.id, 'custom').primary).toBe(
        FIGHTER_CUSTOM_PALETTES[fighter.id].palette.primary,
      );
    }

    const kairoTrialIds = getTrialsForFighter('kairo').map((t) => t.id);
    const saveAfterTrials = sanitizeSaveData({ completedTrials: kairoTrialIds });
    expect(evaluateCustomPaletteUnlocks(saveAfterTrials)).toContain('kairo');

    const clean = sanitizeSaveData({
      unlockedCustomPalettes: ['kairo', 'bad_id', 'kairo'],
      selectedPalettes: { kairo: 'custom', blaze: 'invalid_variant' },
    });
    expect(clean.unlockedCustomPalettes).toEqual(['kairo']);
    expect(clean.selectedPalettes).toEqual({ kairo: 'custom' });
  });

  it('exposes Jukebox track info for all 5 stages and sanitizes jukeboxTrackOverride', () => {
    for (const stage of STAGE_LIST) {
      const info = STAGE_TRACK_INFO[stage.id];
      expect(info.title.length).toBeGreaterThan(3);
      expect(info.bpm).toBe(stage.musicTempoBpm);
    }

    expect(() => arcadeAudio.startJukeboxTrack('city_rooftop')).not.toThrow();
    expect(arcadeAudio.getPlaybackState().step).toBeGreaterThanOrEqual(0);

    const clean = sanitizeSaveData({
      settings: { jukeboxTrackOverride: 'mountain_dojo' },
    });
    expect(clean.settings.jukeboxTrackOverride).toBe('mountain_dojo');

    const fallback = sanitizeSaveData({
      settings: { jukeboxTrackOverride: 'nonexistent_stage' },
    });
    expect(fallback.settings.jukeboxTrackOverride).toBe('stage_default');
  });

  it('provides lore bios, turnaround sheet specs, and Gallery dossier unlock progression for all 8 fighters', () => {
    expect(TURNAROUND_ANGLES).toHaveLength(4);
    expect(ACTION_SHEET_FRAMES).toHaveLength(6);

    for (const fighter of FIGHTER_ROSTER) {
      const lore = FIGHTER_LORE[fighter.id];
      expect(lore.fullName.length).toBeGreaterThan(3);
      expect(lore.fightingStyle.length).toBeGreaterThan(3);
      expect(lore.backstory.length).toBeGreaterThanOrEqual(2);
      expect(lore.victoryPoseName.length).toBeGreaterThan(3);
      expect(lore.unlockHint.length).toBeGreaterThan(5);
    }

    const baseSave = sanitizeSaveData(null);
    expect(baseSave.unlockedGallery).toEqual(['kairo']);

    const afterWin = evaluateGalleryUnlocks(baseSave, {
      mode: 'arcade',
      difficulty: 'normal',
      won: true,
      winnerName: 'Maya',
      winnerId: 'maya',
      p1Id: 'maya',
      p2Id: 'ryuzen',
      score: 6400,
      roundsWon: 2,
      roundsLost: 0,
      maxCombo: 4,
      perfectRounds: 0,
      survivalWins: 0,
      arcadeCompleted: false,
      stageId: 'city_rooftop',
      newHighScore: false,
    });
    expect(afterWin).toContain('maya');
    expect(afterWin).toContain('ryuzen');

    const afterTrial = evaluateGalleryUnlocks(
      sanitizeSaveData({ completedTrials: ['akira_1'] }),
    );
    expect(afterTrial).toContain('akira');

    const clean = sanitizeSaveData({
      unlockedGallery: ['blaze', 'invalid_fighter', 'blaze'],
    });
    expect(clean.unlockedGallery).toEqual(['kairo', 'blaze']);
  });

  it('supports air blocking for high/mid attacks and overhead jump-ins against crouch-only block', () => {
    const attacker = createFighterEntity(1, getFighterById('kairo'), 400, 500, 1);
    attacker.grounded = false;
    attacker.isAirAttack = true;

    const airDef = createFighterEntity(2, getFighterById('akira'), 480, 500, -1);
    airDef.grounded = false;
    airDef.state = 'jump';
    const holdBack = createEmptyInput();
    holdBack.right = true; // Akira faces left

    expect(isActivelyGuarding(airDef, holdBack, 'mid', true)).toBe(true);
    expect(isActivelyGuarding(airDef, holdBack, 'low', false)).toBe(false);

    // Jump-in air attack beats crouching-only back-block
    const crouchDef = createFighterEntity(2, getFighterById('bruno'), 480, 618, -1);
    crouchDef.state = 'crouch';
    const crouchBack = createEmptyInput();
    crouchBack.down = true;
    crouchBack.right = true;
    const hitEvt = applyHitToDefender(attacker, crouchDef, crouchBack, 'heavy_kick', 460, 540);
    expect(hitEvt.blocked).toBe(false);
    expect(hitEvt.airHit).toBe(true);
  });

  it('triggers Super Dash homing chase and air special hover cancel', () => {
    const p1 = createFighterEntity(1, getFighterById('kairo'), 320, 618, 1);
    p1.energy = 60;
    let dashed = false;
    const dashInput = createEmptyInput();
    dashInput.superDashPressed = true;
    dashInput.superDash = true;

    stepFighterState(
      p1,
      dashInput,
      820,
      0.016,
      true,
      {
        onSuperDash: () => {
          dashed = true;
        },
      },
      520,
    );
    expect(dashed).toBe(true);
    expect(p1.superDashTimer).toBeGreaterThan(0);
    expect(p1.energy).toBeCloseTo(60 - SUPER_DASH_COST, 0);
    expect(p1.vx).toBeGreaterThan(400);

    // Cancel airborne Super Dash straight into air special with hover stall
    const spInput = createEmptyInput();
    spInput.special = true;
    spInput.specialPressed = true;
    stepFighterState(p1, spInput, 820, 0.016, true, {}, 520);
    expect(p1.activeAttack).toBe('special');
    expect(p1.vy).toBeLessThanOrEqual(60);
  });

  it('activates Comeback Rage at <= 25% HP and multiplies damage by 1.2x', () => {
    const p1 = createFighterEntity(1, getFighterById('blaze'), 400, 618, 1);
    const p2Normal = createFighterEntity(2, getFighterById('kairo'), 470, 618, -1);
    const p2Rage = createFighterEntity(2, getFighterById('kairo'), 470, 618, -1);

    const normalHit = applyHitToDefender(p1, p2Normal, createEmptyInput(), 'heavy_kick', 450, 520);

    p1.comboCount = 0;
    p1.comboTimer = 0;
    p1.hp = Math.floor(p1.config.maxHp * RAGE_HP_THRESHOLD);
    let rageFired = false;
    stepFighterState(p1, createEmptyInput(), p2Rage.x, 0.016, true, {
      onRageActivate: () => {
        rageFired = true;
      },
    });
    expect(rageFired).toBe(true);
    expect(p1.rageActive).toBe(true);

    const rageHit = applyHitToDefender(p1, p2Rage, createEmptyInput(), 'heavy_kick', 450, 520);
    expect(rageHit.damage).toBeGreaterThan(normalHit.damage);
  });

  it('spawns, overlaps, and shatters destructible arena corner props', () => {
    const props = createArenaProps(STAGE_LIST[0]);
    expect(props).toHaveLength(2);
    expect(props[0].broken).toBe(false);

    const hitProp = checkPropHitOverlap(
      { x: props[0].x - 10, y: props[0].y - 50, width: 30, height: 30 },
      props,
    );
    expect(hitProp).toBe(props[0]);

    const first = damageArenaProp(props[0], 1);
    expect(first.damaged).toBe(true);
    expect(first.brokenNow).toBe(false);

    const second = damageArenaProp(props[0], 1);
    expect(second.brokenNow).toBe(true);
    expect(props[0].broken).toBe(true);
    expect(
      checkPropHitOverlap(
        { x: props[0].x - 10, y: props[0].y - 50, width: 30, height: 30 },
        props,
      ),
    ).toBeNull();
  });

  it('records compact match replays and sanitizes/caps savedReplays storage', () => {
    const recorder = new ReplayRecorder();
    const p1 = createFighterEntity(1, getFighterById('kairo'), 390, 618, 1);
    const p2 = createFighterEntity(2, getFighterById('akira'), 890, 618, -1);

    for (let i = 0; i < 6; i++) {
      p1.x += 12;
      recorder.sample(0.1, 1, 99 - i, p1, p2, i === 0 ? 'FIGHT!' : undefined);
    }
    expect(recorder.getFrameCount()).toBe(6);

    const saved = recorder.buildSavedReplay(
      {
        mode: 'versus',
        difficulty: 'normal',
        won: true,
        winnerName: 'Kairo',
        winnerId: 'kairo',
        p1Id: 'kairo',
        p2Id: 'akira',
        score: 4800,
        roundsWon: 2,
        roundsLost: 0,
        maxCombo: 3,
        perfectRounds: 0,
        survivalWins: 0,
        arcadeCompleted: false,
        stageId: 'waterfall_forest',
        newHighScore: false,
      },
      'waterfall_forest',
      'default',
      'alt',
    );
    expect(saved).not.toBeNull();
    expect(saved!.frames.length).toBe(6);
    expect(saved!.title).toBe('Kairo vs Akira');

    const overflow = Array.from({ length: MAX_SAVED_REPLAYS + 3 }, (_, idx) => ({
      ...saved!,
      id: `rep_${idx}`,
    }));
    const clean = sanitizeSavedReplays([...overflow, { bad: true }]);
    expect(clean).toHaveLength(MAX_SAVED_REPLAYS);
  });
});
