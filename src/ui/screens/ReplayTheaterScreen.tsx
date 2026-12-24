import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Pause,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { getFighterById } from '../../data/characters/roster';
import { getStageById } from '../../data/stages/stages';
import { GAME_HEIGHT, GAME_WIDTH, MAX_ENERGY, MAX_GUARD } from '../../game/config/constants';
import {
  renderFighterPoseOnCanvas,
  type GalleryPoseId,
} from '../../game/characters/gallerySpriteRenderer';
import type {
  FighterId,
  FighterPoseState,
  PaletteVariant,
  ReplayFighterFrame,
  SavedReplay,
} from '../../game/types';

interface ReplayTheaterScreenProps {
  replays: SavedReplay[];
  onDeleteReplay: (id: string) => void;
  onBack: () => void;
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 2] as const;

function mapStateToGalleryPose(state: FighterPoseState): GalleryPoseId {
  switch (state) {
    case 'punch':
    case 'throw':
      return 'punch';
    case 'light_kick':
    case 'heavy_kick':
    case 'sweep':
      return 'heavy_kick';
    case 'uppercut':
      return 'uppercut';
    case 'special':
    case 'super':
      return 'special';
    case 'victory':
      return 'victory';
    default:
      return 'idle';
  }
}

function drawReplayFighter(
  ctx: CanvasRenderingContext2D,
  fighterId: FighterId,
  palette: PaletteVariant,
  fr: ReplayFighterFrame,
  groundY: number,
): void {
  const pose = mapStateToGalleryPose(fr.state);
  const angle = fr.facing === 1 ? 'three_quarter_right' : 'three_quarter_left';

  ctx.save();

  // Super Dash chase speed streak
  if (fr.superDashActive) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(fr.x - fr.facing * 24, fr.y - 95, 76, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fr.x - fr.facing * 120, fr.y - 122);
    ctx.lineTo(fr.x + fr.facing * 32, fr.y - 118);
    ctx.moveTo(fr.x - fr.facing * 110, fr.y - 78);
    ctx.lineTo(fr.x + fr.facing * 26, fr.y - 80);
    ctx.stroke();
    ctx.restore();
  }

  // Comeback Rage crimson aura
  if (fr.rageActive) {
    const pulse = 0.9 + Math.sin(fr.animTime * 18) * 0.12;
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(fr.x, fr.y - 94, 72 * pulse, 108 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(fr.x, fr.y - 94, 62 * pulse, 98 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Contact shadow projected on stage floor
  const airHeight = Math.max(0, groundY - fr.y);
  const shadowScale = Math.max(0.32, 1 - airHeight / 420);
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${(0.42 * shadowScale).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(fr.x, groundY + 4, 52 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Apply dynamic tilt for knockdown, defeat, hitstun, dash, crouch
  ctx.translate(fr.x, fr.y);
  if (fr.state === 'knockdown' || fr.state === 'defeat') {
    const isGrounded = Math.abs(fr.y - groundY) < 6;
    if (isGrounded) {
      ctx.translate(0, -24);
      ctx.rotate(-fr.facing * Math.PI * 0.44);
    } else {
      ctx.rotate(-fr.facing * 0.52);
    }
  } else if (fr.state === 'hitstun') {
    ctx.rotate(-fr.facing * 0.22);
  } else if (fr.state === 'dash_forward' || fr.state === 'run') {
    ctx.rotate(fr.facing * 0.16);
  } else if (fr.state === 'crouch') {
    ctx.scale(1.04, 0.76);
  }
  if (fr.hitFlash) {
    ctx.filter = 'brightness(1.85)';
  }

  renderFighterPoseOnCanvas(ctx, fighterId, {
    centerX: 0,
    groundY: 0,
    scale: 1,
    angle,
    pose,
    paletteVariant: palette,
    animTime: fr.animTime,
  });

  // Guard shield ellipse when blocking
  if (fr.state === 'block') {
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(fr.facing * 46, -110, 17, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function ReplayTheaterScreen({
  replays,
  onDeleteReplay,
  onBack,
}: ReplayTheaterScreenProps) {
  const [selectedId, setSelectedId] = useState<string | null>(replays[0]?.id ?? null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playCursorRef = useRef(0);

  const selected = useMemo(
    () => replays.find((r) => r.id === selectedId) ?? replays[0] ?? null,
    [replays, selectedId],
  );

  useEffect(() => {
    if (!selected && replays.length > 0) {
      setSelectedId(replays[0].id);
    }
  }, [selected, replays]);

  useEffect(() => {
    setFrameIndex(0);
    playCursorRef.current = 0;
    setPlaying(true);
  }, [selected?.id]);

  // Playback timer driving frame cursor at chosen slow-mo / fast-forward speed
  useEffect(() => {
    if (!selected || !playing) return;
    const total = selected.frames.length;
    if (total <= 1) return;

    playCursorRef.current = frameIndex;
    let lastTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      // Recorded at ~15 Hz (0.066s per sample)
      playCursorRef.current += (dt * speed) / 0.066;
      if (playCursorRef.current >= total - 1) {
        playCursorRef.current = total - 1;
        setFrameIndex(total - 1);
        setPlaying(false);
        return;
      }
      setFrameIndex(Math.floor(playCursorRef.current));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id, playing, speed]);

  // Keyboard shortcuts for Space play/pause & ArrowLeft/ArrowRight frame stepping
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setPlaying((p) => {
          if (!p && frameIndex >= selected.frames.length - 1) {
            setFrameIndex(0);
            playCursorRef.current = 0;
          }
          return !p;
        });
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setPlaying(false);
        setFrameIndex((i) => Math.max(0, i - 1));
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setPlaying(false);
        setFrameIndex((i) => Math.min(selected.frames.length - 1, i + 1));
      } else if (e.code === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, frameIndex, onBack]);

  const currentFrame = selected?.frames[Math.min(frameIndex, selected.frames.length - 1)] ?? null;
  const stage = selected ? getStageById(selected.stageId) : null;

  // Render fighters onto Canvas 2D whenever frame changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selected || !currentFrame || !stage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    drawReplayFighter(ctx, selected.p1Id, selected.p1Palette, currentFrame.p1, stage.groundY);
    drawReplayFighter(ctx, selected.p2Id, selected.p2Palette, currentFrame.p2, stage.groundY);
  }, [selected, currentFrame, stage]);

  const p1Cfg = selected ? getFighterById(selected.p1Id) : null;
  const p2Cfg = selected ? getFighterById(selected.p2Id) : null;
  const relTime = selected && currentFrame ? Math.max(0, currentFrame.t - selected.frames[0].t) : 0;

  return (
    <div className="flex h-screen w-screen flex-col bg-[#0d0b10] text-stone-100">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-stone-800 bg-[#120e17] px-5 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 border border-stone-600 bg-stone-900 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-stone-200 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold italic tracking-wide text-amber-300 leading-none">
              REPLAY THEATER
            </h1>
            <p className="text-[11px] uppercase tracking-wider text-stone-400">
              {replays.length}/6 Saved Matches · Slow-Mo Scrubber & Frame Step
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 font-mono-nums text-[11px] text-stone-400">
          <span>Space Play/Pause</span>
          <span>·</span>
          <span>← / → Step Frame</span>
        </div>
      </header>

      {!selected || !currentFrame || !stage || !p1Cfg || !p2Cfg ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <Film className="h-12 w-12 text-amber-400/70" />
          <h2 className="mt-4 font-display text-3xl font-extrabold italic text-stone-100">
            NO SAVED REPLAYS YET
          </h2>
          <p className="mt-2 max-w-md text-sm text-stone-400">
            Finish any Arcade, Versus, Survival, or Tournament match and click{' '}
            <strong className="text-amber-300">Save Replay</strong> on the result screen to review
            combos and air chases here in slow motion.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 font-display bg-amber-400 px-6 py-2.5 text-xl font-extrabold italic tracking-wider text-stone-950 hover:bg-amber-300 transition-colors cursor-pointer"
          >
            BACK TO MENU
          </button>
        </div>
      ) : (
        <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
          {/* Saved replay list sidebar */}
          <aside className="flex shrink-0 flex-row gap-2 overflow-x-auto border-b border-stone-800 bg-[#120e17] p-3 lg:w-72 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r">
            {replays.map((rep) => {
              const active = rep.id === selected.id;
              const repStage = getStageById(rep.stageId);
              return (
                <div
                  key={rep.id}
                  className={`flex min-w-[210px] items-start justify-between gap-2 border p-2.5 transition-colors lg:min-w-0 ${
                    active
                      ? 'border-amber-400 bg-amber-400/12'
                      : 'border-stone-800 bg-[#17121d] hover:border-stone-600'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(rep.id)}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="font-display text-lg font-bold italic leading-tight text-stone-100">
                      {rep.title}
                    </div>
                    <div className="mt-0.5 text-[11px] uppercase tracking-wider text-amber-300/90">
                      {rep.mode} · {repStage.name}
                    </div>
                    <div className="mt-1 font-mono-nums text-[10px] text-stone-400">
                      {rep.durationSec.toFixed(1)}s · Max {rep.maxCombo} Hit ·{' '}
                      {rep.roundsWon}-{rep.roundsLost}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReplay(rep.id)}
                    aria-label={`Delete replay ${rep.title}`}
                    className="p-1 text-stone-500 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </aside>

          {/* Main Theater Stage */}
          <main className="flex flex-1 min-h-0 flex-col bg-[#09070d]">
            <div className="relative flex flex-1 min-h-0 items-center justify-center overflow-hidden bg-black">
              <div className="relative aspect-video h-full max-h-full w-full max-w-full">
                <img
                  src={stage.imagePath}
                  alt={stage.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09080c]/65 via-transparent to-[#09080c]/45" />

                <canvas
                  ref={canvasRef}
                  width={GAME_WIDTH}
                  height={GAME_HEIGHT}
                  className="relative z-10 h-full w-full"
                />

                {/* Synced Compact Replay HUD */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start gap-3 px-4 pt-3 sm:px-6">
                  {/* P1 */}
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-base font-extrabold italic text-amber-200 sm:text-xl">
                        {p1Cfg.name}
                        {currentFrame.p1.rageActive && (
                          <span className="ml-2 bg-red-600/90 px-1.5 py-0.5 font-mono-nums text-[9px] font-bold not-italic tracking-wider text-white">
                            RAGE
                          </span>
                        )}
                      </span>
                      <span className="font-mono-nums text-xs text-stone-200">
                        {currentFrame.p1.hp} HP
                      </span>
                    </div>
                    <div className="h-3.5 w-full overflow-hidden border border-stone-950 bg-stone-950/85">
                      <div
                        className={`h-full ${
                          currentFrame.p1.rageActive
                            ? 'bg-gradient-to-r from-red-600 to-orange-500'
                            : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-lime-300'
                        }`}
                        style={{
                          width: `${Math.max(0, Math.min(100, (currentFrame.p1.hp / currentFrame.p1.maxHp) * 100))}%`,
                        }}
                      />
                    </div>
                    <div className="mt-1 flex gap-1.5">
                      <div className="h-1.5 flex-1 bg-stone-950/80">
                        <div
                          className="h-full bg-cyan-400"
                          style={{ width: `${(currentFrame.p1.energy / MAX_ENERGY) * 100}%` }}
                        />
                      </div>
                      <div className="h-1.5 w-1/3 bg-stone-950/80">
                        <div
                          className="h-full bg-emerald-400"
                          style={{ width: `${(currentFrame.p1.guard / MAX_GUARD) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Round / Timer */}
                  <div className="shrink-0 border border-amber-400/75 bg-[#120e17]/90 px-3 py-1 text-center">
                    <div className="font-mono-nums text-xl font-bold leading-none text-amber-200">
                      {String(currentFrame.timer).padStart(2, '0')}
                    </div>
                    <div className="font-mono-nums text-[9px] uppercase text-stone-400">
                      R{currentFrame.roundNumber}
                    </div>
                  </div>

                  {/* P2 */}
                  <div className="flex-1 text-right">
                    <div className="flex flex-row-reverse items-baseline justify-between">
                      <span className="font-display text-base font-extrabold italic text-sky-200 sm:text-xl">
                        {currentFrame.p2.rageActive && (
                          <span className="mr-2 bg-red-600/90 px-1.5 py-0.5 font-mono-nums text-[9px] font-bold not-italic tracking-wider text-white">
                            RAGE
                          </span>
                        )}
                        {p2Cfg.name}
                      </span>
                      <span className="font-mono-nums text-xs text-stone-200">
                        {currentFrame.p2.hp} HP
                      </span>
                    </div>
                    <div className="h-3.5 w-full overflow-hidden border border-stone-950 bg-stone-950/85">
                      <div
                        className={`ml-auto h-full ${
                          currentFrame.p2.rageActive
                            ? 'bg-gradient-to-l from-red-600 to-orange-500'
                            : 'bg-gradient-to-l from-amber-500 via-yellow-400 to-lime-300'
                        }`}
                        style={{
                          width: `${Math.max(0, Math.min(100, (currentFrame.p2.hp / currentFrame.p2.maxHp) * 100))}%`,
                        }}
                      />
                    </div>
                    <div className="mt-1 flex flex-row-reverse gap-1.5">
                      <div className="h-1.5 flex-1 bg-stone-950/80">
                        <div
                          className="ml-auto h-full bg-cyan-400"
                          style={{ width: `${(currentFrame.p2.energy / MAX_ENERGY) * 100}%` }}
                        />
                      </div>
                      <div className="h-1.5 w-1/3 bg-stone-950/80">
                        <div
                          className="ml-auto h-full bg-emerald-400"
                          style={{ width: `${(currentFrame.p2.guard / MAX_GUARD) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {currentFrame.bannerText && (
                  <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                    <div className="font-display text-6xl font-extrabold italic tracking-wider text-amber-300 drop-shadow-[0_6px_0_#0d0b10]">
                      {currentFrame.bannerText}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Transport & Slow-Mo Scrubber Controls */}
            <div className="border-t border-stone-800 bg-[#120e17] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="font-mono-nums w-12 text-xs text-amber-200">
                  {relTime.toFixed(1)}s
                </span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1, selected.frames.length - 1)}
                  value={frameIndex}
                  aria-label="Replay timeline scrubber"
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setPlaying(false);
                    setFrameIndex(next);
                    playCursorRef.current = next;
                  }}
                  className="h-2 flex-1 accent-amber-400 cursor-pointer"
                />
                <span className="font-mono-nums w-14 text-right text-xs text-stone-400">
                  {selected.durationSec.toFixed(1)}s
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setFrameIndex(0);
                      playCursorRef.current = 0;
                    }}
                    title="Jump to start"
                    className="flex h-8 w-8 items-center justify-center border border-stone-700 bg-stone-900 text-stone-200 hover:border-amber-400 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setFrameIndex((i) => Math.max(0, i - 1));
                    }}
                    title="Step back 1 frame"
                    className="flex h-8 w-8 items-center justify-center border border-stone-700 bg-stone-900 text-stone-200 hover:border-amber-400 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!playing && frameIndex >= selected.frames.length - 1) {
                        setFrameIndex(0);
                        playCursorRef.current = 0;
                      }
                      setPlaying((p) => !p);
                    }}
                    className="flex h-8 items-center gap-1.5 bg-amber-400 px-3.5 text-xs font-extrabold uppercase tracking-wider text-stone-950 hover:bg-amber-300 transition-colors cursor-pointer"
                  >
                    {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setFrameIndex((i) => Math.min(selected.frames.length - 1, i + 1));
                    }}
                    title="Step forward 1 frame"
                    className="flex h-8 w-8 items-center justify-center border border-stone-700 bg-stone-900 text-stone-200 hover:border-amber-400 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-mono-nums mr-1 text-[10px] uppercase tracking-wider text-stone-400">
                    Speed
                  </span>
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSpeed(opt)}
                      className={`font-mono-nums border px-2 py-1 text-xs font-bold transition-colors cursor-pointer ${
                        speed === opt
                          ? 'border-amber-400 bg-amber-400 text-stone-950'
                          : 'border-stone-700 bg-stone-900 text-stone-300 hover:border-stone-500'
                      }`}
                    >
                      {opt}×
                    </button>
                  ))}
                  <span className="font-mono-nums ml-2 text-[11px] text-stone-400">
                    F{frameIndex + 1}/{selected.frames.length}
                  </span>
                </div>
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
