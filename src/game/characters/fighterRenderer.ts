import Phaser from 'phaser';
import { ATTACK_FRAME_DATA } from '../config/constants';
import { getFighterPalette } from '../../data/characters/roster';
import type { FighterEntity } from '../combat/stateMachine';

function hexToNum(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

function adjustColor(hex: string, factor: number): number {
  const n = hexToNum(hex);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((n & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

interface Vec2 {
  x: number;
  y: number;
}

interface Pose {
  bodyOffsetX: number;
  bodyOffsetY: number;
  torsoLean: number;
  headTilt: number;
  frontShoulder: Vec2;
  frontElbow: Vec2;
  frontHand: Vec2;
  backShoulder: Vec2;
  backElbow: Vec2;
  backHand: Vec2;
  frontHip: Vec2;
  frontKnee: Vec2;
  frontFoot: Vec2;
  backHip: Vec2;
  backKnee: Vec2;
  backFoot: Vec2;
  expression: 'focused' | 'shout' | 'hurt' | 'smirk';
  slashArc?: {
    kind: 'punch' | 'kick' | 'heavy' | 'uppercut' | 'sweep' | 'throw' | 'special' | 'katana';
    alpha: number;
  };
  blockShield?: boolean;
  specialAura?: number;
}

function computePose(f: FighterEntity): Pose {
  const t = f.animTime;
  const breath = Math.sin(t * 5.2);
  const st = f.stateTimer;

  const pose: Pose = {
    bodyOffsetX: 0,
    bodyOffsetY: breath * 3.5,
    torsoLean: 0.08,
    headTilt: 0,
    backHip: { x: -13, y: -76 },
    backKnee: { x: -28, y: -39 },
    backFoot: { x: -36, y: -4 },
    frontHip: { x: 11, y: -76 },
    frontKnee: { x: 26, y: -38 },
    frontFoot: { x: 32, y: -4 },
    backShoulder: { x: -15, y: -132 },
    backElbow: { x: 9, y: -112 + breath * 2 },
    backHand: { x: 30, y: -127 + breath * 3 },
    frontShoulder: { x: 15, y: -132 },
    frontElbow: { x: 24, y: -106 + breath * 2 },
    frontHand: { x: 44, y: -116 + breath * 3 },
    expression: 'focused',
  };

  if (f.state === 'walk_forward' || f.state === 'walk_back' || f.state === 'run') {
    const isRun = f.state === 'run';
    const speed = isRun ? 15.5 : 10.5;
    const stride = isRun ? 44 : 30;
    const dir = f.state === 'walk_back' ? -1 : 1;
    const s = Math.sin(t * speed * dir);
    const c = Math.cos(t * speed * dir);
    const bob = Math.abs(c) * (isRun ? -10 : -5);

    pose.bodyOffsetY = bob;
    pose.torsoLean = isRun ? 0.36 : f.state === 'walk_back' ? -0.1 : 0.14;
    pose.backFoot = { x: -s * stride, y: Math.min(-4, -4 - c * 19) };
    pose.backKnee = { x: -s * stride * 0.52 + 10, y: -42 + bob * 0.5 };
    pose.frontFoot = { x: s * stride, y: Math.min(-4, -4 + c * 19) };
    pose.frontKnee = { x: s * stride * 0.52 + 12, y: -42 + bob * 0.5 };
    pose.frontElbow = { x: 16 - s * 18, y: -106 + bob };
    pose.frontHand = { x: 40 - s * 24, y: -118 + bob };
    pose.backElbow = { x: -4 + s * 18, y: -108 + bob };
    pose.backHand = { x: 22 + s * 22, y: -124 + bob };
    return pose;
  }

  if (f.state === 'dash_forward') {
    pose.bodyOffsetX = 18;
    pose.bodyOffsetY = -6;
    pose.torsoLean = 0.48;
    pose.backHip = { x: -16, y: -72 };
    pose.backKnee = { x: -44, y: -40 };
    pose.backFoot = { x: -64, y: -10 };
    pose.frontHip = { x: 14, y: -74 };
    pose.frontKnee = { x: 42, y: -46 };
    pose.frontFoot = { x: 52, y: -10 };
    pose.backElbow = { x: -34, y: -118 };
    pose.backHand = { x: -58, y: -106 };
    pose.frontElbow = { x: 26, y: -112 };
    pose.frontHand = { x: 56, y: -122 };
    pose.specialAura = 0.34;
    return pose;
  }

  if (f.state === 'dash_back') {
    pose.bodyOffsetX = -16;
    pose.bodyOffsetY = -12;
    pose.torsoLean = -0.34;
    pose.backKnee = { x: -36, y: -46 };
    pose.backFoot = { x: -52, y: -16 };
    pose.frontKnee = { x: 28, y: -44 };
    pose.frontFoot = { x: 46, y: -14 };
    pose.backElbow = { x: -24, y: -120 };
    pose.backHand = { x: -4, y: -142 };
    pose.frontElbow = { x: 28, y: -118 };
    pose.frontHand = { x: 44, y: -138 };
    pose.specialAura = 0.28;
    return pose;
  }

  if (f.state === 'crouch') {
    pose.bodyOffsetY = 40;
    pose.torsoLean = 0.28;
    pose.backHip = { x: -16, y: -56 };
    pose.backKnee = { x: -4, y: -28 };
    pose.backFoot = { x: -30, y: -4 };
    pose.frontHip = { x: 10, y: -56 };
    pose.frontKnee = { x: 35, y: -31 };
    pose.frontFoot = { x: 28, y: -4 };
    pose.backShoulder = { x: -12, y: -96 };
    pose.frontShoulder = { x: 16, y: -96 };
    pose.backElbow = { x: 12, y: -82 };
    pose.backHand = { x: 34, y: -92 };
    pose.frontElbow = { x: 28, y: -74 };
    pose.frontHand = { x: 48, y: -86 };
    return pose;
  }

  if (f.state === 'jump') {
    const rising = f.vy < 0;
    pose.bodyOffsetY = -8;
    pose.torsoLean = rising ? 0.16 : -0.06;
    pose.backKnee = { x: -24, y: -48 };
    pose.backFoot = { x: -36, y: -18 };
    pose.frontKnee = { x: 28, y: -64 };
    pose.frontFoot = { x: 14, y: -28 };
    pose.backElbow = { x: -14, y: -116 };
    pose.backHand = { x: 14, y: -148 };
    pose.frontElbow = { x: 30, y: -122 };
    pose.frontHand = { x: 46, y: -144 };
    return pose;
  }

  if (f.state === 'block') {
    pose.bodyOffsetX = -6;
    pose.bodyOffsetY = 8;
    pose.torsoLean = -0.15;
    pose.backFoot = { x: -44, y: -4 };
    pose.frontFoot = { x: 24, y: -4 };
    pose.backElbow = { x: 20, y: -122 };
    pose.backHand = { x: 26, y: -154 };
    pose.frontElbow = { x: 32, y: -116 };
    pose.frontHand = { x: 36, y: -150 };
    pose.blockShield = true;
    return pose;
  }

  if (f.state === 'punch') {
    const d = ATTACK_FRAME_DATA.punch;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup
      ? -0.35
      : isHit
        ? 1
        : Math.max(0, 1 - (st - d.startup - d.active) / d.recovery);

    pose.expression = 'shout';
    pose.bodyOffsetX = ext * 15;
    pose.torsoLean = 0.25 * ext;
    pose.backElbow = { x: -18 * ext, y: -116 };
    pose.backHand = { x: 6 - 14 * ext, y: -128 };
    pose.frontShoulder = { x: 16 + ext * 12, y: -131 };
    pose.frontElbow = { x: 26 + ext * 32, y: -126 };
    pose.frontHand = { x: 38 + ext * 64, y: -128 };
    pose.frontFoot = { x: 40 + ext * 8, y: -4 };
    pose.backFoot = { x: -40, y: -4 };
    if (isHit) {
      pose.slashArc = {
        kind: f.config.visual.weapon === 'katana' ? 'katana' : 'punch',
        alpha: 0.92,
      };
    }
    return pose;
  }

  if (f.state === 'light_kick') {
    const d = ATTACK_FRAME_DATA.light_kick;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup
      ? -0.2
      : isHit
        ? 1
        : Math.max(0, 1 - (st - d.startup - d.active) / d.recovery);

    pose.expression = 'shout';
    pose.torsoLean = -0.18 * ext;
    pose.bodyOffsetY = 6 * ext;
    pose.backFoot = { x: -24, y: -4 };
    pose.backKnee = { x: -18, y: -42 };
    pose.frontKnee = { x: 34 * ext + 12, y: -74 + 6 * ext };
    pose.frontFoot = { x: 26 + ext * 84, y: -64 - ext * 10 };
    pose.backHand = { x: 16, y: -134 };
    pose.frontHand = { x: -14 * ext + 22, y: -114 };
    if (isHit) {
      pose.slashArc = { kind: 'kick', alpha: 0.88 };
    }
    return pose;
  }

  if (f.state === 'heavy_kick') {
    const d = ATTACK_FRAME_DATA.heavy_kick;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup
      ? -0.35
      : isHit
        ? 1
        : Math.max(0, 1 - (st - d.startup - d.active) / d.recovery);

    pose.expression = 'shout';
    pose.torsoLean = -0.44 * ext;
    pose.bodyOffsetX = ext * 10;
    pose.bodyOffsetY = -8 * ext;
    pose.backFoot = { x: -22, y: -4 };
    pose.backKnee = { x: -14, y: -42 };
    pose.frontHip = { x: 14, y: -86 };
    pose.frontKnee = { x: 28 + ext * 26, y: -108 * ext - 42 * (1 - ext) };
    pose.frontFoot = { x: 26 + ext * 94, y: -136 * ext - 4 * (1 - ext) };
    pose.backElbow = { x: -24, y: -118 };
    pose.backHand = { x: -34, y: -102 };
    pose.frontElbow = { x: 10, y: -118 };
    pose.frontHand = { x: -16, y: -104 };
    if (isHit) {
      pose.slashArc = {
        kind: f.config.visual.weapon === 'katana' ? 'katana' : 'heavy',
        alpha: 0.96,
      };
    }
    return pose;
  }

  if (f.state === 'uppercut') {
    const d = ATTACK_FRAME_DATA.uppercut;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup ? 0.15 : isHit ? 1 : 0.6;

    pose.expression = 'shout';
    pose.specialAura = isHit ? 0.72 : 0.35;
    pose.bodyOffsetX = 12 * ext;
    pose.bodyOffsetY = windup ? 28 : -16 * ext;
    pose.torsoLean = 0.18;
    pose.backKnee = { x: -20, y: -42 };
    pose.backFoot = { x: -32, y: -6 };
    pose.frontKnee = { x: 32, y: -74 };
    pose.frontFoot = { x: 16, y: -32 };
    pose.backElbow = { x: -22, y: -104 };
    pose.backHand = { x: -30, y: -78 };
    pose.frontShoulder = { x: 18, y: -134 };
    pose.frontElbow = { x: 32, y: windup ? -100 : -166 };
    pose.frontHand = { x: windup ? 28 : 42, y: windup ? -82 : -224 };
    if (isHit) {
      pose.slashArc = { kind: 'uppercut', alpha: 1 };
    }
    return pose;
  }

  if (f.state === 'sweep') {
    const d = ATTACK_FRAME_DATA.sweep;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup
      ? -0.25
      : isHit
        ? 1
        : Math.max(0, 1 - (st - d.startup - d.active) / d.recovery);

    pose.expression = 'shout';
    pose.bodyOffsetX = 12 * ext;
    pose.bodyOffsetY = 48;
    pose.torsoLean = -0.22;
    pose.backHip = { x: -16, y: -44 };
    pose.backKnee = { x: -22, y: -20 };
    pose.backFoot = { x: -38, y: -4 };
    pose.frontHip = { x: 14, y: -42 };
    pose.frontKnee = { x: 38 + ext * 36, y: -20 };
    pose.frontFoot = { x: 40 + ext * 84, y: -8 };
    pose.backElbow = { x: -16, y: -68 };
    pose.backHand = { x: -34, y: -38 };
    pose.frontElbow = { x: 12, y: -72 };
    pose.frontHand = { x: 24, y: -44 };
    if (isHit) {
      pose.slashArc = { kind: 'sweep', alpha: 0.96 };
    }
    return pose;
  }

  if (f.state === 'throw') {
    const d = ATTACK_FRAME_DATA.throw;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup
      ? -0.2
      : isHit
        ? 1
        : Math.max(0, 1 - (st - d.startup - d.active) / d.recovery);

    pose.expression = 'shout';
    pose.bodyOffsetX = 16 * ext;
    pose.torsoLean = windup ? -0.18 : 0.34 * ext;
    pose.backFoot = { x: -46, y: -4 };
    pose.frontFoot = { x: 46, y: -4 };
    pose.frontKnee = { x: 38, y: -40 };
    pose.backShoulder = { x: -12, y: -134 };
    pose.frontShoulder = { x: 18, y: -134 };
    pose.backElbow = { x: 14 + 26 * ext, y: -132 - 14 * (1 - ext) };
    pose.backHand = { x: 36 + 44 * ext, y: -138 - 18 * (1 - ext) };
    pose.frontElbow = { x: 28 + 30 * ext, y: -126 };
    pose.frontHand = { x: 46 + 48 * ext, y: -132 };
    pose.specialAura = isHit ? 0.55 : 0.25;
    if (isHit) {
      pose.slashArc = { kind: 'throw', alpha: 0.95 };
    }
    return pose;
  }

  if (f.state === 'special' || f.state === 'super') {
    const isSuper = f.state === 'super';
    const d = isSuper ? ATTACK_FRAME_DATA.super : ATTACK_FRAME_DATA.special;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup ? -0.45 : isHit ? 1.12 : 0.5;

    pose.expression = 'shout';
    pose.bodyOffsetX = ext * 20;
    pose.torsoLean = 0.32 * ext;
    pose.specialAura = isSuper ? 1.5 : isHit ? 1 : windup ? 0.65 : 0.35;
    pose.backFoot = { x: -52, y: -4 };
    pose.frontFoot = { x: 52, y: -4 };
    pose.frontKnee = { x: 40, y: -40 };
    if (f.config.specialKind === 'crescent_kick') {
      pose.torsoLean = -0.35;
      pose.frontKnee = { x: 46, y: -102 };
      pose.frontFoot = { x: 98, y: -158 };
      pose.slashArc = { kind: 'special', alpha: 1 };
    } else if (f.config.specialKind === 'blade_arc' || f.config.specialKind === 'shadow_strike') {
      pose.frontShoulder = { x: 18, y: -132 };
      pose.frontElbow = { x: 48, y: -124 };
      pose.frontHand = { x: 96, y: -130 };
      pose.slashArc = { kind: 'katana', alpha: 1 };
    } else {
      pose.backElbow = { x: 18, y: -122 };
      pose.backHand = { x: 58, y: -126 };
      pose.frontElbow = { x: 44, y: -118 };
      pose.frontHand = { x: 98, y: -124 };
      pose.slashArc = { kind: 'special', alpha: isHit ? 1 : 0.65 };
    }
    return pose;
  }

  if (f.state === 'hitstun') {
    pose.expression = 'hurt';
    pose.bodyOffsetX = -16;
    pose.bodyOffsetY = 6;
    pose.torsoLean = -0.38;
    pose.headTilt = -0.35;
    pose.backElbow = { x: -24, y: -126 };
    pose.backHand = { x: -10, y: -152 };
    pose.frontElbow = { x: 26, y: -112 };
    pose.frontHand = { x: 42, y: -134 };
    pose.frontFoot = { x: 24, y: -4 };
    pose.backFoot = { x: -42, y: -4 };
    return pose;
  }

  if (f.state === 'knockdown' || f.state === 'defeat') {
    pose.expression = 'hurt';
    pose.bodyOffsetX = -24;
    pose.bodyOffsetY = f.grounded ? 52 : 12;
    pose.torsoLean = f.grounded ? -1.42 : -0.88;
    pose.headTilt = -0.3;
    pose.backHip = { x: -16, y: -74 };
    pose.backKnee = { x: 16, y: -50 };
    pose.backFoot = { x: 52, y: -22 };
    pose.frontHip = { x: -10, y: -68 };
    pose.frontKnee = { x: 22, y: -42 };
    pose.frontFoot = { x: 64, y: -12 };
    pose.backElbow = { x: -42, y: -88 };
    pose.backHand = { x: -64, y: -68 };
    pose.frontElbow = { x: -30, y: -76 };
    pose.frontHand = { x: -50, y: -46 };
    return pose;
  }

  if (f.state === 'victory') {
    const cheer = Math.sin(t * 7) * 5;
    pose.expression = 'smirk';
    pose.bodyOffsetY = -4;
    pose.torsoLean = -0.06;
    pose.frontElbow = { x: 22, y: -152 + cheer };
    pose.frontHand = { x: 28, y: -188 + cheer };
    pose.backElbow = { x: -24, y: -146 - cheer * 0.5 };
    pose.backHand = { x: -34, y: -178 - cheer * 0.5 };
    pose.backFoot = { x: -28, y: -4 };
    pose.frontFoot = { x: 28, y: -4 };
    pose.specialAura = 0.48;
    return pose;
  }

  return pose;
}

export class FighterRenderer {
  private graphics: Phaser.GameObjects.Graphics;
  private afterimageGraphics: Phaser.GameObjects.Graphics;
  private shadowGraphics: Phaser.GameObjects.Graphics;
  private labelText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, depth = 20) {
    this.shadowGraphics = scene.add.graphics().setDepth(depth - 2);
    this.afterimageGraphics = scene.add.graphics().setDepth(depth - 1);
    this.graphics = scene.add.graphics().setDepth(depth);
    this.labelText = scene.add
      .text(0, 0, '', {
        fontFamily: '"Barlow Condensed", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fef3c7',
        stroke: '#0d0b10',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(depth + 5);
  }

  public destroy(): void {
    this.shadowGraphics.destroy();
    this.afterimageGraphics.destroy();
    this.graphics.destroy();
    this.labelText.destroy();
  }

  /** Draws a sculpted, tapered, cel-shaded limb segment with muscle bulge & rim highlight */
  private drawSculptedSegment(
    g: Phaser.GameObjects.Graphics,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    rStart: number,
    rEnd: number,
    baseColor: number,
    shadeColor: number,
    rimColor: number,
    outlineColor: number,
  ): void {
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const midX = (ax + bx) * 0.5;
    const midY = (ay + by) * 0.5;
    const bulge = Math.max(rStart, rEnd) * 1.12;

    // Outer polygon points (clockwise)
    const p1x = ax + nx * rStart;
    const p1y = ay + ny * rStart;
    const p2x = midX + nx * bulge;
    const p2y = midY + ny * bulge;
    const p3x = bx + nx * rEnd;
    const p3y = by + ny * rEnd;
    const p4x = bx - nx * rEnd;
    const p4y = by - ny * rEnd;
    const p5x = midX - nx * bulge * 0.9;
    const p5y = midY - ny * bulge * 0.9;
    const p6x = ax - nx * rStart;
    const p6y = ay - ny * rStart;

    g.fillStyle(baseColor, 1);
    g.lineStyle(3, outlineColor, 1);
    g.beginPath();
    g.moveTo(p1x, p1y);
    g.lineTo(p2x, p2y);
    g.lineTo(p3x, p3y);
    g.lineTo(p4x, p4y);
    g.lineTo(p5x, p5y);
    g.lineTo(p6x, p6y);
    g.closePath();
    g.fillPath();

    // Cel shadow half along lower/back edge
    g.fillStyle(shadeColor, 0.72);
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.lineTo(p4x, p4y);
    g.lineTo(p5x, p5y);
    g.lineTo(p6x, p6y);
    g.closePath();
    g.fillPath();

    // Subtle specular rim highlight on top edge
    g.lineStyle(1.8, rimColor, 0.45);
    g.lineBetween(p1x, p1y, p2x, p2y);
    g.lineBetween(p2x, p2y, p3x, p3y);

    // Crisp outer ink outline
    g.lineStyle(2.8, outlineColor, 1);
    g.beginPath();
    g.moveTo(p1x, p1y);
    g.lineTo(p2x, p2y);
    g.lineTo(p3x, p3y);
    g.lineTo(p4x, p4y);
    g.lineTo(p5x, p5y);
    g.lineTo(p6x, p6y);
    g.closePath();
    g.strokePath();
  }

  public render(f: FighterEntity, shadowAlpha = 0.42, showTag = false): void {
    const g = this.graphics;
    const ag = this.afterimageGraphics;
    const sg = this.shadowGraphics;
    g.clear();
    ag.clear();
    sg.clear();

    const p = getFighterPalette(
      f.config.id,
      f.paletteVariant !== 'default' ? f.paletteVariant : f.useAltPalette,
    );
    const v = f.config.visual;
    const flash = f.hitFlashTimer > 0.04;
    const outline = f.hitFlashTimer > 0 ? 0xffffff : hexToNum(p.outline);

    const primary = flash ? 0xffffff : hexToNum(p.primary);
    const primaryDark = flash ? 0xe2e8f0 : hexToNum(p.primaryDark);
    const primaryRim = flash ? 0xffffff : adjustColor(p.primary, 1.28);
    const secondary = flash ? 0xffffff : hexToNum(p.secondary);
    const secondaryDark = flash ? 0xe2e8f0 : adjustColor(p.secondary, 0.72);
    const accent = flash ? 0xffffff : hexToNum(p.accent);
    const skin = flash ? 0xffffff : hexToNum(p.skin);
    const skinShadow = flash ? 0xdbeafe : hexToNum(p.skinShadow);
    const skinRim = flash ? 0xffffff : adjustColor(p.skin, 1.15);
    const hair = flash ? 0xffffff : hexToNum(p.hair);
    const hairRim = flash ? 0xffffff : adjustColor(p.hair, 1.65);
    const boots = flash ? 0xffffff : hexToNum(p.boots);
    const bootRim = flash ? 0xffffff : adjustColor(p.boots, 1.45);
    const aura = hexToNum(p.aura);

    // Translucent tinted afterimage silhouettes during forward dash, backdash & special
    if (f.afterimages.length > 0) {
      for (const ghost of f.afterimages) {
        const life = 1 - ghost.age / ghost.maxAge;
        const alpha = Math.max(0, life * 0.42);
        const gsx = f.config.widthScale;
        const gsy = f.config.heightScale;
        const gx = ghost.x;
        const gy = ghost.y;
        const gd = ghost.facing;
        const lean = ghost.state === 'dash_forward' ? 18 : ghost.state === 'dash_back' ? -12 : 8;
        const ghostTint =
          f.superDashTimer > 0
            ? 0x38bdf8
            : ghost.activeAttack === 'ex_special' || ghost.activeAttack === 'super'
              ? 0xfde047
              : f.rageActive
                ? 0xef4444
                : aura;

        ag.fillStyle(ghostTint, alpha * 0.88);
        // Torso silhouette
        ag.fillEllipse(gx + lean * gd, gy - 110 * gsy, 48 * gsx, 68 * gsy);
        // Head silhouette
        ag.fillCircle(gx + (lean + 6) * gd, gy - 162 * gsy, 17 * gsx);
        // Stride legs silhouette
        ag.lineStyle(15 * gsx, ghostTint, alpha * 0.8);
        ag.lineBetween(gx, gy - 76 * gsy, gx - 34 * gd * gsx, gy - 6);
        ag.lineBetween(gx, gy - 76 * gsy, gx + 36 * gd * gsx, gy - 10);
        // Rim speed trail lines
        ag.lineStyle(2.5, 0xffffff, alpha * 0.55);
        ag.lineBetween(gx - gd * 16, gy - 128 * gsy, gx - gd * 48, gy - 128 * gsy);
        ag.lineBetween(gx - gd * 12, gy - 92 * gsy, gx - gd * 42, gy - 92 * gsy);
      }
    }

    // Contact shadow on ground deck (scales smoothly with air height)
    const airHeight = Math.max(0, f.groundY - f.y);
    const shadowScale = Math.max(0.32, 1 - airHeight / 420);
    sg.fillStyle(0x000000, shadowAlpha * shadowScale);
    sg.fillEllipse(
      f.x,
      f.groundY + 4,
      108 * f.config.widthScale * shadowScale,
      20 * shadowScale,
    );
    sg.fillStyle(0x000000, shadowAlpha * 0.45 * shadowScale);
    sg.fillEllipse(
      f.x,
      f.groundY + 4,
      68 * f.config.widthScale * shadowScale,
      11 * shadowScale,
    );

    const pose = computePose(f);
    if (!f.grounded && (f.state === 'punch' || f.state === 'light_kick' || f.state === 'heavy_kick')) {
      // Dynamic airborne jump-in tuck so aerial attacks read crisply
      pose.backKnee = { x: -24, y: -56 };
      pose.backFoot = { x: -38, y: -24 };
      if (f.state === 'punch') {
        pose.frontKnee = { x: 26, y: -62 };
        pose.frontFoot = { x: 10, y: -28 };
      }
      pose.torsoLean += 0.14;
    }
    const dir = f.facing;
    const sx = f.config.widthScale * f.squashX;
    const sy = f.config.heightScale * f.squashY;

    const tx = (lx: number) => f.x + (lx + pose.bodyOffsetX) * sx * dir;
    const ty = (ly: number) => f.y + (ly + pose.bodyOffsetY) * sy;

    // Comeback Rage crimson flame aura behind fighter
    if (f.rageActive) {
      const pulse = 0.88 + Math.sin(f.animTime * 20) * 0.14;
      g.fillStyle(0xef4444, 0.22);
      g.fillEllipse(tx(0), ty(-92), 144 * sx * pulse, 212 * sy * pulse);
      g.lineStyle(3.2, 0xf87171, 0.65);
      g.strokeEllipse(tx(0), ty(-92), 124 * sx * pulse, 194 * sy * pulse);
    }

    // Super Dash chase speed cone
    if (f.superDashTimer > 0) {
      g.fillStyle(0x38bdf8, 0.24);
      g.fillEllipse(tx(6), ty(-102), 156 * sx, 118 * sy);
      g.lineStyle(4, 0xfde047, 0.78);
      g.lineBetween(tx(-70), ty(-138), tx(38), ty(-128));
      g.lineBetween(tx(-82), ty(-96), tx(42), ty(-94));
      g.lineBetween(tx(-66), ty(-58), tx(34), ty(-64));
    }

    // Special / Uppercut energy aura glow behind fighter
    if (pose.specialAura && pose.specialAura > 0) {
      const pulse = 0.9 + Math.sin(f.animTime * 28) * 0.14;
      g.fillStyle(aura, 0.2 * pose.specialAura);
      g.fillEllipse(tx(0), ty(-92), 132 * sx * pulse, 200 * sy * pulse);
      g.lineStyle(3, aura, 0.62 * pose.specialAura);
      g.strokeEllipse(tx(0), ty(-92), 112 * sx * pulse, 182 * sy * pulse);
    }

    // Dual-segment flowing headband / scarf / sash ribbon behind torso
    if (v.hasCapeOrSash && v.hasCapeOrSash !== 'none') {
      const w1 = Math.sin(f.animTime * 11.5) * 11;
      const w2 = Math.cos(f.animTime * 9.2) * 10;
      const isHead = v.hasCapeOrSash === 'headband_tails';
      const anchorX = isHead ? tx(-10) : tx(-12);
      const anchorY = isHead ? ty(-158) : ty(-130);
      const ribbonColor = isHead ? secondary : v.hasCapeOrSash === 'scarf' ? accent : secondary;
      const ribbonDark = isHead ? secondaryDark : adjustColor(p.accent, 0.7);

      // Upper tail
      g.fillStyle(ribbonColor, 1);
      g.lineStyle(2.5, outline, 1);
      g.beginPath();
      g.moveTo(anchorX, anchorY);
      g.lineTo(anchorX - dir * 32, anchorY + 10 + w1);
      g.lineTo(anchorX - dir * 64, anchorY + 24 + w2);
      g.lineTo(anchorX - dir * 56, anchorY + 34 + w2);
      g.lineTo(anchorX - dir * 28, anchorY + 21 + w1);
      g.lineTo(anchorX, anchorY + 9);
      g.closePath();
      g.fillPath();
      g.strokePath();

      // Secondary lower tail for depth
      g.fillStyle(ribbonDark, 1);
      g.beginPath();
      g.moveTo(anchorX, anchorY + 4);
      g.lineTo(anchorX - dir * 26, anchorY + 22 + w2 * 0.7);
      g.lineTo(anchorX - dir * 48, anchorY + 40 + w1 * 0.7);
      g.lineTo(anchorX - dir * 40, anchorY + 45 + w1 * 0.7);
      g.lineTo(anchorX - dir * 20, anchorY + 28 + w2 * 0.7);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }

    const heavyBuild = v.build === 'heavy' || v.build === 'muscular';
    const leanBuild = v.build === 'lean' || v.build === 'agile';
    const thighR = heavyBuild ? 14 : leanBuild ? 10 : 12;
    const calfR = heavyBuild ? 12 : leanBuild ? 8.5 : 10;
    const bicepR = heavyBuild ? 13 : leanBuild ? 8.5 : 10.5;
    const forearmR = heavyBuild ? 11.5 : leanBuild ? 7.5 : 9;

    const coveredArms = v.build === 'stealth' || v.build === 'armored';
    const backArmColor = coveredArms ? primaryDark : skinShadow;
    const backArmShade = coveredArms ? adjustColor(p.primaryDark, 0.75) : adjustColor(p.skinShadow, 0.82);

    // 1. Back Arm
    this.drawSculptedSegment(
      g,
      tx(pose.backShoulder.x), ty(pose.backShoulder.y),
      tx(pose.backElbow.x), ty(pose.backElbow.y),
      bicepR, bicepR * 0.84,
      backArmColor, backArmShade, skinRim, outline,
    );
    this.drawSculptedSegment(
      g,
      tx(pose.backElbow.x), ty(pose.backElbow.y),
      tx(pose.backHand.x), ty(pose.backHand.y),
      forearmR, forearmR * 0.78,
      v.weapon === 'gauntlets' ? secondaryDark : backArmColor,
      backArmShade,
      v.weapon === 'gauntlets' ? accent : skinRim,
      outline,
    );
    // Back fist
    g.fillStyle(v.weapon === 'gauntlets' ? accent : skinShadow, 1);
    g.lineStyle(2.5, outline, 1);
    g.fillCircle(tx(pose.backHand.x), ty(pose.backHand.y), forearmR * 0.82);
    g.strokeCircle(tx(pose.backHand.x), ty(pose.backHand.y), forearmR * 0.82);

    // 2. Back Leg
    this.drawSculptedSegment(
      g,
      tx(pose.backHip.x), ty(pose.backHip.y),
      tx(pose.backKnee.x), ty(pose.backKnee.y),
      thighR, thighR * 0.82,
      primaryDark, adjustColor(p.primaryDark, 0.75), primary, outline,
    );
    this.drawSculptedSegment(
      g,
      tx(pose.backKnee.x), ty(pose.backKnee.y),
      tx(pose.backFoot.x), ty(pose.backFoot.y),
      calfR, calfR * 0.72,
      boots, adjustColor(p.boots, 0.75), bootRim, outline,
    );
    // Back knee pad / wrap
    g.fillStyle(secondaryDark, 1);
    g.lineStyle(2, outline, 1);
    g.fillCircle(tx(pose.backKnee.x), ty(pose.backKnee.y), calfR * 0.72);
    g.strokeCircle(tx(pose.backKnee.x), ty(pose.backKnee.y), calfR * 0.72);
    // Back boot
    g.fillStyle(boots, 1);
    g.lineStyle(2.5, outline, 1);
    g.fillEllipse(tx(pose.backFoot.x + 8), ty(pose.backFoot.y), 28 * sx, 11 * sy);
    g.strokeEllipse(tx(pose.backFoot.x + 8), ty(pose.backFoot.y), 28 * sx, 11 * sy);

    // 3. Sculpted Torso (with broad V-taper, lapels, belt & character gear)
    const leanShift = Math.sin(pose.torsoLean) * 58;
    const shoulderY = -134 + Math.abs(Math.sin(pose.torsoLean)) * 12;
    const chestY = -112;
    const hipY = -74;
    const shHalf = v.build === 'heavy' ? 35 : v.build === 'muscular' ? 32 : v.build === 'agile' ? 21 : 24;
    const hipHalf = v.build === 'heavy' ? 24 : 18;

    const tlX = tx(-shHalf + leanShift * 0.84);
    const tlY = ty(shoulderY);
    const trX = tx(shHalf + leanShift * 0.84);
    const trY = ty(shoulderY + 3);
    const mrX = tx(shHalf * 0.88 + leanShift * 0.45);
    const mrY = ty(chestY);
    const mlX = tx(-shHalf * 0.88 + leanShift * 0.45);
    const mlY = ty(chestY);
    const brX = tx(hipHalf);
    const brY = ty(hipY);
    const blX = tx(-hipHalf);
    const blY = ty(hipY);

    // Armored skirt / gi flaps extending over hips
    if (v.build === 'armored' || v.build === 'balanced' || v.build === 'stealth') {
      g.fillStyle(primaryDark, 1);
      g.lineStyle(2.5, outline, 1);
      g.beginPath();
      g.moveTo(blX - dir * 2, blY - 4);
      g.lineTo(brX + dir * 2, brY - 4);
      g.lineTo(brX + dir * 8, brY + 20 * sy);
      g.lineTo(blX - dir * 10, blY + 20 * sy);
      g.closePath();
      g.fillPath();
      g.strokePath();
      // Accent trim edge on samurai kusazuri armor plates
      if (v.build === 'armored') {
        g.lineStyle(3, accent, 0.9);
        g.lineBetween(blX - dir * 9, blY + 18 * sy, brX + dir * 7, brY + 18 * sy);
      }
    }

    g.fillStyle(primary, 1);
    g.beginPath();
    g.moveTo(tlX, tlY);
    g.lineTo(trX, trY);
    g.lineTo(mrX, mrY);
    g.lineTo(brX, brY);
    g.lineTo(blX, blY);
    g.lineTo(mlX, mlY);
    g.closePath();
    g.fillPath();

    // Cel shadow half (back side of torso)
    g.fillStyle(primaryDark, 0.78);
    g.beginPath();
    g.moveTo(tlX, tlY);
    g.lineTo((tlX + trX) * 0.52, (tlY + trY) * 0.52);
    g.lineTo((mlX + mrX) * 0.46, (mlY + mrY) * 0.52);
    g.lineTo((blX + brX) * 0.48, (blY + brY) * 0.5);
    g.lineTo(blX, blY);
    g.lineTo(mlX, mlY);
    g.closePath();
    g.fillPath();

    // Chest V-neck skin or armor plate detail
    if (v.build === 'armored') {
      g.fillStyle(secondary, 1);
      g.lineStyle(2, outline, 1);
      g.beginPath();
      g.moveTo(tx(-16 + leanShift * 0.75), ty(shoulderY + 8));
      g.lineTo(tx(18 + leanShift * 0.75), ty(shoulderY + 8));
      g.lineTo(tx(14 + leanShift * 0.4), ty(chestY + 16));
      g.lineTo(tx(-14 + leanShift * 0.4), ty(chestY + 16));
      g.closePath();
      g.fillPath();
      g.strokePath();
    } else if (v.build === 'balanced' || v.build === 'brawler') {
      // Open martial arts collar showing chest
      g.fillStyle(skin, 1);
      g.beginPath();
      g.moveTo(tx(-8 + leanShift * 0.78), ty(shoulderY + 2));
      g.lineTo(tx(11 + leanShift * 0.78), ty(shoulderY + 2));
      g.lineTo(tx(4 + leanShift * 0.45), ty(chestY + 12));
      g.closePath();
      g.fillPath();
    }

    // Crisp rim highlight on front shoulder edge
    g.lineStyle(2.4, primaryRim, 0.55);
    g.lineBetween(trX, trY, mrX, mrY);

    // Outer torso outline
    g.lineStyle(3, outline, 1);
    g.beginPath();
    g.moveTo(tlX, tlY);
    g.lineTo(trX, trY);
    g.lineTo(mrX, mrY);
    g.lineTo(brX, brY);
    g.lineTo(blX, blY);
    g.lineTo(mlX, mlY);
    g.closePath();
    g.strokePath();

    // Diagonal lapel / harness / chest strap
    g.lineStyle(6.5, secondary, 1);
    g.lineBetween(tx(leanShift * 0.6 - 7), ty(shoulderY + 5), tx(9), ty(hipY - 12));
    g.lineStyle(2.2, accent, 0.9);
    g.lineBetween(tx(leanShift * 0.6 - 5), ty(shoulderY + 5), tx(11), ty(hipY - 12));

    // Cloth fold lines across ribs
    g.lineStyle(1.6, outline, 0.35);
    g.lineBetween(tx(-10 + leanShift * 0.25), ty(chestY + 14), tx(12 + leanShift * 0.2), ty(chestY + 18));

    // Thick waist belt + knot + buckle
    g.fillStyle(secondary, 1);
    g.lineStyle(2.5, outline, 1);
    g.fillRect(Math.min(blX, brX) - 3, blY - 13 * sy, Math.abs(brX - blX) + 6, 14 * sy);
    g.strokeRect(Math.min(blX, brX) - 3, blY - 13 * sy, Math.abs(brX - blX) + 6, 14 * sy);
    // Belt buckle / knot highlight
    g.fillStyle(accent, 1);
    g.fillRect(tx(6), blY - 11 * sy, 10 * dir, 10 * sy);
    g.strokeRect(tx(6), blY - 11 * sy, 10 * dir, 10 * sy);

    // 4. Front Leg (thigh, knee guard, calf, detailed boot)
    this.drawSculptedSegment(
      g,
      tx(pose.frontHip.x), ty(pose.frontHip.y),
      tx(pose.frontKnee.x), ty(pose.frontKnee.y),
      thighR, thighR * 0.84,
      primary, primaryDark, primaryRim, outline,
    );
    this.drawSculptedSegment(
      g,
      tx(pose.frontKnee.x), ty(pose.frontKnee.y),
      tx(pose.frontFoot.x), ty(pose.frontFoot.y),
      calfR, calfR * 0.72,
      v.build === 'agile' ? primary : boots,
      v.build === 'agile' ? primaryDark : adjustColor(p.boots, 0.72),
      v.build === 'agile' ? primaryRim : bootRim,
      outline,
    );
    // Muay Thai / Ninja shin wrap bands
    if (v.build === 'agile' || v.build === 'lean' || v.build === 'balanced') {
      g.lineStyle(3, accent, 0.85);
      const wx = tx((pose.frontKnee.x + pose.frontFoot.x) * 0.52);
      const wy = ty((pose.frontKnee.y + pose.frontFoot.y) * 0.52);
      g.lineBetween(wx - 6, wy, wx + 6, wy);
    }
    // Front knee guard
    g.fillStyle(secondary, 1);
    g.lineStyle(2.2, outline, 1);
    g.fillCircle(tx(pose.frontKnee.x), ty(pose.frontKnee.y), calfR * 0.74);
    g.strokeCircle(tx(pose.frontKnee.x), ty(pose.frontKnee.y), calfR * 0.74);
    // Front boot with sole highlight
    g.fillStyle(boots, 1);
    g.lineStyle(2.5, outline, 1);
    g.fillEllipse(tx(pose.frontFoot.x + 9), ty(pose.frontFoot.y), 30 * sx, 12 * sy);
    g.strokeEllipse(tx(pose.frontFoot.x + 9), ty(pose.frontFoot.y), 30 * sx, 12 * sy);
    g.lineStyle(2, bootRim, 0.65);
    g.lineBetween(tx(pose.frontFoot.x - 2), ty(pose.frontFoot.y - 4), tx(pose.frontFoot.x + 18), ty(pose.frontFoot.y - 4));

    // Shoulder Cap / Armored Pauldron (Samurai & Heavyweight)
    const fShX = tx(pose.frontShoulder.x);
    const fShY = ty(pose.frontShoulder.y);
    if (v.build === 'armored') {
      g.fillStyle(secondary, 1);
      g.lineStyle(2.5, outline, 1);
      g.fillEllipse(fShX - dir * 3, fShY - 2, 26 * sx, 16 * sy);
      g.strokeEllipse(fShX - dir * 3, fShY - 2, 26 * sx, 16 * sy);
      g.lineStyle(2, accent, 0.9);
      g.lineBetween(fShX - dir * 13, fShY + 1, fShX + dir * 7, fShY + 1);
    }

    // 5. Sculpted Head & Expressive Face
    const headX = tx(leanShift * 0.92 + 2);
    const headY = ty(shoulderY - 23);
    const headW = (v.build === 'heavy' ? 19.5 : 17) * Math.min(sx, sy);
    const headH = (v.build === 'heavy' ? 21 : 19.5) * Math.min(sx, sy);

    // Muscular neck
    g.fillStyle(skinShadow, 1);
    g.lineStyle(2.2, outline, 1);
    g.fillRect(headX - 8 * sx, headY + 10 * sy, 16 * sx, 16 * sy);

    // Sculpted jaw & cranium polygon
    g.fillStyle(skin, 1);
    g.lineStyle(2.8, outline, 1);
    g.beginPath();
    g.moveTo(headX - dir * headW * 0.92, headY - headH * 0.55);
    g.lineTo(headX + dir * headW * 0.85, headY - headH * 0.65);
    g.lineTo(headX + dir * headW * 0.95, headY + headH * 0.08);
    g.lineTo(headX + dir * headW * 0.55, headY + headH * 0.85);
    g.lineTo(headX - dir * headW * 0.15, headY + headH * 0.94);
    g.lineTo(headX - dir * headW * 0.82, headY + headH * 0.55);
    g.closePath();
    g.fillPath();

    // Cheekbone / back-of-head cel shadow
    g.fillStyle(skinShadow, 0.58);
    g.beginPath();
    g.moveTo(headX - dir * headW * 0.92, headY - headH * 0.55);
    g.lineTo(headX - dir * headW * 0.05, headY - headH * 0.55);
    g.lineTo(headX - dir * headW * 0.15, headY + headH * 0.94);
    g.lineTo(headX - dir * headW * 0.82, headY + headH * 0.55);
    g.closePath();
    g.fillPath();

    // Nose ridge highlight
    g.lineStyle(2, skinRim, 0.7);
    g.lineBetween(headX + dir * headW * 0.72, headY - 2, headX + dir * headW * 0.94, headY + 5);

    // Head outline
    g.lineStyle(2.8, outline, 1);
    g.beginPath();
    g.moveTo(headX - dir * headW * 0.92, headY - headH * 0.55);
    g.lineTo(headX + dir * headW * 0.85, headY - headH * 0.65);
    g.lineTo(headX + dir * headW * 0.95, headY + headH * 0.08);
    g.lineTo(headX + dir * headW * 0.55, headY + headH * 0.85);
    g.lineTo(headX - dir * headW * 0.15, headY + headH * 0.94);
    g.lineTo(headX - dir * headW * 0.82, headY + headH * 0.55);
    g.closePath();
    g.strokePath();

    // Ninja/assassin face mask OR expressive mouth
    if (v.headgear === 'mask') {
      g.fillStyle(secondary, 1);
      g.lineStyle(2.2, outline, 1);
      g.beginPath();
      g.moveTo(headX - dir * headW * 0.84, headY + 2);
      g.lineTo(headX + dir * headW * 0.96, headY + 2);
      g.lineTo(headX + dir * headW * 0.55, headY + headH * 0.85);
      g.lineTo(headX - dir * headW * 0.18, headY + headH * 0.94);
      g.lineTo(headX - dir * headW * 0.78, headY + headH * 0.52);
      g.closePath();
      g.fillPath();
      g.strokePath();
      // Mask seam crease
      g.lineStyle(1.4, accent, 0.55);
      g.lineBetween(headX - dir * 6, headY + 7, headX + dir * 10, headY + 8);
    } else if (pose.expression === 'shout' || pose.expression === 'hurt') {
      g.fillStyle(0xffffff, 1);
      g.lineStyle(1.8, outline, 1);
      g.fillRect(headX + dir * 2, headY + 7, dir * 10, 5);
      g.strokeRect(headX + dir * 2, headY + 7, dir * 10, 5);
    } else {
      g.lineStyle(2, outline, 1);
      g.lineBetween(headX + dir * 3, headY + 9, headX + dir * 12, headY + 8);
    }

    // Layered Hair / Hood / Crest with specular rim
    g.fillStyle(hair, 1);
    g.lineStyle(2.5, outline, 1);
    if (v.hairStyle === 'spiky' || v.hairStyle === 'flame_sweep') {
      g.beginPath();
      g.moveTo(headX - dir * headW, headY);
      g.lineTo(headX - dir * (headW + 10), headY - headH * 0.72);
      g.lineTo(headX - dir * headW * 0.35, headY - headH * 0.85);
      g.lineTo(headX - dir * headW * 0.18, headY - headH * 1.55);
      g.lineTo(headX + dir * headW * 0.32, headY - headH * 1.05);
      g.lineTo(headX + dir * headW * 0.58, headY - headH * 1.42);
      g.lineTo(headX + dir * (headW + 6), headY - headH * 0.65);
      g.lineTo(headX + dir * headW * 0.72, headY - headH * 0.36);
      g.closePath();
      g.fillPath();
      g.strokePath();
      g.lineStyle(2, hairRim, 0.75);
      g.lineBetween(headX - dir * headW * 0.2, headY - headH * 1.35, headX + dir * headW * 0.25, headY - headH * 0.95);
    } else if (v.hairStyle === 'hood') {
      g.fillStyle(primary, 1);
      g.beginPath();
      g.arc(headX - dir * 3, headY - 3, headW + 5, Math.PI * 0.82, Math.PI * 2.12);
      g.lineTo(headX - dir * (headW + 15), headY + headH * 0.58);
      g.closePath();
      g.fillPath();
      g.strokePath();
      g.lineStyle(2, accent, 0.7);
      g.lineBetween(headX + dir * 4, headY - headH * 1.15, headX + dir * headW * 0.95, headY - 4);
    } else if (v.hairStyle === 'mohawk') {
      g.beginPath();
      g.moveTo(headX - 8, headY - headH * 0.6);
      g.lineTo(headX - 6, headY - headH * 1.65);
      g.lineTo(headX + 8, headY - headH * 1.55);
      g.lineTo(headX + 10, headY - headH * 0.6);
      g.closePath();
      g.fillPath();
      g.strokePath();
    } else if (v.hairStyle === 'topknot') {
      g.fillCircle(headX, headY - headH * 0.45, headW * 0.92);
      g.strokeCircle(headX, headY - headH * 0.45, headW * 0.92);
      g.fillCircle(headX - dir * 5, headY - headH * 1.38, 8.5);
      g.strokeCircle(headX - dir * 5, headY - headH * 1.38, 8.5);
      if (v.headgear === 'kabuto_crest') {
        g.lineStyle(4, accent, 1);
        g.lineBetween(headX + dir * 4, headY - headH * 0.85, headX + dir * 20, headY - headH * 1.85);
        g.lineBetween(headX + dir * 4, headY - headH * 0.85, headX - dir * 13, headY - headH * 1.7);
      }
    } else {
      g.beginPath();
      g.arc(headX, headY - 5, headW + 2, Math.PI, Math.PI * 2);
      g.closePath();
      g.fillPath();
      g.strokePath();
      if (v.hairStyle === 'ponytail' || v.hairStyle === 'high_ponytail') {
        g.fillEllipse(headX - dir * (headW + 12), headY - 2 + Math.sin(f.animTime * 8) * 5, 22, 10);
        g.strokeEllipse(headX - dir * (headW + 12), headY - 2 + Math.sin(f.animTime * 8) * 5, 22, 10);
      }
    }

    // Headband / Muay Thai brow wrap
    if (v.headgear === 'headband' || v.headgear === 'wrap') {
      g.fillStyle(secondary, 1);
      g.lineStyle(2, outline, 1);
      g.fillRect(headX - headW, headY - headH * 0.56, headW * 2, 7.5);
      g.strokeRect(headX - headW, headY - headH * 0.56, headW * 2, 7.5);
    }

    // Fierce angled eyebrow + crisp eye sclera & pupil
    g.lineStyle(3, outline, 1);
    g.lineBetween(headX + dir * 2, headY - 8, headX + dir * 13, headY - 5);
    g.fillStyle(f.config.id === 'shadow' ? accent : 0xffffff, 1);
    g.fillRect(headX + dir * 4, headY - 5, dir * 8, 4.5);
    if (f.config.id !== 'shadow') {
      g.fillStyle(outline, 1);
      g.fillRect(headX + dir * 9, headY - 4.5, dir * 3, 3.5);
    }

    // 6. Front Arm, Forearm Guards & Weapons
    const frontArmColor = coveredArms ? primary : skin;
    const frontArmShade = coveredArms ? primaryDark : skinShadow;
    this.drawSculptedSegment(
      g,
      tx(pose.frontShoulder.x), ty(pose.frontShoulder.y),
      tx(pose.frontElbow.x), ty(pose.frontElbow.y),
      bicepR, bicepR * 0.85,
      frontArmColor, frontArmShade, skinRim, outline,
    );
    this.drawSculptedSegment(
      g,
      tx(pose.frontElbow.x), ty(pose.frontElbow.y),
      tx(pose.frontHand.x), ty(pose.frontHand.y),
      forearmR, forearmR * 0.8,
      v.weapon === 'gauntlets' ? secondary : frontArmColor,
      v.weapon === 'gauntlets' ? secondaryDark : frontArmShade,
      v.weapon === 'gauntlets' ? accent : skinRim,
      outline,
    );

    if (v.weapon === 'katana') {
      const hx = tx(pose.frontHand.x);
      const hy = ty(pose.frontHand.y);
      const swingAngle =
        f.state === 'punch' || f.state === 'heavy_kick' || f.state === 'special'
          ? 0.08
          : f.state === 'uppercut'
            ? -1.22
            : -0.75;
      const bladeLen = 96 * sx;
      const ex = hx + Math.cos(swingAngle) * bladeLen * dir;
      const ey = hy + Math.sin(swingAngle) * bladeLen;
      g.lineStyle(8, outline, 1);
      g.lineBetween(hx, hy, ex, ey);
      g.lineStyle(4.5, 0xf8fafc, 1);
      g.lineBetween(hx, hy, ex, ey);
      g.lineStyle(2, accent, 0.75);
      g.lineBetween(hx, hy, hx + (ex - hx) * 0.9, hy + (ey - hy) * 0.9);
      g.fillStyle(accent, 1);
      g.fillCircle(hx, hy, 6.5);
    } else if (v.weapon === 'kunai') {
      const hx = tx(pose.frontHand.x);
      const hy = ty(pose.frontHand.y);
      g.lineStyle(4.5, 0xe2e8f0, 1);
      g.lineBetween(hx, hy, hx + dir * 28, hy + 2);
      g.fillStyle(accent, 1);
      g.fillCircle(hx - dir * 3, hy, 3.5);
    }

    // Sculpted fist / studded gauntlet
    g.fillStyle(v.weapon === 'gauntlets' ? accent : skin, 1);
    g.lineStyle(2.6, outline, 1);
    g.fillCircle(tx(pose.frontHand.x), ty(pose.frontHand.y), forearmR * 0.92);
    g.strokeCircle(tx(pose.frontHand.x), ty(pose.frontHand.y), forearmR * 0.92);
    if (v.weapon === 'gauntlets') {
      g.fillStyle(0xffffff, 0.75);
      g.fillCircle(tx(pose.frontHand.x + 3), ty(pose.frontHand.y - 3), 2.8);
    }

    // 7. Dynamic Strike Smear Arcs (including Uppercut rising pillar & Sweep floor crescent)
    if (pose.slashArc) {
      const arcColor = pose.slashArc.kind === 'katana' ? 0xf8fafc : aura;
      if (pose.slashArc.kind === 'uppercut') {
        const cx = tx(34);
        const cy = ty(-150);
        g.lineStyle(18, aura, 0.75);
        g.beginPath();
        g.arc(cx, cy, 88, dir === 1 ? -Math.PI * 0.65 : Math.PI * 0.35, dir === 1 ? Math.PI * 0.3 : Math.PI * 1.25, dir === -1);
        g.strokePath();
        g.lineStyle(5, 0xffffff, 0.95);
        g.beginPath();
        g.arc(cx + dir * 4, cy, 92, dir === 1 ? -Math.PI * 0.65 : Math.PI * 0.35, dir === 1 ? Math.PI * 0.3 : Math.PI * 1.25, dir === -1);
        g.strokePath();
      } else if (pose.slashArc.kind === 'sweep') {
        const cx = tx(72);
        const cy = ty(-18);
        g.lineStyle(13, aura, 0.78);
        g.strokeEllipse(cx, cy, 108, 22);
        g.lineStyle(4, 0xffffff, 0.92);
        g.strokeEllipse(cx, cy, 96, 14);
      } else if (pose.slashArc.kind === 'throw') {
        const cx = tx(64);
        const cy = ty(-128);
        g.lineStyle(10, 0xfde047, 0.85);
        g.beginPath();
        g.arc(cx, cy, 46, dir === 1 ? -Math.PI * 0.65 : Math.PI * 0.35, dir === 1 ? Math.PI * 0.45 : Math.PI * 1.35, dir === -1);
        g.strokePath();
        g.lineStyle(3.5, 0xffffff, 0.95);
        g.strokeCircle(cx + dir * 24, cy, 18);
      } else {
        const cx = tx(54);
        const cy = ty(-114);
        const arcR = pose.slashArc.kind === 'special' ? 96 : pose.slashArc.kind === 'heavy' ? 80 : 58;
        g.lineStyle(pose.slashArc.kind === 'special' ? 14 : 9, arcColor, pose.slashArc.alpha * 0.85);
        g.beginPath();
        const start = dir === 1 ? -Math.PI * 0.48 : Math.PI * 0.52;
        const end = dir === 1 ? Math.PI * 0.36 : Math.PI * 1.48;
        g.arc(cx, cy, arcR, start, end, dir === -1);
        g.strokePath();

        g.lineStyle(3.2, 0xffffff, pose.slashArc.alpha);
        g.beginPath();
        g.arc(cx, cy, arcR + 4, start, end, dir === -1);
        g.strokePath();
      }
    }

    // 8. Guard Shield Visual Cue
    if (pose.blockShield) {
      const bx = tx(46);
      const by = ty(-112);
      g.fillStyle(0x38bdf8, 0.24);
      g.fillEllipse(bx, by, 34, 122);
      g.lineStyle(3.5, 0xe0f2fe, 0.88);
      g.strokeEllipse(bx, by, 34, 122);
    }

    // Optional P1/P2 overhead tag in Versus mode
    if (showTag) {
      this.labelText
        .setText(f.player === 1 ? 'P1' : 'P2')
        .setPosition(f.x, f.y - 216 * f.config.heightScale)
        .setColor(f.player === 1 ? '#fde047' : '#7dd3fc')
        .setVisible(true);
    } else {
      this.labelText.setVisible(false);
    }
  }
}
