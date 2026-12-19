import { getFighterById, getFighterPalette } from '../../data/characters/roster';
import type { FighterConfig, FighterId, FighterPalette, PaletteVariant } from '../types';

export type GalleryPoseId =
  | 'victory'
  | 'idle'
  | 'punch'
  | 'heavy_kick'
  | 'uppercut'
  | 'special';

export type TurnaroundAngle =
  | 'front'
  | 'three_quarter_right'
  | 'back'
  | 'three_quarter_left';

export interface SpriteCellSpec {
  id: string;
  label: string;
  sublabel: string;
  angle: TurnaroundAngle;
  pose: GalleryPoseId;
  framePhase: number;
}

export const TURNAROUND_ANGLES: SpriteCellSpec[] = [
  { id: 'front', label: '01 · FRONT', sublabel: 'Orthographic Front', angle: 'front', pose: 'idle', framePhase: 0.2 },
  { id: 'right', label: '02 · 3/4 RIGHT', sublabel: 'Arcade P1 Stance', angle: 'three_quarter_right', pose: 'idle', framePhase: 0.4 },
  { id: 'back', label: '03 · BACK', sublabel: 'Rear Silhouette & Gear', angle: 'back', pose: 'idle', framePhase: 0.6 },
  { id: 'left', label: '04 · 3/4 LEFT', sublabel: 'Arcade P2 Stance', angle: 'three_quarter_left', pose: 'idle', framePhase: 0.8 },
];

export const ACTION_SHEET_FRAMES: SpriteCellSpec[] = [
  { id: 'f01', label: 'F01 · IDLE', sublabel: 'Neutral Guard', angle: 'three_quarter_right', pose: 'idle', framePhase: 0.2 },
  { id: 'f02', label: 'F02 · STRIKE', sublabel: 'Lead Punch', angle: 'three_quarter_right', pose: 'punch', framePhase: 0.55 },
  { id: 'f03', label: 'F03 · KICK', sublabel: 'Heavy High Kick', angle: 'three_quarter_right', pose: 'heavy_kick', framePhase: 0.55 },
  { id: 'f04', label: 'F04 · ANTI-AIR', sublabel: 'Rising Uppercut', angle: 'three_quarter_right', pose: 'uppercut', framePhase: 0.6 },
  { id: 'f05', label: 'F05 · SPECIAL', sublabel: 'Signature Art', angle: 'three_quarter_right', pose: 'special', framePhase: 0.65 },
  { id: 'f06', label: 'F06 · VICTORY', sublabel: 'Win Pose', angle: 'three_quarter_right', pose: 'victory', framePhase: 0.4 },
];

function adjustHex(hex: string, factor: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((n & 0xff) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function drawSculptedSegment2D(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  rStart: number,
  rEnd: number,
  baseColor: string,
  shadeColor: string,
  rimColor: string,
  outlineColor: string,
): void {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const midX = (ax + bx) * 0.5;
  const midY = (ay + by) * 0.5;
  const bulge = Math.max(rStart, rEnd) * 1.12;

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

  ctx.fillStyle = baseColor;
  ctx.beginPath();
  ctx.moveTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.lineTo(p3x, p3y);
  ctx.lineTo(p4x, p4y);
  ctx.lineTo(p5x, p5y);
  ctx.lineTo(p6x, p6y);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = shadeColor;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.lineTo(p4x, p4y);
  ctx.lineTo(p5x, p5y);
  ctx.lineTo(p6x, p6y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.lineTo(p3x, p3y);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.lineTo(p3x, p3y);
  ctx.lineTo(p4x, p4y);
  ctx.lineTo(p5x, p5y);
  ctx.lineTo(p6x, p6y);
  ctx.closePath();
  ctx.stroke();
}

interface Vec2 {
  x: number;
  y: number;
}

interface GalleryPoseGeom {
  bodyOffsetX: number;
  bodyOffsetY: number;
  torsoLean: number;
  backShoulder: Vec2;
  backElbow: Vec2;
  backHand: Vec2;
  frontShoulder: Vec2;
  frontElbow: Vec2;
  frontHand: Vec2;
  backHip: Vec2;
  backKnee: Vec2;
  backFoot: Vec2;
  frontHip: Vec2;
  frontKnee: Vec2;
  frontFoot: Vec2;
  expression: 'focused' | 'shout' | 'smirk';
  specialAura: number;
  slashKind?: 'punch' | 'heavy' | 'uppercut' | 'special' | 'katana';
}

function getProfilePoseGeometry(
  config: FighterConfig,
  poseId: GalleryPoseId,
  animTime: number,
): GalleryPoseGeom {
  const breath = Math.sin(animTime * 4.8);

  const g: GalleryPoseGeom = {
    bodyOffsetX: 0,
    bodyOffsetY: breath * 3,
    torsoLean: 0.08,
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
    specialAura: 0,
  };

  if (poseId === 'punch') {
    g.expression = 'shout';
    g.bodyOffsetX = 14;
    g.torsoLean = 0.25;
    g.backElbow = { x: -18, y: -116 };
    g.backHand = { x: -8, y: -128 };
    g.frontShoulder = { x: 26, y: -131 };
    g.frontElbow = { x: 56, y: -126 };
    g.frontHand = { x: 96, y: -128 };
    g.frontFoot = { x: 46, y: -4 };
    g.backFoot = { x: -40, y: -4 };
    g.slashKind = config.visual.weapon === 'katana' ? 'katana' : 'punch';
    return g;
  }

  if (poseId === 'heavy_kick') {
    g.expression = 'shout';
    g.torsoLean = -0.42;
    g.bodyOffsetX = 8;
    g.bodyOffsetY = -6;
    g.backFoot = { x: -22, y: -4 };
    g.backKnee = { x: -14, y: -42 };
    g.frontHip = { x: 14, y: -86 };
    g.frontKnee = { x: 52, y: -108 };
    g.frontFoot = { x: 108, y: -134 };
    g.backElbow = { x: -24, y: -118 };
    g.backHand = { x: -34, y: -102 };
    g.frontElbow = { x: 10, y: -118 };
    g.frontHand = { x: -14, y: -104 };
    g.slashKind = config.visual.weapon === 'katana' ? 'katana' : 'heavy';
    return g;
  }

  if (poseId === 'uppercut') {
    g.expression = 'shout';
    g.specialAura = 0.72;
    g.bodyOffsetX = 10;
    g.bodyOffsetY = -12;
    g.torsoLean = 0.16;
    g.backKnee = { x: -20, y: -42 };
    g.backFoot = { x: -32, y: -6 };
    g.frontKnee = { x: 32, y: -74 };
    g.frontFoot = { x: 18, y: -32 };
    g.backElbow = { x: -22, y: -104 };
    g.backHand = { x: -30, y: -78 };
    g.frontShoulder = { x: 18, y: -134 };
    g.frontElbow = { x: 32, y: -164 };
    g.frontHand = { x: 42, y: -214 };
    g.slashKind = 'uppercut';
    return g;
  }

  if (poseId === 'special') {
    g.expression = 'shout';
    g.bodyOffsetX = 18;
    g.torsoLean = 0.3;
    g.specialAura = 1.0;
    g.backFoot = { x: -50, y: -4 };
    g.frontFoot = { x: 50, y: -4 };
    g.frontKnee = { x: 40, y: -40 };
    if (config.specialKind === 'crescent_kick') {
      g.torsoLean = -0.35;
      g.frontKnee = { x: 46, y: -102 };
      g.frontFoot = { x: 96, y: -154 };
      g.slashKind = 'special';
    } else if (config.specialKind === 'blade_arc' || config.specialKind === 'shadow_strike') {
      g.frontShoulder = { x: 18, y: -132 };
      g.frontElbow = { x: 48, y: -124 };
      g.frontHand = { x: 92, y: -130 };
      g.slashKind = 'katana';
    } else {
      g.backElbow = { x: 18, y: -122 };
      g.backHand = { x: 56, y: -126 };
      g.frontElbow = { x: 44, y: -118 };
      g.frontHand = { x: 92, y: -124 };
      g.slashKind = 'special';
    }
    return g;
  }

  if (poseId === 'victory') {
    const cheer = Math.sin(animTime * 4.2) * 5;
    const pulse = Math.sin(animTime * 2.6) * 3;
    g.expression = 'smirk';
    g.specialAura = 0.68;
    g.bodyOffsetY = -4 + pulse * 0.4;
    g.backFoot = { x: -28, y: -4 };
    g.frontFoot = { x: 28, y: -4 };

    // Fighter-specific signature victory animation poses
    if (config.id === 'bruno' || config.id === 'viktor') {
      // Twin-arm heavyweight championship flex
      g.torsoLean = -0.08;
      g.frontElbow = { x: 36, y: -146 + cheer * 0.6 };
      g.frontHand = { x: 24, y: -186 + cheer };
      g.backElbow = { x: -38, y: -146 + cheer * 0.6 };
      g.backHand = { x: -26, y: -186 + cheer };
    } else if (config.id === 'maya') {
      // High kickboxer salute + lifted lead knee poise
      g.torsoLean = -0.14;
      g.frontKnee = { x: 34, y: -68 + cheer * 0.5 };
      g.frontFoot = { x: 24, y: -26 + cheer * 0.5 };
      g.frontElbow = { x: 24, y: -148 + cheer * 0.4 };
      g.frontHand = { x: 18, y: -178 + cheer * 0.5 };
      g.backElbow = { x: -20, y: -122 };
      g.backHand = { x: -34, y: -146 - cheer * 0.4 };
    } else if (config.id === 'ryuzen') {
      // Ceremonial katana guard held aloft
      g.torsoLean = 0.02;
      g.frontElbow = { x: 28, y: -138 + cheer * 0.35 };
      g.frontHand = { x: 40, y: -170 + cheer * 0.35 };
      g.backElbow = { x: -16, y: -112 };
      g.backHand = { x: 6, y: -102 };
    } else if (config.id === 'akira' || config.id === 'shadow') {
      // Masked shinobi / assassin crossed-blade salute
      g.torsoLean = 0.14;
      g.frontElbow = { x: 30, y: -140 + cheer * 0.4 };
      g.frontHand = { x: 10, y: -166 + cheer * 0.4 };
      g.backElbow = { x: -24, y: -136 - cheer * 0.3 };
      g.backHand = { x: 18, y: -158 - cheer * 0.3 };
    } else {
      // Kairo / Blaze triumphant raised-fist skyward salute
      g.torsoLean = -0.06;
      g.frontElbow = { x: 22, y: -156 + cheer };
      g.frontHand = { x: 28, y: -196 + cheer };
      g.backElbow = { x: -24, y: -136 - cheer * 0.5 };
      g.backHand = { x: -36, y: -164 - cheer * 0.5 };
    }
    return g;
  }

  return g;
}

function renderFrontOrBackView(
  ctx: CanvasRenderingContext2D,
  config: FighterConfig,
  palette: FighterPalette,
  centerX: number,
  groundY: number,
  scale: number,
  isBack: boolean,
  animTime: number,
): void {
  const v = config.visual;
  const sx = config.widthScale * scale;
  const sy = config.heightScale * scale;
  const breath = Math.sin(animTime * 4.2) * 2.5;
  const tx = (lx: number) => centerX + lx * sx;
  const ty = (ly: number) => groundY + (ly + breath) * sy;

  const heavy = v.build === 'heavy' || v.build === 'muscular';
  const lean = v.build === 'lean' || v.build === 'agile';
  const thighR = (heavy ? 14 : lean ? 10 : 12) * scale;
  const calfR = (heavy ? 12 : lean ? 8.5 : 10) * scale;
  const bicepR = (heavy ? 12.5 : lean ? 8.5 : 10.5) * scale;
  const forearmR = (heavy ? 11 : lean ? 7.5 : 9) * scale;

  const primary = palette.primary;
  const primaryDark = palette.primaryDark;
  const primaryRim = adjustHex(primary, 1.25);
  const secondary = palette.secondary;
  const secondaryDark = adjustHex(secondary, 0.72);
  const accent = palette.accent;
  const skin = palette.skin;
  const skinShadow = palette.skinShadow;
  const skinRim = adjustHex(skin, 1.15);
  const hair = palette.hair;
  const boots = palette.boots;
  const bootRim = adjustHex(boots, 1.4);
  const outline = palette.outline;

  // Ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(centerX, groundY + 4 * scale, 54 * sx, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Legs (symmetrical turnaround stance)
  for (const side of [-1, 1] as const) {
    drawSculptedSegment2D(
      ctx,
      tx(side * 16), ty(-74),
      tx(side * 24), ty(-38),
      thighR, thighR * 0.84,
      isBack ? primaryDark : primary, primaryDark, primaryRim, outline,
    );
    drawSculptedSegment2D(
      ctx,
      tx(side * 24), ty(-38),
      tx(side * 28), ty(-5),
      calfR, calfR * 0.74,
      v.build === 'agile' ? primary : boots,
      adjustHex(boots, 0.75),
      bootRim,
      outline,
    );
    // Knee pad
    ctx.fillStyle = isBack ? secondaryDark : secondary;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx(side * 24), ty(-38), calfR * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Boot
    ctx.fillStyle = boots;
    ctx.beginPath();
    ctx.ellipse(tx(side * 30), ty(-4), 14 * sx, 7 * sy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Torso (broad V-taper)
  const shHalf = v.build === 'heavy' ? 37 : v.build === 'muscular' ? 34 : v.build === 'agile' ? 23 : 26;
  const hipHalf = v.build === 'heavy' ? 24 : 19;

  if (v.build === 'armored' || v.build === 'balanced' || v.build === 'stealth') {
    ctx.fillStyle = primaryDark;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tx(-hipHalf - 2), ty(-74));
    ctx.lineTo(tx(hipHalf + 2), ty(-74));
    ctx.lineTo(tx(hipHalf + 8), ty(-54));
    ctx.lineTo(tx(-hipHalf - 8), ty(-54));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = isBack ? primaryDark : primary;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(tx(-shHalf), ty(-134));
  ctx.lineTo(tx(shHalf), ty(-134));
  ctx.lineTo(tx(shHalf * 0.86), ty(-110));
  ctx.lineTo(tx(hipHalf), ty(-74));
  ctx.lineTo(tx(-hipHalf), ty(-74));
  ctx.lineTo(tx(-shHalf * 0.86), ty(-110));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isBack) {
    // Back view details: shoulder seam, armor backplate, katana scabbard or belt knot
    if (v.build === 'armored') {
      ctx.fillStyle = secondaryDark;
      ctx.beginPath();
      ctx.rect(tx(-18), ty(-128), 36 * sx, 34 * sy);
      ctx.fill();
      ctx.stroke();
    }
    if (v.weapon === 'katana') {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(tx(-26), ty(-146));
      ctx.lineTo(tx(30), ty(-64));
      ctx.stroke();
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
    // Belt & rear tie knot
    ctx.fillStyle = secondary;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.fillRect(tx(-hipHalf - 2), ty(-86), (hipHalf * 2 + 4) * sx, 13 * sy);
    ctx.strokeRect(tx(-hipHalf - 2), ty(-86), (hipHalf * 2 + 4) * sx, 13 * sy);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(centerX, ty(-79), 5.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Front view lapels / armor plate / belt buckle
    if (v.build === 'armored') {
      ctx.fillStyle = secondary;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx(-17), ty(-128));
      ctx.lineTo(tx(17), ty(-128));
      ctx.lineTo(tx(13), ty(-94));
      ctx.lineTo(tx(-13), ty(-94));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (v.build === 'balanced' || v.build === 'brawler') {
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.moveTo(tx(-11), ty(-132));
      ctx.lineTo(tx(11), ty(-132));
      ctx.lineTo(centerX, ty(-102));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(tx(-12), ty(-132));
      ctx.lineTo(centerX, ty(-100));
      ctx.lineTo(tx(12), ty(-132));
      ctx.stroke();
    } else {
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(tx(-14), ty(-130));
      ctx.lineTo(tx(12), ty(-84));
      ctx.stroke();
    }

    ctx.fillStyle = secondary;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.fillRect(tx(-hipHalf - 2), ty(-86), (hipHalf * 2 + 4) * sx, 13 * sy);
    ctx.strokeRect(tx(-hipHalf - 2), ty(-86), (hipHalf * 2 + 4) * sx, 13 * sy);
    ctx.fillStyle = accent;
    ctx.fillRect(tx(-6), ty(-84), 12 * sx, 9 * sy);
    ctx.strokeRect(tx(-6), ty(-84), 12 * sx, 9 * sy);
  }

  // Flowing sash/scarf/headband tails on Back view behind or over torso
  if (isBack && v.hasCapeOrSash && v.hasCapeOrSash !== 'none') {
    const wave = Math.sin(animTime * 6) * 7;
    const isHead = v.hasCapeOrSash === 'headband_tails';
    const ay = isHead ? ty(-164) : ty(-130);
    ctx.fillStyle = v.hasCapeOrSash === 'scarf' ? accent : secondary;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx(-4), ay);
    ctx.lineTo(tx(-14 + wave * 0.4), ay + 36 * sy);
    ctx.lineTo(tx(-6 + wave * 0.4), ay + 40 * sy);
    ctx.lineTo(tx(4), ay + 4);
    ctx.lineTo(tx(14 - wave * 0.3), ay + 34 * sy);
    ctx.lineTo(tx(20 - wave * 0.3), ay + 30 * sy);
    ctx.lineTo(tx(6), ay);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Arms on both sides
  const coveredArms = v.build === 'stealth' || v.build === 'armored';
  const armBase = coveredArms ? primary : skin;
  const armShade = coveredArms ? primaryDark : skinShadow;
  for (const side of [-1, 1] as const) {
    const shX = side * (shHalf + 2);
    const elX = side * (shHalf + 11);
    const hdX = side * (shHalf + 6);
    const elY = -104;
    const hdY = isBack ? -82 : -90;
    drawSculptedSegment2D(
      ctx,
      tx(shX), ty(-130),
      tx(elX), ty(elY),
      bicepR, bicepR * 0.84,
      armBase, armShade, skinRim, outline,
    );
    drawSculptedSegment2D(
      ctx,
      tx(elX), ty(elY),
      tx(hdX), ty(hdY),
      forearmR, forearmR * 0.8,
      v.weapon === 'gauntlets' ? secondary : armBase,
      v.weapon === 'gauntlets' ? secondaryDark : armShade,
      v.weapon === 'gauntlets' ? accent : skinRim,
      outline,
    );
    ctx.fillStyle = v.weapon === 'gauntlets' ? accent : skin;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(tx(hdX), ty(hdY), forearmR * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head
  const headY = ty(-158);
  const headR = (v.build === 'heavy' ? 19 : 17) * Math.min(sx, sy);

  // Neck
  ctx.fillStyle = skinShadow;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.fillRect(centerX - 8 * sx, headY + 8 * sy, 16 * sx, 14 * sy);

  if (isBack) {
    // Back of cranium covered in hair/hood + headband knot
    ctx.fillStyle = v.hairStyle === 'hood' ? primary : hair;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(centerX, headY - 1, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (v.hairStyle === 'spiky' || v.hairStyle === 'flame_sweep') {
      ctx.beginPath();
      ctx.moveTo(centerX - headR, headY);
      ctx.lineTo(centerX - headR - 6 * sx, headY - headR * 1.1);
      ctx.lineTo(centerX, headY - headR * 1.65);
      ctx.lineTo(centerX + headR + 6 * sx, headY - headR * 1.1);
      ctx.lineTo(centerX + headR, headY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (v.hairStyle === 'topknot') {
      ctx.beginPath();
      ctx.arc(centerX, headY - headR * 1.1, 7.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (v.hairStyle === 'ponytail' || v.hairStyle === 'high_ponytail') {
      ctx.beginPath();
      ctx.ellipse(centerX, headY + 6 * sy, 9 * sx, 16 * sy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (v.headgear === 'headband' || v.headgear === 'wrap') {
      ctx.fillStyle = secondary;
      ctx.fillRect(centerX - headR, headY - 5 * sy, headR * 2, 7 * sy);
      ctx.strokeRect(centerX - headR, headY - 5 * sy, headR * 2, 7 * sy);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(centerX, headY - 1.5 * sy, 4 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Front face
    ctx.fillStyle = skin;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(centerX, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / Hood
    ctx.fillStyle = v.hairStyle === 'hood' ? primary : hair;
    if (v.hairStyle === 'spiky' || v.hairStyle === 'flame_sweep') {
      ctx.beginPath();
      ctx.moveTo(centerX - headR, headY - 4 * sy);
      ctx.lineTo(centerX - headR - 5 * sx, headY - headR * 1.1);
      ctx.lineTo(centerX - 4 * sx, headY - headR * 1.55);
      ctx.lineTo(centerX + 7 * sx, headY - headR * 1.35);
      ctx.lineTo(centerX + headR + 5 * sx, headY - headR * 0.9);
      ctx.lineTo(centerX + headR, headY - 4 * sy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (v.hairStyle === 'hood') {
      ctx.beginPath();
      ctx.arc(centerX, headY - 2 * sy, headR + 4 * scale, Math.PI * 0.85, Math.PI * 2.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (v.hairStyle === 'mohawk') {
      ctx.fillRect(centerX - 6 * sx, headY - headR * 1.6, 12 * sx, headR * 0.9);
      ctx.strokeRect(centerX - 6 * sx, headY - headR * 1.6, 12 * sx, headR * 0.9);
    } else if (v.hairStyle === 'topknot') {
      ctx.beginPath();
      ctx.arc(centerX, headY - 6 * sy, headR * 0.92, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(centerX, headY - headR * 1.25, 7 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (v.headgear === 'kabuto_crest') {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(centerX, headY - headR * 0.8);
        ctx.lineTo(centerX - 15 * sx, headY - headR * 1.85);
        ctx.moveTo(centerX, headY - headR * 0.8);
        ctx.lineTo(centerX + 15 * sx, headY - headR * 1.85);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.arc(centerX, headY - 5 * sy, headR * 0.96, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (v.headgear === 'headband' || v.headgear === 'wrap') {
      ctx.fillStyle = secondary;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.fillRect(centerX - headR, headY - 9 * sy, headR * 2, 6.5 * sy);
      ctx.strokeRect(centerX - headR, headY - 9 * sy, headR * 2, 6.5 * sy);
    }

    if (v.headgear === 'mask') {
      ctx.fillStyle = secondary;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX - headR * 0.88, headY + 1 * sy);
      ctx.lineTo(centerX + headR * 0.88, headY + 1 * sy);
      ctx.lineTo(centerX + headR * 0.55, headY + headR * 0.92);
      ctx.lineTo(centerX - headR * 0.55, headY + headR * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX - 6 * sx, headY + 8 * sy);
      ctx.lineTo(centerX + 6 * sx, headY + 8 * sy);
      ctx.stroke();
    }

    // Fierce eyes
    ctx.fillStyle = config.id === 'shadow' ? accent : '#ffffff';
    ctx.fillRect(centerX - 10 * sx, headY - 3 * sy, 6 * sx, 3.5 * sy);
    ctx.fillRect(centerX + 4 * sx, headY - 3 * sy, 6 * sx, 3.5 * sy);
    if (config.id !== 'shadow') {
      ctx.fillStyle = outline;
      ctx.fillRect(centerX - 8 * sx, headY - 2.5 * sy, 2.5 * sx, 2.5 * sy);
      ctx.fillRect(centerX + 5.5 * sx, headY - 2.5 * sy, 2.5 * sx, 2.5 * sy);
    }
  }
}

export function renderFighterPoseOnCanvas(
  ctx: CanvasRenderingContext2D,
  fighterId: FighterId,
  options: {
    centerX: number;
    groundY: number;
    scale?: number;
    angle?: TurnaroundAngle;
    pose?: GalleryPoseId;
    paletteVariant?: PaletteVariant;
    animTime?: number;
  },
): void {
  const config = getFighterById(fighterId);
  const palette = getFighterPalette(fighterId, options.paletteVariant ?? 'default');
  const scale = options.scale ?? 1;
  const angle = options.angle ?? 'three_quarter_right';
  const poseId = options.pose ?? 'idle';
  const animTime = options.animTime ?? 0.35;

  if (angle === 'front' || angle === 'back') {
    renderFrontOrBackView(
      ctx,
      config,
      palette,
      options.centerX,
      options.groundY,
      scale,
      angle === 'back',
      animTime,
    );
    return;
  }

  const dir: 1 | -1 = angle === 'three_quarter_left' ? -1 : 1;
  const pose = getProfilePoseGeometry(config, poseId, animTime);
  const sx = config.widthScale * scale;
  const sy = config.heightScale * scale;
  const tx = (lx: number) => options.centerX + (lx + pose.bodyOffsetX) * sx * dir;
  const ty = (ly: number) => options.groundY + (ly + pose.bodyOffsetY) * sy;

  const v = config.visual;
  const primary = palette.primary;
  const primaryDark = palette.primaryDark;
  const primaryRim = adjustHex(primary, 1.28);
  const secondary = palette.secondary;
  const secondaryDark = adjustHex(secondary, 0.72);
  const accent = palette.accent;
  const skin = palette.skin;
  const skinShadow = palette.skinShadow;
  const skinRim = adjustHex(skin, 1.15);
  const hair = palette.hair;
  const hairRim = adjustHex(hair, 1.6);
  const boots = palette.boots;
  const bootRim = adjustHex(boots, 1.45);
  const aura = palette.aura;
  const outline = palette.outline;

  // Ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(options.centerX, options.groundY + 4 * scale, 54 * sx, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Energy aura for special / uppercut / victory
  if (pose.specialAura > 0) {
    const pulse = 0.92 + Math.sin(animTime * 9) * 0.1;
    ctx.save();
    ctx.globalAlpha = 0.22 * pose.specialAura;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(tx(0), ty(-92), 64 * sx * pulse, 102 * sy * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.58 * pose.specialAura;
    ctx.strokeStyle = aura;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(tx(0), ty(-92), 54 * sx * pulse, 92 * sy * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Flowing sash / headband tails / scarf
  if (v.hasCapeOrSash && v.hasCapeOrSash !== 'none') {
    const w1 = Math.sin(animTime * 6.5) * 9;
    const w2 = Math.cos(animTime * 5.2) * 8;
    const isHead = v.hasCapeOrSash === 'headband_tails';
    const anchorX = tx(isHead ? -10 : -12);
    const anchorY = ty(isHead ? -158 : -130);
    const ribbonColor = isHead ? secondary : v.hasCapeOrSash === 'scarf' ? accent : secondary;
    const ribbonDark = isHead ? secondaryDark : adjustHex(accent, 0.7);

    ctx.fillStyle = ribbonColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.lineTo(anchorX - dir * 30 * scale, anchorY + (10 + w1) * scale);
    ctx.lineTo(anchorX - dir * 58 * scale, anchorY + (22 + w2) * scale);
    ctx.lineTo(anchorX - dir * 50 * scale, anchorY + (32 + w2) * scale);
    ctx.lineTo(anchorX - dir * 24 * scale, anchorY + (20 + w1) * scale);
    ctx.lineTo(anchorX, anchorY + 8 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ribbonDark;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY + 4 * scale);
    ctx.lineTo(anchorX - dir * 24 * scale, anchorY + (20 + w2 * 0.7) * scale);
    ctx.lineTo(anchorX - dir * 44 * scale, anchorY + (38 + w1 * 0.7) * scale);
    ctx.lineTo(anchorX - dir * 36 * scale, anchorY + (42 + w1 * 0.7) * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  const heavyBuild = v.build === 'heavy' || v.build === 'muscular';
  const leanBuild = v.build === 'lean' || v.build === 'agile';
  const thighR = (heavyBuild ? 14 : leanBuild ? 10 : 12) * scale;
  const calfR = (heavyBuild ? 12 : leanBuild ? 8.5 : 10) * scale;
  const bicepR = (heavyBuild ? 13 : leanBuild ? 8.5 : 10.5) * scale;
  const forearmR = (heavyBuild ? 11.5 : leanBuild ? 7.5 : 9) * scale;
  const coveredArms = v.build === 'stealth' || v.build === 'armored';
  const backArmColor = coveredArms ? primaryDark : skinShadow;
  const backArmShade = coveredArms ? adjustHex(primaryDark, 0.75) : adjustHex(skinShadow, 0.82);

  // Back Arm
  drawSculptedSegment2D(
    ctx,
    tx(pose.backShoulder.x), ty(pose.backShoulder.y),
    tx(pose.backElbow.x), ty(pose.backElbow.y),
    bicepR, bicepR * 0.84,
    backArmColor, backArmShade, skinRim, outline,
  );
  drawSculptedSegment2D(
    ctx,
    tx(pose.backElbow.x), ty(pose.backElbow.y),
    tx(pose.backHand.x), ty(pose.backHand.y),
    forearmR, forearmR * 0.78,
    v.weapon === 'gauntlets' ? secondaryDark : backArmColor,
    backArmShade,
    v.weapon === 'gauntlets' ? accent : skinRim,
    outline,
  );
  ctx.fillStyle = v.weapon === 'gauntlets' ? accent : skinShadow;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(tx(pose.backHand.x), ty(pose.backHand.y), forearmR * 0.82, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Back Leg
  drawSculptedSegment2D(
    ctx,
    tx(pose.backHip.x), ty(pose.backHip.y),
    tx(pose.backKnee.x), ty(pose.backKnee.y),
    thighR, thighR * 0.82,
    primaryDark, adjustHex(primaryDark, 0.75), primary, outline,
  );
  drawSculptedSegment2D(
    ctx,
    tx(pose.backKnee.x), ty(pose.backKnee.y),
    tx(pose.backFoot.x), ty(pose.backFoot.y),
    calfR, calfR * 0.72,
    boots, adjustHex(boots, 0.75), bootRim, outline,
  );
  ctx.fillStyle = secondaryDark;
  ctx.beginPath();
  ctx.arc(tx(pose.backKnee.x), ty(pose.backKnee.y), calfR * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = boots;
  ctx.beginPath();
  ctx.ellipse(tx(pose.backFoot.x + 8), ty(pose.backFoot.y), 14 * sx, 5.5 * sy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Torso
  const leanShift = Math.sin(pose.torsoLean) * 56;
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

  if (v.build === 'armored' || v.build === 'balanced' || v.build === 'stealth') {
    ctx.fillStyle = primaryDark;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(blX - dir * 2 * scale, blY - 4 * scale);
    ctx.lineTo(brX + dir * 2 * scale, brY - 4 * scale);
    ctx.lineTo(brX + dir * 8 * scale, brY + 20 * sy);
    ctx.lineTo(blX - dir * 10 * scale, blY + 20 * sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(tlX, tlY);
  ctx.lineTo(trX, trY);
  ctx.lineTo(mrX, mrY);
  ctx.lineTo(brX, brY);
  ctx.lineTo(blX, blY);
  ctx.lineTo(mlX, mlY);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.78;
  ctx.fillStyle = primaryDark;
  ctx.beginPath();
  ctx.moveTo(tlX, tlY);
  ctx.lineTo((tlX + trX) * 0.52, (tlY + trY) * 0.52);
  ctx.lineTo((mlX + mrX) * 0.46, (mlY + mrY) * 0.52);
  ctx.lineTo((blX + brX) * 0.48, (blY + brY) * 0.5);
  ctx.lineTo(blX, blY);
  ctx.lineTo(mlX, mlY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (v.build === 'armored') {
    ctx.fillStyle = secondary;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx(-16 + leanShift * 0.75), ty(shoulderY + 8));
    ctx.lineTo(tx(18 + leanShift * 0.75), ty(shoulderY + 8));
    ctx.lineTo(tx(14 + leanShift * 0.4), ty(chestY + 16));
    ctx.lineTo(tx(-14 + leanShift * 0.4), ty(chestY + 16));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (v.build === 'balanced' || v.build === 'brawler') {
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(tx(-8 + leanShift * 0.78), ty(shoulderY + 2));
    ctx.lineTo(tx(11 + leanShift * 0.78), ty(shoulderY + 2));
    ctx.lineTo(tx(4 + leanShift * 0.45), ty(chestY + 12));
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(tlX, tlY);
  ctx.lineTo(trX, trY);
  ctx.lineTo(mrX, mrY);
  ctx.lineTo(brX, brY);
  ctx.lineTo(blX, blY);
  ctx.lineTo(mlX, mlY);
  ctx.closePath();
  ctx.stroke();

  // Diagonal lapel
  ctx.strokeStyle = secondary;
  ctx.lineWidth = 5.5 * scale;
  ctx.beginPath();
  ctx.moveTo(tx(leanShift * 0.6 - 7), ty(shoulderY + 5));
  ctx.lineTo(tx(9), ty(hipY - 12));
  ctx.stroke();

  // Waist belt + buckle
  ctx.fillStyle = secondary;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.fillRect(Math.min(blX, brX) - 3 * scale, blY - 13 * sy, Math.abs(brX - blX) + 6 * scale, 14 * sy);
  ctx.strokeRect(Math.min(blX, brX) - 3 * scale, blY - 13 * sy, Math.abs(brX - blX) + 6 * scale, 14 * sy);
  ctx.fillStyle = accent;
  ctx.fillRect(tx(6), blY - 11 * sy, 10 * sx * dir, 10 * sy);
  ctx.strokeRect(tx(6), blY - 11 * sy, 10 * sx * dir, 10 * sy);

  // Front Leg
  drawSculptedSegment2D(
    ctx,
    tx(pose.frontHip.x), ty(pose.frontHip.y),
    tx(pose.frontKnee.x), ty(pose.frontKnee.y),
    thighR, thighR * 0.84,
    primary, primaryDark, primaryRim, outline,
  );
  drawSculptedSegment2D(
    ctx,
    tx(pose.frontKnee.x), ty(pose.frontKnee.y),
    tx(pose.frontFoot.x), ty(pose.frontFoot.y),
    calfR, calfR * 0.72,
    v.build === 'agile' ? primary : boots,
    v.build === 'agile' ? primaryDark : adjustHex(boots, 0.72),
    v.build === 'agile' ? primaryRim : bootRim,
    outline,
  );
  ctx.fillStyle = secondary;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(tx(pose.frontKnee.x), ty(pose.frontKnee.y), calfR * 0.74, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = boots;
  ctx.beginPath();
  ctx.ellipse(tx(pose.frontFoot.x + 9), ty(pose.frontFoot.y), 15 * sx, 6 * sy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (v.build === 'armored') {
    const fShX = tx(pose.frontShoulder.x);
    const fShY = ty(pose.frontShoulder.y);
    ctx.fillStyle = secondary;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(fShX - dir * 3 * scale, fShY - 2 * scale, 13 * sx, 8 * sy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head
  const headX = tx(leanShift * 0.92 + 2);
  const headY = ty(shoulderY - 23);
  const headW = (v.build === 'heavy' ? 19.5 : 17) * Math.min(sx, sy);
  const headH = (v.build === 'heavy' ? 21 : 19.5) * Math.min(sx, sy);

  ctx.fillStyle = skinShadow;
  ctx.fillRect(headX - 8 * sx, headY + 10 * sy, 16 * sx, 15 * sy);

  ctx.fillStyle = skin;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(headX - dir * headW * 0.92, headY - headH * 0.55);
  ctx.lineTo(headX + dir * headW * 0.85, headY - headH * 0.65);
  ctx.lineTo(headX + dir * headW * 0.95, headY + headH * 0.08);
  ctx.lineTo(headX + dir * headW * 0.55, headY + headH * 0.85);
  ctx.lineTo(headX - dir * headW * 0.15, headY + headH * 0.94);
  ctx.lineTo(headX - dir * headW * 0.82, headY + headH * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (v.headgear === 'mask') {
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.moveTo(headX - dir * headW * 0.84, headY + 2 * scale);
    ctx.lineTo(headX + dir * headW * 0.96, headY + 2 * scale);
    ctx.lineTo(headX + dir * headW * 0.55, headY + headH * 0.85);
    ctx.lineTo(headX - dir * headW * 0.18, headY + headH * 0.94);
    ctx.lineTo(headX - dir * headW * 0.78, headY + headH * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (pose.expression === 'shout') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(headX + dir * 2 * scale, headY + 7 * scale, dir * 10 * scale, 5 * scale);
    ctx.strokeRect(headX + dir * 2 * scale, headY + 7 * scale, dir * 10 * scale, 5 * scale);
  } else {
    ctx.beginPath();
    ctx.moveTo(headX + dir * 3 * scale, headY + 9 * scale);
    ctx.lineTo(headX + dir * 12 * scale, headY + 8 * scale);
    ctx.stroke();
  }

  // Hair / Hood
  ctx.fillStyle = hair;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  if (v.hairStyle === 'spiky' || v.hairStyle === 'flame_sweep') {
    ctx.beginPath();
    ctx.moveTo(headX - dir * headW, headY);
    ctx.lineTo(headX - dir * (headW + 10 * scale), headY - headH * 0.72);
    ctx.lineTo(headX - dir * headW * 0.35, headY - headH * 0.85);
    ctx.lineTo(headX - dir * headW * 0.18, headY - headH * 1.55);
    ctx.lineTo(headX + dir * headW * 0.32, headY - headH * 1.05);
    ctx.lineTo(headX + dir * headW * 0.58, headY - headH * 1.42);
    ctx.lineTo(headX + dir * (headW + 6 * scale), headY - headH * 0.65);
    ctx.lineTo(headX + dir * headW * 0.72, headY - headH * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = hairRim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(headX - dir * headW * 0.2, headY - headH * 1.35);
    ctx.lineTo(headX + dir * headW * 0.25, headY - headH * 0.95);
    ctx.stroke();
  } else if (v.hairStyle === 'hood') {
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.arc(headX - dir * 3 * scale, headY - 3 * scale, headW + 5 * scale, Math.PI * 0.82, Math.PI * 2.12);
    ctx.lineTo(headX - dir * (headW + 15 * scale), headY + headH * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (v.hairStyle === 'mohawk') {
    ctx.beginPath();
    ctx.moveTo(headX - 8 * scale, headY - headH * 0.6);
    ctx.lineTo(headX - 6 * scale, headY - headH * 1.65);
    ctx.lineTo(headX + 8 * scale, headY - headH * 1.55);
    ctx.lineTo(headX + 10 * scale, headY - headH * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (v.hairStyle === 'topknot') {
    ctx.beginPath();
    ctx.arc(headX, headY - headH * 0.45, headW * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(headX - dir * 5 * scale, headY - headH * 1.38, 8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (v.headgear === 'kabuto_crest') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5 * scale;
      ctx.beginPath();
      ctx.moveTo(headX + dir * 4 * scale, headY - headH * 0.85);
      ctx.lineTo(headX + dir * 19 * scale, headY - headH * 1.82);
      ctx.moveTo(headX + dir * 4 * scale, headY - headH * 0.85);
      ctx.lineTo(headX - dir * 12 * scale, headY - headH * 1.68);
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.arc(headX, headY - 5 * scale, headW + 2 * scale, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (v.hairStyle === 'ponytail' || v.hairStyle === 'high_ponytail') {
      ctx.beginPath();
      ctx.ellipse(
        headX - dir * (headW + 11 * scale),
        headY - 2 * scale + Math.sin(animTime * 6) * 4 * scale,
        11 * scale,
        5 * scale,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.stroke();
    }
  }

  if (v.headgear === 'headband' || v.headgear === 'wrap') {
    ctx.fillStyle = secondary;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.fillRect(headX - headW, headY - headH * 0.56, headW * 2, 7 * scale);
    ctx.strokeRect(headX - headW, headY - headH * 0.56, headW * 2, 7 * scale);
  }

  // Fierce brow & eye
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.6 * scale;
  ctx.beginPath();
  ctx.moveTo(headX + dir * 2 * scale, headY - 8 * scale);
  ctx.lineTo(headX + dir * 13 * scale, headY - 5 * scale);
  ctx.stroke();
  ctx.fillStyle = config.id === 'shadow' ? accent : '#ffffff';
  ctx.fillRect(headX + dir * 4 * scale, headY - 5 * scale, dir * 8 * scale, 4.5 * scale);
  if (config.id !== 'shadow') {
    ctx.fillStyle = outline;
    ctx.fillRect(headX + dir * 9 * scale, headY - 4.5 * scale, dir * 3 * scale, 3.5 * scale);
  }

  // Front Arm + Weapons
  const frontArmColor = coveredArms ? primary : skin;
  const frontArmShade = coveredArms ? primaryDark : skinShadow;
  drawSculptedSegment2D(
    ctx,
    tx(pose.frontShoulder.x), ty(pose.frontShoulder.y),
    tx(pose.frontElbow.x), ty(pose.frontElbow.y),
    bicepR, bicepR * 0.85,
    frontArmColor, frontArmShade, skinRim, outline,
  );
  drawSculptedSegment2D(
    ctx,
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
      poseId === 'punch' || poseId === 'heavy_kick' || poseId === 'special'
        ? 0.08
        : poseId === 'uppercut' || poseId === 'victory'
          ? -1.25
          : -0.75;
    const bladeLen = 88 * sx;
    const ex = hx + Math.cos(swingAngle) * bladeLen * dir;
    const ey = hy + Math.sin(swingAngle) * bladeLen;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 7 * scale;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4 * scale;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(hx, hy, 5.5 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (v.weapon === 'kunai') {
    const hx = tx(pose.frontHand.x);
    const hy = ty(pose.frontHand.y);
    const kunaiAngle = poseId === 'victory' ? -0.9 + Math.sin(animTime * 4) * 0.15 : 0.08;
    const ex = hx + Math.cos(kunaiAngle) * 28 * sx * dir;
    const ey = hy + Math.sin(kunaiAngle) * 28 * sy;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(hx - dir * 3 * scale, hy, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = v.weapon === 'gauntlets' ? accent : skin;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(tx(pose.frontHand.x), ty(pose.frontHand.y), forearmR * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Strike smear arcs on attack cells
  if (pose.slashKind) {
    ctx.save();
    const arcColor = pose.slashKind === 'katana' ? '#f8fafc' : aura;
    if (pose.slashKind === 'uppercut') {
      ctx.strokeStyle = aura;
      ctx.globalAlpha = 0.78;
      ctx.lineWidth = 14 * scale;
      ctx.beginPath();
      ctx.arc(
        tx(34),
        ty(-146),
        68 * scale,
        dir === 1 ? -Math.PI * 0.65 : Math.PI * 0.35,
        dir === 1 ? Math.PI * 0.3 : Math.PI * 1.25,
        dir === -1,
      );
      ctx.stroke();
    } else {
      ctx.strokeStyle = arcColor;
      ctx.globalAlpha = 0.82;
      ctx.lineWidth = (pose.slashKind === 'special' ? 12 : 8) * scale;
      const r = (pose.slashKind === 'special' ? 76 : pose.slashKind === 'heavy' ? 66 : 48) * scale;
      ctx.beginPath();
      ctx.arc(
        tx(50),
        ty(-112),
        r,
        dir === 1 ? -Math.PI * 0.48 : Math.PI * 0.52,
        dir === 1 ? Math.PI * 0.36 : Math.PI * 1.48,
        dir === -1,
      );
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function renderTurnaroundSpriteSheet(
  canvas: HTMLCanvasElement,
  fighterId: FighterId,
  paletteVariant: PaletteVariant,
  showGrid: boolean,
): void {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const fighter = getFighterById(fighterId);
  const palette = getFighterPalette(fighterId, paletteVariant);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#0e0b13';
  ctx.fillRect(0, 0, width, height);

  // Subtle technical blueprint grid
  if (showGrid) {
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  // Row 1: 4 Turnaround Angles
  const topPad = 26;
  const row1Y = 22;
  const row1H = 220;
  const cols1 = TURNAROUND_ANGLES.length;
  const cellW1 = (width - topPad * 2) / cols1;

  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.fillText(
    `${fighter.name.toUpperCase()} · MODEL SHEET (${paletteVariant.toUpperCase()})`,
    topPad,
    16,
  );

  TURNAROUND_ANGLES.forEach((cell, i) => {
    const cx = topPad + cellW1 * i;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx + 4, row1Y, cellW1 - 8, row1H);

    // Baseline horizon
    const groundY = row1Y + row1H - 34;
    ctx.strokeStyle = palette.accent;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(cx + 16, groundY);
    ctx.lineTo(cx + cellW1 - 16, groundY);
    ctx.stroke();
    ctx.globalAlpha = 1;

    renderFighterPoseOnCanvas(ctx, fighterId, {
      centerX: cx + cellW1 * 0.5,
      groundY,
      scale: 0.72,
      angle: cell.angle,
      pose: cell.pose,
      paletteVariant,
      animTime: cell.framePhase,
    });

    ctx.fillStyle = '#fde68a';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(cell.label, cx + 12, row1Y + row1H - 14);
  });

  // Row 2: 6 Action & Victory Keyframes
  const row2Y = row1Y + row1H + 26;
  const row2H = height - row2Y - 16;
  const cols2 = ACTION_SHEET_FRAMES.length;
  const cellW2 = (width - topPad * 2) / cols2;

  ctx.fillStyle = '#67e8f9';
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.fillText('COMBAT & VICTORY KEYFRAME STRIP', topPad, row2Y - 8);

  ACTION_SHEET_FRAMES.forEach((cell, i) => {
    const cx = topPad + cellW2 * i;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx + 3, row2Y, cellW2 - 6, row2H);

    const groundY = row2Y + row2H - 30;
    ctx.strokeStyle = palette.aura;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.moveTo(cx + 12, groundY);
    ctx.lineTo(cx + cellW2 - 12, groundY);
    ctx.stroke();
    ctx.globalAlpha = 1;

    renderFighterPoseOnCanvas(ctx, fighterId, {
      centerX: cx + cellW2 * 0.5,
      groundY,
      scale: 0.56,
      angle: cell.angle,
      pose: cell.pose,
      paletteVariant,
      animTime: cell.framePhase,
    });

    ctx.fillStyle = '#bae6fd';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(cell.label, cx + 9, row2Y + row2H - 11);
  });
}
