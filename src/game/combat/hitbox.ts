import {
  ATTACK_FRAME_DATA,
  BASE_HURTBOX_HEIGHT,
  BASE_HURTBOX_WIDTH,
  CROUCH_HURTBOX_HEIGHT,
} from '../config/constants';
import type { AttackKind, FighterConfig, FighterPoseState, Rect } from '../types';

export interface FighterBoxInput {
  x: number;
  y: number; // feet y position
  facing: 1 | -1;
  state: FighterPoseState;
  stateTimer: number;
  activeAttack: AttackKind | null;
  config: FighterConfig;
  grounded?: boolean;
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function getFighterHurtbox(f: FighterBoxInput): Rect {
  const width = BASE_HURTBOX_WIDTH * f.config.widthScale;
  const fullHeight = BASE_HURTBOX_HEIGHT * f.config.heightScale;
  const isCrouching = f.state === 'crouch' || f.state === 'sweep';
  const isGrounded = f.grounded ?? true;
  const isDown = (f.state === 'knockdown' || f.state === 'defeat') && isGrounded;

  if (isDown) {
    const downWidth = fullHeight * 0.68;
    const downHeight = 46;
    return {
      x: f.x - downWidth / 2,
      y: f.y - downHeight,
      width: downWidth,
      height: downHeight,
    };
  }

  const height = isCrouching
    ? CROUCH_HURTBOX_HEIGHT * f.config.heightScale
    : fullHeight;

  return {
    x: f.x - width / 2,
    y: f.y - height,
    width,
    height,
  };
}

export function getFighterHitbox(f: FighterBoxInput): Rect | null {
  if (!f.activeAttack) return null;
  const attackStates: FighterPoseState[] = [
    'punch',
    'light_kick',
    'heavy_kick',
    'uppercut',
    'sweep',
    'throw',
    'special',
    'super',
  ];
  if (!attackStates.includes(f.state)) return null;

  const data = ATTACK_FRAME_DATA[f.activeAttack];
  const isActive =
    f.stateTimer >= data.startup && f.stateTimer < data.startup + data.active;
  if (!isActive) return null;

  const rangeBonus = (f.config.stats.range - 7) * 5;
  const boxW = data.boxWidth * (0.94 + f.config.widthScale * 0.08);
  const boxH = data.boxHeight;
  const reachX = (data.rangeX + rangeBonus) * f.config.widthScale;

  const y = f.y + data.offsetY * f.config.heightScale - boxH / 2;
  const x =
    f.facing === 1
      ? f.x + reachX - boxW
      : f.x - reachX;

  return {
    x,
    y,
    width: boxW,
    height: boxH,
  };
}
