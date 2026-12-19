import Phaser from 'phaser';
import { STAGE_LIST } from '../../data/stages/stages';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    for (const stage of STAGE_LIST) {
      if (!this.textures.exists(stage.id)) {
        this.load.image(stage.id, stage.imagePath);
      }
    }
  }

  create(): void {
    const startData = this.registry.get('pendingBattleConfig');
    if (startData) {
      this.scene.start('BattleScene', startData);
    }
  }
}
