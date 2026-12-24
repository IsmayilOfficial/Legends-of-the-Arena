import type { InputFrame, PlayerKeyBindings } from '../types';

export const DEFAULT_P1_KEY_BINDINGS: PlayerKeyBindings = {
  left: 'KeyA',
  right: 'KeyD',
  up: 'KeyW',
  down: 'KeyS',
  punch: 'KeyJ',
  lightKick: 'KeyK',
  heavyKick: 'KeyL',
  throw: 'KeyO',
  block: 'ShiftLeft',
  special: 'KeyU',
  super: 'KeyB',
};

export function formatKeyCode(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code === 'ShiftLeft') return 'L-Shift';
  if (code === 'ShiftRight') return 'R-Shift';
  if (code === 'Space') return 'Space';
  if (code === 'ArrowLeft') return '←';
  if (code === 'ArrowRight') return '→';
  if (code === 'ArrowUp') return '↑';
  if (code === 'ArrowDown') return '↓';
  return code;
}

export function createEmptyInput(): InputFrame {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    block: false,
    run: false,
    punch: false,
    lightKick: false,
    heavyKick: false,
    special: false,
    super: false,
    throw: false,
    superDash: false,
    jumpPressed: false,
    punchPressed: false,
    lightKickPressed: false,
    heavyKickPressed: false,
    specialPressed: false,
    superPressed: false,
    throwPressed: false,
    superDashPressed: false,
  };
}

export class KeyboardInputManager {
  private held = new Set<string>();
  private justPressed = new Set<string>();
  private customP1: Partial<PlayerKeyBindings> = {};
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundBlur: () => void;

  constructor() {
    this.boundKeyDown = (e) => {
      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
      }
      if (!this.held.has(e.code)) {
        this.justPressed.add(e.code);
      }
      this.held.add(e.code);
    };

    this.boundKeyUp = (e) => {
      this.held.delete(e.code);
    };

    this.boundBlur = () => {
      this.clear();
    };

    window.addEventListener('keydown', this.boundKeyDown, { passive: false });
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);
  }

  public clear(): void {
    this.held.clear();
    this.justPressed.clear();
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
  }

  private hasAny(codes: string[]): boolean {
    return codes.some((c) => this.held.has(c));
  }

  private pressedAny(codes: string[]): boolean {
    return codes.some((c) => this.justPressed.has(c));
  }

  public setCustomP1Bindings(bindings?: Partial<PlayerKeyBindings>): void {
    this.customP1 = bindings ? { ...bindings } : {};
  }

  public readPlayer1(singlePlayerMode: boolean): InputFrame {
    const c = this.customP1;
    const withCustom = (custom: string | undefined, defaults: string[]) =>
      custom ? [custom, ...defaults.filter((d) => d !== custom)] : defaults;

    const leftCodes = withCustom(c.left, singlePlayerMode ? ['KeyA', 'ArrowLeft'] : ['KeyA']);
    const rightCodes = withCustom(c.right, singlePlayerMode ? ['KeyD', 'ArrowRight'] : ['KeyD']);
    const upCodes = withCustom(c.up, singlePlayerMode ? ['KeyW', 'ArrowUp'] : ['KeyW']);
    const downCodes = withCustom(c.down, singlePlayerMode ? ['KeyS', 'ArrowDown'] : ['KeyS']);
    const punchCodes = withCustom(c.punch, singlePlayerMode ? ['KeyJ', 'KeyF', 'KeyZ'] : ['KeyF', 'KeyG']);
    const lightKickCodes = withCustom(c.lightKick, singlePlayerMode ? ['KeyK', 'KeyG', 'KeyX'] : ['KeyH']);
    const heavyKickCodes = withCustom(c.heavyKick, singlePlayerMode ? ['KeyL', 'KeyH', 'KeyC'] : ['KeyT']);
    const blockCodes = withCustom(c.block, singlePlayerMode ? ['ShiftLeft', 'KeyI', 'Space'] : ['ShiftLeft', 'KeyR']);
    const specialCodes = withCustom(c.special, singlePlayerMode ? ['KeyU', 'KeyE', 'Enter'] : ['KeyE', 'KeyY']);
    const superCodes = withCustom(c.super, ['KeyB']);
    const throwCodes = withCustom(c.throw, singlePlayerMode ? ['KeyO', 'KeyV'] : ['KeyV']);
    const runCodes = singlePlayerMode ? ['KeyQ'] : ['KeyQ'];
    const superDashCodes = singlePlayerMode ? ['KeyN'] : ['KeyN'];

    return {
      left: this.hasAny(leftCodes),
      right: this.hasAny(rightCodes),
      up: this.hasAny(upCodes),
      down: this.hasAny(downCodes),
      block: this.hasAny(blockCodes),
      run: this.hasAny(runCodes),
      punch: this.hasAny(punchCodes),
      lightKick: this.hasAny(lightKickCodes),
      heavyKick: this.hasAny(heavyKickCodes),
      special: this.hasAny(specialCodes),
      super: this.hasAny(superCodes),
      throw: this.hasAny(throwCodes),
      superDash: this.hasAny(superDashCodes),
      jumpPressed: this.pressedAny(upCodes),
      punchPressed: this.pressedAny(punchCodes),
      lightKickPressed: this.pressedAny(lightKickCodes),
      heavyKickPressed: this.pressedAny(heavyKickCodes),
      specialPressed: this.pressedAny(specialCodes),
      superPressed: this.pressedAny(superCodes),
      throwPressed: this.pressedAny(throwCodes),
      superDashPressed: this.pressedAny(superDashCodes),
    };
  }

  public readPlayer2(): InputFrame {
    const leftCodes = ['ArrowLeft'];
    const rightCodes = ['ArrowRight'];
    const upCodes = ['ArrowUp'];
    const downCodes = ['ArrowDown'];
    const punchCodes = ['Numpad1', 'KeyJ'];
    const lightKickCodes = ['Numpad2', 'KeyK'];
    const heavyKickCodes = ['Numpad3', 'KeyL'];
    const blockCodes = ['ShiftRight', 'KeyM', 'Numpad0'];
    const specialCodes = ['KeyU', 'Numpad4', 'Slash'];
    const superCodes = ['Numpad6', 'BracketRight'];
    const throwCodes = ['KeyP', 'Numpad5'];
    const runCodes = ['KeyI'];
    const superDashCodes = ['BracketLeft', 'Numpad7'];

    return {
      left: this.hasAny(leftCodes),
      right: this.hasAny(rightCodes),
      up: this.hasAny(upCodes),
      down: this.hasAny(downCodes),
      block: this.hasAny(blockCodes),
      run: this.hasAny(runCodes),
      punch: this.hasAny(punchCodes),
      lightKick: this.hasAny(lightKickCodes),
      heavyKick: this.hasAny(heavyKickCodes),
      special: this.hasAny(specialCodes),
      super: this.hasAny(superCodes),
      throw: this.hasAny(throwCodes),
      superDash: this.hasAny(superDashCodes),
      jumpPressed: this.pressedAny(upCodes),
      punchPressed: this.pressedAny(punchCodes),
      lightKickPressed: this.pressedAny(lightKickCodes),
      heavyKickPressed: this.pressedAny(heavyKickCodes),
      specialPressed: this.pressedAny(specialCodes),
      superPressed: this.pressedAny(superCodes),
      throwPressed: this.pressedAny(throwCodes),
      superDashPressed: this.pressedAny(superDashCodes),
    };
  }

  public endFrame(): void {
    this.justPressed.clear();
  }
}

export class VirtualTouchInputStore {
  public p1 = createEmptyInput();
  public p2 = createEmptyInput();

  public setDirection(player: 1 | 2, dx: number, dy: number): void {
    const target = player === 1 ? this.p1 : this.p2;
    const prevUp = target.up;
    target.left = dx < -0.28;
    target.right = dx > 0.28;
    target.up = dy < -0.35;
    target.down = dy > 0.35;
    if (target.up && !prevUp) {
      target.jumpPressed = true;
    }
  }

  public setAction(
    player: 1 | 2,
    action: 'punch' | 'lightKick' | 'heavyKick' | 'block' | 'special' | 'super' | 'throw',
    active: boolean,
  ): void {
    const target = player === 1 ? this.p1 : this.p2;
    if (action === 'block') {
      target.block = active;
      return;
    }
    if (active && !target[action]) {
      if (action === 'punch') target.punchPressed = true;
      if (action === 'lightKick') target.lightKickPressed = true;
      if (action === 'heavyKick') target.heavyKickPressed = true;
      if (action === 'special') target.specialPressed = true;
      if (action === 'super') target.superPressed = true;
      if (action === 'throw') target.throwPressed = true;
    }
    target[action] = active;
  }

  public clearAll(): void {
    this.p1 = createEmptyInput();
    this.p2 = createEmptyInput();
  }

  public consumeEdges(player: 1 | 2): InputFrame {
    const t = player === 1 ? this.p1 : this.p2;
    const snap = { ...t };
    t.jumpPressed = false;
    t.punchPressed = false;
    t.lightKickPressed = false;
    t.heavyKickPressed = false;
    t.specialPressed = false;
    t.superPressed = false;
    t.throwPressed = false;
    return snap;
  }
}

export function mergeInputs(a: InputFrame, b: InputFrame): InputFrame {
  return {
    left: a.left || b.left,
    right: a.right || b.right,
    up: a.up || b.up,
    down: a.down || b.down,
    block: a.block || b.block,
    run: a.run || b.run,
    punch: a.punch || b.punch,
    lightKick: a.lightKick || b.lightKick,
    heavyKick: a.heavyKick || b.heavyKick,
    special: a.special || b.special,
    super: a.super || b.super,
    throw: a.throw || b.throw,
    superDash: Boolean(a.superDash || b.superDash),
    jumpPressed: a.jumpPressed || b.jumpPressed,
    punchPressed: a.punchPressed || b.punchPressed,
    lightKickPressed: a.lightKickPressed || b.lightKickPressed,
    heavyKickPressed: a.heavyKickPressed || b.heavyKickPressed,
    specialPressed: a.specialPressed || b.specialPressed,
    superPressed: a.superPressed || b.superPressed,
    throwPressed: a.throwPressed || b.throwPressed,
    superDashPressed: Boolean(a.superDashPressed || b.superDashPressed),
  };
}

export const virtualTouchInput = new VirtualTouchInputStore();
