import Phaser from 'phaser';
import type { StageConfig } from '../types';

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  color: number;
}

export class StageDecorator {
  private graphics: Phaser.GameObjects.Graphics;
  private stage: StageConfig;
  private motes: AmbientMote[] = [];
  private time = 0;

  constructor(scene: Phaser.Scene, stage: StageConfig) {
    this.stage = stage;
    this.graphics = scene.add.graphics().setDepth(6);
    this.initMotes();
  }

  private initMotes(): void {
    const type = this.stage.ambientType;
    const count = type === 'waterfall' ? 42 : type === 'dojo' ? 30 : 28;

    for (let i = 0; i < count; i++) {
      if (type === 'waterfall') {
        this.motes.push({
          x: i % 2 === 0 ? 290 + Math.random() * 210 : 770 + Math.random() * 220,
          y: 120 + Math.random() * 440,
          vx: (Math.random() - 0.5) * 18,
          vy: 140 + Math.random() * 180,
          size: 2.5 + Math.random() * 4.5,
          alpha: 0.25 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          color: 0xe0f2fe,
        });
      } else if (type === 'dojo') {
        this.motes.push({
          x: Math.random() * 1280,
          y: Math.random() * 680,
          vx: -35 - Math.random() * 40,
          vy: 32 + Math.random() * 44,
          size: 4 + Math.random() * 4.5,
          alpha: 0.55 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          color: i % 2 === 0 ? 0xfbcfe8 : 0xf9a8d4,
        });
      } else if (type === 'temple') {
        this.motes.push({
          x: Math.random() * 1280,
          y: 260 + Math.random() * 400,
          vx: (Math.random() - 0.5) * 28,
          vy: -42 - Math.random() * 62,
          size: 2.5 + Math.random() * 3.5,
          alpha: 0.45 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          color: i % 2 === 0 ? 0xfb923c : 0xfde047,
        });
      } else if (type === 'city') {
        this.motes.push({
          x: Math.random() * 1280,
          y: Math.random() * 540,
          vx: 14 + Math.random() * 16,
          vy: (Math.random() - 0.5) * 4,
          size: 2 + Math.random() * 2.5,
          alpha: 0.25 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          color: i % 3 === 0 ? 0xfef08a : 0x7dd3fc,
        });
      } else {
        // Underground dust motes inside golden light shaft
        this.motes.push({
          x: 420 + Math.random() * 440,
          y: Math.random() * 660,
          vx: (Math.random() - 0.5) * 16,
          vy: -12 + Math.random() * 26,
          size: 2 + Math.random() * 3,
          alpha: 0.22 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          color: 0xfde68a,
        });
      }
    }
  }

  public update(dt: number): void {
    this.time += dt;
    const g = this.graphics;
    g.clear();

    // Subtle atmospheric lighting glaze
    g.fillStyle(this.stage.ambientOverlayColor, this.stage.ambientOverlayAlpha);
    g.fillRect(0, 0, 1280, 720);

    // Stage-specific animated centerpiece touches
    if (this.stage.ambientType === 'waterfall') {
      // Shimmering vertical water streaks + mist base
      const shimmer = 0.2 + Math.sin(this.time * 4) * 0.08;
      g.fillStyle(0xffffff, shimmer);
      g.fillEllipse(405, 505, 195 + Math.sin(this.time * 3) * 14, 34);
      g.fillEllipse(845, 515, 220 + Math.cos(this.time * 2.6) * 16, 38);
    } else if (this.stage.ambientType === 'temple') {
      const flicker = 0.14 + Math.sin(this.time * 16) * 0.05;
      g.fillStyle(0xf97316, flicker);
      g.fillCircle(995, 470, 68);
      g.fillCircle(1210, 480, 78);
    } else if (this.stage.ambientType === 'underground') {
      const pulse = 0.07 + Math.sin(this.time * 2.2) * 0.025;
      g.fillStyle(0xfbbf24, pulse);
      g.beginPath();
      g.moveTo(500, 0);
      g.lineTo(780, 0);
      g.lineTo(980, 640);
      g.lineTo(300, 640);
      g.closePath();
      g.fillPath();
    }

    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;

      if (this.stage.ambientType === 'waterfall') {
        if (m.y > 530) {
          m.y = 140 + Math.random() * 60;
        }
        g.fillStyle(m.color, m.alpha);
        g.fillRect(m.x, m.y, m.size * 0.5, m.size * 4.2);
      } else if (this.stage.ambientType === 'dojo') {
        m.x += Math.sin(this.time * 2.5 + m.phase) * 28 * dt;
        if (m.y > 700 || m.x < -30) {
          m.x = 1290 + Math.random() * 60;
          m.y = Math.random() * 340;
        }
        g.fillStyle(m.color, m.alpha);
        g.fillEllipse(
          m.x,
          m.y,
          m.size * 2.1,
          m.size * (0.9 + Math.abs(Math.sin(this.time * 3 + m.phase)) * 0.6),
        );
      } else if (this.stage.ambientType === 'temple') {
        m.x += Math.sin(this.time * 3 + m.phase) * 22 * dt;
        if (m.y < 140) {
          m.y = 660;
          m.x = Math.random() * 1280;
        }
        g.fillStyle(m.color, m.alpha);
        g.fillCircle(m.x, m.y, m.size);
      } else if (this.stage.ambientType === 'city') {
        if (m.x > 1300) m.x = -20;
        const twinkle = m.alpha * (0.55 + Math.sin(this.time * 4 + m.phase) * 0.45);
        g.fillStyle(m.color, twinkle);
        g.fillCircle(m.x, m.y, m.size);
      } else {
        if (m.y < 0 || m.y > 660) {
          m.y = 120 + Math.random() * 480;
          m.x = 400 + Math.random() * 480;
        }
        g.fillStyle(m.color, m.alpha);
        g.fillCircle(m.x, m.y, m.size);
      }
    }
  }

  public destroy(): void {
    this.graphics.destroy();
  }
}
