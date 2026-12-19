import Phaser from 'phaser';
import { ARENA_LEFT, ARENA_RIGHT } from '../config/constants';
import { getFighterHurtbox, rectsOverlap } from '../combat/hitbox';
import { applyHitToDefender, type HitResolutionEvent } from '../combat/combatResolver';
import type { FighterEntity } from '../combat/stateMachine';
import type { InputFrame, SpecialKind } from '../types';

export interface ActiveProjectile {
  active: boolean;
  ownerPlayer: 1 | 2;
  kind: SpecialKind;
  label: string;
  x: number;
  y: number;
  vx: number;
  radius: number;
  color: number;
  age: number;
  maxAge: number;
  isSuper?: boolean;
  isEx?: boolean;
}

export class ProjectileSystem {
  private pool: ActiveProjectile[] = [];
  private graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, poolSize = 12) {
    this.graphics = scene.add.graphics().setDepth(24);
    for (let i = 0; i < poolSize; i++) {
      this.pool.push({
        active: false,
        ownerPlayer: 1,
        kind: 'energy_wave',
        label: '',
        x: 0,
        y: 0,
        vx: 0,
        radius: 26,
        color: 0x38bdf8,
        age: 0,
        maxAge: 2,
      });
    }
  }

  public clear(): void {
    for (const p of this.pool) p.active = false;
    this.graphics.clear();
  }

  public destroy(): void {
    this.graphics.destroy();
  }

  public spawnFromFighter(f: FighterEntity, isSuper = false, isEx = false): void {
    const slot = this.pool.find((p) => !p.active);
    if (!slot) return;

    const kind = f.config.specialKind;
    const baseSpeed =
      kind === 'shuriken_dash'
        ? 860
        : kind === 'blade_arc'
          ? 760
          : kind === 'ground_quake'
            ? 560
            : 650;

    slot.active = true;
    slot.ownerPlayer = f.player;
    slot.kind = kind;
    slot.label = isSuper
      ? f.config.superName
      : isEx
        ? `EX ${f.config.specialName}`
        : f.config.specialName;
    slot.x = f.x + f.facing * (isSuper ? 86 : isEx ? 78 : 72);
    slot.y =
      kind === 'ground_quake'
        ? f.groundY - (isSuper ? 38 : isEx ? 30 : 22)
        : f.y - 108 * f.config.heightScale;
    slot.vx = f.facing * (isSuper ? baseSpeed * 1.15 : isEx ? baseSpeed * 1.28 : baseSpeed);
    slot.radius =
      (kind === 'ground_quake' ? 34 : kind === 'shuriken_dash' ? 20 : 30) *
      (isSuper ? 1.65 : isEx ? 1.28 : 1);
    slot.color = isSuper
      ? 0xfbbf24
      : isEx
        ? 0xfde047
        : parseInt(f.config.palette.aura.replace('#', ''), 16);
    slot.age = 0;
    slot.maxAge = 2.2;
    slot.isSuper = isSuper;
    slot.isEx = isEx;
  }

  public update(
    dt: number,
    p1: FighterEntity,
    p2: FighterEntity,
    p1Input: InputFrame,
    p2Input: InputFrame,
  ): HitResolutionEvent[] {
    const events: HitResolutionEvent[] = [];
    const g = this.graphics;
    g.clear();

    for (const proj of this.pool) {
      if (!proj.active) continue;

      proj.age += dt;
      proj.x += proj.vx * dt;

      if (proj.age >= proj.maxAge || proj.x < ARENA_LEFT - 120 || proj.x > ARENA_RIGHT + 120) {
        proj.active = false;
        continue;
      }

      const attacker = proj.ownerPlayer === 1 ? p1 : p2;
      const defender = proj.ownerPlayer === 1 ? p2 : p1;
      const defenderInput = proj.ownerPlayer === 1 ? p2Input : p1Input;

      const projRect = {
        x: proj.x - proj.radius,
        y: proj.y - proj.radius,
        width: proj.radius * 2,
        height: proj.radius * 2,
      };

      if (defender.invulnerableTimer <= 0 && rectsOverlap(projRect, getFighterHurtbox(defender))) {
        events.push(
          applyHitToDefender(
            attacker,
            defender,
            defenderInput,
            proj.isSuper ? 'super' : proj.isEx ? 'ex_special' : 'special',
            proj.x,
            proj.y,
            proj.label,
            proj.isSuper ? 0.95 : proj.isEx ? 0.98 : 0.9,
          ),
        );
        proj.active = false;
        continue;
      }

      // Draw crisp arcade projectile effect
      const dir = proj.vx >= 0 ? 1 : -1;
      const pulse = 0.9 + Math.sin(proj.age * 36) * 0.14;

      if (proj.kind === 'blade_arc') {
        g.lineStyle(12, proj.color, 0.72);
        g.beginPath();
        g.arc(proj.x - dir * 16, proj.y, 44 * pulse, -Math.PI * 0.45, Math.PI * 0.45, dir === -1);
        g.strokePath();
        g.lineStyle(5, 0xffffff, 0.95);
        g.beginPath();
        g.arc(proj.x - dir * 12, proj.y, 44 * pulse, -Math.PI * 0.45, Math.PI * 0.45, dir === -1);
        g.strokePath();
      } else if (proj.kind === 'shuriken_dash') {
        const angle = proj.age * 24;
        g.fillStyle(0xe2e8f0, 1);
        g.lineStyle(2.5, proj.color, 1);
        for (let b = 0; b < 4; b++) {
          const a = angle + (b * Math.PI) / 2;
          g.lineBetween(proj.x, proj.y, proj.x + Math.cos(a) * 22, proj.y + Math.sin(a) * 22);
        }
        g.fillCircle(proj.x, proj.y, 8);
      } else if (proj.kind === 'ground_quake') {
        g.fillStyle(proj.color, 0.78);
        g.beginPath();
        g.moveTo(proj.x - 36, proj.y + 22);
        g.lineTo(proj.x, proj.y - 42 * pulse);
        g.lineTo(proj.x + 36, proj.y + 22);
        g.closePath();
        g.fillPath();
        g.fillStyle(0xfef3c7, 0.9);
        g.fillTriangle(proj.x - 16, proj.y + 22, proj.x, proj.y - 24 * pulse, proj.x + 16, proj.y + 22);
      } else {
        // Energy wave / inferno fist
        g.fillStyle(proj.color, 0.32);
        g.fillEllipse(proj.x - dir * 18, proj.y, proj.radius * 3.1 * pulse, proj.radius * 1.9 * pulse);
        g.fillStyle(proj.color, 0.92);
        g.fillCircle(proj.x, proj.y, proj.radius * pulse);
        g.fillStyle(0xffffff, 0.95);
        g.fillCircle(proj.x + dir * 6, proj.y, proj.radius * 0.54 * pulse);
      }
    }

    return events;
  }
}
