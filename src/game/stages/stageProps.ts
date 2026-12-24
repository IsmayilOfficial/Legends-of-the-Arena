import Phaser from 'phaser';
import { ARENA_LEFT, ARENA_RIGHT } from '../config/constants';
import type { Rect, StageConfig } from '../types';
import { rectsOverlap } from '../combat/hitbox';

export type ArenaPropKind = 'barrel' | 'brazier' | 'crate' | 'vase' | 'drum';

export interface ArenaProp {
  id: 'left' | 'right';
  kind: ArenaPropKind;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  broken: boolean;
  hitFlash: number;
  shakeTimer: number;
}

interface PropDebris {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  angle: number;
  vAngle: number;
  age: number;
  maxAge: number;
}

function getPropKind(ambientType: StageConfig['ambientType']): ArenaPropKind {
  switch (ambientType) {
    case 'waterfall':
      return 'barrel';
    case 'temple':
      return 'brazier';
    case 'city':
      return 'crate';
    case 'dojo':
      return 'vase';
    case 'underground':
    default:
      return 'drum';
  }
}

export function createArenaProps(stage: StageConfig): ArenaProp[] {
  const kind = getPropKind(stage.ambientType);
  return [
    {
      id: 'left',
      kind,
      x: ARENA_LEFT + 28,
      y: stage.groundY,
      width: 52,
      height: kind === 'brazier' ? 88 : 74,
      hp: 2,
      maxHp: 2,
      broken: false,
      hitFlash: 0,
      shakeTimer: 0,
    },
    {
      id: 'right',
      kind,
      x: ARENA_RIGHT - 28,
      y: stage.groundY,
      width: 52,
      height: kind === 'brazier' ? 88 : 74,
      hp: 2,
      maxHp: 2,
      broken: false,
      hitFlash: 0,
      shakeTimer: 0,
    },
  ];
}

export function getPropRect(prop: ArenaProp): Rect {
  return {
    x: prop.x - prop.width * 0.5,
    y: prop.y - prop.height,
    width: prop.width,
    height: prop.height,
  };
}

export function damageArenaProp(
  prop: ArenaProp,
  damage = 1,
): { damaged: boolean; brokenNow: boolean } {
  if (prop.broken) return { damaged: false, brokenNow: false };
  prop.hp = Math.max(0, prop.hp - damage);
  prop.hitFlash = 0.14;
  prop.shakeTimer = 0.22;
  if (prop.hp <= 0) {
    prop.broken = true;
    return { damaged: true, brokenNow: true };
  }
  return { damaged: true, brokenNow: false };
}

export function checkPropHitOverlap(hitbox: Rect, props: ArenaProp[]): ArenaProp | null {
  for (const prop of props) {
    if (prop.broken) continue;
    if (rectsOverlap(hitbox, getPropRect(prop))) {
      return prop;
    }
  }
  return null;
}

export class StagePropsRenderer {
  private graphics: Phaser.GameObjects.Graphics;
  private debris: PropDebris[] = [];
  private time = 0;

  constructor(scene: Phaser.Scene, depth = 12) {
    this.graphics = scene.add.graphics().setDepth(depth);
  }

  public spawnBreakBurst(prop: ArenaProp, dirX: number): void {
    const palette =
      prop.kind === 'brazier'
        ? [0xf97316, 0xfacc15, 0x44403c]
        : prop.kind === 'drum'
          ? [0xef4444, 0x334155, 0x94a3b8]
          : prop.kind === 'crate'
            ? [0x38bdf8, 0x475569, 0x1e293b]
            : prop.kind === 'vase'
              ? [0xf1f5f9, 0x94a3b8, 0x0ea5e9]
              : [0x92400e, 0xd97706, 0x451a03];

    for (let i = 0; i < 16; i++) {
      const spread = (Math.random() - 0.5) * 320;
      this.debris.push({
        x: prop.x + (Math.random() - 0.5) * 28,
        y: prop.y - prop.height * (0.25 + Math.random() * 0.65),
        vx: dirX * (120 + Math.random() * 240) + spread * 0.5,
        vy: -(180 + Math.random() * 340),
        size: 6 + Math.random() * 10,
        color: palette[i % palette.length],
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 14,
        age: 0,
        maxAge: 0.75 + Math.random() * 0.45,
      });
    }
  }

  public clearDebris(): void {
    this.debris = [];
  }

  public updateAndRender(props: ArenaProp[], dt: number): void {
    this.time += dt;
    const g = this.graphics;
    g.clear();

    for (const p of props) {
      if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
      if (p.shakeTimer > 0) p.shakeTimer = Math.max(0, p.shakeTimer - dt);

      if (p.broken) {
        // Leave subtle shattered base rubble on deck
        g.fillStyle(0x1f2937, 0.75);
        g.fillEllipse(p.x - 10, p.y + 2, 18, 7);
        g.fillEllipse(p.x + 12, p.y + 3, 14, 6);
        g.fillStyle(0x78350f, 0.55);
        g.fillRect(p.x - 18, p.y - 4, 16, 4);
        continue;
      }

      const shakeX = p.shakeTimer > 0 ? Math.sin(this.time * 90) * 5 : 0;
      const cx = p.x + shakeX;
      const bottomY = p.y;
      const topY = p.y - p.height;
      const flash = p.hitFlash > 0.04;

      // Ground contact shadow
      g.fillStyle(0x000000, 0.45);
      g.fillEllipse(cx, bottomY + 4, p.width + 18, 12);

      if (p.kind === 'brazier') {
        g.fillStyle(flash ? 0xffffff : 0x292524, 1);
        g.lineStyle(3, 0x0d0b10, 1);
        g.fillRect(cx - 12, bottomY - 42, 24, 42);
        g.strokeRect(cx - 12, bottomY - 42, 24, 42);
        g.fillStyle(flash ? 0xffffff : 0x57534e, 1);
        g.fillRoundedRect(cx - 26, topY + 20, 52, 26, 6);
        g.strokeRoundedRect(cx - 26, topY + 20, 52, 26, 6);
        // Flickering fire bowl
        const flicker = Math.sin(this.time * 16 + cx) * 6;
        g.fillStyle(0xf97316, 0.9);
        g.fillTriangle(cx - 18, topY + 22, cx + 18, topY + 22, cx, topY - 4 + flicker);
        g.fillStyle(0xfde047, 0.95);
        g.fillTriangle(cx - 10, topY + 22, cx + 10, topY + 22, cx, topY + 4 + flicker * 0.6);
      } else if (p.kind === 'drum') {
        g.fillStyle(flash ? 0xffffff : 0xb91c1c, 1);
        g.lineStyle(3, 0x0d0b10, 1);
        g.fillRoundedRect(cx - 24, topY, 48, p.height, 8);
        g.strokeRoundedRect(cx - 24, topY, 48, p.height, 8);
        g.fillStyle(0x94a3b8, 0.95);
        g.fillRect(cx - 25, topY + 18, 50, 7);
        g.fillRect(cx - 25, topY + 48, 50, 7);
        // Hazard diamond
        g.fillStyle(0xfde047, 0.95);
        g.fillTriangle(cx, topY + 26, cx + 11, topY + 37, cx - 11, topY + 37);
      } else if (p.kind === 'crate') {
        g.fillStyle(flash ? 0xffffff : 0x334155, 1);
        g.lineStyle(3, 0x0f172a, 1);
        g.fillRoundedRect(cx - 25, topY, 50, p.height, 4);
        g.strokeRoundedRect(cx - 25, topY, 50, p.height, 4);
        g.lineStyle(3, 0x38bdf8, 0.85);
        g.strokeRect(cx - 17, topY + 10, 34, p.height - 20);
        g.lineBetween(cx - 17, topY + 10, cx + 17, topY + p.height - 10);
      } else if (p.kind === 'vase') {
        g.fillStyle(flash ? 0xffffff : 0xe2e8f0, 1);
        g.lineStyle(3, 0x0f172a, 1);
        g.fillEllipse(cx, topY + 42, 46, 56);
        g.strokeEllipse(cx, topY + 42, 46, 56);
        g.fillStyle(flash ? 0xffffff : 0xcbd5e1, 1);
        g.fillRect(cx - 12, topY + 2, 24, 16);
        g.strokeRect(cx - 12, topY + 2, 24, 16);
        g.lineStyle(3, 0x0284c7, 0.9);
        g.lineBetween(cx - 19, topY + 38, cx + 19, topY + 38);
      } else {
        // Wooden barrel
        g.fillStyle(flash ? 0xffffff : 0x92400e, 1);
        g.lineStyle(3, 0x0d0b10, 1);
        g.fillRoundedRect(cx - 24, topY, 48, p.height, 12);
        g.strokeRoundedRect(cx - 24, topY, 48, p.height, 12);
        g.fillStyle(0x334155, 1);
        g.fillRect(cx - 25, topY + 14, 50, 7);
        g.fillRect(cx - 25, topY + 50, 50, 7);
      }

      // Cracked overlay when damaged once
      if (p.hp < p.maxHp) {
        g.lineStyle(2.5, 0x0d0b10, 0.9);
        g.lineBetween(cx - 6, topY + 12, cx + 5, topY + 32);
        g.lineBetween(cx + 5, topY + 32, cx - 8, topY + 54);
      }
    }

    // Update & render flying debris fragments
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.age += dt;
      if (d.age >= d.maxAge) {
        this.debris.splice(i, 1);
        continue;
      }
      d.vy += 1280 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.angle += d.vAngle * dt;
      const alpha = Math.max(0, 1 - d.age / d.maxAge);
      g.fillStyle(d.color, alpha);
      g.lineStyle(1.5, 0x0d0b10, alpha * 0.8);
      g.fillRect(d.x - d.size * 0.5, d.y - d.size * 0.5, d.size, d.size * 0.72);
      g.strokeRect(d.x - d.size * 0.5, d.y - d.size * 0.5, d.size, d.size * 0.72);
    }
  }

  public destroy(): void {
    this.graphics.destroy();
    this.debris = [];
  }
}
