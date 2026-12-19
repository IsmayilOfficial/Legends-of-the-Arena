import { createEmptyInput } from './inputManager';
import type { InputFrame } from '../types';

/**
 * Stateless-friendly Web Gamepad API adapter.
 * Maps standard controllers (Xbox / PlayStation / Fightsticks) to the exact
 * same InputFrame contract as keyboard & touch controls.
 */
export class GamepadInputManager {
  private prevButtons = new Map<number, boolean[]>();
  private prevPause = false;

  public readPlayer(padIndex: number): InputFrame {
    const empty = createEmptyInput();
    if (typeof navigator === 'undefined' || !navigator.getGamepads) {
      return empty;
    }
    const pads = navigator.getGamepads();
    const pad = pads[padIndex];
    if (!pad || !pad.connected) {
      this.prevButtons.delete(padIndex);
      return empty;
    }

    const prev = this.prevButtons.get(padIndex) ?? [];
    const btn = (i: number) => Boolean(pad.buttons[i]?.pressed || (pad.buttons[i]?.value ?? 0) > 0.5);
    const edge = (i: number) => btn(i) && !prev[i];

    // Standard Gamepad mapping:
    // Axes 0/1 = Left stick, Buttons 12/13/14/15 = D-pad Up/Down/Left/Right
    const deadzone = 0.34;
    const axX = pad.axes[0] ?? 0;
    const axY = pad.axes[1] ?? 0;

    const left = btn(14) || axX < -deadzone;
    const right = btn(15) || axX > deadzone;
    const up = btn(12) || axY < -0.52;
    const down = btn(13) || axY > 0.52;

    const prevUp = Boolean(prev[12]);

    // Face & shoulder mapping:
    // X (2) = Punch, A (0) = Light Kick, B (1) = Heavy Kick, Y (3) = Special
    // LB (4) = Block, RB (5) = Throw/Grab, RT (7) / LT (6) = Super Finisher
    const punch = btn(2);
    const lightKick = btn(0);
    const heavyKick = btn(1);
    const special = btn(3);
    const block = btn(4);
    const grab = btn(5);
    const superAtk = btn(6) || btn(7);

    const nextButtons = pad.buttons.map((_, i) => btn(i));
    nextButtons[12] = up; // track analog up edge cleanly too
    this.prevButtons.set(padIndex, nextButtons);

    return {
      left,
      right,
      up,
      down,
      block,
      run: false,
      punch,
      lightKick,
      heavyKick,
      special,
      super: superAtk,
      throw: grab,
      jumpPressed: up && !prevUp,
      punchPressed: edge(2),
      lightKickPressed: edge(0),
      heavyKickPressed: edge(1),
      specialPressed: edge(3),
      superPressed: edge(6) || edge(7),
      throwPressed: edge(5),
    };
  }

  public consumePausePressed(): boolean {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) {
      return false;
    }
    const pad = navigator.getGamepads()[0];
    if (!pad || !pad.connected) {
      this.prevPause = false;
      return false;
    }
    const pressed = Boolean(pad.buttons[9]?.pressed); // Start / Options
    const triggered = pressed && !this.prevPause;
    this.prevPause = pressed;
    return triggered;
  }
}

export const gamepadInput = new GamepadInputManager();
