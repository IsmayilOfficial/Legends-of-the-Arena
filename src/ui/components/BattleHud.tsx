import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Pause,
  Play,
  RotateCcw,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getFighterById } from '../../data/characters/roster';
import { EX_SPECIAL_COST } from '../../game/config/constants';
import type { HudSnapshot, TrainingStats } from '../../game/types';
import { FighterPortrait } from './FighterPortrait';
import { MoveListPanel } from './MoveListPanel';
import { VersusCardOverlay } from './VersusCardOverlay';

interface BattleHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onChangeDummyBehavior: (b: TrainingStats['dummyBehavior']) => void;
  onResetTraining: () => void;
  onToggleDummyRecord?: () => void;
  onToggleDummyPlayback?: () => void;
  onClearDummyRecording?: () => void;
  onSelectTrialOffset?: (offset: number) => void;
  onExitToTrials?: () => void;
  onSkipVersusIntro?: () => void;
}

export function BattleHud({
  hud,
  muted,
  onToggleMute,
  onPause,
  onChangeDummyBehavior,
  onResetTraining,
  onToggleDummyRecord,
  onToggleDummyPlayback,
  onClearDummyRecording,
  onSelectTrialOffset,
  onExitToTrials,
  onSkipVersusIntro,
}: BattleHudProps) {
  const [showMoves, setShowMoves] = useState(false);
  const p1Pct = Math.max(0, Math.min(100, (hud.p1.hp / hud.p1.maxHp) * 100));
  const p1TrailPct = Math.max(p1Pct, Math.min(100, (hud.p1.displayHp / hud.p1.maxHp) * 100));
  const p2Pct = Math.max(0, Math.min(100, (hud.p2.hp / hud.p2.maxHp) * 100));
  const p2TrailPct = Math.max(p2Pct, Math.min(100, (hud.p2.displayHp / hud.p2.maxHp) * 100));

  const p1EnergyPct = Math.max(0, Math.min(100, (hud.p1.energy / hud.p1.maxEnergy) * 100));
  const p2EnergyPct = Math.max(0, Math.min(100, (hud.p2.energy / hud.p2.maxEnergy) * 100));
  const p1GuardPct = Math.max(0, Math.min(100, (hud.p1.guard / hud.p1.maxGuard) * 100));
  const p2GuardPct = Math.max(0, Math.min(100, (hud.p2.guard / hud.p2.maxGuard) * 100));

  const p1Cfg = getFighterById(hud.p1.id);
  const p2Cfg = getFighterById(hud.p2.id);
  const p1SpecialReady = hud.p1.energy >= p1Cfg.specialCost;
  const p2SpecialReady = hud.p2.energy >= p2Cfg.specialCost;
  const p1ExReady = hud.p1.energy >= EX_SPECIAL_COST;
  const p2ExReady = hud.p2.energy >= EX_SPECIAL_COST;
  const p1SuperReady = hud.p1.energy >= hud.p1.maxEnergy;
  const p2SuperReady = hud.p2.energy >= hud.p2.maxEnergy;

  const isPractice = hud.mode === 'training' || hud.mode === 'combo_trials';
  const isTimerLow = !isPractice && hud.timer <= 10;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Top arcade status bars */}
      <div className="w-full px-3 pt-2.5 sm:px-6 sm:pt-4">
        <div className="mx-auto flex max-w-[1280px] items-start gap-2 sm:gap-4">
          {/* P1 Side */}
          <div className="flex flex-1 items-start gap-2 sm:gap-3">
            <div className="shrink-0 overflow-hidden border-2 border-amber-400/80 shadow-lg">
              <FighterPortrait
                fighterId={hud.p1.id}
                size={52}
                paletteVariant={hud.p1.paletteVariant}
                className="sm:h-16 sm:w-16"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2 pb-1">
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="font-display text-lg font-extrabold italic tracking-wide text-amber-100 sm:text-2xl truncate">
                    {hud.p1.name}
                  </span>
                  {hud.p1.rageActive && (
                    <span className="bg-red-600/95 px-1.5 py-0.5 font-mono-nums text-[10px] font-bold tracking-wider text-white animate-pulse">
                      RAGE
                    </span>
                  )}
                  <div className="flex items-center gap-1" aria-label={`P1 rounds won: ${hud.p1.roundsWon}`}>
                    {Array.from({ length: hud.roundsToWin }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`inline-block h-2.5 w-2.5 rotate-45 border border-stone-950 ${
                          idx < hud.p1.roundsWon ? 'bg-amber-400' : 'bg-stone-700/80'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <span className="font-mono-nums text-xs font-bold text-amber-200 sm:text-sm">
                  {hud.p1.score.toLocaleString()}
                </span>
              </div>

              {/* Health bar */}
              <div className="relative h-5 w-full overflow-hidden border-2 border-stone-950 bg-stone-950/90 shadow-md sm:h-7">
                <div
                  className="absolute inset-y-0 left-0 bg-red-500 transition-[width] duration-150"
                  style={{ width: `${p1TrailPct}%` }}
                />
                <div
                  className={`absolute inset-y-0 left-0 ${
                    p1Pct < 28
                      ? 'bg-gradient-to-r from-red-600 to-orange-500'
                      : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-lime-300'
                  }`}
                  style={{ width: `${p1Pct}%` }}
                />
                <span className="font-mono-nums absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-stone-950 sm:text-xs">
                  {hud.p1.hp}
                </span>
              </div>

              {/* Special Energy Bar */}
              <div className="mt-1 flex items-center gap-2">
                <div className="relative h-2.5 flex-1 overflow-hidden border border-stone-950 bg-stone-950/85 sm:h-3">
                  <div
                    className={`h-full ${
                      p1SuperReady
                        ? 'bg-gradient-to-r from-amber-400 via-yellow-200 to-orange-400'
                        : p1ExReady
                          ? 'bg-gradient-to-r from-sky-400 via-amber-300 to-yellow-200'
                          : p1SpecialReady
                            ? 'bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300'
                            : 'bg-sky-700'
                    }`}
                    style={{ width: `${p1EnergyPct}%` }}
                  />
                </div>
                <span
                  className={`font-display text-xs font-bold tracking-wider whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${
                    p1SuperReady
                      ? 'text-amber-300'
                      : p1ExReady
                        ? 'text-yellow-200'
                        : p1SpecialReady
                          ? 'text-cyan-300'
                          : 'text-stone-300'
                  }`}
                >
                  {p1SuperReady
                    ? 'SUPER MAX'
                    : p1ExReady
                      ? 'EX READY'
                      : p1SpecialReady
                        ? 'SP READY'
                        : 'SP'}
                </span>
              </div>
              {/* Compact Guard Gauge */}
              <div className="mt-0.5 flex items-center gap-2">
                <div className="relative h-1.5 flex-1 overflow-hidden border border-stone-950/90 bg-stone-950/80">
                  <div
                    className={`h-full transition-[width] duration-100 ${
                      p1GuardPct < 35
                        ? 'bg-gradient-to-r from-red-500 to-amber-400'
                        : 'bg-gradient-to-r from-emerald-500 to-teal-300'
                    }`}
                    style={{ width: `${p1GuardPct}%` }}
                  />
                </div>
                <span className="font-mono-nums text-[9px] font-bold tracking-wider text-stone-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                  GRD
                </span>
              </div>
            </div>
          </div>

          {/* Center Timer & Round */}
          <div className="flex shrink-0 flex-col items-center px-1 sm:px-3">
            <div className="border-2 border-amber-400/80 bg-[#120e17]/95 px-3 py-0.5 text-center shadow-lg sm:px-4 sm:py-1">
              <div
                className={`font-mono-nums text-2xl font-bold leading-none sm:text-4xl ${
                  isTimerLow ? 'text-red-400' : 'text-amber-200'
                }`}
              >
                {isPractice ? '∞' : String(hud.timer).padStart(2, '0')}
              </div>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-stone-200 sm:text-xs whitespace-nowrap">
              <span>{hud.mode === 'combo_trials' ? 'TRIAL' : `R${hud.roundNumber}`}</span>
              <span aria-hidden="true" className="text-stone-500">·</span>
              <span>
                {hud.mode === 'arcade'
                  ? `STAGE ${hud.arcadeStageIndex + 1}/${hud.arcadeTotalStages}`
                  : hud.mode === 'survival'
                    ? `WIN ${hud.survivalWins}`
                    : hud.mode === 'combo_trials' && hud.activeTrial
                      ? `${hud.activeTrial.trialIndex + 1}/${hud.activeTrial.totalForFighter}`
                      : hud.mode.toUpperCase()}
              </span>
            </div>
          </div>

          {/* P2 Side */}
          <div className="flex flex-1 flex-row-reverse items-start gap-2 sm:gap-3">
            <div className="shrink-0 overflow-hidden border-2 border-sky-400/80 shadow-lg">
              <FighterPortrait
                fighterId={hud.p2.id}
                size={52}
                flip
                altPalette={Boolean(hud.p2.useAltPalette)}
                paletteVariant={hud.p2.paletteVariant}
                className="sm:h-16 sm:w-16"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-row-reverse items-baseline justify-between gap-2 pb-1">
                <div className="flex flex-row-reverse items-baseline gap-2 min-w-0">
                  <span className="font-display text-lg font-extrabold italic tracking-wide text-sky-100 sm:text-2xl truncate">
                    {hud.p2.name}
                    {hud.p2.useAltPalette && (
                      <span className="ml-1.5 font-sans text-[10px] font-bold not-italic tracking-widest text-amber-300/90 align-middle">
                        ALT
                      </span>
                    )}
                  </span>
                  {hud.p2.rageActive && (
                    <span className="bg-red-600/95 px-1.5 py-0.5 font-mono-nums text-[10px] font-bold tracking-wider text-white animate-pulse">
                      RAGE
                    </span>
                  )}
                  <div className="flex items-center gap-1" aria-label={`P2 rounds won: ${hud.p2.roundsWon}`}>
                    {Array.from({ length: hud.roundsToWin }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`inline-block h-2.5 w-2.5 rotate-45 border border-stone-950 ${
                          idx < hud.p2.roundsWon ? 'bg-sky-400' : 'bg-stone-700/80'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <span className="font-mono-nums text-xs font-bold text-sky-200 sm:text-sm">
                  {hud.mode === 'versus' ? hud.p2.score.toLocaleString() : hud.difficulty.toUpperCase()}
                </span>
              </div>

              {/* Health bar (drains from left toward right edge) */}
              <div className="relative h-5 w-full overflow-hidden border-2 border-stone-950 bg-stone-950/90 shadow-md sm:h-7">
                <div
                  className="absolute inset-y-0 right-0 bg-red-500 transition-[width] duration-150"
                  style={{ width: `${p2TrailPct}%` }}
                />
                <div
                  className={`absolute inset-y-0 right-0 ${
                    p2Pct < 28
                      ? 'bg-gradient-to-l from-red-600 to-orange-500'
                      : 'bg-gradient-to-l from-amber-500 via-yellow-400 to-lime-300'
                  }`}
                  style={{ width: `${p2Pct}%` }}
                />
                <span className="font-mono-nums absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-stone-950 sm:text-xs">
                  {hud.p2.hp}
                </span>
              </div>

              {/* Special Energy Bar */}
              <div className="mt-1 flex flex-row-reverse items-center gap-2">
                <div className="relative h-2.5 flex-1 overflow-hidden border border-stone-950 bg-stone-950/85 sm:h-3">
                  <div
                    className={`ml-auto h-full ${
                      p2SuperReady
                        ? 'bg-gradient-to-l from-amber-400 via-yellow-200 to-orange-400'
                        : p2ExReady
                          ? 'bg-gradient-to-l from-sky-400 via-amber-300 to-yellow-200'
                          : p2SpecialReady
                            ? 'bg-gradient-to-l from-sky-400 via-cyan-300 to-amber-300'
                            : 'bg-sky-700'
                    }`}
                    style={{ width: `${p2EnergyPct}%` }}
                  />
                </div>
                <span
                  className={`font-display text-xs font-bold tracking-wider whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${
                    p2SuperReady
                      ? 'text-amber-300'
                      : p2ExReady
                        ? 'text-yellow-200'
                        : p2SpecialReady
                          ? 'text-cyan-300'
                          : 'text-stone-300'
                  }`}
                >
                  {p2SuperReady
                    ? 'SUPER MAX'
                    : p2ExReady
                      ? 'EX READY'
                      : p2SpecialReady
                        ? 'SP READY'
                        : 'SP'}
                </span>
              </div>
              {/* Compact Guard Gauge */}
              <div className="mt-0.5 flex flex-row-reverse items-center gap-2">
                <div className="relative h-1.5 flex-1 overflow-hidden border border-stone-950/90 bg-stone-950/80">
                  <div
                    className={`ml-auto h-full transition-[width] duration-100 ${
                      p2GuardPct < 35
                        ? 'bg-gradient-to-l from-red-500 to-amber-400'
                        : 'bg-gradient-to-l from-emerald-500 to-teal-300'
                    }`}
                    style={{ width: `${p2GuardPct}%` }}
                  />
                </div>
                <span className="font-mono-nums text-[9px] font-bold tracking-wider text-stone-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                  GRD
                </span>
              </div>
            </div>
          </div>

          {/* Utility controls */}
          <div className="pointer-events-auto flex shrink-0 flex-col gap-1">
            <button
              type="button"
              onClick={onPause}
              aria-label="Pause game"
              className="flex h-9 w-9 items-center justify-center border border-stone-600/80 bg-[#120e17]/90 text-stone-100 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
            >
              <Pause className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-9 w-9 items-center justify-center border border-stone-600/80 bg-[#120e17]/90 text-stone-100 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Active Combo Callouts */}
        <div className="mx-auto mt-3 flex max-w-[1280px] items-start justify-between px-1">
          <div>
            {hud.p1.comboCount >= 2 && (
              <div className="animate-banner-pop">
                <div className="font-display text-3xl font-extrabold italic leading-none text-amber-300 drop-shadow-[0_3px_0_#000] sm:text-5xl">
                  {hud.p1.comboCount} HIT
                </div>
                <div className="font-mono-nums text-xs font-bold text-white drop-shadow-[0_2px_0_#000]">
                  {hud.p1.comboDamage} DMG
                </div>
              </div>
            )}
          </div>
          <div>
            {hud.p2.comboCount >= 2 && (
              <div className="animate-banner-pop text-right">
                <div className="font-display text-3xl font-extrabold italic leading-none text-sky-300 drop-shadow-[0_3px_0_#000] sm:text-5xl">
                  {hud.p2.comboCount} HIT
                </div>
                <div className="font-mono-nums text-xs font-bold text-white drop-shadow-[0_2px_0_#000]">
                  {hud.p2.comboDamage} DMG
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Center Round / KO Banner */}
      {hud.bannerText && (
        <div className="flex flex-col items-center justify-center text-center">
          <div className="animate-banner-pop">
            <h2 className="font-display text-6xl font-extrabold italic tracking-wider text-amber-300 drop-shadow-[0_6px_0_#0d0b10] sm:text-8xl">
              {hud.bannerText}
            </h2>
            {hud.bannerSubtext && (
              <p className="font-display mt-1 text-2xl font-bold italic tracking-widest text-white drop-shadow-[0_3px_0_#0d0b10] sm:text-3xl">
                {hud.bannerSubtext}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Pre-fight Versus Card */}
      {hud.phase === 'versus_intro' && (
        <VersusCardOverlay hud={hud} onSkip={() => onSkipVersusIntro?.()} />
      )}

      {/* Training & Combo Trials Live Input History Ribbon */}
      {isPractice &&
        hud.training?.inputHistory &&
        hud.training.inputHistory.length > 0 && (
          <div className="pointer-events-none fixed left-3 top-28 z-10 flex w-28 flex-col gap-1 border border-stone-700/70 bg-[#0d0b10]/72 p-1.5 backdrop-blur-[1px] sm:left-6 sm:top-36">
            <div className="font-mono-nums text-[9px] font-bold uppercase tracking-[0.2em] text-stone-400">
              Inputs
            </div>
            {hud.training.inputHistory
              .slice()
              .reverse()
              .slice(0, 8)
              .map((entry) => (
                <div key={entry.id} className="flex flex-wrap items-center gap-0.5">
                  {entry.tokens.map((tok, i) => (
                    <span
                      key={i}
                      className={`inline-flex min-w-[20px] items-center justify-center border px-1 py-0.5 font-mono-nums text-[10px] font-bold leading-none ${
                        tok === 'MAX'
                          ? 'border-amber-300 bg-amber-400/90 text-stone-950'
                          : tok === 'SP'
                            ? 'border-cyan-300 bg-cyan-500/80 text-stone-950'
                            : tok === 'GRB'
                              ? 'border-purple-300 bg-purple-600/80 text-white'
                              : tok === 'BLK'
                                ? 'border-sky-300 bg-sky-600/80 text-white'
                                : tok === 'P' || tok === 'K' || tok === 'HK'
                                  ? 'border-rose-300/80 bg-rose-600/80 text-white'
                                  : 'border-stone-500/70 bg-stone-800/90 text-amber-100'
                      }`}
                    >
                      {tok}
                    </span>
                  ))}
                </div>
              ))}
          </div>
        )}

      {/* Guided Combo Trial Step Checklist Card */}
      {hud.mode === 'combo_trials' && hud.activeTrial && (
        <div
          className={`pointer-events-none fixed right-3 top-28 z-10 w-64 border p-2.5 backdrop-blur-[1px] sm:right-6 sm:top-36 ${
            hud.activeTrial.cleared
              ? 'border-emerald-400 bg-[#0d1a16]/90 shadow-[0_0_24px_rgba(52,211,153,0.35)]'
              : 'border-amber-400/75 bg-[#0d0b10]/85'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-nums text-[9px] font-bold uppercase tracking-[0.2em] text-amber-300">
              Trial {hud.activeTrial.trialIndex + 1}/{hud.activeTrial.totalForFighter} · {hud.activeTrial.difficulty}
            </span>
            {(hud.activeTrial.cleared || hud.activeTrial.alreadySaved) && (
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            )}
          </div>
          <div className="font-display text-lg font-bold italic leading-tight text-white">
            {hud.activeTrial.title}
          </div>
          <div className="mt-2 space-y-1">
            {hud.activeTrial.steps.map((step, idx) => {
              const isCurrent = !hud.activeTrial!.cleared && idx === hud.activeTrial!.currentStepIndex;
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between border px-2 py-1 text-[11px] ${
                    step.completed
                      ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-200'
                      : isCurrent
                        ? 'border-amber-400 bg-amber-400/18 text-white'
                        : 'border-stone-800 bg-stone-900/70 text-stone-400'
                  }`}
                >
                  <span className="truncate font-semibold">{step.label}</span>
                  <span className="font-mono-nums ml-2 font-bold text-amber-300">
                    {step.inputHint}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Training & Combo Trials Bottom Strip + Live Frame Data Meter */}
      {isPractice && hud.training ? (
        <div className="pointer-events-auto mx-auto mb-3 flex max-w-[1160px] flex-col items-center gap-1.5 px-2">
          {/* Training Live Frame Data Bar */}
          {hud.mode === 'training' && hud.training.frameData && (
            <div className="flex flex-wrap items-center justify-center gap-3 border border-stone-700/85 bg-[#0f0c14]/92 px-3.5 py-1.5 text-[11px] text-stone-200 shadow-lg">
              <span className="font-display text-sm font-bold italic text-amber-200">
                {hud.training.frameData.moveName}
              </span>
              {hud.training.frameData.counterHit && (
                <span className="bg-rose-500/90 px-1.5 py-0.5 font-mono-nums text-[9px] font-bold uppercase text-white">
                  CH
                </span>
              )}
              {hud.training.frameData.blocked && (
                <span className="bg-sky-600/80 px-1.5 py-0.5 font-mono-nums text-[9px] font-bold uppercase text-white">
                  BLK
                </span>
              )}

              {/* Segmented Startup / Active / Recovery Frame Timeline */}
              <div className="flex items-center gap-1.5">
                <div className="flex h-2 w-28 overflow-hidden border border-stone-800 bg-stone-900">
                  <div
                    className="h-full bg-cyan-400"
                    style={{
                      width: `${
                        (hud.training.frameData.startupFrames /
                          Math.max(
                            1,
                            hud.training.frameData.startupFrames +
                              hud.training.frameData.activeFrames +
                              hud.training.frameData.recoveryFrames,
                          )) *
                        100
                      }%`,
                    }}
                    title="Startup frames"
                  />
                  <div
                    className="h-full bg-amber-400"
                    style={{
                      width: `${
                        (hud.training.frameData.activeFrames /
                          Math.max(
                            1,
                            hud.training.frameData.startupFrames +
                              hud.training.frameData.activeFrames +
                              hud.training.frameData.recoveryFrames,
                          )) *
                        100
                      }%`,
                    }}
                    title="Active frames"
                  />
                  <div
                    className="h-full bg-stone-500"
                    style={{
                      width: `${
                        (hud.training.frameData.recoveryFrames /
                          Math.max(
                            1,
                            hud.training.frameData.startupFrames +
                              hud.training.frameData.activeFrames +
                              hud.training.frameData.recoveryFrames,
                          )) *
                        100
                      }%`,
                    }}
                    title="Recovery frames"
                  />
                </div>
                <span className="font-mono-nums text-[10px] text-stone-300">
                  <span className="text-cyan-300">{hud.training.frameData.startupFrames}f</span>
                  {' · '}
                  <span className="text-amber-300">{hud.training.frameData.activeFrames}f</span>
                  {' · '}
                  <span className="text-stone-400">{hud.training.frameData.recoveryFrames}f</span>
                </span>
              </div>

              <span
                className={`font-mono-nums border px-2 py-0.5 text-xs font-extrabold ${
                  hud.training.frameData.isKnockdown
                    ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                    : hud.training.frameData.advantageFrames > 0
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                      : hud.training.frameData.advantageFrames === 0
                        ? 'border-amber-300 bg-amber-500/15 text-amber-200'
                        : 'border-rose-400 bg-rose-500/20 text-rose-300'
                }`}
              >
                {hud.training.frameData.isKnockdown
                  ? 'KD'
                  : hud.training.frameData.advantageFrames > 0
                    ? `+${hud.training.frameData.advantageFrames}F`
                    : `${hud.training.frameData.advantageFrames}F`}
              </span>
            </div>
          )}

          {/* Main Training / Trials Control Strip */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 border border-stone-700/80 bg-[#120e17]/92 px-3.5 py-2 text-xs text-stone-200">
            <span className="font-mono-nums">
              Last: <strong className="text-amber-300">{hud.training.lastMoveName}</strong>{' '}
              ({hud.training.lastHitDamage} dmg)
            </span>
            <span className="text-stone-600">·</span>
            <span className="font-mono-nums">
              Combo: <strong className="text-cyan-300">{hud.training.comboHits}</strong> ({hud.training.comboTotalDamage} dmg)
            </span>
            <span className="text-stone-600">·</span>
            <div className="flex flex-wrap items-center justify-center gap-1">
              {hud.mode === 'combo_trials' ? (
                <>
                  <button
                    type="button"
                    onClick={() => onSelectTrialOffset?.(-1)}
                    className="flex items-center gap-0.5 bg-stone-800 px-2 py-1 text-[11px] font-semibold text-stone-200 hover:bg-stone-700 cursor-pointer"
                  >
                    <ChevronLeft className="h-3 w-3" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTrialOffset?.(1)}
                    className="flex items-center gap-0.5 bg-amber-400 px-2 py-1 text-[11px] font-bold text-stone-950 hover:bg-amber-300 cursor-pointer"
                  >
                    Next Trial
                    <ChevronRight className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={onExitToTrials}
                    className="ml-1 bg-stone-800 px-2 py-1 text-[11px] font-semibold text-stone-200 hover:bg-stone-700 cursor-pointer"
                  >
                    Trials
                  </button>
                </>
              ) : (
                <>
                  {(['stand', 'crouch', 'block', 'attack'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChangeDummyBehavior(mode)}
                      className={`px-2 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                        hud.training?.dummyBehavior === mode &&
                        hud.training?.dummyRecordingState === 'idle'
                          ? 'bg-amber-400 text-stone-950'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}

                  <span className="mx-1 text-stone-600">|</span>

                  {/* Dummy Record & Playback */}
                  <button
                    type="button"
                    onClick={onToggleDummyRecord}
                    title="Record dummy inputs (F2) — controls P2 during recording"
                    className={`flex items-center gap-1 px-2 py-1 text-[11px] font-bold uppercase tracking-wide transition-colors cursor-pointer ${
                      hud.training.dummyRecordingState === 'recording'
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'border border-red-500/60 bg-stone-900 text-red-300 hover:bg-red-500/20'
                    }`}
                  >
                    {hud.training.dummyRecordingState === 'recording' ? (
                      <>
                        <Square className="h-2.5 w-2.5 fill-current" />
                        Stop ({((hud.training.dummyRecordedFrames ?? 0) / 60).toFixed(1)}s)
                      </>
                    ) : (
                      <>
                        <Circle className="h-2.5 w-2.5 fill-current" />
                        Rec (F2)
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={(hud.training.dummyRecordedFrames ?? 0) === 0}
                    onClick={onToggleDummyPlayback}
                    title="Toggle dummy playback loop (F3)"
                    className={`flex items-center gap-1 px-2 py-1 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                      (hud.training.dummyRecordedFrames ?? 0) === 0
                        ? 'cursor-not-allowed bg-stone-900 text-stone-600'
                        : hud.training.dummyRecordingState === 'playing'
                          ? 'cursor-pointer bg-emerald-400 text-stone-950'
                          : 'cursor-pointer border border-emerald-500/60 bg-stone-900 text-emerald-300 hover:bg-emerald-500/20'
                    }`}
                  >
                    {hud.training.dummyRecordingState === 'playing' ? (
                      <>
                        <Pause className="h-3 w-3" />
                        Looping
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        Play (F3)
                      </>
                    )}
                  </button>

                  {(hud.training.dummyRecordedFrames ?? 0) > 0 && (
                    <button
                      type="button"
                      onClick={onClearDummyRecording}
                      title="Clear recorded dummy sequence"
                      className="flex items-center justify-center bg-stone-800 px-1.5 py-1 text-stone-300 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={onResetTraining}
                title="Reset fighter positions"
                className="ml-1 flex items-center gap-1 bg-stone-800 px-2 py-1 text-[11px] font-semibold text-stone-200 hover:bg-stone-700 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowMoves(true)}
                title="Open move list"
                className="flex items-center gap-1 border border-cyan-500/70 bg-stone-900 px-2 py-1 text-[11px] font-semibold text-cyan-200 hover:border-cyan-300 cursor-pointer"
              >
                <BookOpen className="h-3 w-3" />
                Moves
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-2" />
      )}

      {showMoves && (
        <MoveListPanel fighterId={hud.p1.id} onClose={() => setShowMoves(false)} />
      )}
    </div>
  );
}
