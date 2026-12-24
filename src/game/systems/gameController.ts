import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants';
import { BootScene } from '../scenes/BootScene';
import { BattleScene, type BattleLaunchConfig } from '../scenes/BattleScene';
import type { PlayerKeyBindings, SavedReplay, TrainingStats } from '../types';

export class ArenaGameController {
  private game: Phaser.Game | null = null;

  public mount(container: HTMLElement, launch: BattleLaunchConfig): void {
    this.destroy();

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: container,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      backgroundColor: '#0d0b10',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      render: {
        antialias: true,
        pixelArt: false,
        powerPreference: 'high-performance',
      },
      scene: [BootScene, BattleScene],
    };

    this.game = new Phaser.Game(config);
    this.game.registry.set('pendingBattleConfig', launch);
  }

  public getBattleScene(): BattleScene | null {
    if (!this.game) return null;
    return (this.game.scene.getScene('BattleScene') as BattleScene) ?? null;
  }

  public setPaused(paused: boolean): void {
    this.getBattleScene()?.setPaused(paused);
  }

  public setShowHitboxes(show: boolean): void {
    this.getBattleScene()?.setShowHitboxes(show);
  }

  public setCustomP1Bindings(bindings?: Partial<PlayerKeyBindings>): void {
    this.getBattleScene()?.setCustomP1Bindings(bindings);
  }

  public setTrainingDummyBehavior(behavior: TrainingStats['dummyBehavior']): void {
    this.getBattleScene()?.setTrainingDummyBehavior(behavior);
  }

  public resetTrainingPositions(): void {
    this.getBattleScene()?.resetTrainingPositions();
  }

  public toggleDummyRecord(): void {
    this.getBattleScene()?.toggleDummyRecord();
  }

  public toggleDummyPlayback(): void {
    this.getBattleScene()?.toggleDummyPlayback();
  }

  public clearDummyRecording(): void {
    this.getBattleScene()?.clearDummyRecording();
  }

  public selectTrialByOffset(offset: number): void {
    this.getBattleScene()?.selectTrialByOffset(offset);
  }

  public skipVersusIntro(): void {
    this.getBattleScene()?.skipVersusIntro();
  }

  public getP1RemainingHp(): number {
    return this.getBattleScene()?.getP1RemainingHp() ?? 100;
  }

  public getLastReplay(): SavedReplay | null {
    return this.getBattleScene()?.getLastReplay() ?? null;
  }

  public restartMatch(launch: BattleLaunchConfig): void {
    if (!this.game) return;
    const scene = this.getBattleScene();
    if (scene) {
      scene.scene.restart(launch);
    } else {
      this.game.registry.set('pendingBattleConfig', launch);
      this.game.scene.start('BattleScene', launch);
    }
  }

  public destroy(): void {
    if (this.game) {
      this.game.destroy(true);
      this.game = null;
    }
  }
}
