import {
  ARENA_LEFT,
  ARENA_RIGHT,
  ATTACK_FRAME_DATA,
  BACKDASH_INVULN_DURATION,
  DASH_BACK_DURATION,
  DASH_FORWARD_DURATION,
  DOUBLE_TAP_WINDOW,
  EX_SPECIAL_COST,
  EX_SPECIAL_INVULN,
  GRAVITY,
  GUARD_REGEN_RATE,
  INPUT_BUFFER_WINDOW,
  MAX_ENERGY,
  MAX_GUARD,
  PARRY_WINDOW,
  RAGE_ENERGY_REGEN_MULT,
  RAGE_HP_THRESHOLD,
  SUPER_DASH_COOLDOWN,
  SUPER_DASH_COST,
  SUPER_DASH_DURATION,
  SUPER_DASH_SPEED,
  SUPER_ENERGY_COST,
  WALL_BOUNCE_MIN_VX,
  WALL_BOUNCE_VX,
  WALL_BOUNCE_VY,
} from '../config/constants';
import type {
  AttackKind,
  FighterConfig,
  FighterPoseState,
  InputFrame,
  PaletteVariant,
} from '../types';

export interface AfterimageGhost {
  x: number;
  y: number;
  facing: 1 | -1;
  state: FighterPoseState;
  stateTimer: number;
  activeAttack: AttackKind | null;
  age: number;
  maxAge: number;
}

export interface FighterEntity {
  player: 1 | 2;
  config: FighterConfig;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  groundY: number;

  hp: number;
  displayHp: number;
  energy: number;
  guard: number;
  score: number;
  roundsWon: number;

  state: FighterPoseState;
  stateTimer: number;
  stunDuration: number;
  activeAttack: AttackKind | null;
  attackHasHit: boolean;
  specialSpawned: boolean;

  comboCount: number;
  comboDamage: number;
  comboTimer: number;
  maxCombo: number;

  hitFlashTimer: number;
  squashX: number;
  squashY: number;
  invulnerableTimer: number;
  animTime: number;

  bufferedAttack: AttackKind | null;
  bufferedTimer: number;
  jumpBufferTimer: number;

  // Dash, double-tap, afterimage & mirror-match palette state
  lastTapDir: -1 | 0 | 1;
  lastTapTimer: number;
  prevLeftHeld: boolean;
  prevRightHeld: boolean;
  afterimageTimer: number;
  afterimages: AfterimageGhost[];
  useAltPalette: boolean;
  paletteVariant: PaletteVariant;

  // Parry, wall bounce & air juggle state
  parryWindowTimer: number;
  prevBlockHeld: boolean;
  prevBackHeld: boolean;
  wallBounceUsed: boolean;
  juggleCount: number;

  // Air combat, Super Dash chase & Comeback Rage boost
  isAirAttack: boolean;
  superDashTimer: number;
  superDashCooldown: number;
  rageActive: boolean;
  rageTriggeredOnce: boolean;
}

export function createFighterEntity(
  player: 1 | 2,
  config: FighterConfig,
  spawnX: number,
  groundY: number,
  facing: 1 | -1,
): FighterEntity {
  return {
    player,
    config,
    x: spawnX,
    y: groundY,
    vx: 0,
    vy: 0,
    facing,
    grounded: true,
    groundY,
    hp: config.maxHp,
    displayHp: config.maxHp,
    energy: 30,
    guard: MAX_GUARD,
    score: 0,
    roundsWon: 0,
    state: 'idle',
    stateTimer: 0,
    stunDuration: 0,
    activeAttack: null,
    attackHasHit: false,
    specialSpawned: false,
    comboCount: 0,
    comboDamage: 0,
    comboTimer: 0,
    maxCombo: 0,
    hitFlashTimer: 0,
    squashX: 1,
    squashY: 1,
    invulnerableTimer: 0,
    animTime: player === 1 ? 0 : 1.7,
    bufferedAttack: null,
    bufferedTimer: 0,
    jumpBufferTimer: 0,
    lastTapDir: 0,
    lastTapTimer: 0,
    prevLeftHeld: false,
    prevRightHeld: false,
    afterimageTimer: 0,
    afterimages: [],
    useAltPalette: false,
    paletteVariant: 'default',
    parryWindowTimer: 0,
    prevBlockHeld: false,
    prevBackHeld: false,
    wallBounceUsed: false,
    juggleCount: 0,
    isAirAttack: false,
    superDashTimer: 0,
    superDashCooldown: 0,
    rageActive: false,
    rageTriggeredOnce: false,
  };
}

export function resetFighterForRound(
  f: FighterEntity,
  spawnX: number,
  facing: 1 | -1,
  hpOverride?: number,
): void {
  f.x = spawnX;
  f.y = f.groundY;
  f.vx = 0;
  f.vy = 0;
  f.facing = facing;
  f.grounded = true;
  f.hp = hpOverride !== undefined ? Math.max(1, Math.min(f.config.maxHp, hpOverride)) : f.config.maxHp;
  f.displayHp = f.hp;
  f.energy = Math.max(30, f.energy * 0.5);
  f.guard = MAX_GUARD;
  f.state = 'idle';
  f.stateTimer = 0;
  f.stunDuration = 0;
  f.activeAttack = null;
  f.attackHasHit = false;
  f.specialSpawned = false;
  f.comboCount = 0;
  f.comboDamage = 0;
  f.comboTimer = 0;
  f.hitFlashTimer = 0;
  f.squashX = 1;
  f.squashY = 1;
  f.invulnerableTimer = 0;
  f.bufferedAttack = null;
  f.bufferedTimer = 0;
  f.jumpBufferTimer = 0;
  f.lastTapDir = 0;
  f.lastTapTimer = 0;
  f.prevLeftHeld = false;
  f.prevRightHeld = false;
  f.afterimageTimer = 0;
  f.afterimages = [];
  f.parryWindowTimer = 0;
  f.prevBlockHeld = false;
  f.prevBackHeld = false;
  f.wallBounceUsed = false;
  f.juggleCount = 0;
  f.isAirAttack = false;
  f.superDashTimer = 0;
  f.superDashCooldown = 0;
  f.rageActive = false;
  f.rageTriggeredOnce = false;
}

export function isAttackState(state: FighterPoseState): boolean {
  return (
    state === 'punch' ||
    state === 'light_kick' ||
    state === 'heavy_kick' ||
    state === 'uppercut' ||
    state === 'sweep' ||
    state === 'throw' ||
    state === 'special' ||
    state === 'super'
  );
}

export function canStartAction(state: FighterPoseState): boolean {
  return (
    state === 'idle' ||
    state === 'walk_forward' ||
    state === 'walk_back' ||
    state === 'run' ||
    state === 'dash_forward' ||
    state === 'dash_back' ||
    state === 'crouch' ||
    state === 'block'
  );
}

export function canCancelIntoSpecial(f: FighterEntity): boolean {
  if (
    !isAttackState(f.state) ||
    !f.activeAttack ||
    f.activeAttack === 'special' ||
    f.activeAttack === 'ex_special' ||
    f.activeAttack === 'super'
  ) {
    return false;
  }
  if (!f.attackHasHit) return false;
  const data = ATTACK_FRAME_DATA[f.activeAttack];
  return f.stateTimer >= data.startup;
}

export function canCancelNormalCombo(f: FighterEntity, next: AttackKind): boolean {
  if (!f.attackHasHit || !f.activeAttack) return false;
  const data = ATTACK_FRAME_DATA[f.activeAttack];
  if (f.stateTimer < data.startup + data.active * 0.5) return false;
  if (
    f.activeAttack === 'punch' &&
    (next === 'light_kick' || next === 'heavy_kick' || next === 'uppercut' || next === 'sweep')
  ) {
    return true;
  }
  if (
    f.activeAttack === 'light_kick' &&
    (next === 'heavy_kick' || next === 'uppercut' || next === 'sweep')
  ) {
    return true;
  }
  return false;
}

export interface StepFighterCallbacks {
  onJump?: (f: FighterEntity) => void;
  onDash?: (f: FighterEntity, kind: 'dash_forward' | 'dash_back') => void;
  onAttackStart?: (f: FighterEntity, kind: AttackKind) => void;
  onSpecialTrigger?: (f: FighterEntity) => void;
  onExSpecialTrigger?: (f: FighterEntity) => void;
  onSuperTrigger?: (f: FighterEntity) => void;
  onLand?: (f: FighterEntity) => void;
  onWallBounce?: (f: FighterEntity, wallX: number, hitY: number) => void;
  onSuperDash?: (f: FighterEntity) => void;
  onRageActivate?: (f: FighterEntity) => void;
}

export function stepFighterState(
  f: FighterEntity,
  input: InputFrame,
  opponentX: number,
  dt: number,
  combatEnabled: boolean,
  callbacks: StepFighterCallbacks = {},
  opponentY?: number,
): void {
  f.animTime += dt;
  f.stateTimer += dt;
  f.hitFlashTimer = Math.max(0, f.hitFlashTimer - dt);
  f.invulnerableTimer = Math.max(0, f.invulnerableTimer - dt);
  f.parryWindowTimer = Math.max(0, f.parryWindowTimer - dt);
  f.superDashCooldown = Math.max(0, f.superDashCooldown - dt);

  // Track Comeback Rage Boost at <= 25% HP
  const inRage = f.hp > 0 && f.hp / f.config.maxHp <= RAGE_HP_THRESHOLD;
  f.rageActive = inRage;
  if (combatEnabled && inRage && !f.rageTriggeredOnce) {
    f.rageTriggeredOnce = true;
    callbacks.onRageActivate?.(f);
  }

  // Track fresh block / back taps for Just-Frame Parry window
  const holdingBackNow =
    (f.facing === 1 && input.left) || (f.facing === -1 && input.right);
  const blockJustPressed = input.block && !f.prevBlockHeld;
  const backJustPressed = holdingBackNow && !f.prevBackHeld;
  if (
    combatEnabled &&
    f.grounded &&
    f.state !== 'hitstun' &&
    f.state !== 'knockdown' &&
    f.state !== 'defeat' &&
    (blockJustPressed || backJustPressed)
  ) {
    f.parryWindowTimer = PARRY_WINDOW;
  }
  f.prevBlockHeld = input.block;
  f.prevBackHeld = holdingBackNow;

  // Relax squash/stretch smoothly back to 1
  const relax = Math.min(1, dt * 15);
  f.squashX += (1 - f.squashX) * relax;
  f.squashY += (1 - f.squashY) * relax;

  // Smooth trailing damage bar
  if (f.displayHp > f.hp) {
    f.displayHp = Math.max(f.hp, f.displayHp - dt * 36);
  } else {
    f.displayHp = f.hp;
  }

  // Decay combo readout after idle grace period
  if (f.comboTimer > 0) {
    f.comboTimer -= dt;
    if (f.comboTimer <= 0) {
      f.comboCount = 0;
      f.comboDamage = 0;
    }
  }

  // Age and prune dash/special afterimages
  for (let i = f.afterimages.length - 1; i >= 0; i--) {
    f.afterimages[i].age += dt;
    if (f.afterimages[i].age >= f.afterimages[i].maxAge) {
      f.afterimages.splice(i, 1);
    }
  }
  if (
    f.state === 'dash_forward' ||
    f.state === 'dash_back' ||
    f.state === 'special' ||
    f.state === 'super' ||
    f.superDashTimer > 0
  ) {
    f.afterimageTimer -= dt;
    if (f.afterimageTimer <= 0) {
      f.afterimageTimer = 0.032;
      f.afterimages.push({
        x: f.x,
        y: f.y,
        facing: f.facing,
        state: f.state,
        stateTimer: f.stateTimer,
        activeAttack: f.activeAttack,
        age: 0,
        maxAge: 0.24,
      });
      if (f.afterimages.length > 6) {
        f.afterimages.shift();
      }
    }
  } else {
    f.afterimageTimer = 0;
  }

  // Track double-tap dash timer & fresh directional edges
  if (f.lastTapTimer > 0) {
    f.lastTapTimer = Math.max(0, f.lastTapTimer - dt);
    if (f.lastTapTimer === 0) f.lastTapDir = 0;
  }
  const leftJustPressed = input.left && !f.prevLeftHeld;
  const rightJustPressed = input.right && !f.prevRightHeld;
  f.prevLeftHeld = input.left;
  f.prevRightHeld = input.right;

  let doubleTapDir: -1 | 0 | 1 = 0;
  if (leftJustPressed && !rightJustPressed) {
    if (f.lastTapDir === -1 && f.lastTapTimer > 0) {
      doubleTapDir = -1;
      f.lastTapDir = 0;
      f.lastTapTimer = 0;
    } else {
      f.lastTapDir = -1;
      f.lastTapTimer = DOUBLE_TAP_WINDOW;
    }
  } else if (rightJustPressed && !leftJustPressed) {
    if (f.lastTapDir === 1 && f.lastTapTimer > 0) {
      doubleTapDir = 1;
      f.lastTapDir = 0;
      f.lastTapTimer = 0;
    } else {
      f.lastTapDir = 1;
      f.lastTapTimer = DOUBLE_TAP_WINDOW;
    }
  }

  // Update input buffers
  if (f.bufferedTimer > 0) {
    f.bufferedTimer -= dt;
    if (f.bufferedTimer <= 0) f.bufferedAttack = null;
  }
  if (f.jumpBufferTimer > 0) f.jumpBufferTimer -= dt;

  if (combatEnabled) {
    const holdingForward = (f.facing === 1 && input.right) || (f.facing === -1 && input.left);
    if (
      (input.superPressed || (input.specialPressed && input.down)) &&
      f.energy >= SUPER_ENERGY_COST
    ) {
      f.bufferedAttack = 'super';
      f.bufferedTimer = INPUT_BUFFER_WINDOW;
    } else if (input.specialPressed && holdingForward && f.energy >= EX_SPECIAL_COST) {
      f.bufferedAttack = 'ex_special';
      f.bufferedTimer = INPUT_BUFFER_WINDOW;
    } else if (input.specialPressed) {
      f.bufferedAttack = 'special';
      f.bufferedTimer = INPUT_BUFFER_WINDOW;
    } else if (
      (input.throwPressed || (input.punchPressed && input.lightKickPressed)) &&
      f.grounded
    ) {
      f.bufferedAttack = 'throw';
      f.bufferedTimer = INPUT_BUFFER_WINDOW;
    } else if (input.heavyKickPressed && input.down && f.grounded) {
      f.bufferedAttack = 'sweep';
      f.bufferedTimer = INPUT_BUFFER_WINDOW;
    } else if (input.punchPressed && input.down && f.grounded) {
      f.bufferedAttack = 'uppercut';
      f.bufferedTimer = INPUT_BUFFER_WINDOW;
    } else if (input.heavyKickPressed) {
      f.bufferedAttack = 'heavy_kick';
      f.bufferedTimer = INPUT_BUFFER_WINDOW;
    } else if (input.lightKickPressed) {
      f.bufferedAttack = 'light_kick';
      f.bufferedTimer = INPUT_BUFFER_WINDOW;
    } else if (input.punchPressed) {
      f.bufferedAttack = 'punch';
      f.bufferedTimer = INPUT_BUFFER_WINDOW;
    }
    if (input.jumpPressed) {
      f.jumpBufferTimer = INPUT_BUFFER_WINDOW;
    }
  }

  // Keep facing opponent whenever grounded and non-locked
  if (
    f.grounded &&
    (f.state === 'idle' ||
      f.state === 'walk_forward' ||
      f.state === 'walk_back' ||
      f.state === 'crouch' ||
      f.state === 'block')
  ) {
    if (Math.abs(opponentX - f.x) > 8) {
      f.facing = opponentX >= f.x ? 1 : -1;
    }
  }

  // Locked round-end poses
  if (f.state === 'victory' || f.state === 'defeat') {
    f.vx *= Math.max(0, 1 - dt * 10);
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Knockdown state
  if (f.state === 'knockdown') {
    f.vx *= Math.max(0, 1 - dt * (f.grounded ? 7.5 : 1.2));
    applyKinematics(f, dt, callbacks);
    if (f.grounded && f.stateTimer >= f.stunDuration) {
      f.state = 'idle';
      f.stateTimer = 0;
      f.invulnerableTimer = 0.25;
      f.wallBounceUsed = false;
      f.juggleCount = 0;
      f.squashX = 1.08;
      f.squashY = 0.92;
    }
    return;
  }

  // Hitstun state
  if (f.state === 'hitstun') {
    f.vx *= Math.max(0, 1 - dt * (f.grounded ? 9.5 : 1.2));
    applyKinematics(f, dt, callbacks);
    if (f.stateTimer >= f.stunDuration && f.grounded) {
      f.state = 'idle';
      f.stateTimer = 0;
    }
    return;
  }

  // Attacking states
  if (isAttackState(f.state) && f.activeAttack) {
    const data = ATTACK_FRAME_DATA[f.activeAttack];
    const totalDuration = data.startup + data.active + data.recovery;

    // Trigger signature special / EX special / super effect once at startup end
    if (
      (f.activeAttack === 'special' ||
        f.activeAttack === 'ex_special' ||
        f.activeAttack === 'super') &&
      !f.specialSpawned &&
      f.stateTimer >= data.startup
    ) {
      f.specialSpawned = true;
      if (f.activeAttack === 'super') {
        callbacks.onSuperTrigger?.(f);
      } else if (f.activeAttack === 'ex_special') {
        callbacks.onExSpecialTrigger?.(f);
      } else {
        callbacks.onSpecialTrigger?.(f);
      }
    }

    // Check normal->normal, normal->special, normal->ex_special, or normal->super cancel
    if (combatEnabled && f.bufferedAttack) {
      const next = f.bufferedAttack;
      if (
        next === 'super' &&
        f.energy >= SUPER_ENERGY_COST &&
        canCancelIntoSpecial(f)
      ) {
        startAttack(f, 'super', callbacks);
        applyKinematics(f, dt, callbacks);
        return;
      }
      if (
        next === 'ex_special' &&
        f.energy >= EX_SPECIAL_COST &&
        canCancelIntoSpecial(f)
      ) {
        startAttack(f, 'ex_special', callbacks);
        applyKinematics(f, dt, callbacks);
        return;
      }
      if (
        next === 'special' &&
        f.energy >= f.config.specialCost &&
        canCancelIntoSpecial(f)
      ) {
        startAttack(f, 'special', callbacks);
        applyKinematics(f, dt, callbacks);
        return;
      }
      if (
        next !== 'special' &&
        next !== 'ex_special' &&
        next !== 'super' &&
        canCancelNormalCombo(f, next)
      ) {
        startAttack(f, next, callbacks);
        applyKinematics(f, dt, callbacks);
        return;
      }
    }

    // Forward drift for dynamic strikes
    if (f.grounded) {
      f.vx *= Math.max(0, 1 - dt * 11);
    }

    if (f.stateTimer >= totalDuration) {
      f.activeAttack = null;
      f.attackHasHit = false;
      f.specialSpawned = false;
      f.isAirAttack = false;
      f.state = f.grounded ? 'idle' : 'jump';
      f.stateTimer = 0;
    }

    // Allow Super Dash chase cancel out of a connected normal attack (e.g. launcher follow-up!)
    const superDashReq = Boolean(input.superDashPressed || (input.run && input.heavyKickPressed));
    if (
      combatEnabled &&
      superDashReq &&
      f.attackHasHit &&
      f.superDashCooldown <= 0 &&
      f.energy >= SUPER_DASH_COST
    ) {
      startSuperDash(f, opponentX, opponentY ?? f.groundY, callbacks);
      applyKinematics(f, dt, callbacks);
      return;
    }

    applyKinematics(f, dt, callbacks);
    return;
  }

  // Neutral movement / guard / attacks
  if (!combatEnabled) {
    f.superDashTimer = 0;
    f.vx *= Math.max(0, 1 - dt * 12);
    if (f.grounded) f.state = 'idle';
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Active Super Dash homing chase (cancelable into air normals or specials at any time!)
  if (f.superDashTimer > 0) {
    f.superDashTimer = Math.max(0, f.superDashTimer - dt);
    const targetY = opponentY ?? f.groundY;
    const dx = opponentX - f.x;
    const dy = (targetY - 30) - f.y;
    const dist = Math.hypot(dx, dy);

    if (f.bufferedAttack) {
      const want = f.bufferedAttack;
      f.superDashTimer = 0;
      if (want === 'super' && f.energy >= SUPER_ENERGY_COST) {
        startAttack(f, 'super', callbacks);
      } else if (want === 'ex_special' && f.energy >= EX_SPECIAL_COST) {
        startAttack(f, 'ex_special', callbacks);
      } else if (want === 'special' && f.energy >= f.config.specialCost) {
        startAttack(f, 'special', callbacks);
      } else if (want !== 'throw') {
        startAttack(f, want, callbacks);
      }
      applyKinematics(f, dt, callbacks);
      return;
    }

    if (dist < 96 || f.superDashTimer <= 0) {
      f.superDashTimer = 0;
      f.vx *= 0.42;
      f.vy = Math.min(f.vy, -80);
      f.state = f.grounded ? 'idle' : 'jump';
      f.stateTimer = 0;
    } else {
      f.facing = dx >= 0 ? 1 : -1;
      f.vx = (dx / dist) * SUPER_DASH_SPEED;
      f.vy = Math.max(-520, Math.min(460, (dy / dist) * SUPER_DASH_SPEED * 0.72));
      f.state = 'dash_forward';
    }
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Trigger Super Dash chase from neutral or mid-air
  const triggerSuperDash = Boolean(input.superDashPressed || (input.run && input.heavyKickPressed));
  if (
    triggerSuperDash &&
    f.superDashCooldown <= 0 &&
    f.energy >= SUPER_DASH_COST &&
    (canStartAction(f.state) || !f.grounded)
  ) {
    startSuperDash(f, opponentX, opponentY ?? f.groundY, callbacks);
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Check buffered attack launch (throws only launch while grounded)
  if (f.bufferedAttack) {
    const want = f.bufferedAttack;
    const canCancelDash =
      (f.state !== 'dash_forward' && f.state !== 'dash_back') || f.stateTimer >= 0.05;
    if (want === 'super') {
      if (f.energy >= SUPER_ENERGY_COST && ((canStartAction(f.state) && canCancelDash) || !f.grounded)) {
        startAttack(f, 'super', callbacks);
        applyKinematics(f, dt, callbacks);
        return;
      }
    } else if (want === 'ex_special') {
      if (f.energy >= EX_SPECIAL_COST && ((canStartAction(f.state) && canCancelDash) || !f.grounded)) {
        startAttack(f, 'ex_special', callbacks);
        applyKinematics(f, dt, callbacks);
        return;
      }
    } else if (want === 'special') {
      if (f.energy >= f.config.specialCost && ((canStartAction(f.state) && canCancelDash) || !f.grounded)) {
        startAttack(f, 'special', callbacks);
        applyKinematics(f, dt, callbacks);
        return;
      }
    } else if (want === 'throw') {
      if (f.grounded && canStartAction(f.state) && canCancelDash) {
        startAttack(f, 'throw', callbacks);
        applyKinematics(f, dt, callbacks);
        return;
      }
    } else if ((canStartAction(f.state) && canCancelDash) || (!f.grounded && f.state === 'jump')) {
      startAttack(f, want, callbacks);
      applyKinematics(f, dt, callbacks);
      return;
    }
  }

  // Air control (with air blocking when holding back or explicit block button)
  if (!f.grounded) {
    const holdingBackAir = (f.facing === 1 && input.left) || (f.facing === -1 && input.right);
    if (input.block || holdingBackAir) {
      f.state = 'block';
    } else {
      f.state = 'jump';
    }
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Active forward/back dash momentum
  if (f.state === 'dash_forward' || f.state === 'dash_back') {
    const dashDuration =
      f.state === 'dash_forward' ? DASH_FORWARD_DURATION : DASH_BACK_DURATION;
    if (f.jumpBufferTimer > 0 && f.stateTimer >= 0.05) {
      f.vy = f.config.jumpVelocity;
      f.grounded = false;
      f.state = 'jump';
      f.stateTimer = 0;
      f.jumpBufferTimer = 0;
      f.squashX = 0.86;
      f.squashY = 1.16;
      callbacks.onJump?.(f);
      applyKinematics(f, dt, callbacks);
      return;
    }
    f.vx *= Math.max(0, 1 - dt * 2.4);
    if (f.stateTimer >= dashDuration) {
      f.state = 'idle';
      f.stateTimer = 0;
      f.vx *= 0.35;
    }
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Trigger double-tap dash / backdash
  if (doubleTapDir !== 0 && canStartAction(f.state)) {
    const kind: 'dash_forward' | 'dash_back' =
      doubleTapDir === f.facing ? 'dash_forward' : 'dash_back';
    f.state = kind;
    f.stateTimer = 0;
    f.vx =
      kind === 'dash_forward'
        ? f.facing * f.config.runSpeed * 1.18
        : -f.facing * f.config.runSpeed * 0.96;
    if (kind === 'dash_back') {
      f.invulnerableTimer = BACKDASH_INVULN_DURATION;
    }
    f.squashX = 1.14;
    f.squashY = 0.88;
    f.afterimageTimer = 0;
    callbacks.onDash?.(f, kind);
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Jump start
  if (f.jumpBufferTimer > 0 && canStartAction(f.state)) {
    f.vy = f.config.jumpVelocity;
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    f.vx = moveDir * f.config.walkSpeed * 1.12;
    f.grounded = false;
    f.state = 'jump';
    f.stateTimer = 0;
    f.jumpBufferTimer = 0;
    f.squashX = 0.86;
    f.squashY = 1.16;
    callbacks.onJump?.(f);
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Explicit block button OR holding back
  const holdingBack = (f.facing === 1 && input.left) || (f.facing === -1 && input.right);
  if (input.block) {
    f.state = 'block';
    f.vx *= Math.max(0, 1 - dt * 14);
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Crouch
  if (input.down) {
    f.state = 'crouch';
    f.vx *= Math.max(0, 1 - dt * 14);
    applyKinematics(f, dt, callbacks);
    return;
  }

  // Horizontal movement
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (moveDir !== 0) {
    const isForward = moveDir === f.facing;
    if (isForward && input.run) {
      f.vx = moveDir * f.config.runSpeed;
      f.state = 'run';
    } else if (isForward) {
      f.vx = moveDir * f.config.walkSpeed;
      f.state = 'walk_forward';
    } else {
      f.vx = moveDir * f.config.walkSpeed * 0.82;
      f.state = holdingBack ? 'walk_back' : 'walk_forward';
    }
  } else {
    f.vx *= Math.max(0, 1 - dt * 16);
    if (Math.abs(f.vx) < 8) f.vx = 0;
    f.state = 'idle';
  }

  // Slow passive energy recovery (accelerated by Comeback Rage) and guard regeneration
  const energyRegenMult = f.rageActive ? RAGE_ENERGY_REGEN_MULT : 1;
  f.energy = Math.min(MAX_ENERGY, f.energy + dt * 1.5 * energyRegenMult);
  f.guard = Math.min(MAX_GUARD, f.guard + dt * GUARD_REGEN_RATE);

  applyKinematics(f, dt, callbacks);
}

function startSuperDash(
  f: FighterEntity,
  opponentX: number,
  opponentY: number,
  callbacks: StepFighterCallbacks,
): void {
  f.energy = Math.max(0, f.energy - SUPER_DASH_COST);
  f.superDashTimer = SUPER_DASH_DURATION;
  f.superDashCooldown = SUPER_DASH_COOLDOWN;
  f.activeAttack = null;
  f.attackHasHit = false;
  f.specialSpawned = false;
  f.isAirAttack = false;
  f.bufferedAttack = null;
  f.bufferedTimer = 0;
  f.state = 'dash_forward';
  f.stateTimer = 0;
  f.afterimageTimer = 0;
  f.squashX = 1.2;
  f.squashY = 0.84;

  const dx = opponentX - f.x;
  const dy = (opponentY - 40) - f.y;
  const dist = Math.max(1, Math.hypot(dx, dy));
  f.facing = dx >= 0 ? 1 : -1;
  f.vx = (dx / dist) * SUPER_DASH_SPEED;
  if (f.grounded) {
    f.grounded = false;
    f.vy = Math.min(-180, (dy / dist) * SUPER_DASH_SPEED * 0.65);
  } else {
    f.vy = Math.max(-460, Math.min(360, (dy / dist) * SUPER_DASH_SPEED * 0.72));
  }
  callbacks.onSuperDash?.(f);
}

function startAttack(
  f: FighterEntity,
  kind: AttackKind,
  callbacks: StepFighterCallbacks,
): void {
  if (kind === 'super') {
    f.energy = 0;
    f.squashX = 1.16;
    f.squashY = 0.88;
    f.invulnerableTimer = 0.28;
  } else if (kind === 'ex_special') {
    f.energy = Math.max(0, f.energy - EX_SPECIAL_COST);
    f.squashX = 1.15;
    f.squashY = 0.89;
    f.invulnerableTimer = EX_SPECIAL_INVULN;
  } else if (kind === 'special') {
    f.energy = Math.max(0, f.energy - f.config.specialCost);
    f.squashX = 1.12;
    f.squashY = 0.92;
  } else if (kind === 'heavy_kick' || kind === 'sweep') {
    f.squashX = 1.11;
    f.squashY = 0.91;
  } else if (kind === 'uppercut') {
    f.squashX = 0.86;
    f.squashY = 1.18;
    // Slight invulnerable anti-air frames at launch
    f.invulnerableTimer = 0.09;
  }

  f.activeAttack = kind;
  f.attackHasHit = false;
  f.specialSpawned = false;
  f.isAirAttack = !f.grounded;
  f.superDashTimer = 0;
  f.state = kind === 'ex_special' ? 'special' : kind;
  f.stateTimer = 0;
  f.bufferedAttack = null;
  f.bufferedTimer = 0;

  if (f.grounded) {
    if (kind === 'punch') f.vx = f.facing * 75;
    if (kind === 'light_kick') f.vx = f.facing * 105;
    if (kind === 'heavy_kick') f.vx = f.facing * 185;
    if (kind === 'sweep') f.vx = f.facing * 245;
    if (kind === 'throw') f.vx = f.facing * 155;
    if (kind === 'uppercut') {
      f.vx = f.facing * 145;
      f.vy = -510;
      f.grounded = false;
      f.isAirAttack = false;
    }
    if (kind === 'special' || kind === 'ex_special' || kind === 'super') {
      const mult = kind === 'super' ? 1.25 : kind === 'ex_special' ? 1.18 : 1;
      f.vx =
        (f.config.specialKind === 'bear_lariat' ||
        f.config.specialKind === 'shuriken_dash' ||
        f.config.specialKind === 'ground_quake'
          ? f.facing * 420
          : f.facing * 130) * mult;
    }
  } else if (kind === 'special' || kind === 'ex_special' || kind === 'super') {
    // Crisp aerial special hover stall for stylish air combo enders
    f.vy = Math.min(f.vy, 60);
    f.vx = f.facing * (kind === 'super' ? 250 : 200);
  }

  callbacks.onAttackStart?.(f, kind);
}

function applyKinematics(
  f: FighterEntity,
  dt: number,
  callbacks: StepFighterCallbacks,
): void {
  f.x += f.vx * dt;

  // Trigger dramatic wall bounce when a launched defender slams into an arena corner
  if (
    !f.grounded &&
    (f.state === 'knockdown' || f.state === 'hitstun') &&
    !f.wallBounceUsed &&
    Math.abs(f.vx) >= WALL_BOUNCE_MIN_VX
  ) {
    if (f.x <= ARENA_LEFT && f.vx < 0) {
      f.x = ARENA_LEFT + 2;
      f.vx = WALL_BOUNCE_VX;
      f.vy = WALL_BOUNCE_VY;
      f.state = 'knockdown';
      f.stateTimer = 0;
      f.stunDuration = 0.85;
      f.wallBounceUsed = true;
      f.squashX = 0.78;
      f.squashY = 1.24;
      callbacks.onWallBounce?.(f, ARENA_LEFT, f.y - 95);
    } else if (f.x >= ARENA_RIGHT && f.vx > 0) {
      f.x = ARENA_RIGHT - 2;
      f.vx = -WALL_BOUNCE_VX;
      f.vy = WALL_BOUNCE_VY;
      f.state = 'knockdown';
      f.stateTimer = 0;
      f.stunDuration = 0.85;
      f.wallBounceUsed = true;
      f.squashX = 0.78;
      f.squashY = 1.24;
      callbacks.onWallBounce?.(f, ARENA_RIGHT, f.y - 95);
    }
  }

  f.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, f.x));

  if (!f.grounded || f.vy !== 0) {
    const gravMult = f.superDashTimer > 0 ? 0.18 : 1;
    f.vy += GRAVITY * gravMult * dt;
    f.y += f.vy * dt;
    if (f.y >= f.groundY) {
      f.y = f.groundY;
      const landedHard = f.vy > 480;
      f.vy = 0;
      f.grounded = true;
      f.wallBounceUsed = false;
      f.juggleCount = 0;
      f.isAirAttack = false;
      f.superDashTimer = 0;
      if (f.state === 'jump' || f.state === 'block') {
        f.state = 'idle';
        f.stateTimer = 0;
      }
      if (landedHard) {
        f.squashX = 1.14;
        f.squashY = 0.86;
        callbacks.onLand?.(f);
      }
    }
  }
}

export function isActivelyGuarding(
  defender: FighterEntity,
  defenderInput: InputFrame,
  hitHeight: 'high' | 'mid' | 'low',
  isAirAttack = false,
): boolean {
  if (defender.invulnerableTimer > 0) return false;

  const holdingBack =
    (defender.facing === 1 && defenderInput.left) ||
    (defender.facing === -1 && defenderInput.right);
  const explicitBlock = defenderInput.block || defender.state === 'block';

  // Air blocking: can guard high/mid/air attacks while airborne, but never low attacks
  if (!defender.grounded) {
    if (
      defender.state !== 'jump' &&
      defender.state !== 'block' &&
      defender.state !== 'dash_back'
    ) {
      return false;
    }
    if (hitHeight === 'low') return false;
    return explicitBlock || holdingBack;
  }

  if (
    defender.state !== 'block' &&
    defender.state !== 'walk_back' &&
    defender.state !== 'idle' &&
    defender.state !== 'crouch'
  ) {
    return false;
  }

  if (!explicitBlock && !holdingBack) return false;

  // Jump-in air attacks act as overheads and beat crouching-only back-block
  if (isAirAttack && defender.state === 'crouch' && !explicitBlock) {
    return false;
  }

  // Low kicks bypass standing-only block unless crouching or explicit block button
  if (hitHeight === 'low' && !explicitBlock && !defenderInput.down) {
    return false;
  }
  return true;
}
