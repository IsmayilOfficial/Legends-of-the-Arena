import type { Difficulty, InputFrame } from '../types';
import { createEmptyInput } from '../input/inputManager';
import type { FighterEntity } from '../combat/stateMachine';
import { isAttackState } from '../combat/stateMachine';

export class FightingAIController {
  private difficulty: Difficulty;
  private decisionTimer = 0;
  private currentAction: 'approach' | 'retreat' | 'idle' | 'block' | 'crouch' = 'approach';
  private jumpCooldown = 0;
  private specialCooldown = 0;
  private attackCooldown = 0;
  private pendingAttack: 'punch' | 'lightKick' | 'heavyKick' | 'special' | 'throw' | null = null;
  private comboStep = 0;

  constructor(difficulty: Difficulty = 'normal') {
    this.difficulty = difficulty;
  }

  public setDifficulty(diff: Difficulty): void {
    this.difficulty = diff;
  }

  public reset(): void {
    this.decisionTimer = 0;
    this.currentAction = 'approach';
    this.jumpCooldown = 0;
    this.specialCooldown = 0;
    this.attackCooldown = 0;
    this.pendingAttack = null;
    this.comboStep = 0;
  }

  public decide(
    self: FighterEntity,
    opponent: FighterEntity,
    dt: number,
    trainingDummyBehavior?: 'stand' | 'crouch' | 'block' | 'attack',
  ): InputFrame {
    const input = createEmptyInput();

    // Training dummy explicit modes
    if (trainingDummyBehavior) {
      if (trainingDummyBehavior === 'stand') return input;
      if (trainingDummyBehavior === 'crouch') {
        input.down = true;
        return input;
      }
      if (trainingDummyBehavior === 'block') {
        input.block = true;
        return input;
      }
      // 'attack' falls through to gentle AI sparring
    }

    this.decisionTimer -= dt;
    this.jumpCooldown = Math.max(0, this.jumpCooldown - dt);
    this.specialCooldown = Math.max(0, this.specialCooldown - dt);
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);

    const dx = opponent.x - self.x;
    const dist = Math.abs(dx);
    const towardRight = dx > 0;
    const opponentAttacking = isAttackState(opponent.state);

    const diffParams =
      this.difficulty === 'easy'
        ? {
            reactionMin: 0.45,
            reactionMax: 0.85,
            blockChance: 0.16,
            attackChance: 0.34,
            specialChance: 0.12,
            comboChance: 0.12,
            aggression: 0.55,
          }
        : this.difficulty === 'normal'
          ? {
              reactionMin: 0.24,
              reactionMax: 0.5,
              blockChance: 0.44,
              attackChance: 0.62,
              specialChance: 0.28,
              comboChance: 0.46,
              aggression: 0.72,
            }
          : {
              reactionMin: 0.12,
              reactionMax: 0.28,
              blockChance: 0.74,
              attackChance: 0.82,
              specialChance: 0.46,
              comboChance: 0.76,
              aggression: 0.88,
            };

    // React defensively if opponent swings close
    if (opponentAttacking && dist < 175 && Math.random() < diffParams.blockChance * dt * 10) {
      this.currentAction = 'block';
      this.decisionTimer = 0.26;
    }

    // Chain combo follow-ups when own attack connects
    if (self.attackHasHit && this.comboStep > 0 && isAttackState(self.state)) {
      if (self.state === 'punch' && Math.random() < diffParams.comboChance) {
        input.lightKickPressed = true;
        input.lightKick = true;
        this.comboStep--;
        return input;
      }
      if (self.state === 'light_kick' && Math.random() < diffParams.comboChance) {
        if (self.energy >= self.config.specialCost && Math.random() < diffParams.specialChance) {
          input.specialPressed = true;
          input.special = true;
        } else {
          input.heavyKickPressed = true;
          input.heavyKick = true;
        }
        this.comboStep = 0;
        return input;
      }
    }

    if (this.decisionTimer <= 0) {
      this.decisionTimer =
        diffParams.reactionMin +
        Math.random() * (diffParams.reactionMax - diffParams.reactionMin);

      if (dist > 280) {
        if (
          self.energy >= self.config.specialCost &&
          this.specialCooldown <= 0 &&
          Math.random() < diffParams.specialChance
        ) {
          this.pendingAttack = 'special';
          this.specialCooldown = this.difficulty === 'hard' ? 1.8 : 3.2;
        } else if (this.jumpCooldown <= 0 && Math.random() < 0.16) {
          input.jumpPressed = true;
          input.up = true;
          this.jumpCooldown = 2.0;
          this.currentAction = 'approach';
        } else {
          this.currentAction = Math.random() < diffParams.aggression ? 'approach' : 'idle';
        }
      } else if (dist > 140) {
        const roll = Math.random();
        if (roll < diffParams.aggression) {
          this.currentAction = 'approach';
        } else if (roll < diffParams.aggression + 0.18) {
          this.currentAction = 'retreat';
        } else {
          this.currentAction = 'crouch';
        }

        if (
          this.attackCooldown <= 0 &&
          self.energy >= self.config.specialCost &&
          this.specialCooldown <= 0 &&
          Math.random() < diffParams.specialChance * 0.7
        ) {
          this.pendingAttack = 'special';
          this.specialCooldown = 2.6;
        }
      } else {
        // Close quarters
        if (this.attackCooldown <= 0 && Math.random() < diffParams.attackChance) {
          const attackRoll = Math.random();
          if (
            opponent.state === 'block' &&
            dist < 118 &&
            Math.random() < (this.difficulty === 'hard' ? 0.42 : this.difficulty === 'normal' ? 0.24 : 0.1)
          ) {
            this.pendingAttack = 'throw';
            this.comboStep = 0;
          } else if (
            self.energy >= self.config.specialCost &&
            this.specialCooldown <= 0 &&
            attackRoll < diffParams.specialChance
          ) {
            this.pendingAttack = 'special';
            this.specialCooldown = 2.5;
          } else if (attackRoll < 0.46) {
            this.pendingAttack = 'punch';
            this.comboStep = this.difficulty === 'hard' ? 2 : 1;
          } else if (attackRoll < 0.74) {
            this.pendingAttack = 'lightKick';
            this.comboStep = 1;
          } else {
            this.pendingAttack = 'heavyKick';
            this.comboStep = 0;
          }
          this.attackCooldown =
            this.difficulty === 'easy'
              ? 0.65
              : this.difficulty === 'normal'
                ? 0.36
                : 0.2;
        } else if (Math.random() < 0.38) {
          this.currentAction = 'retreat';
        } else {
          this.currentAction = 'block';
        }
      }
    }

    if (this.currentAction === 'approach') {
      if (towardRight) input.right = true;
      else input.left = true;
      if (dist > 340 && this.difficulty !== 'easy') {
        input.run = true;
      }
    } else if (this.currentAction === 'retreat') {
      if (towardRight) input.left = true;
      else input.right = true;
    } else if (this.currentAction === 'block') {
      input.block = true;
    } else if (this.currentAction === 'crouch') {
      input.down = true;
    }

    if (this.pendingAttack) {
      if (this.pendingAttack === 'punch') {
        input.punchPressed = true;
        input.punch = true;
      } else if (this.pendingAttack === 'lightKick') {
        input.lightKickPressed = true;
        input.lightKick = true;
      } else if (this.pendingAttack === 'heavyKick') {
        input.heavyKickPressed = true;
        input.heavyKick = true;
      } else if (this.pendingAttack === 'special') {
        input.specialPressed = true;
        input.special = true;
      } else if (this.pendingAttack === 'throw') {
        input.throwPressed = true;
        input.throw = true;
      }
      this.pendingAttack = null;
    }

    return input;
  }
}
