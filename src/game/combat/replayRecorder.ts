import { MAX_REPLAY_FRAMES, MAX_SAVED_REPLAYS, REPLAY_SAMPLE_INTERVAL } from '../config/constants';
import { getFighterById } from '../../data/characters/roster';
import type {
  MatchResultSummary,
  PaletteVariant,
  ReplayFighterFrame,
  ReplayFrame,
  SavedReplay,
  StageId,
} from '../types';
import type { FighterEntity } from './stateMachine';

function captureFighter(f: FighterEntity): ReplayFighterFrame {
  return {
    x: Math.round(f.x),
    y: Math.round(f.y),
    facing: f.facing,
    state: f.state,
    stateTimer: Number(f.stateTimer.toFixed(3)),
    animTime: Number(f.animTime.toFixed(3)),
    hp: Math.round(f.hp),
    maxHp: Math.round(f.config.maxHp),
    energy: Math.round(f.energy),
    guard: Math.round(f.guard),
    comboCount: f.comboCount,
    rageActive: f.rageActive,
    hitFlash: f.hitFlashTimer > 0.04,
    superDashActive: f.superDashTimer > 0,
  };
}

export class ReplayRecorder {
  private frames: ReplayFrame[] = [];
  private sampleAccum = 0;
  private elapsed = 0;

  public reset(): void {
    this.frames = [];
    this.sampleAccum = 0;
    this.elapsed = 0;
  }

  public sample(
    dt: number,
    roundNumber: number,
    timer: number,
    p1: FighterEntity,
    p2: FighterEntity,
    bannerText?: string,
    force = false,
  ): void {
    this.elapsed += dt;
    this.sampleAccum += dt;
    if (!force && this.sampleAccum < REPLAY_SAMPLE_INTERVAL) {
      return;
    }
    this.sampleAccum = 0;

    this.frames.push({
      t: Number(this.elapsed.toFixed(2)),
      roundNumber,
      timer: Math.round(timer),
      p1: captureFighter(p1),
      p2: captureFighter(p2),
      bannerText: bannerText || undefined,
    });

    if (this.frames.length > MAX_REPLAY_FRAMES) {
      this.frames.shift();
    }
  }

  public getFrameCount(): number {
    return this.frames.length;
  }

  public buildSavedReplay(
    summary: MatchResultSummary,
    stageId: StageId,
    p1Palette: PaletteVariant,
    p2Palette: PaletteVariant,
  ): SavedReplay | null {
    if (this.frames.length < 4) return null;
    const p1Name = getFighterById(summary.p1Id).name;
    const p2Name = getFighterById(summary.p2Id).name;
    const winnerPlayer: 1 | 2 | 'draw' =
      summary.winnerId === summary.p1Id
        ? 1
        : summary.winnerId === summary.p2Id
          ? 2
          : 'draw';
    const startT = this.frames[0].t;
    const endT = this.frames[this.frames.length - 1].t;
    return {
      id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: `${p1Name} vs ${p2Name}`,
      createdAtIso: new Date().toISOString(),
      mode: summary.mode,
      stageId,
      p1Id: summary.p1Id,
      p2Id: summary.p2Id,
      p1Palette,
      p2Palette,
      winnerPlayer,
      roundsWon: summary.roundsWon,
      roundsLost: summary.roundsLost,
      maxCombo: summary.maxCombo,
      durationSec: Math.max(1, Number((endT - startT).toFixed(1))),
      frames: this.frames.map((fr) => ({ ...fr })),
    };
  }
}

export function sanitizeSavedReplays(raw: unknown): SavedReplay[] {
  if (!Array.isArray(raw)) return [];
  const valid: SavedReplay[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Partial<SavedReplay>;
    if (
      typeof r.id !== 'string' ||
      typeof r.title !== 'string' ||
      typeof r.p1Id !== 'string' ||
      typeof r.p2Id !== 'string' ||
      typeof r.stageId !== 'string' ||
      !Array.isArray(r.frames) ||
      r.frames.length < 2
    ) {
      continue;
    }
    valid.push({
      id: r.id,
      title: r.title,
      createdAtIso: typeof r.createdAtIso === 'string' ? r.createdAtIso : new Date().toISOString(),
      mode: r.mode ?? 'versus',
      stageId: r.stageId,
      p1Id: r.p1Id,
      p2Id: r.p2Id,
      p1Palette: r.p1Palette ?? 'default',
      p2Palette: r.p2Palette ?? 'default',
      winnerPlayer: r.winnerPlayer === 1 || r.winnerPlayer === 2 ? r.winnerPlayer : 'draw',
      roundsWon: Number.isFinite(r.roundsWon) ? Number(r.roundsWon) : 0,
      roundsLost: Number.isFinite(r.roundsLost) ? Number(r.roundsLost) : 0,
      maxCombo: Number.isFinite(r.maxCombo) ? Number(r.maxCombo) : 0,
      durationSec: Number.isFinite(r.durationSec) ? Number(r.durationSec) : 1,
      frames: r.frames.slice(0, MAX_REPLAY_FRAMES),
    });
    if (valid.length >= MAX_SAVED_REPLAYS) break;
  }
  return valid;
}
