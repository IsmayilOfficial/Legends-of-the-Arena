import Phaser from 'phaser';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  gravity: number;
  shape: 'circle' | 'spark';
}

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  life: number;
  maxLife: number;
  vy: number;
}

export class EffectsManager {
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  private particles: Particle[] = [];
  private callouts: FloatingCallout[] = [];
  private flashOverlay: Phaser.GameObjects.Rectangle;
  private flashTimer = 0;

  constructor(scene: Phaser.Scene, poolSize = 140) {
    this.scene = scene;
    this.graphics = scene.add.graphics().setDepth(32);
    this.flashOverlay = scene.add
      .rectangle(640, 360, 1400, 820, 0xffffff, 0)
      .setDepth(40)
      .setScrollFactor(0);

    for (let i = 0; i < poolSize; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0.4,
        size: 6,
        color: 0xffffff,
        gravity: 0,
        shape: 'circle',
      });
    }
  }

  public destroy(): void {
    this.graphics.destroy();
    this.flashOverlay.destroy();
    for (const c of this.callouts) c.text.destroy();
    this.callouts = [];
  }

  public clear(): void {
    for (const p of this.particles) p.active = false;
    this.graphics.clear();
    this.flashOverlay.setAlpha(0);
    for (const c of this.callouts) c.text.destroy();
    this.callouts = [];
  }

  public shake(intensity = 0.008, duration = 120): void {
    this.scene.cameras.main.shake(duration, intensity);
  }

  public screenFlash(color = 0xffffff, alpha = 0.28, duration = 0.12): void {
    this.flashOverlay.setFillStyle(color, alpha);
    this.flashTimer = duration;
  }

  public spawnHitSparks(x: number, y: number, color: number, count = 16, blocked = false): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles.find((p) => !p.active);
      if (!slot) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = blocked ? 140 + Math.random() * 200 : 220 + Math.random() * 420;
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = Math.sin(angle) * speed;
      slot.life = 0;
      slot.maxLife = 0.18 + Math.random() * 0.22;
      slot.size = blocked ? 4 + Math.random() * 4 : 5 + Math.random() * 7;
      slot.color = i % 3 === 0 ? 0xffffff : blocked ? 0x7dd3fc : color;
      slot.gravity = 420;
      slot.shape = 'spark';
    }
  }

  public spawnDustPuff(x: number, y: number, count = 7): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles.find((p) => !p.active);
      if (!slot) break;
      slot.active = true;
      slot.x = x + (Math.random() - 0.5) * 44;
      slot.y = y - 6;
      slot.vx = (Math.random() - 0.5) * 140;
      slot.vy = -30 - Math.random() * 90;
      slot.life = 0;
      slot.maxLife = 0.28 + Math.random() * 0.2;
      slot.size = 7 + Math.random() * 9;
      slot.color = 0xe7e5e4;
      slot.gravity = -40;
      slot.shape = 'circle';
    }
  }

  public spawnCallout(text: string, x: number, y: number, color = '#fde047', size = '28px'): void {
    const t = this.scene.add
      .text(x, y, text, {
        fontFamily: '"Barlow Condensed", sans-serif',
        fontSize: size,
        fontStyle: 'bold italic',
        color,
        stroke: '#0d0b10',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(35);

    this.callouts.push({
      text: t,
      life: 0,
      maxLife: 0.58,
      vy: -76,
    });
  }

  public update(dt: number): void {
    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) {
        this.flashOverlay.setAlpha(0);
      } else {
        this.flashOverlay.setAlpha(Math.min(0.32, this.flashTimer * 2.2));
      }
    }

    const g = this.graphics;
    g.clear();

    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      const alpha = 1 - p.life / p.maxLife;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.shape === 'spark') {
        g.lineStyle(p.size * 0.55 * alpha, p.color, alpha);
        g.lineBetween(p.x, p.y, p.x - p.vx * 0.032, p.y - p.vy * 0.032);
      } else {
        g.fillStyle(p.color, alpha * 0.55);
        g.fillCircle(p.x, p.y, p.size * (0.7 + (p.life / p.maxLife) * 0.8));
      }
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life += dt;
      if (c.life >= c.maxLife) {
        c.text.destroy();
        this.callouts.splice(i, 1);
        continue;
      }
      c.text.y += c.vy * dt;
      c.text.setAlpha(1 - c.life / c.maxLife);
    }
  }
}
