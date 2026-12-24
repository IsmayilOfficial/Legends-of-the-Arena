import Phaser from 'phaser';
import {
  ARENA_LEFT,
  ARENA_RIGHT,
  ATTACK_FRAME_DATA,
  CORNER_HAZARD_BONUS_DMG,
  GAME_HEIGHT,
  GAME_WIDTH,
  MAX_DT,
  MAX_ENERGY,
  MAX_GUARD,
  PERFECT_ROUND_BONUS,
  ROUND_TIME_SECONDS,
  VICTORY_SCORE_BONUS,
} from '../config/constants';
import { getFighterById } from '../../data/characters/roster';
import { getIntroBanter } from '../../data/characters/quotes';
import { getTrialsForFighter, type ComboTrialDef } from '../../data/comboTrials';
import { getStageById } from '../../data/stages/stages';
import {
  createFighterEntity,
  resetFighterForRound,
  stepFighterState,
  type FighterEntity,
} from '../combat/stateMachine';
import {
  resolveMeleeExchange,
  resolvePushboxSeparation,
  type HitResolutionEvent,
} from '../combat/combatResolver';
import { computeMoveFrameData } from '../combat/frameData';
import { getFighterHitbox, getFighterHurtbox } from '../combat/hitbox';
import { FighterRenderer } from '../characters/fighterRenderer';
import { ProjectileSystem } from '../characters/projectileSystem';
import { EffectsManager } from '../effects/effectsManager';
import { StageDecorator } from '../stages/stageDecorator';
import {
  checkPropHitOverlap,
  createArenaProps,
  damageArenaProp,
  StagePropsRenderer,
  type ArenaProp,
} from '../stages/stageProps';
import { ReplayRecorder } from '../combat/replayRecorder';
import { FightingAIController } from '../ai/aiController';
import {
  createEmptyInput,
  KeyboardInputManager,
  mergeInputs,
  virtualTouchInput,
} from '../input/inputManager';
import { gamepadInput } from '../input/gamepadManager';
import { arcadeAudio } from '../audio/audioEngine';
import { arcadeAnnouncer } from '../audio/announcer';
import type {
  ActiveTrialSnapshot,
  Difficulty,
  FighterId,
  GameMode,
  HudSnapshot,
  InputFrame,
  InputHistoryEntry,
  MatchResultSummary,
  PaletteVariant,
  PlayerKeyBindings,
  SavedReplay,
  StageConfig,
  StageId,
  TrainingStats,
} from '../types';

export interface BattleLaunchConfig {
  mode: GameMode;
  difficulty: Difficulty;
  p1Id: FighterId;
  p2Id: FighterId;
  p1Palette?: PaletteVariant;
  stageId: StageId;
  bgmOverride?: StageId | 'stage_default';
  roundsToWin: 1 | 2 | 3;
  survivalHealRatio: number;
  showHitboxes: boolean;
  arcadeStageIndex: number;
  arcadeTotalStages: number;
  survivalWins: number;
  carryScore: number;
  carryP1Hp?: number;
  keyBindingsP1?: Partial<PlayerKeyBindings>;
  trialId?: string;
  completedTrials?: string[];
  onTrialComplete?: (trialId: string) => void;
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onMatchEnd: (summary: MatchResultSummary) => void;
}

export class BattleScene extends Phaser.Scene {
  private launch!: BattleLaunchConfig;
  private stageConfig!: StageConfig;
  private p1!: FighterEntity;
  private p2!: FighterEntity;
  private p1Renderer!: FighterRenderer;
  private p2Renderer!: FighterRenderer;
  private projectiles!: ProjectileSystem;
  private effects!: EffectsManager;
  private stageDecorator!: StageDecorator;
  private propsRenderer!: StagePropsRenderer;
  private arenaProps: ArenaProp[] = [];
  private propHitCooldown = { p1: 0, p2: 0 };
  private replayRecorder = new ReplayRecorder();
  private lastSavedReplay: SavedReplay | null = null;
  private hitboxGraphics!: Phaser.GameObjects.Graphics;
  private superBackdrop!: Phaser.GameObjects.Graphics;
  private keyboard!: KeyboardInputManager;
  private ai!: FightingAIController;

  private roundNumber = 1;
  private timer = ROUND_TIME_SECONDS;
  private phase: 'versus_intro' | 'intro' | 'fight' | 'round_over' | 'match_over' = 'intro';
  private phaseTimer = 0;
  private hitstopTimer = 0;
  private slowMoTimer = 0;
  private superFreezeTimer = 0;
  private superBannerAlpha = 0;
  private targetCamZoom = 1;
  private targetCamX = GAME_WIDTH / 2;
  private targetCamY = GAME_HEIGHT / 2;
  private bannerText = 'ROUND 1';
  private bannerSubtext = '';
  private paused = false;
  private winnerPlayer: 1 | 2 | 'draw' | null = null;
  private hudEmitAccum = 0;
  private perfectRounds = 0;
  private roundsLost = 0;
  private p1Parries = 0;
  private p1GuardCrushes = 0;
  private p1WallBounces = 0;
  private p1Supers = 0;
  private p1PropsBroken = 0;
  private p1AirHits = 0;
  private versusBanter: { p1Line: string; p2Line: string } | undefined = undefined;
  private inputHistorySeq = 0;
  private lastInputSignature = '';
  private trainingStats: TrainingStats = {
    lastHitDamage: 0,
    lastMoveName: '—',
    comboHits: 0,
    comboTotalDamage: 0,
    maxCombo: 0,
    dummyBehavior: 'stand',
    inputHistory: [],
    dummyRecordingState: 'idle',
    dummyRecordedFrames: 0,
  };
  private dummyRecordedFrames: InputFrame[] = [];
  private dummyPlaybackCursor = 0;
  private onTrainingHotkey?: (e: KeyboardEvent) => void;
  private fighterTrials: ComboTrialDef[] = [];
  private activeTrialIndex = 0;
  private trialStepIndex = 0;
  private trialCleared = false;
  private savedTrialIds = new Set<string>();

  constructor() {
    super('BattleScene');
  }

  init(data: BattleLaunchConfig): void {
    this.launch = data;
    this.stageConfig = getStageById(data.stageId);
    this.roundNumber = 1;
    this.timer = ROUND_TIME_SECONDS;
    const isPractice = data.mode === 'training' || data.mode === 'combo_trials';
    const showVersusCard = !isPractice;
    this.phase = showVersusCard ? 'versus_intro' : 'intro';
    this.phaseTimer = 0;
    this.hitstopTimer = 0;
    this.slowMoTimer = 0;
    this.superFreezeTimer = 0;
    this.superBannerAlpha = 0;
    this.targetCamZoom = 1;
    this.targetCamX = GAME_WIDTH / 2;
    this.targetCamY = GAME_HEIGHT / 2;
    this.paused = false;
    this.winnerPlayer = null;
    this.bannerText = showVersusCard
      ? ''
      : data.mode === 'combo_trials'
        ? 'TRIAL START'
        : 'ROUND 1';
    this.bannerSubtext =
      data.mode === 'training'
        ? 'TRAINING MODE'
        : data.mode === 'combo_trials'
          ? 'COMBO TRIALS'
          : '';
    this.versusBanter = showVersusCard ? getIntroBanter(data.p1Id, data.p2Id) : undefined;
    this.perfectRounds = 0;
    this.roundsLost = 0;
    this.p1Parries = 0;
    this.p1GuardCrushes = 0;
    this.p1WallBounces = 0;
    this.p1Supers = 0;
    this.p1PropsBroken = 0;
    this.p1AirHits = 0;
    this.propHitCooldown = { p1: 0, p2: 0 };
    this.replayRecorder.reset();
    this.lastSavedReplay = null;
    this.inputHistorySeq = 0;
    this.lastInputSignature = '';
    this.dummyRecordedFrames = [];
    this.dummyPlaybackCursor = 0;
    this.trainingStats = {
      lastHitDamage: 0,
      lastMoveName: '—',
      comboHits: 0,
      comboTotalDamage: 0,
      maxCombo: 0,
      dummyBehavior: 'stand',
      inputHistory: [],
      dummyRecordingState: 'idle',
      dummyRecordedFrames: 0,
    };
    this.savedTrialIds = new Set(data.completedTrials ?? []);
    if (data.mode === 'combo_trials') {
      this.fighterTrials = getTrialsForFighter(data.p1Id);
      const foundIdx = data.trialId
        ? this.fighterTrials.findIndex((t) => t.id === data.trialId)
        : 0;
      this.activeTrialIndex = foundIdx >= 0 ? foundIdx : 0;
    } else {
      this.fighterTrials = [];
      this.activeTrialIndex = 0;
    }
    this.trialStepIndex = 0;
    this.trialCleared = false;
  }

  preload(): void {
    if (!this.textures.exists(this.stageConfig.id)) {
      this.load.image(this.stageConfig.id, this.stageConfig.imagePath);
    }
  }

  create(): void {
    // 1. Background artwork
    const bg = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, this.stageConfig.id);
    const scaleX = GAME_WIDTH / bg.width;
    const scaleY = GAME_HEIGHT / bg.height;
    bg.setScale(Math.max(scaleX, scaleY)).setDepth(1);

    // Subtle dark gradient at very top for HUD readability without blocking stage
    const topShade = this.add.graphics().setDepth(5);
    topShade.fillGradientStyle(0x09080c, 0x09080c, 0x09080c, 0x09080c, 0.58, 0.58, 0, 0);
    topShade.fillRect(0, 0, GAME_WIDTH, 130);

    // 2. Stage atmospheric layer & destructible corner props
    this.stageDecorator = new StageDecorator(this, this.stageConfig);
    this.arenaProps = createArenaProps(this.stageConfig);
    this.propsRenderer = new StagePropsRenderer(this, 12);

    // 3. Fighters
    const p1Config = getFighterById(this.launch.p1Id);
    const p2Config = getFighterById(this.launch.p2Id);
    const groundY = this.stageConfig.groundY;

    this.p1 = createFighterEntity(1, p1Config, 390, groundY, 1);
    this.p2 = createFighterEntity(2, p2Config, 890, groundY, -1);
    this.p1.score = this.launch.carryScore || 0;
    const chosenP1Palette = this.launch.p1Palette ?? 'default';
    this.p1.paletteVariant = chosenP1Palette;
    this.p1.useAltPalette = chosenP1Palette === 'alt';

    if (this.launch.p1Id === this.launch.p2Id) {
      this.p2.paletteVariant = chosenP1Palette === 'alt' ? 'default' : 'alt';
      this.p2.useAltPalette = this.p2.paletteVariant === 'alt';
    } else {
      this.p2.paletteVariant = 'default';
      this.p2.useAltPalette = false;
    }

    if (this.launch.mode === 'survival' && this.launch.carryP1Hp !== undefined) {
      this.p1.hp = Math.max(1, Math.min(this.p1.config.maxHp, this.launch.carryP1Hp));
      this.p1.displayHp = this.p1.hp;
    }

    if (this.launch.mode === 'training' || this.launch.mode === 'combo_trials') {
      this.p1.energy = MAX_ENERGY;
      this.p2.energy = MAX_ENERGY;
    }

    // 4. Systems & renderers
    this.p1Renderer = new FighterRenderer(this, 20);
    this.p2Renderer = new FighterRenderer(this, 21);
    this.projectiles = new ProjectileSystem(this, 14);
    this.effects = new EffectsManager(this, 150);
    this.hitboxGraphics = this.add.graphics().setDepth(38);
    this.superBackdrop = this.add.graphics().setDepth(16);
    this.keyboard = new KeyboardInputManager();
    this.keyboard.setCustomP1Bindings(this.launch.keyBindingsP1);
    this.cameras.main.setZoom(1).centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);

    if (this.launch.mode === 'training' && typeof window !== 'undefined') {
      this.onTrainingHotkey = (e: KeyboardEvent) => {
        if (this.paused) return;
        if (e.code === 'F2') {
          e.preventDefault();
          this.toggleDummyRecord();
        } else if (e.code === 'F3') {
          e.preventDefault();
          this.toggleDummyPlayback();
        }
      };
      window.addEventListener('keydown', this.onTrainingHotkey);
    }

    // Progressive AI scaling in Arcade/Survival
    const aiDiff = this.getEffectiveDifficulty();
    this.ai = new FightingAIController(aiDiff);

    // 5. Audio (unique composition per stage or Jukebox pinned track)
    const musicStageId =
      this.launch.bgmOverride && this.launch.bgmOverride !== 'stage_default'
        ? this.launch.bgmOverride
        : this.stageConfig.id;
    const musicCfg = getStageById(musicStageId);
    arcadeAudio.startStageMusic(
      musicCfg.musicTempoBpm,
      musicCfg.musicRootHz,
      musicCfg.id,
      true,
    );
    if (this.phase === 'intro') {
      arcadeAudio.playRoundStart();
      if (this.launch.mode !== 'combo_trials' && this.launch.mode !== 'training') {
        arcadeAnnouncer.announceRound(this.roundNumber, false);
      }
    }

    this.events.once('shutdown', () => this.cleanup());
    this.events.once('destroy', () => this.cleanup());

    this.emitHud();
  }

  private getEffectiveDifficulty(): Difficulty {
    if (this.launch.mode === 'arcade') {
      if (this.launch.arcadeStageIndex === 0 && this.launch.difficulty === 'normal') {
        return 'easy';
      }
      if (this.launch.arcadeStageIndex >= this.launch.arcadeTotalStages - 1) {
        return this.launch.difficulty === 'easy' ? 'normal' : 'hard';
      }
    }
    if (this.launch.mode === 'survival' && this.launch.survivalWins >= 4) {
      return 'hard';
    }
    return this.launch.difficulty;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.keyboard?.clear();
      virtualTouchInput.clearAll();
    }
    this.emitHud();
  }

  public setShowHitboxes(show: boolean): void {
    this.launch.showHitboxes = show;
  }

  public setCustomP1Bindings(bindings?: Partial<PlayerKeyBindings>): void {
    this.launch.keyBindingsP1 = bindings;
    this.keyboard?.setCustomP1Bindings(bindings);
  }

  public setTrainingDummyBehavior(behavior: TrainingStats['dummyBehavior']): void {
    this.trainingStats.dummyBehavior = behavior;
    if (this.trainingStats.dummyRecordingState !== 'idle') {
      this.trainingStats.dummyRecordingState = 'idle';
    }
    this.emitHud();
  }

  public toggleDummyRecord(): void {
    if (this.launch.mode !== 'training') return;
    if (this.trainingStats.dummyRecordingState === 'recording') {
      this.trainingStats.dummyRecordingState =
        this.dummyRecordedFrames.length > 0 ? 'playing' : 'idle';
      this.dummyPlaybackCursor = 0;
    } else {
      this.dummyRecordedFrames = [];
      this.dummyPlaybackCursor = 0;
      this.trainingStats.dummyRecordedFrames = 0;
      this.trainingStats.dummyRecordingState = 'recording';
      this.p2.energy = MAX_ENERGY;
    }
    this.emitHud();
  }

  public toggleDummyPlayback(): void {
    if (this.launch.mode !== 'training' || this.dummyRecordedFrames.length === 0) return;
    if (this.trainingStats.dummyRecordingState === 'playing') {
      this.trainingStats.dummyRecordingState = 'idle';
    } else {
      this.dummyPlaybackCursor = 0;
      this.trainingStats.dummyRecordingState = 'playing';
      this.p2.energy = MAX_ENERGY;
    }
    this.emitHud();
  }

  public clearDummyRecording(): void {
    if (this.launch.mode !== 'training') return;
    this.dummyRecordedFrames = [];
    this.dummyPlaybackCursor = 0;
    this.trainingStats.dummyRecordedFrames = 0;
    this.trainingStats.dummyRecordingState = 'idle';
    this.emitHud();
  }

  public skipVersusIntro(): void {
    if (this.phase !== 'versus_intro') return;
    this.phase = 'intro';
    this.phaseTimer = 0;
    this.bannerText = 'ROUND 1';
    this.bannerSubtext = '';
    arcadeAudio.playRoundStart();
    arcadeAnnouncer.announceRound(this.roundNumber, false);
    this.emitHud();
  }

  public selectTrialByOffset(offset: number): void {
    if (this.launch.mode !== 'combo_trials' || this.fighterTrials.length === 0) return;
    const len = this.fighterTrials.length;
    this.activeTrialIndex = (this.activeTrialIndex + offset + len) % len;
    this.trialStepIndex = 0;
    this.trialCleared = false;
    this.resetTrainingPositions();
  }

  public resetTrainingPositions(): void {
    resetFighterForRound(this.p1, 390, 1, this.p1.config.maxHp);
    resetFighterForRound(this.p2, 890, -1, this.p2.config.maxHp);
    this.p1.energy = MAX_ENERGY;
    this.p2.energy = MAX_ENERGY;
    this.projectiles.clear();
    this.arenaProps = createArenaProps(this.stageConfig);
    this.propsRenderer?.clearDebris();
    this.trainingStats.comboHits = 0;
    this.trainingStats.comboTotalDamage = 0;
    this.trainingStats.inputHistory = [];
    this.trainingStats.frameData = undefined;
    this.lastInputSignature = '';
    if (this.launch.mode === 'combo_trials') {
      this.trialStepIndex = 0;
      this.trialCleared = false;
      this.bannerText = '';
      this.bannerSubtext = '';
    }
    this.emitHud();
  }

  private recordTrainingInput(input: InputFrame): void {
    const tokens: string[] = [];
    if (input.left) tokens.push('←');
    if (input.right) tokens.push('→');
    if (input.up) tokens.push('↑');
    if (input.down) tokens.push('↓');
    if (input.block) tokens.push('BLK');
    if (input.superPressed) tokens.push('MAX');
    else if (input.specialPressed) tokens.push('SP');
    if (input.throwPressed) tokens.push('GRB');
    if (input.punchPressed) tokens.push('P');
    if (input.lightKickPressed) tokens.push('K');
    if (input.heavyKickPressed) tokens.push('HK');

    const sig = tokens.join('+');
    if (tokens.length === 0) {
      this.lastInputSignature = '';
      return;
    }
    if (sig === this.lastInputSignature) return;
    this.lastInputSignature = sig;

    const entry: InputHistoryEntry = {
      id: ++this.inputHistorySeq,
      tokens,
    };
    const next = [...(this.trainingStats.inputHistory ?? []), entry];
    if (next.length > 10) next.shift();
    this.trainingStats.inputHistory = next;
  }

  private cleanup(): void {
    if (this.onTrainingHotkey && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.onTrainingHotkey);
      this.onTrainingHotkey = undefined;
    }
    this.keyboard?.destroy();
    this.p1Renderer?.destroy();
    this.p2Renderer?.destroy();
    this.projectiles?.destroy();
    this.effects?.destroy();
    this.stageDecorator?.destroy();
    this.propsRenderer?.destroy();
    this.hitboxGraphics?.destroy();
    this.superBackdrop?.destroy();
    virtualTouchInput.clearAll();
  }

  update(_time: number, rawDeltaMs: number): void {
    const rawDt = Math.min(rawDeltaMs / 1000, MAX_DT);

    // Pause toggle via controller Start button
    if (gamepadInput.consumePausePressed()) {
      this.setPaused(!this.paused);
    }

    // Smooth camera punch-in / reset clamped to viewport bounds so no black edges show
    const cam = this.cameras.main;
    const smooth = Math.min(1, rawDt * 7.5);
    const nextZoom = cam.zoom + (this.targetCamZoom - cam.zoom) * smooth;
    cam.setZoom(nextZoom);
    const halfW = GAME_WIDTH / (2 * nextZoom);
    const halfH = GAME_HEIGHT / (2 * nextZoom);
    const clampedX = Math.max(halfW, Math.min(GAME_WIDTH - halfW, this.targetCamX));
    const clampedY = Math.max(halfH, Math.min(GAME_HEIGHT - halfH, this.targetCamY));
    cam.scrollX += (clampedX - halfW - cam.scrollX) * smooth;
    cam.scrollY += (clampedY - halfH - cam.scrollY) * smooth;

    // Fade super dark backdrop smoothly
    if (this.superBannerAlpha > 0 && this.superFreezeTimer <= 0) {
      this.superBannerAlpha = Math.max(0, this.superBannerAlpha - rawDt * 2.4);
    }
    this.superBackdrop.clear();
    if (this.superBannerAlpha > 0.01) {
      this.superBackdrop.fillStyle(0x05030a, this.superBannerAlpha * 0.72);
      this.superBackdrop.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    // Time-dilation slow-motion for dramatic K.O. finishes
    let dt = rawDt;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
      dt = rawDt * 0.24;
      if (this.slowMoTimer === 0) {
        this.targetCamZoom = 1;
        this.targetCamX = GAME_WIDTH / 2;
        this.targetCamY = GAME_HEIGHT / 2;
      }
    }

    // Always animate stage ambiance lightly even during pause/intro
    if (!this.paused) {
      this.stageDecorator.update(dt);
    }

    if (this.paused) {
      return;
    }

    this.effects.update(dt);
    this.propsRenderer.updateAndRender(this.arenaProps, dt);

    // Cinematic Super freeze pauses arena momentarily while backdrop & aura flash
    if (this.superFreezeTimer > 0) {
      this.superFreezeTimer = Math.max(0, this.superFreezeTimer - rawDt);
      if (this.superFreezeTimer === 0) {
        this.targetCamZoom = 1;
        this.targetCamX = GAME_WIDTH / 2;
        this.targetCamY = GAME_HEIGHT / 2;
      }
      this.renderFrame();
      this.keyboard.endFrame();
      return;
    }

    // Brief 30-80ms hitstop freeze on impactful hits
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
      this.renderFrame();
      this.keyboard.endFrame();
      return;
    }

    // Read inputs (keyboard + multi-touch + Web Gamepad API)
    const isVersus = this.launch.mode === 'versus';
    const k1 = this.keyboard.readPlayer1(!isVersus);
    const v1 = virtualTouchInput.consumeEdges(1);
    const g1 = gamepadInput.readPlayer(0);
    const rawP1Input = mergeInputs(mergeInputs(k1, v1), g1);

    const isPracticeMode =
      this.launch.mode === 'training' || this.launch.mode === 'combo_trials';
    const recState = this.trainingStats.dummyRecordingState ?? 'idle';

    let p1Input = rawP1Input;
    let p2Input: InputFrame;

    if (isVersus) {
      p2Input = mergeInputs(
        mergeInputs(this.keyboard.readPlayer2(), virtualTouchInput.consumeEdges(2)),
        gamepadInput.readPlayer(1),
      );
    } else if (this.phase === 'fight' && this.launch.mode === 'training' && recState === 'recording') {
      // During Dummy Recording, player controls P2 directly while P1 rests
      p1Input = createEmptyInput();
      p2Input = { ...rawP1Input };
      if (this.dummyRecordedFrames.length < 600) {
        this.dummyRecordedFrames.push({ ...rawP1Input });
        this.trainingStats.dummyRecordedFrames = this.dummyRecordedFrames.length;
      } else {
        this.trainingStats.dummyRecordingState = 'playing';
        this.dummyPlaybackCursor = 0;
      }
    } else if (
      this.phase === 'fight' &&
      this.launch.mode === 'training' &&
      recState === 'playing' &&
      this.dummyRecordedFrames.length > 0
    ) {
      p2Input = {
        ...this.dummyRecordedFrames[this.dummyPlaybackCursor % this.dummyRecordedFrames.length],
      };
      this.dummyPlaybackCursor = (this.dummyPlaybackCursor + 1) % this.dummyRecordedFrames.length;
    } else if (this.phase === 'fight') {
      p2Input = this.ai.decide(
        this.p2,
        this.p1,
        dt,
        this.launch.mode === 'combo_trials'
          ? 'stand'
          : this.launch.mode === 'training'
            ? this.trainingStats.dummyBehavior
            : undefined,
      );
    } else {
      p2Input = mergeInputs(this.keyboard.readPlayer2(), virtualTouchInput.consumeEdges(2));
    }

    // In intro/round_over lock direct fighting inputs
    const combatEnabled = this.phase === 'fight';

    if (this.phase === 'versus_intro') {
      this.phaseTimer += dt;
      const skipPressed =
        p1Input.punchPressed ||
        p1Input.lightKickPressed ||
        p1Input.heavyKickPressed ||
        p1Input.specialPressed ||
        p1Input.superPressed ||
        p1Input.throwPressed ||
        p1Input.jumpPressed;
      if (skipPressed || this.phaseTimer >= 2.65) {
        this.skipVersusIntro();
      }
    } else if (this.phase === 'intro') {
      this.phaseTimer += dt;
      if (this.phaseTimer >= 1.1 && this.bannerText !== 'FIGHT!') {
        this.bannerText = 'FIGHT!';
        this.bannerSubtext = '';
        this.effects.screenFlash(0xfde047, 0.14, 0.1);
        if (!isPracticeMode) arcadeAnnouncer.announceFight();
        this.emitHud();
      }
      if (this.phaseTimer >= 1.75) {
        this.phase = 'fight';
        this.phaseTimer = 0;
        this.bannerText = '';
        this.emitHud();
      }
    } else if (this.phase === 'fight') {
      if (!isPracticeMode) {
        this.timer = Math.max(0, this.timer - dt);
      }

      const stepCallbacks = {
        onJump: (f: FighterEntity) => {
          arcadeAudio.playJump();
          this.effects.spawnDustPuff(f.x, f.groundY, 6);
        },
        onDash: (f: FighterEntity, kind: 'dash_forward' | 'dash_back') => {
          arcadeAudio.playDash(kind === 'dash_back');
          this.effects.spawnDustPuff(f.x, f.groundY, 8);
        },
        onLand: (f: FighterEntity) => {
          this.effects.spawnDustPuff(f.x, f.groundY, 8);
        },
        onWallBounce: (f: FighterEntity, wallX: number, hitY: number) => {
          if (f.player === 2) this.p1WallBounces++;
          arcadeAudio.playWallBounce();
          this.effects.spawnHitSparks(wallX, hitY, 0xfbbf24, 24, false);
          this.effects.spawnDustPuff(wallX, hitY + 55, 14);
          this.effects.screenFlash(0xfbbf24, 0.2, 0.1);
          this.effects.shake(0.018, 190);
          // Corner hazard: if an intact prop is on that wall, shatter it for bonus damage!
          const cornerProp = this.arenaProps.find(
            (p) => !p.broken && (wallX < GAME_WIDTH / 2 ? p.id === 'left' : p.id === 'right'),
          );
          if (cornerProp) {
            this.breakArenaProp(cornerProp, f.player === 1 ? this.p2 : this.p1, f);
          } else {
            this.effects.spawnCallout(
              'WALL!',
              wallX < GAME_WIDTH / 2 ? wallX + 68 : wallX - 68,
              hitY - 26,
              '#fde047',
              '34px',
            );
          }
        },
        onSuperDash: (f: FighterEntity) => {
          arcadeAudio.playSuperDash();
          this.effects.spawnDustPuff(f.x, f.y, 10);
          this.effects.screenFlash(0x38bdf8, 0.16, 0.08);
          this.effects.spawnCallout('CHASE!', f.x, f.y - 196, '#7dd3fc', '28px');
        },
        onRageActivate: (f: FighterEntity) => {
          arcadeAudio.playRageActivate();
          this.effects.screenFlash(0xef4444, 0.26, 0.14);
          this.effects.shake(0.012, 160);
          this.effects.spawnCallout('RAGE BOOST!', f.x, f.y - 210, '#fca5a5', '34px');
        },
        onAttackStart: (f: FighterEntity, kind: string) => {
          const weapon = f.config.visual.weapon ?? 'none';
          if (kind === 'super') {
            if (f.player === 1) this.p1Supers++;
            arcadeAudio.playSuper();
            arcadeAnnouncer.announceCallout('super');
            this.superFreezeTimer = 0.42;
            this.superBannerAlpha = 1;
            this.targetCamZoom = 1.18;
            this.targetCamX = f.x;
            this.targetCamY = Math.max(240, f.y - 115);
            this.effects.spawnCallout(
              `SUPER! ${f.config.superName.toUpperCase()}`,
              f.x,
              f.y - 216,
              '#fde047',
              '34px',
            );
            this.effects.screenFlash(0xfbbf24, 0.32, 0.16);
          } else if (kind === 'ex_special') {
            arcadeAudio.playSpecial();
            arcadeAnnouncer.announceCallout('ex');
            this.effects.spawnCallout(
              `EX! ${f.config.specialName.toUpperCase()}`,
              f.x,
              f.y - 206,
              '#fde047',
              '30px',
            );
            this.effects.screenFlash(0xfde047, 0.28, 0.13);
            this.effects.shake(0.012, 150);
          } else if (kind === 'special') {
            arcadeAudio.playSpecial();
          } else if (kind === 'throw') {
            arcadeAudio.playSwing(true, weapon);
            this.effects.spawnDustPuff(f.x + f.facing * 18, f.groundY, 6);
          } else if (kind === 'uppercut') {
            arcadeAudio.playSwing(true, weapon);
            this.effects.spawnDustPuff(f.x, f.groundY, 9);
            this.effects.shake(0.005, 80);
          } else if (kind === 'sweep') {
            arcadeAudio.playSwing(true, weapon);
            this.effects.spawnDustPuff(f.x + f.facing * 24, f.groundY, 10);
          } else {
            arcadeAudio.playSwing(kind === 'heavy_kick', weapon);
          }
        },
        onSpecialTrigger: (f: FighterEntity) => {
          this.handleSpecialExecution(f, false, false);
        },
        onExSpecialTrigger: (f: FighterEntity) => {
          this.handleSpecialExecution(f, false, true);
        },
        onSuperTrigger: (f: FighterEntity) => {
          this.handleSpecialExecution(f, true, false);
        },
      };

      if (isPracticeMode) {
        this.recordTrainingInput(p1Input);
      }

      stepFighterState(this.p1, p1Input, this.p2.x, dt, combatEnabled, stepCallbacks, this.p2.y);
      stepFighterState(this.p2, p2Input, this.p1.x, dt, combatEnabled, stepCallbacks, this.p1.y);

      // Pushbox separation
      resolvePushboxSeparation(this.p1, this.p2);
      this.p1.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, this.p1.x));
      this.p2.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, this.p2.x));

      // Combat hits
      const meleeEvents = resolveMeleeExchange(this.p1, this.p2, p1Input, p2Input);
      const projEvents = this.projectiles.update(dt, this.p1, this.p2, p1Input, p2Input);
      const allEvents = [...meleeEvents, ...projEvents];

      for (const evt of allEvents) {
        this.processHitEvent(evt);
      }

      // Check destructible arena prop hits by either fighter's active attack hitbox
      this.propHitCooldown.p1 = Math.max(0, this.propHitCooldown.p1 - dt);
      this.propHitCooldown.p2 = Math.max(0, this.propHitCooldown.p2 - dt);
      if (this.propHitCooldown.p1 <= 0) {
        const hb1 = getFighterHitbox(this.p1);
        const hitProp1 = hb1 ? checkPropHitOverlap(hb1, this.arenaProps) : null;
        if (hitProp1) {
          this.propHitCooldown.p1 = 0.28;
          const res = damageArenaProp(hitProp1, 1);
          if (res.brokenNow) {
            this.breakArenaProp(hitProp1, this.p1);
          } else {
            arcadeAudio.playHit(false);
            this.effects.spawnHitSparks(hitProp1.x, hitProp1.y - 42, 0xfde047, 10, true);
          }
        }
      }
      if (this.propHitCooldown.p2 <= 0) {
        const hb2 = getFighterHitbox(this.p2);
        const hitProp2 = hb2 ? checkPropHitOverlap(hb2, this.arenaProps) : null;
        if (hitProp2) {
          this.propHitCooldown.p2 = 0.28;
          const res = damageArenaProp(hitProp2, 1);
          if (res.brokenNow) {
            this.breakArenaProp(hitProp2, this.p2);
          } else {
            arcadeAudio.playHit(false);
            this.effects.spawnHitSparks(hitProp2.x, hitProp2.y - 42, 0xfde047, 10, true);
          }
        }
      }

      if (!isPracticeMode) {
        this.replayRecorder.sample(dt, this.roundNumber, this.timer, this.p1, this.p2, this.bannerText);
      }

      // Training & Combo Trials auto-refill and combo drop reset
      if (isPracticeMode) {
        if (this.p2.hp <= 1 && this.p2.state !== 'knockdown') {
          this.p2.hp = this.p2.config.maxHp;
          this.p2.displayHp = this.p2.hp;
        }
        if (this.p2.state === 'idle' && this.p2.hp < this.p2.config.maxHp && this.p1.comboTimer <= 0) {
          this.p2.hp = Math.min(this.p2.config.maxHp, this.p2.hp + dt * 48);
        }
        if (this.p1.hp < this.p1.config.maxHp * 0.4) {
          this.p1.hp = this.p1.config.maxHp;
        }
        this.p1.energy = Math.min(MAX_ENERGY, this.p1.energy + dt * 40);
        if (this.launch.mode === 'training') {
          this.p2.energy = Math.min(MAX_ENERGY, this.p2.energy + dt * 40);
        }

        if (
          this.launch.mode === 'combo_trials' &&
          !this.trialCleared &&
          this.trialStepIndex > 0 &&
          this.p1.comboTimer <= 0
        ) {
          this.trialStepIndex = 0;
          this.emitHud();
        }
      } else {
        // Check KO or Timeout
        if (this.p1.hp <= 0 || this.p2.hp <= 0) {
          this.handleRoundEnd(false);
        } else if (this.timer <= 0) {
          this.handleRoundEnd(true);
        }
      }
    } else if (this.phase === 'round_over') {
      this.phaseTimer += dt;
      stepFighterState(this.p1, p1Input, this.p2.x, dt, false);
      stepFighterState(this.p2, p2Input, this.p1.x, dt, false);
      if (!isPracticeMode) {
        this.replayRecorder.sample(dt, this.roundNumber, this.timer, this.p1, this.p2, this.bannerText);
      }

      if (this.phaseTimer >= 2.25) {
        const p1WonMatch = this.p1.roundsWon >= this.launch.roundsToWin;
        const p2WonMatch = this.p2.roundsWon >= this.launch.roundsToWin;

        if (p1WonMatch || p2WonMatch) {
          this.finishMatch(p1WonMatch ? 1 : 2);
        } else {
          this.startNextRound();
        }
      }
    } else if (this.phase === 'match_over') {
      this.phaseTimer += dt;
      stepFighterState(this.p1, p1Input, this.p2.x, dt, false);
      stepFighterState(this.p2, p2Input, this.p1.x, dt, false);
    }

    this.renderFrame();
    this.keyboard.endFrame();

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.04) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private handleSpecialExecution(f: FighterEntity, isSuper = false, isEx = false): void {
    const opp = f.player === 1 ? this.p2 : this.p1;
    const auraColor = isSuper
      ? 0xfbbf24
      : isEx
        ? 0xfde047
        : parseInt(f.config.palette.aura.replace('#', ''), 16);
    this.effects.screenFlash(
      auraColor,
      isSuper ? 0.34 : isEx ? 0.28 : 0.22,
      isSuper ? 0.2 : 0.14,
    );
    if (!isSuper && !isEx) {
      this.effects.spawnCallout(
        f.config.specialName.toUpperCase(),
        f.x,
        f.y - 196,
        f.config.palette.aura,
        '26px',
      );
    }
    this.effects.shake(isSuper ? 0.018 : isEx ? 0.012 : 0.008, isSuper ? 220 : isEx ? 150 : 120);

    if (f.config.specialKind === 'shadow_strike') {
      // Shadow teleports cleanly behind opponent
      this.effects.spawnHitSparks(f.x, f.y - 90, auraColor, isSuper ? 32 : isEx ? 24 : 18, false);
      const targetOffset = opp.facing * -96;
      f.x = Math.max(ARENA_LEFT + 30, Math.min(ARENA_RIGHT - 30, opp.x + targetOffset));
      f.facing = opp.x >= f.x ? 1 : -1;
      this.effects.spawnHitSparks(f.x, f.y - 90, auraColor, isSuper ? 36 : isEx ? 28 : 20, false);
      if (isSuper || isEx) this.projectiles.spawnFromFighter(f, isSuper, isEx);
    } else if (f.config.specialKind === 'crescent_kick') {
      f.vy = isSuper ? -720 : isEx ? -695 : -660;
      f.grounded = false;
      f.vx = f.facing * (isSuper ? 300 : isEx ? 275 : 240);
      this.projectiles.spawnFromFighter(f, isSuper, isEx);
    } else if (f.config.specialKind === 'bear_lariat') {
      f.vx = f.facing * (isSuper ? 680 : isEx ? 600 : 520);
      if (isSuper || isEx) this.projectiles.spawnFromFighter(f, isSuper, isEx);
    } else {
      // Projectile-based specials (Kairo, Bruno, Akira, Ryuzen, Blaze)
      this.projectiles.spawnFromFighter(f, isSuper, isEx);
    }
  }

  private processHitEvent(evt: HitResolutionEvent): void {
    const auraColor = parseInt(evt.attacker.config.palette.aura.replace('#', ''), 16);

    if (evt.clashed) {
      arcadeAudio.playBlock();
      this.effects.spawnHitSparks(evt.hitX, evt.hitY, 0xfef08a, 18, true);
      this.effects.spawnCallout('CLASH!', evt.hitX, evt.hitY - 34, '#fde047', '30px');
    } else if (evt.parried) {
      if (evt.defender.player === 1) this.p1Parries++;
      arcadeAudio.playParry();
      arcadeAnnouncer.announceCallout('parry');
      this.effects.spawnHitSparks(evt.hitX, evt.hitY, 0xfef08a, 24, false);
      this.effects.screenFlash(0x67e8f9, 0.24, 0.12);
      this.effects.spawnCallout('PARRY! +18 SP', evt.hitX, evt.hitY - 40, '#67e8f9', '34px');
    } else if (evt.guardCrushed) {
      if (evt.attacker.player === 1) this.p1GuardCrushes++;
      arcadeAudio.playGuardCrush();
      arcadeAnnouncer.announceCallout('guard_crush');
      this.effects.spawnHitSparks(evt.hitX, evt.hitY, 0xef4444, 30, false);
      this.effects.spawnDustPuff(evt.defender.x, evt.defender.groundY, 12);
      this.effects.screenFlash(0xef4444, 0.3, 0.16);
      this.effects.spawnCallout('GUARD CRUSH!', evt.hitX, evt.hitY - 44, '#fca5a5', '36px');
    } else if (evt.blocked) {
      arcadeAudio.playBlock();
      this.effects.spawnHitSparks(evt.hitX, evt.hitY, 0x7dd3fc, 10, true);
      this.effects.spawnCallout('BLOCK', evt.hitX, evt.hitY - 26, '#bae6fd', '22px');
    } else if (evt.kind === 'throw') {
      arcadeAudio.playThrow();
      this.effects.spawnHitSparks(evt.hitX, evt.hitY, auraColor, 20, false);
      this.effects.spawnDustPuff(evt.defender.x, evt.defender.groundY, 12);
      this.effects.screenFlash(0xfde047, 0.16, 0.1);
      this.effects.spawnCallout(`THROW! -${evt.damage}`, evt.hitX, evt.hitY - 40, '#fde047', '32px');
    } else {
      const isSuper = evt.kind === 'super';
      const isEx = evt.kind === 'ex_special';
      const isSpecialOrSuper = evt.kind === 'special' || isEx || isSuper;
      if (evt.counterHit) {
        arcadeAudio.playCounter();
        arcadeAnnouncer.announceCallout('counter');
      } else {
        arcadeAudio.playHit(evt.kind === 'heavy_kick' || isSpecialOrSuper || evt.isKo);
      }
      this.effects.spawnHitSparks(
        evt.hitX,
        evt.hitY,
        evt.counterHit
          ? 0xf87171
          : isSuper || isEx
            ? 0xfbbf24
            : evt.kind === 'special'
              ? auraColor
              : 0xfbbf24,
        evt.counterHit
          ? 28
          : isSuper
            ? 34
            : isEx
              ? 30
              : evt.kind === 'special'
                ? 26
                : evt.kind === 'heavy_kick'
                  ? 20
                  : 14,
        false,
      );
      if (evt.counterHit || isSpecialOrSuper || evt.kind === 'heavy_kick') {
        this.effects.screenFlash(
          evt.counterHit
            ? 0xf87171
            : isSuper || isEx
              ? 0xfbbf24
              : evt.kind === 'special'
                ? auraColor
                : 0xffffff,
          evt.counterHit ? 0.24 : isSuper ? 0.28 : isEx ? 0.24 : 0.2,
          isSuper ? 0.14 : 0.1,
        );
      }
      if (evt.airHit && evt.attacker.player === 1) {
        this.p1AirHits++;
      }
      const prefix = evt.counterHit
        ? 'COUNTER! '
        : evt.juggled
          ? 'JUGGLE! '
          : evt.airHit
            ? 'AIR! '
            : evt.comboCount >= 2
              ? `${evt.comboCount} HIT · `
              : '';
      const label = `${prefix}-${evt.damage}`;
      this.effects.spawnCallout(
        label,
        evt.hitX,
        evt.hitY - (evt.counterHit ? 38 : 30),
        evt.counterHit
          ? '#fca5a5'
          : isSuper || isEx
            ? '#fde047'
            : evt.kind === 'special'
              ? evt.attacker.config.palette.aura
              : '#fde047',
        evt.counterHit || isSuper || isEx || evt.comboCount >= 3 ? '36px' : '26px',
      );
    }

    this.hitstopTimer = Math.max(this.hitstopTimer, evt.hitstop);
    this.effects.shake(evt.shakeIntensity, evt.isKo ? 280 : 120);

    if (
      (this.launch.mode === 'training' || this.launch.mode === 'combo_trials') &&
      evt.attacker.player === 1
    ) {
      this.trainingStats.lastHitDamage = evt.damage;
      this.trainingStats.lastMoveName = evt.blocked
        ? `${evt.label} (Blocked)`
        : evt.label || ATTACK_FRAME_DATA[evt.kind].label;
      this.trainingStats.comboHits = evt.attacker.comboCount;
      this.trainingStats.comboTotalDamage = evt.attacker.comboDamage;
      this.trainingStats.maxCombo = Math.max(this.trainingStats.maxCombo, evt.attacker.comboCount);
      if (this.launch.mode === 'training' && !evt.parried && !evt.clashed) {
        this.trainingStats.frameData = computeMoveFrameData(
          evt.kind,
          evt.blocked,
          Boolean(evt.counterHit),
          evt.attacker.activeAttack === evt.kind ? evt.attacker.stateTimer : undefined,
          evt.label || ATTACK_FRAME_DATA[evt.kind].label,
        );
      }
    }

    // Guided Combo Trial live step check (requires clean connected hit)
    if (
      this.launch.mode === 'combo_trials' &&
      !this.trialCleared &&
      evt.attacker.player === 1 &&
      !evt.blocked &&
      !evt.parried &&
      !evt.clashed
    ) {
      const trial = this.fighterTrials[this.activeTrialIndex];
      if (trial) {
        const expected = trial.steps[this.trialStepIndex];
        if (expected && evt.kind === expected.attack) {
          this.trialStepIndex++;
          if (this.trialStepIndex >= trial.steps.length) {
            this.trialCleared = true;
            this.savedTrialIds.add(trial.id);
            this.launch.onTrialComplete?.(trial.id);
            arcadeAudio.playVictory();
            arcadeAnnouncer.announceCallout('trial_clear');
            this.effects.screenFlash(0x34d399, 0.34, 0.18);
            this.effects.spawnHitSparks(evt.defender.x, evt.defender.y - 100, 0x34d399, 36, false);
            this.effects.spawnCallout('TRIAL CLEAR!', GAME_WIDTH / 2, 240, '#6ee7b7', '44px');
          }
          this.emitHud();
        } else if (evt.kind === trial.steps[0].attack) {
          this.trialStepIndex = 1;
          this.emitHud();
        }
      }
    }
  }

  private handleRoundEnd(timeout: boolean): void {
    this.phase = 'round_over';
    this.phaseTimer = 0;

    let roundWinner: 1 | 2 | 'draw' = 'draw';
    if (this.p1.hp > this.p2.hp) roundWinner = 1;
    else if (this.p2.hp > this.p1.hp) roundWinner = 2;

    if (roundWinner === 1) {
      this.p1.roundsWon++;
      this.p1.score += VICTORY_SCORE_BONUS;
      this.p1.state = 'victory';
      this.p1.stateTimer = 0;
      this.p2.state = 'defeat';
      this.p2.stateTimer = 0;
      if (this.p1.hp >= this.p1.config.maxHp) {
        this.perfectRounds++;
        this.p1.score += PERFECT_ROUND_BONUS;
        this.bannerSubtext = 'PERFECT!';
      } else {
        this.bannerSubtext = `${this.p1.config.name.toUpperCase()} WINS`;
      }
      this.bannerText = timeout ? 'TIME OVER' : 'K.O.!';
    } else if (roundWinner === 2) {
      this.p2.roundsWon++;
      this.roundsLost++;
      this.p2.state = 'victory';
      this.p2.stateTimer = 0;
      this.p1.state = 'defeat';
      this.p1.stateTimer = 0;
      this.bannerText = timeout ? 'TIME OVER' : 'K.O.!';
      this.bannerSubtext = `${this.p2.config.name.toUpperCase()} WINS`;
    } else {
      this.bannerText = 'DRAW';
      this.bannerSubtext = 'DOUBLE K.O.';
    }

    if (timeout) {
      arcadeAudio.playKo();
      arcadeAnnouncer.announceTimeout();
    } else {
      // Dramatic slow-motion K.O. finish + camera punch-in on the fighters
      this.slowMoTimer = 1.05;
      this.targetCamZoom = 1.24;
      this.targetCamX = (this.p1.x + this.p2.x) * 0.5;
      this.targetCamY = Math.max(260, Math.min(this.p1.y, this.p2.y) - 110);
      arcadeAudio.playSlowMoKo();
      arcadeAnnouncer.announceKo(roundWinner === 1 && this.p1.hp >= this.p1.config.maxHp);
    }

    this.effects.screenFlash(0xffffff, 0.42, 0.22);
    this.effects.shake(0.022, 320);
    this.emitHud();
  }

  private startNextRound(): void {
    this.roundNumber++;
    this.timer = ROUND_TIME_SECONDS;
    this.phase = 'intro';
    this.phaseTimer = 0;
    this.slowMoTimer = 0;
    this.superFreezeTimer = 0;
    this.superBannerAlpha = 0;
    this.targetCamZoom = 1;
    this.targetCamX = GAME_WIDTH / 2;
    this.targetCamY = GAME_HEIGHT / 2;
    this.bannerText = `ROUND ${this.roundNumber}`;
    this.bannerSubtext = '';
    this.projectiles.clear();
    this.arenaProps = createArenaProps(this.stageConfig);
    this.propsRenderer?.clearDebris();
    this.ai.reset();
    resetFighterForRound(this.p1, 390, 1);
    resetFighterForRound(this.p2, 890, -1);
    arcadeAudio.playRoundStart();
    const isFinalRound =
      this.p1.roundsWon === this.launch.roundsToWin - 1 &&
      this.p2.roundsWon === this.launch.roundsToWin - 1;
    arcadeAnnouncer.announceRound(this.roundNumber, isFinalRound);
    this.emitHud();
  }

  private finishMatch(winner: 1 | 2): void {
    this.phase = 'match_over';
    this.phaseTimer = 0;
    this.winnerPlayer = winner;

    if (winner === 1) {
      arcadeAudio.playVictory();
    } else {
      arcadeAudio.playDefeat();
    }

    const arcadeCompleted =
      this.launch.mode === 'arcade' &&
      winner === 1 &&
      this.launch.arcadeStageIndex >= this.launch.arcadeTotalStages - 1;

    arcadeAnnouncer.announceWinner(
      winner === 1 ? this.p1.config.name : this.p2.config.name,
      arcadeCompleted,
    );

    const summary: MatchResultSummary = {
      mode: this.launch.mode,
      difficulty: this.launch.difficulty,
      won: winner === 1,
      winnerName: winner === 1 ? this.p1.config.name : this.p2.config.name,
      winnerId: winner === 1 ? this.p1.config.id : this.p2.config.id,
      p1Id: this.p1.config.id,
      p2Id: this.p2.config.id,
      score: Math.round(this.p1.score),
      roundsWon: this.p1.roundsWon,
      roundsLost: this.roundsLost,
      maxCombo: this.p1.maxCombo,
      perfectRounds: this.perfectRounds,
      survivalWins:
        this.launch.mode === 'survival'
          ? winner === 1
            ? this.launch.survivalWins + 1
            : this.launch.survivalWins
          : 0,
      arcadeCompleted,
      stageId: this.stageConfig.id,
      newHighScore: false,
      parries: this.p1Parries,
      guardCrushes: this.p1GuardCrushes,
      wallBounces: this.p1WallBounces,
      superFinishers: this.p1Supers,
      propsBroken: this.p1PropsBroken,
      airHits: this.p1AirHits,
    };

    if (this.launch.mode !== 'training' && this.launch.mode !== 'combo_trials') {
      this.replayRecorder.sample(0, this.roundNumber, this.timer, this.p1, this.p2, this.bannerText, true);
      this.lastSavedReplay = this.replayRecorder.buildSavedReplay(
        summary,
        this.stageConfig.id,
        this.p1.paletteVariant,
        this.p2.paletteVariant,
      );
    }

    this.emitHud();
    this.launch.onMatchEnd(summary);
  }

  public getLastReplay(): SavedReplay | null {
    return this.lastSavedReplay;
  }

  private breakArenaProp(
    prop: ArenaProp,
    attacker: FighterEntity,
    hazardVictim?: FighterEntity,
  ): void {
    prop.broken = true;
    prop.hp = 0;
    const dir = prop.id === 'left' ? 1 : -1;
    this.propsRenderer.spawnBreakBurst(prop, dir);
    arcadeAudio.playPropBreak();
    this.effects.spawnHitSparks(prop.x, prop.y - 44, 0xf97316, 20, false);
    this.effects.shake(0.014, 150);

    attacker.energy = Math.min(MAX_ENERGY, attacker.energy + 12);
    attacker.score += 300;
    if (attacker.player === 1) this.p1PropsBroken++;

    if (hazardVictim) {
      hazardVictim.hp = Math.max(1, hazardVictim.hp - CORNER_HAZARD_BONUS_DMG);
      hazardVictim.hitFlashTimer = 0.24;
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.09);
      this.effects.screenFlash(0xf97316, 0.28, 0.14);
      this.effects.spawnCallout(
        `HAZARD! -${CORNER_HAZARD_BONUS_DMG}`,
        prop.id === 'left' ? prop.x + 88 : prop.x - 88,
        prop.y - 118,
        '#fb923c',
        '34px',
      );
    } else {
      this.effects.spawnCallout(
        'BREAK! +12 SP',
        prop.id === 'left' ? prop.x + 76 : prop.x - 76,
        prop.y - 98,
        '#fde047',
        '24px',
      );
    }
  }

  public getP1RemainingHp(): number {
    return this.p1?.hp ?? 100;
  }

  private renderFrame(): void {
    const showTags = this.launch.mode === 'versus';
    this.p1Renderer.render(this.p1, this.stageConfig.shadowAlpha, showTags);
    this.p2Renderer.render(this.p2, this.stageConfig.shadowAlpha, showTags);

    this.hitboxGraphics.clear();
    if (this.launch.showHitboxes) {
      const h1 = getFighterHurtbox(this.p1);
      const h2 = getFighterHurtbox(this.p2);
      this.hitboxGraphics.lineStyle(2, 0x22c55e, 0.85);
      this.hitboxGraphics.strokeRect(h1.x, h1.y, h1.width, h1.height);
      this.hitboxGraphics.strokeRect(h2.x, h2.y, h2.width, h2.height);

      const a1 = getFighterHitbox(this.p1);
      const a2 = getFighterHitbox(this.p2);
      this.hitboxGraphics.fillStyle(0xef4444, 0.25);
      this.hitboxGraphics.lineStyle(2, 0xef4444, 0.95);
      if (a1) {
        this.hitboxGraphics.fillRect(a1.x, a1.y, a1.width, a1.height);
        this.hitboxGraphics.strokeRect(a1.x, a1.y, a1.width, a1.height);
      }
      if (a2) {
        this.hitboxGraphics.fillRect(a2.x, a2.y, a2.width, a2.height);
        this.hitboxGraphics.strokeRect(a2.x, a2.y, a2.width, a2.height);
      }
    }
  }

  private emitHud(): void {
    const snapshot: HudSnapshot = {
      mode: this.launch.mode,
      difficulty: this.getEffectiveDifficulty(),
      stageId: this.stageConfig.id,
      stageName: this.stageConfig.name,
      roundNumber: this.roundNumber,
      roundsToWin: this.launch.roundsToWin,
      timer: Math.ceil(this.timer),
      phase: this.phase,
      bannerText: this.bannerText,
      bannerSubtext: this.bannerSubtext,
      paused: this.paused,
      winnerPlayer: this.winnerPlayer,
      arcadeStageIndex: this.launch.arcadeStageIndex,
      arcadeTotalStages: this.launch.arcadeTotalStages,
      survivalWins: this.launch.survivalWins,
      p1: {
        id: this.p1.config.id,
        name: this.p1.config.name,
        hp: Math.ceil(this.p1.hp),
        maxHp: this.p1.config.maxHp,
        displayHp: Math.ceil(this.p1.displayHp),
        energy: Math.floor(this.p1.energy),
        maxEnergy: MAX_ENERGY,
        guard: Math.round(this.p1.guard),
        maxGuard: MAX_GUARD,
        score: Math.round(this.p1.score),
        roundsWon: this.p1.roundsWon,
        comboCount: this.p1.comboCount,
        comboDamage: this.p1.comboDamage,
        state: this.p1.state,
        isBlocking: this.p1.state === 'block',
        useAltPalette: this.p1.useAltPalette,
        paletteVariant: this.p1.paletteVariant,
        rageActive: this.p1.rageActive,
        superDashActive: this.p1.superDashTimer > 0,
      },
      p2: {
        id: this.p2.config.id,
        name: this.p2.config.name,
        hp: Math.ceil(this.p2.hp),
        maxHp: this.p2.config.maxHp,
        displayHp: Math.ceil(this.p2.displayHp),
        energy: Math.floor(this.p2.energy),
        maxEnergy: MAX_ENERGY,
        guard: Math.round(this.p2.guard),
        maxGuard: MAX_GUARD,
        score: Math.round(this.p2.score),
        roundsWon: this.p2.roundsWon,
        comboCount: this.p2.comboCount,
        comboDamage: this.p2.comboDamage,
        state: this.p2.state,
        isBlocking: this.p2.state === 'block',
        useAltPalette: this.p2.useAltPalette,
        paletteVariant: this.p2.paletteVariant,
        rageActive: this.p2.rageActive,
        superDashActive: this.p2.superDashTimer > 0,
      },
      training:
        this.launch.mode === 'training' || this.launch.mode === 'combo_trials'
          ? { ...this.trainingStats }
          : undefined,
      activeTrial: this.buildActiveTrialSnapshot(),
      versusBanter: this.phase === 'versus_intro' ? this.versusBanter : undefined,
    };
    this.launch.onHudUpdate(snapshot);
  }

  private buildActiveTrialSnapshot(): ActiveTrialSnapshot | undefined {
    if (this.launch.mode !== 'combo_trials' || this.fighterTrials.length === 0) {
      return undefined;
    }
    const trial = this.fighterTrials[this.activeTrialIndex];
    if (!trial) return undefined;
    return {
      id: trial.id,
      fighterId: trial.fighterId,
      title: trial.title,
      difficulty: trial.difficulty,
      steps: trial.steps.map((s, idx) => ({
        attack: s.attack,
        label: s.label,
        inputHint: s.inputHint,
        completed: idx < this.trialStepIndex || this.trialCleared,
      })),
      currentStepIndex: this.trialStepIndex,
      cleared: this.trialCleared,
      alreadySaved: this.savedTrialIds.has(trial.id),
      trialIndex: this.activeTrialIndex,
      totalForFighter: this.fighterTrials.length,
    };
  }
}
