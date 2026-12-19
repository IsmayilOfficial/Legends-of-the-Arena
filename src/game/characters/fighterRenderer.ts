import Phaser from 'phaser';
import { ATTACK_FRAME_DATA } from '../config/constants';
import type { FighterEntity } from '../combat/stateMachine';

function hexToNum(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

interface Pose {
  bodyOffsetX: number;
  bodyOffsetY: number;
  torsoLean: number; // radians
  headTilt: number;
  frontShoulder: { x: number; y: number };
  frontElbow: { x: number; y: number };
  frontHand: { x: number; y: number };
  backShoulder: { x: number; y: number };
  backElbow: { x: number; y: number };
  backHand: { x: number; y: number };
  frontHip: { x: number; y: number };
  frontKnee: { x: number; y: number };
  frontFoot: { x: number; y: number };
  backHip: { x: number; y: number };
  backKnee: { x: number; y: number };
  backFoot: { x: number; y: number };
  slashArc?: { kind: 'punch' | 'kick' | 'heavy' | 'special' | 'katana'; alpha: number };
  blockShield?: boolean;
  specialAura?: number;
}

function computePose(f: FighterEntity): Pose {
  const t = f.animTime;
  const breath = Math.sin(t * 5.2);
  const st = f.stateTimer;

  // Base fighting stance (coordinates relative to feet center (0, 0), +x forward, -y up)
  let pose: Pose = {
    bodyOffsetX: 0,
    bodyOffsetY: breath * 3.5,
    torsoLean: 0.08,
    headTilt: 0,
    backHip: { x: -12, y: -76 },
    backKnee: { x: -26, y: -40 },
    backFoot: { x: -34, y: -4 },
    frontHip: { x: 10, y: -76 },
    frontKnee: { x: 24, y: -38 },
    frontFoot: { x: 30, y: -4 },
    backShoulder: { x: -14, y: -130 },
    backElbow: { x: 10, y: -112 + breath * 2 },
    backHand: { x: 30, y: -126 + breath * 3 },
    frontShoulder: { x: 14, y: -130 },
    frontElbow: { x: 24, y: -106 + breath * 2 },
    frontHand: { x: 42, y: -114 + breath * 3 },
  };

  if (f.state === 'walk_forward' || f.state === 'walk_back' || f.state === 'run') {
    const isRun = f.state === 'run';
    const speed = isRun ? 15 : 10.5;
    const stride = isRun ? 42 : 28;
    const dir = f.state === 'walk_back' ? -1 : 1;
    const s = Math.sin(t * speed * dir);
    const c = Math.cos(t * speed * dir);
    const bob = Math.abs(c) * (isRun ? -9 : -5);

    pose.bodyOffsetY = bob;
    pose.torsoLean = isRun ? 0.34 : f.state === 'walk_back' ? -0.1 : 0.14;
    pose.backFoot = { x: -s * stride, y: Math.min(-4, -4 - c * 18) };
    pose.backKnee = { x: -s * stride * 0.55 + 8, y: -42 + bob * 0.5 };
    pose.frontFoot = { x: s * stride, y: Math.min(-4, -4 + c * 18) };
    pose.frontKnee = { x: s * stride * 0.55 + 10, y: -42 + bob * 0.5 };
    pose.frontElbow = { x: 16 - s * 16, y: -106 + bob };
    pose.frontHand = { x: 38 - s * 22, y: -118 + bob };
    pose.backElbow = { x: -4 + s * 18, y: -108 + bob };
    pose.backHand = { x: 22 + s * 22, y: -124 + bob };
    return pose;
  }

  if (f.state === 'crouch') {
    pose.bodyOffsetY = 38;
    pose.torsoLean = 0.28;
    pose.backHip = { x: -16, y: -56 };
    pose.backKnee = { x: -4, y: -28 };
    pose.backFoot = { x: -28, y: -4 };
    pose.frontHip = { x: 10, y: -56 };
    pose.frontKnee = { x: 34, y: -32 };
    pose.frontFoot = { x: 26, y: -4 };
    pose.backShoulder = { x: -12, y: -96 };
    pose.frontShoulder = { x: 16, y: -96 };
    pose.backElbow = { x: 12, y: -82 };
    pose.backHand = { x: 32, y: -92 };
    pose.frontElbow = { x: 26, y: -74 };
    pose.frontHand = { x: 46, y: -86 };
    return pose;
  }

  if (f.state === 'jump') {
    const rising = f.vy < 0;
    pose.bodyOffsetY = -8;
    pose.torsoLean = rising ? 0.14 : -0.06;
    pose.backKnee = { x: -22, y: -48 };
    pose.backFoot = { x: -34, y: -20 };
    pose.frontKnee = { x: 26, y: -62 };
    pose.frontFoot = { x: 14, y: -28 };
    pose.backElbow = { x: -14, y: -116 };
    pose.backHand = { x: 12, y: -146 };
    pose.frontElbow = { x: 28, y: -122 };
    pose.frontHand = { x: 44, y: -142 };
    return pose;
  }

  if (f.state === 'block') {
    pose.bodyOffsetX = -6;
    pose.bodyOffsetY = 8;
    pose.torsoLean = -0.14;
    pose.backFoot = { x: -42, y: -4 };
    pose.frontFoot = { x: 24, y: -4 };
    pose.backElbow = { x: 20, y: -122 };
    pose.backHand = { x: 26, y: -152 };
    pose.frontElbow = { x: 30, y: -116 };
    pose.frontHand = { x: 34, y: -148 };
    pose.blockShield = true;
    return pose;
  }

  if (f.state === 'punch') {
    const d = ATTACK_FRAME_DATA.punch;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup ? -0.35 : isHit ? 1 : Math.max(0, 1 - (st - d.startup - d.active) / d.recovery);

    pose.bodyOffsetX = ext * 14;
    pose.torsoLean = 0.24 * ext;
    pose.backElbow = { x: -18 * ext, y: -116 };
    pose.backHand = { x: 6 - 14 * ext, y: -128 };
    pose.frontShoulder = { x: 16 + ext * 10, y: -130 };
    pose.frontElbow = { x: 24 + ext * 30, y: -126 };
    pose.frontHand = { x: 36 + ext * 62, y: -128 };
    pose.frontFoot = { x: 38 + ext * 8, y: -4 };
    pose.backFoot = { x: -38, y: -4 };
    if (isHit) {
      pose.slashArc = {
        kind: f.config.visual.weapon === 'katana' ? 'katana' : 'punch',
        alpha: 0.9,
      };
    }
    return pose;
  }

  if (f.state === 'light_kick') {
    const d = ATTACK_FRAME_DATA.light_kick;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup ? -0.2 : isHit ? 1 : Math.max(0, 1 - (st - d.startup - d.active) / d.recovery);

    pose.torsoLean = -0.18 * ext;
    pose.bodyOffsetY = 6 * ext;
    pose.backFoot = { x: -24, y: -4 };
    pose.backKnee = { x: -18, y: -42 };
    pose.frontKnee = { x: 34 * ext + 12, y: -74 + 6 * ext };
    pose.frontFoot = { x: 26 + ext * 82, y: -66 - ext * 8 };
    pose.backHand = { x: 16, y: -134 };
    pose.frontHand = { x: -14 * ext + 22, y: -114 };
    if (isHit) {
      pose.slashArc = { kind: 'kick', alpha: 0.85 };
    }
    return pose;
  }

  if (f.state === 'heavy_kick') {
    const d = ATTACK_FRAME_DATA.heavy_kick;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup ? -0.35 : isHit ? 1 : Math.max(0, 1 - (st - d.startup - d.active) / d.recovery);

    pose.torsoLean = -0.44 * ext;
    pose.bodyOffsetX = ext * 10;
    pose.bodyOffsetY = -8 * ext;
    pose.backFoot = { x: -22, y: -4 };
    pose.backKnee = { x: -14, y: -42 };
    pose.frontHip = { x: 14, y: -86 };
    pose.frontKnee = { x: 28 + ext * 26, y: -108 * ext - 42 * (1 - ext) };
    pose.frontFoot = { x: 26 + ext * 92, y: -136 * ext - 4 * (1 - ext) };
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

  if (f.state === 'special') {
    const d = ATTACK_FRAME_DATA.special;
    const isHit = st >= d.startup && st < d.startup + d.active;
    const windup = st < d.startup;
    const ext = windup ? -0.4 : isHit ? 1 : 0.45;

    pose.bodyOffsetX = ext * 18;
    pose.torsoLean = 0.28 * ext;
    pose.specialAura = isHit ? 1 : windup ? 0.6 : 0.35;
    pose.backFoot = { x: -46, y: -4 };
    pose.frontFoot = { x: 46, y: -4 };
    pose.frontKnee = { x: 34, y: -40 };
    if (f.config.specialKind === 'crescent_kick') {
      pose.torsoLean = -0.35;
      pose.frontKnee = { x: 44, y: -102 };
      pose.frontFoot = { x: 96, y: -158 };
      pose.slashArc = { kind: 'special', alpha: 1 };
    } else if (f.config.specialKind === 'blade_arc' || f.config.specialKind === 'shadow_strike') {
      pose.frontShoulder = { x: 18, y: -132 };
      pose.frontElbow = { x: 46, y: -124 };
      pose.frontHand = { x: 88, y: -130 };
      pose.slashArc = { kind: 'katana', alpha: 1 };
    } else {
      pose.backElbow = { x: 18, y: -122 };
      pose.backHand = { x: 58, y: -126 };
      pose.frontElbow = { x: 44, y: -118 };
      pose.frontHand = { x: 92, y: -124 };
      pose.slashArc = { kind: 'special', alpha: isHit ? 1 : 0.55 };
    }
    return pose;
  }

  if (f.state === 'hitstun') {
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
    pose.bodyOffsetY = -4;
    pose.torsoLean = -0.06;
    pose.frontElbow = { x: 22, y: -152 + cheer };
    pose.frontHand = { x: 26, y: -186 + cheer };
    pose.backElbow = { x: -24, y: -146 - cheer * 0.5 };
    pose.backHand = { x: -34, y: -176 - cheer * 0.5 };
    pose.backFoot = { x: -28, y: -4 };
    pose.frontFoot = { x: 28, y: -4 };
    pose.specialAura = 0.45;
    return pose;
  }

  return pose;
}

export class FighterRenderer {
  private graphics: Phaser.GameObjects.Graphics;
  private shadowGraphics: Phaser.GameObjects.Graphics;
  private labelText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, depth = 20) {
    this.shadowGraphics = scene.add.graphics().setDepth(depth - 2);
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
    this.graphics.destroy();
    this.labelText.destroy();
  }

  public render(f: FighterEntity, shadowAlpha = 0.42, showTag = false): void {
    const g = this.graphics;
    const sg = this.shadowGraphics;
    g.clear();
    sg.clear();

    const p = f.config.palette;
    const outline = f.hitFlashTimer > 0 ? 0xffffff : hexToNum(p.outline);
    const flash = f.hitFlashTimer > 0.04;
    const primary = flash ? 0xffffff : hexToNum(p.primary);
    const primaryDark = flash ? 0xf8fafc : hexToNum(p.primaryDark);
    const secondary = flash ? 0xffffff : hexToNum(p.secondary);
    const accent = flash ? 0xffffff : hexToNum(p.accent);
    const skin = flash ? 0xffffff : hexToNum(p.skin);
    const skinShadow = flash ? 0xe2e8f0 : hexToNum(p.skinShadow);
    const hair = flash ? 0xffffff : hexToNum(p.hair);
    const boots = flash ? 0xffffff : hexToNum(p.boots);
    const aura = hexToNum(p.aura);

    // Contact shadow on ground deck (shrinks smoothly as fighter jumps)
    const airHeight = Math.max(0, f.groundY - f.y);
    const shadowScale = Math.max(0.35, 1 - airHeight / 420);
    sg.fillStyle(0x000000, shadowAlpha * shadowScale);
    sg.fillEllipse(
      f.x,
      f.groundY + 4,
      98 * f.config.widthScale * shadowScale,
      20 * shadowScale,
    );

    const pose = computePose(f);
    const dir = f.facing;
    const sx = f.config.widthScale * f.squashX;
    const sy = f.config.heightScale * f.squashY;

    const tx = (lx: number) => f.x + (lx + pose.bodyOffsetX) * sx * dir;
    const ty = (ly: number) => f.y + (ly + pose.bodyOffsetY) * sy;

    // Special energy aura glow behind fighter
    if (pose.specialAura && pose.specialAura > 0) {
      const pulse = 0.88 + Math.sin(f.animTime * 28) * 0.14;
      g.fillStyle(aura, 0.24 * pose.specialAura);
      g.fillEllipse(tx(0), ty(-92), 118 * sx * pulse, 188 * sy * pulse);
      g.lineStyle(3, aura, 0.65 * pose.specialAura);
      g.strokeEllipse(tx(0), ty(-92), 104 * sx * pulse, 174 * sy * pulse);
    }

    // Flowing sash / headband tails / ninja scarf behind torso
    if (f.config.visual.hasCapeOrSash && f.config.visual.hasCapeOrSash !== 'none') {
      const wave1 = Math.sin(f.animTime * 11) * 10;
      const wave2 = Math.cos(f.animTime * 9.5) * 8;
      const isHead = f.config.visual.hasCapeOrSash === 'headband_tails';
      const anchorX = isHead ? tx(-10) : tx(-12);
      const anchorY = isHead ? ty(-158) : ty(-128);
      const ribbonColor = isHead ? secondary : f.config.visual.hasCapeOrSash === 'scarf' ? accent : secondary;

      g.lineStyle(3, outline, 1);
      g.fillStyle(ribbonColor, 1);
      g.beginPath();
      g.moveTo(anchorX, anchorY);
      g.lineTo(anchorX - dir * 32, anchorY + 12 + wave1);
      g.lineTo(anchorX - dir * 56, anchorY + 26 + wave2);
      g.lineTo(anchorX - dir * 48, anchorY + 34 + wave2);
      g.lineTo(anchorX - dir * 24, anchorY + 20 + wave1);
      g.lineTo(anchorX, anchorY + 8);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }

    const drawLimb = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      thickness: number,
      color: number,
    ) => {
      g.lineStyle(thickness + 5, outline, 1);
      g.lineBetween(tx(x1), ty(y1), tx(x2), ty(y2));
      g.lineStyle(thickness, color, 1);
      g.lineBetween(tx(x1), ty(y1), tx(x2), ty(y2));
    };

    const legThick = f.config.visual.build === 'heavy' || f.config.visual.build === 'muscular' ? 20 : 15;
    const armThick = f.config.visual.build === 'heavy' || f.config.visual.build === 'muscular' ? 18 : 13;

    // 1. Back Arm
    drawLimb(pose.backShoulder.x, pose.backShoulder.y, pose.backElbow.x, pose.backElbow.y, armThick, f.config.visual.build === 'stealth' || f.config.visual.build === 'armored' ? primaryDark : skinShadow);
    drawLimb(pose.backElbow.x, pose.backElbow.y, pose.backHand.x, pose.backHand.y, armThick - 2, f.config.visual.weapon === 'gauntlets' ? secondary : skinShadow);
    g.fillStyle(outline, 1);
    g.fillCircle(tx(pose.backHand.x), ty(pose.backHand.y), armThick * 0.56);
    g.fillStyle(f.config.visual.weapon === 'gauntlets' ? accent : skinShadow, 1);
    g.fillCircle(tx(pose.backHand.x), ty(pose.backHand.y), armThick * 0.42);

    // 2. Back Leg
    drawLimb(pose.backHip.x, pose.backHip.y, pose.backKnee.x, pose.backKnee.y, legThick, primaryDark);
    drawLimb(pose.backKnee.x, pose.backKnee.y, pose.backFoot.x, pose.backFoot.y, legThick - 2, boots);
    g.fillStyle(outline, 1);
    g.fillEllipse(tx(pose.backFoot.x + 6), ty(pose.backFoot.y), 26 * sx, 12 * sy);
    g.fillStyle(boots, 1);
    g.fillEllipse(tx(pose.backFoot.x + 6), ty(pose.backFoot.y - 1), 21 * sx, 8 * sy);

    // 3. Torso (trapezoid cel-shaded silhouette)
    const leanShift = Math.sin(pose.torsoLean) * 58;
    const shoulderY = -132 + Math.abs(Math.sin(pose.torsoLean)) * 12;
    const hipY = -74;
    const shHalf = f.config.visual.build === 'heavy' ? 32 : f.config.visual.build === 'muscular' ? 30 : 22;
    const hipHalf = f.config.visual.build === 'heavy' ? 24 : 18;

    const tlX = tx(-shHalf + leanShift * 0.8);
    const tlY = ty(shoulderY);
    const trX = tx(shHalf + leanShift * 0.8);
    const trY = ty(shoulderY + 4);
    const brX = tx(hipHalf);
    const brY = ty(hipY);
    const blX = tx(-hipHalf);
    const blY = ty(hipY);

    g.fillStyle(primary, 1);
    g.lineStyle(3.5, outline, 1);
    g.beginPath();
    g.moveTo(tlX, tlY);
    g.lineTo(trX, trY);
    g.lineTo(brX, brY);
    g.lineTo(blX, blY);
    g.closePath();
    g.fillPath();
    g.strokePath();

    // Cel shadow half on back of torso
    g.fillStyle(primaryDark, 0.72);
    g.beginPath();
    g.moveTo(tlX, tlY);
    g.lineTo((tlX + trX) * 0.5, (tlY + trY) * 0.5);
    g.lineTo((blX + brX) * 0.5, (blY + brY) * 0.5);
    g.lineTo(blX, blY);
    g.closePath();
    g.fillPath();

    // Belt / chest strap detail
    g.fillStyle(secondary, 1);
    g.lineStyle(2.5, outline, 1);
    g.fillRect(
      Math.min(blX, brX) - 2,
      blY - 12 * sy,
      Math.abs(brX - blX) + 4,
      14 * sy,
    );
    g.strokeRect(
      Math.min(blX, brX) - 2,
      blY - 12 * sy,
      Math.abs(brX - blX) + 4,
      14 * sy,
    );

    // Accent diagonal sash or gi lapel
    g.lineStyle(5, accent, 1);
    g.lineBetween(tx(leanShift * 0.6 - 6), ty(shoulderY + 6), tx(6), ty(hipY - 12));

    // 4. Front Leg
    drawLimb(pose.frontHip.x, pose.frontHip.y, pose.frontKnee.x, pose.frontKnee.y, legThick, primary);
    drawLimb(pose.frontKnee.x, pose.frontKnee.y, pose.frontFoot.x, pose.frontFoot.y, legThick - 2, f.config.visual.build === 'agile' ? primary : boots);
    g.fillStyle(outline, 1);
    g.fillEllipse(tx(pose.frontFoot.x + 8), ty(pose.frontFoot.y), 28 * sx, 13 * sy);
    g.fillStyle(boots, 1);
    g.fillEllipse(tx(pose.frontFoot.x + 8), ty(pose.frontFoot.y - 1), 22 * sx, 9 * sy);

    // 5. Head & Character Identity
    const headX = tx(leanShift * 0.92 + 2);
    const headY = ty(shoulderY - 22);
    const headR = (f.config.visual.build === 'heavy' ? 19 : 17) * Math.min(sx, sy);

    g.fillStyle(skin, 1);
    g.lineStyle(3, outline, 1);
    g.fillCircle(headX, headY, headR);
    g.strokeCircle(headX, headY, headR);

    // Ninja/assassin face mask
    if (f.config.visual.headgear === 'mask') {
      g.fillStyle(secondary, 1);
      g.beginPath();
      g.arc(headX, headY + 2, headR - 1, 0.1, Math.PI - 0.1);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }

    // Hair / Hood / Crest
    g.fillStyle(hair, 1);
    g.lineStyle(2.5, outline, 1);
    if (f.config.visual.hairStyle === 'spiky' || f.config.visual.hairStyle === 'flame_sweep') {
      g.beginPath();
      g.moveTo(headX - dir * headR, headY);
      g.lineTo(headX - dir * (headR + 8), headY - headR * 0.7);
      g.lineTo(headX - dir * headR * 0.2, headY - headR * 1.45);
      g.lineTo(headX + dir * headR * 0.4, headY - headR * 1.1);
      g.lineTo(headX + dir * (headR + 5), headY - headR * 0.85);
      g.lineTo(headX + dir * headR * 0.9, headY - headR * 0.2);
      g.closePath();
      g.fillPath();
      g.strokePath();
    } else if (f.config.visual.hairStyle === 'hood') {
      g.fillStyle(primary, 1);
      g.beginPath();
      g.arc(headX - dir * 2, headY - 2, headR + 4, Math.PI * 0.85, Math.PI * 2.15);
      g.lineTo(headX - dir * (headR + 12), headY + headR * 0.5);
      g.closePath();
      g.fillPath();
      g.strokePath();
    } else if (f.config.visual.hairStyle === 'mohawk') {
      g.fillRect(headX - 6, headY - headR * 1.6, 12, headR * 0.9);
      g.strokeRect(headX - 6, headY - headR * 1.6, 12, headR * 0.9);
    } else if (f.config.visual.hairStyle === 'topknot') {
      g.fillCircle(headX, headY - headR * 0.4, headR * 0.85);
      g.fillCircle(headX - dir * 4, headY - headR * 1.35, 8);
      if (f.config.visual.headgear === 'kabuto_crest') {
        g.lineStyle(3, accent, 1);
        g.lineBetween(headX + dir * 4, headY - headR * 0.9, headX + dir * 18, headY - headR * 1.7);
        g.lineBetween(headX + dir * 4, headY - headR * 0.9, headX - dir * 12, headY - headR * 1.6);
      }
    } else {
      g.beginPath();
      g.arc(headX, headY - 4, headR + 1, Math.PI, Math.PI * 2);
      g.closePath();
      g.fillPath();
      g.strokePath();
      if (
        f.config.visual.hairStyle === 'ponytail' ||
        f.config.visual.hairStyle === 'high_ponytail'
      ) {
        g.fillEllipse(
          headX - dir * (headR + 10),
          headY - 2 + Math.sin(f.animTime * 8) * 4,
          20,
          10,
        );
      }
    }

    // Headband / wrap
    if (f.config.visual.headgear === 'headband' || f.config.visual.headgear === 'wrap') {
      g.fillStyle(secondary, 1);
      g.lineStyle(2, outline, 1);
      g.fillRect(headX - headR, headY - headR * 0.55, headR * 2, 7);
      g.strokeRect(headX - headR, headY - headR * 0.55, headR * 2, 7);
    }

    // Sharp determined eye
    g.fillStyle(f.config.id === 'shadow' ? accent : 0xffffff, 1);
    g.fillRect(headX + dir * 5, headY - 4, dir * 6, 4);

    // 6. Front Arm & Weapon
    drawLimb(pose.frontShoulder.x, pose.frontShoulder.y, pose.frontElbow.x, pose.frontElbow.y, armThick, f.config.visual.build === 'stealth' || f.config.visual.build === 'armored' ? primary : skin);
    drawLimb(pose.frontElbow.x, pose.frontElbow.y, pose.frontHand.x, pose.frontHand.y, armThick - 2, f.config.visual.weapon === 'gauntlets' ? secondary : skin);

    if (f.config.visual.weapon === 'katana') {
      const hx = tx(pose.frontHand.x);
      const hy = ty(pose.frontHand.y);
      const swingAngle =
        f.state === 'punch' || f.state === 'heavy_kick' || f.state === 'special'
          ? 0.08
          : -0.75;
      const bladeLen = 92 * sx;
      const ex = hx + Math.cos(swingAngle) * bladeLen * dir;
      const ey = hy + Math.sin(swingAngle) * bladeLen;
      g.lineStyle(7, outline, 1);
      g.lineBetween(hx, hy, ex, ey);
      g.lineStyle(4, 0xf1f5f9, 1);
      g.lineBetween(hx, hy, ex, ey);
      g.fillStyle(accent, 1);
      g.fillCircle(hx, hy, 6);
    } else if (f.config.visual.weapon === 'kunai') {
      const hx = tx(pose.frontHand.x);
      const hy = ty(pose.frontHand.y);
      g.lineStyle(4, 0xe2e8f0, 1);
      g.lineBetween(hx, hy, hx + dir * 24, hy + 2);
    }

    // Fist / Gauntlet
    g.fillStyle(outline, 1);
    g.fillCircle(tx(pose.frontHand.x), ty(pose.frontHand.y), armThick * 0.62);
    g.fillStyle(f.config.visual.weapon === 'gauntlets' ? accent : skin, 1);
    g.fillCircle(tx(pose.frontHand.x), ty(pose.frontHand.y), armThick * 0.45);

    // 7. Dynamic strike smear arcs for juicy 90s impact readability
    if (pose.slashArc) {
      const cx = tx(52);
      const cy = ty(-114);
      const arcR = pose.slashArc.kind === 'special' ? 92 : pose.slashArc.kind === 'heavy' ? 78 : 56;
      const arcColor = pose.slashArc.kind === 'katana' ? 0xf8fafc : aura;
      g.lineStyle(pose.slashArc.kind === 'special' ? 14 : 9, arcColor, pose.slashArc.alpha * 0.85);
      g.beginPath();
      const start = dir === 1 ? -Math.PI * 0.48 : Math.PI * 0.52;
      const end = dir === 1 ? Math.PI * 0.36 : Math.PI * 1.48;
      g.arc(cx, cy, arcR, start, end, dir === -1);
      g.strokePath();

      g.lineStyle(3, 0xffffff, pose.slashArc.alpha);
      g.beginPath();
      g.arc(cx, cy, arcR + 4, start, end, dir === -1);
      g.strokePath();
    }

    // 8. Guard shield visual cue
    if (pose.blockShield) {
      const bx = tx(44);
      const by = ty(-112);
      g.fillStyle(0x38bdf8, 0.24);
      g.fillEllipse(bx, by, 34, 118);
      g.lineStyle(3.5, 0xe0f2fe, 0.88);
      g.strokeEllipse(bx, by, 34, 118);
    }

    // Optional P1/P2 overhead tag during active play
    if (showTag) {
      this.labelText
        .setText(f.player === 1 ? 'P1' : 'P2')
        .setPosition(f.x, f.y - 208 * f.config.heightScale)
        .setColor(f.player === 1 ? '#fde047' : '#7dd3fc')
        .setVisible(true);
    } else {
      this.labelText.setVisible(false);
    }
  }
}
