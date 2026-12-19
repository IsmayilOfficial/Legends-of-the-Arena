import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Download,
  FlipHorizontal2,
  Grid,
  Lock,
  Palette,
  Pause,
  Play,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { FIGHTER_ENDINGS } from '../../data/characters/endings';
import { FIGHTER_LORE } from '../../data/characters/lore';
import { FIGHTER_QUOTES } from '../../data/characters/quotes';
import {
  FIGHTER_ROSTER,
  getCustomPaletteMeta,
  getFighterById,
  getFighterPalette,
} from '../../data/characters/roster';
import { arcadeAudio } from '../../game/audio/audioEngine';
import {
  type GalleryPoseId,
  renderFighterPoseOnCanvas,
  renderTurnaroundSpriteSheet,
} from '../../game/characters/gallerySpriteRenderer';
import type { FighterId, PaletteVariant, SaveData } from '../../game/types';
import { FighterPortrait } from '../components/FighterPortrait';

type GalleryTab = 'turnaround' | 'victory_pose' | 'lore';

interface GalleryScreenProps {
  save: SaveData;
  onBack: () => void;
}

const POSE_OPTIONS: { id: GalleryPoseId; label: string }[] = [
  { id: 'victory', label: 'Victory Pose' },
  { id: 'idle', label: 'Idle Stance' },
  { id: 'punch', label: 'Lead Punch' },
  { id: 'heavy_kick', label: 'Heavy Kick' },
  { id: 'uppercut', label: 'Uppercut' },
  { id: 'special', label: 'Special Art' },
];

export function GalleryScreen({ save, onBack }: GalleryScreenProps) {
  const [selectedId, setSelectedId] = useState<FighterId>(save.selectedP1);
  const [activeTab, setActiveTab] = useState<GalleryTab>('turnaround');
  const [paletteVariant, setPaletteVariant] = useState<PaletteVariant>('default');
  const [showGrid, setShowGrid] = useState(true);

  // Victory Pose Animation state
  const [poseId, setPoseId] = useState<GalleryPoseId>('victory');
  const [playingAnim, setPlayingAnim] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);

  const sheetCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const poseCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const unlockedSet = new Set<FighterId>(save.unlockedGallery ?? ['kairo']);
  const unlockedCustomSet = new Set<FighterId>(save.unlockedCustomPalettes ?? []);

  const fighter = getFighterById(selectedId);
  const lore = FIGHTER_LORE[selectedId];
  const ending = FIGHTER_ENDINGS[selectedId];
  const quotes = FIGHTER_QUOTES[selectedId];
  const isUnlocked = unlockedSet.has(selectedId);
  const isCustomUnlocked = unlockedCustomSet.has(selectedId);
  const effectivePalette: PaletteVariant =
    paletteVariant === 'custom' && !isCustomUnlocked ? 'default' : paletteVariant;
  const activeColors = getFighterPalette(selectedId, effectivePalette);
  const customMeta = getCustomPaletteMeta(selectedId);

  // Render turnaround sprite sheet whenever inputs change
  useEffect(() => {
    if (!isUnlocked || activeTab !== 'turnaround' || !sheetCanvasRef.current) return;
    renderTurnaroundSpriteSheet(
      sheetCanvasRef.current,
      selectedId,
      effectivePalette,
      showGrid,
    );
  }, [isUnlocked, activeTab, selectedId, effectivePalette, showGrid]);

  // Animated 60 FPS Victory Pose & Action Stage
  useEffect(() => {
    if (!isUnlocked || activeTab !== 'victory_pose' || !poseCanvasRef.current) return;
    const canvas = poseCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animTime = 0.35;
    let lastTs = performance.now();
    let rafId = 0;

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (playingAnim && !prefersReducedMotion) {
        animTime += dt * (slowMo ? 0.45 : 1);
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Spotlight backdrop matching fighter aura
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 24, w * 0.5, h * 0.48, 290);
      grad.addColorStop(0, `${activeColors.primaryDark}cc`);
      grad.addColorStop(0.58, '#141019');
      grad.addColorStop(1, '#09070d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Perspective stage floor
      const groundY = h - 68;
      ctx.fillStyle = '#0c0910';
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = activeColors.accent;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, groundY);
      ctx.lineTo(w - 40, groundY);
      ctx.stroke();
      ctx.globalAlpha = 1;

      renderFighterPoseOnCanvas(ctx, selectedId, {
        centerX: w * 0.5,
        groundY,
        scale: 1.32,
        angle: facingLeft ? 'three_quarter_left' : 'three_quarter_right',
        pose: poseId,
        paletteVariant: effectivePalette,
        animTime,
      });

      if (playingAnim && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(lastTs);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    isUnlocked,
    activeTab,
    selectedId,
    poseId,
    playingAnim,
    slowMo,
    facingLeft,
    effectivePalette,
    activeColors,
  ]);

  const handleDownloadSheet = () => {
    if (!sheetCanvasRef.current) return;
    arcadeAudio.playMenuConfirm();
    const link = document.createElement('a');
    link.download = `${selectedId}_${effectivePalette}_turnaround_sheet.png`;
    link.href = sheetCanvasRef.current.toDataURL('image/png');
    link.click();
  };

  const paletteChoices: { id: PaletteVariant; label: string; color: string; locked: boolean }[] = [
    {
      id: 'default',
      label: 'Classic',
      color: getFighterPalette(selectedId, 'default').primary,
      locked: false,
    },
    {
      id: 'alt',
      label: 'Rival Alt',
      color: getFighterPalette(selectedId, 'alt').primary,
      locked: false,
    },
    {
      id: 'custom',
      label: customMeta.name.split(' ')[0],
      color: customMeta.palette.primary,
      locked: !isCustomUnlocked,
    },
  ];

  return (
    <div className="flex h-screen w-screen flex-col bg-[#0d0b10] px-4 py-4 sm:px-8 sm:py-6 overflow-y-auto">
      {/* Header */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-b border-stone-800 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-stone-300 hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <h1 className="font-display text-3xl font-extrabold italic tracking-wider text-amber-300 sm:text-4xl">
          FIGHTER GALLERY
        </h1>

        <div className="font-mono-nums text-xs font-semibold text-stone-300 whitespace-nowrap shrink-0">
          {unlockedSet.size} / {FIGHTER_ROSTER.length} Unlocked
        </div>
      </div>

      {/* Main Split: Fighter Roster List | Exhibit Viewer */}
      <div className="mx-auto mt-5 grid w-full max-w-6xl flex-1 gap-5 lg:grid-cols-[290px_1fr] items-start pb-6">
        {/* Roster Index */}
        <aside className="border border-stone-800 bg-[#15111a] p-3">
          <div className="mb-2.5 flex items-center justify-between border-b border-stone-800 pb-2 text-xs font-semibold text-stone-400">
            <span>Roster Dossiers</span>
            <span className="font-mono-nums text-amber-300">{unlockedSet.size}/8</span>
          </div>

          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {FIGHTER_ROSTER.map((item) => {
              const itemUnlocked = unlockedSet.has(item.id);
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    arcadeAudio.playMenuClick();
                    setSelectedId(item.id);
                    if (!unlockedCustomSet.has(item.id) && paletteVariant === 'custom') {
                      setPaletteVariant('default');
                    }
                  }}
                  className={`flex items-center justify-between gap-2.5 border p-2 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-amber-400 bg-amber-400/12'
                      : 'border-stone-800 bg-[#100d15] hover:border-stone-600'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={itemUnlocked ? '' : 'opacity-40 grayscale'}>
                      <FighterPortrait
                        fighterId={item.id}
                        size={42}
                        paletteVariant={isSelected ? effectivePalette : 'default'}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-lg font-bold italic leading-tight text-stone-100 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-stone-400 truncate">
                        {itemUnlocked ? item.archetype : 'Locked Dossier'}
                      </div>
                    </div>
                  </div>
                  {!itemUnlocked && (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-stone-500" aria-label="Locked" />
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Exhibit Stage */}
        <section className="border border-stone-800 bg-[#15111a] p-5">
          {!isUnlocked ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="relative mb-4 border-2 border-stone-700 p-1 opacity-45 grayscale">
                <FighterPortrait fighterId={fighter.id} size={112} />
                <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                  <Lock className="h-8 w-8 text-amber-300" />
                </div>
              </div>
              <h2 className="font-display text-3xl font-extrabold italic text-stone-100">
                {fighter.name} — {fighter.title}
              </h2>
              <p className="mt-1 text-xs text-stone-400">
                {fighter.origin} · {fighter.archetype}
              </p>
              <div className="mt-5 max-w-md border border-stone-700 bg-[#100d15] p-4">
                <div className="text-xs font-semibold text-amber-300">How to Unlock</div>
                <p className="mt-1 text-sm text-stone-200">{lore.unlockHint}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Top Fighter Identity & Palette Strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-800 pb-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="border border-amber-400/70 shrink-0">
                    <FighterPortrait
                      fighterId={fighter.id}
                      size={64}
                      paletteVariant={effectivePalette}
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-3xl font-extrabold italic leading-none text-white">
                      {fighter.name}
                    </h2>
                    <div className="mt-1 text-xs text-stone-300">
                      <span>{lore.fullName}</span>
                      <span aria-hidden="true" className="mx-1.5 text-stone-600">·</span>
                      <span className="text-amber-300">{fighter.title}</span>
                      <span aria-hidden="true" className="mx-1.5 text-stone-600">·</span>
                      <span>{fighter.origin}</span>
                    </div>
                  </div>
                </div>

                {/* Colorway Switcher */}
                <div className="flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5 text-amber-300 mr-1" />
                  {paletteChoices.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={opt.locked}
                      onClick={() => {
                        arcadeAudio.playMenuClick();
                        setPaletteVariant(opt.id);
                      }}
                      title={
                        opt.locked
                          ? `Win a match or clear all 3 Combo Trials as ${fighter.name} to unlock ${customMeta.name}`
                          : opt.label
                      }
                      className={`flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        opt.locked
                          ? 'border-stone-800 bg-stone-900/50 text-stone-600 cursor-not-allowed'
                          : effectivePalette === opt.id
                            ? 'border-amber-400 bg-amber-400/15 text-amber-200 cursor-pointer'
                            : 'border-stone-700 bg-stone-900 text-stone-300 hover:border-stone-500 cursor-pointer'
                      }`}
                    >
                      <span
                        className="inline-block h-2.5 w-2.5 border border-black"
                        style={{ backgroundColor: opt.color }}
                      />
                      <span>{opt.label}</span>
                      {opt.locked && <Lock className="h-3 w-3" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Section Navigation Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-stone-800 pb-3">
                <button
                  type="button"
                  onClick={() => {
                    arcadeAudio.playMenuClick();
                    setActiveTab('turnaround');
                  }}
                  className={`flex items-center gap-2 border px-4 py-2 text-xs font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'turnaround'
                      ? 'border-amber-400 bg-amber-400 text-stone-950'
                      : 'border-stone-700 bg-[#100d15] text-stone-200 hover:border-stone-500'
                  }`}
                >
                  <Grid className="h-3.5 w-3.5" />
                  Turnaround Sheet
                </button>
                <button
                  type="button"
                  onClick={() => {
                    arcadeAudio.playMenuClick();
                    setActiveTab('victory_pose');
                  }}
                  className={`flex items-center gap-2 border px-4 py-2 text-xs font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'victory_pose'
                      ? 'border-amber-400 bg-amber-400 text-stone-950'
                      : 'border-stone-700 bg-[#100d15] text-stone-200 hover:border-stone-500'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Victory Pose
                </button>
                <button
                  type="button"
                  onClick={() => {
                    arcadeAudio.playMenuClick();
                    setActiveTab('lore');
                  }}
                  className={`flex items-center gap-2 border px-4 py-2 text-xs font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'lore'
                      ? 'border-amber-400 bg-amber-400 text-stone-950'
                      : 'border-stone-700 bg-[#100d15] text-stone-200 hover:border-stone-500'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Lore & Bio
                </button>
              </div>

              {/* TAB 1: Turnaround Sprite Sheet */}
              {activeTab === 'turnaround' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-stone-300">
                      4-angle orthographic turnaround and 6 combat animation keyframes rendered from{' '}
                      <strong className="text-amber-300">{fighter.name}</strong>’s live rig.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          arcadeAudio.playMenuClick();
                          setShowGrid((prev) => !prev);
                        }}
                        className={`flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          showGrid
                            ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                            : 'border-stone-700 bg-stone-900 text-stone-300 hover:border-stone-500'
                        }`}
                      >
                        <Grid className="h-3.5 w-3.5" />
                        Blueprint Grid
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadSheet}
                        className="flex items-center gap-1.5 border border-stone-600 bg-stone-900 px-3 py-1.5 text-xs font-semibold text-stone-100 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Save PNG
                      </button>
                    </div>
                  </div>

                  <div className="overflow-hidden border border-stone-700 bg-[#0e0b13]">
                    <canvas
                      ref={sheetCanvasRef}
                      width={920}
                      height={470}
                      className="block w-full h-auto"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: Animated Victory Pose Showcase */}
              {activeTab === 'victory_pose' && (
                <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
                  <div className="space-y-3">
                    <div className="overflow-hidden border border-stone-700 bg-[#09070d]">
                      <canvas
                        ref={poseCanvasRef}
                        width={640}
                        height={360}
                        className="block w-full h-auto"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            arcadeAudio.playMenuClick();
                            setPlayingAnim((p) => !p);
                          }}
                          className="flex items-center gap-1.5 bg-amber-400 px-4 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {playingAnim ? (
                            <>
                              <Pause className="h-3.5 w-3.5 fill-current" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5 fill-current" />
                              Play
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            arcadeAudio.playMenuClick();
                            setSlowMo((s) => !s);
                          }}
                          className={`border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            slowMo
                              ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                              : 'border-stone-700 bg-stone-900 text-stone-300 hover:border-stone-500'
                          }`}
                        >
                          {slowMo ? '0.5x Speed' : '1.0x Speed'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            arcadeAudio.playMenuClick();
                            setFacingLeft((f) => !f);
                          }}
                          className="flex items-center gap-1.5 border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs font-semibold text-stone-300 hover:border-amber-400 hover:text-amber-300 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <FlipHorizontal2 className="h-3.5 w-3.5" />
                          Flip
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          arcadeAudio.unlock();
                          arcadeAudio.playVictory();
                        }}
                        className="flex items-center gap-1.5 border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:border-amber-400 hover:text-amber-300 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                        Victory Fanfare
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 border border-stone-800 bg-[#100d15] p-4">
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs font-semibold text-amber-300">
                          Signature Victory Pose
                        </div>
                        <h3 className="font-display text-2xl font-extrabold italic text-white">
                          {lore.victoryPoseName}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-stone-300">
                          {lore.victoryPoseNote}
                        </p>
                      </div>

                      <div className="border-t border-stone-800 pt-3">
                        <div className="mb-2 text-xs font-semibold text-stone-400">
                          Inspect Pose Frame
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {POSE_OPTIONS.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                arcadeAudio.playMenuClick();
                                setPoseId(p.id);
                              }}
                              className={`border px-2.5 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                poseId === p.id
                                  ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                                  : 'border-stone-800 bg-stone-900/70 text-stone-300 hover:border-stone-600'
                              }`}
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <blockquote className="border-t border-stone-800 pt-3 text-xs italic leading-relaxed text-amber-200">
                      “{quotes.general[0]}”
                    </blockquote>
                  </div>
                </div>
              )}

              {/* TAB 3: Lore & Bio Dossier */}
              {activeTab === 'lore' && (
                <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-display text-2xl font-bold italic text-amber-300">
                        Character Biography
                      </h3>
                      <div className="mt-2 space-y-2.5 text-sm leading-relaxed text-stone-200">
                        {lore.backstory.map((para, idx) => (
                          <p key={idx}>{para}</p>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-stone-800 pt-4">
                      <h4 className="font-display text-xl font-bold italic text-cyan-300">
                        Signature Techniques
                      </h4>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2 text-xs">
                        <div className="border border-stone-800 bg-[#100d15] p-3">
                          <div className="text-stone-400">Special Attack</div>
                          <div className="mt-0.5 text-sm font-bold text-cyan-200">
                            {fighter.specialName}
                          </div>
                        </div>
                        <div className="border border-stone-800 bg-[#100d15] p-3">
                          <div className="text-stone-400">Super Finisher (100 SP)</div>
                          <div className="mt-0.5 text-sm font-bold text-amber-200">
                            {fighter.superName}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Arcade Epilogue */}
                    <div className="border-t border-stone-800 pt-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-display flex items-center gap-2 text-xl font-bold italic text-amber-300">
                          <Trophy className="h-4 w-4" />
                          Arcade Champion Epilogue
                        </h4>
                        {save.arcadeVictories < 1 && (
                          <span className="text-xs text-stone-400">Clear Arcade to reveal</span>
                        )}
                      </div>
                      {save.arcadeVictories >= 1 ? (
                        <div className="mt-2 border border-amber-400/35 bg-[#100d15] p-3.5 text-xs leading-relaxed text-stone-200">
                          <div className="font-display text-lg font-bold italic text-amber-200">
                            {ending.epilogueTitle}
                          </div>
                          <p className="mt-1">{ending.story}</p>
                          <p className="mt-2 italic text-amber-300">“{ending.closingLine}”</p>
                        </div>
                      ) : (
                        <div className="mt-2 border border-stone-800 bg-[#100d15] p-3.5 text-xs text-stone-400">
                          Defeat the final boss in Arcade Mode to unlock {fighter.name}’s championship epilogue.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Profile Spec Sheet */}
                  <div className="space-y-4 border border-stone-800 bg-[#100d15] p-4">
                    <h3 className="font-display text-xl font-bold italic text-stone-100 border-b border-stone-800 pb-2">
                      Fighter Profile
                    </h3>
                    <dl className="space-y-2 text-xs">
                      <div className="flex justify-between gap-2 border-b border-stone-800/70 pb-1.5">
                        <dt className="text-stone-400">Style</dt>
                        <dd className="text-right font-medium text-stone-100">
                          {lore.fightingStyle}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-stone-800/70 pb-1.5">
                        <dt className="text-stone-400">Affiliation</dt>
                        <dd className="text-right font-medium text-stone-100">
                          {lore.affiliation}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-stone-800/70 pb-1.5">
                        <dt className="text-stone-400">Home Stage</dt>
                        <dd className="text-right font-medium text-amber-200">
                          {lore.homeStageName}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-stone-800/70 pb-1.5">
                        <dt className="text-stone-400">Height / Weight</dt>
                        <dd className="font-mono-nums text-right font-medium text-stone-100">
                          {lore.height} · {lore.weight}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-stone-800/70 pb-1.5">
                        <dt className="text-stone-400">Max Vitality</dt>
                        <dd className="font-mono-nums text-right font-medium text-emerald-300">
                          {fighter.maxHp} HP
                        </dd>
                      </div>
                      <div className="pt-1">
                        <dt className="text-stone-400">Likes</dt>
                        <dd className="mt-0.5 text-stone-200">{lore.likes}</dd>
                      </div>
                      <div className="pt-1">
                        <dt className="text-stone-400">Dislikes</dt>
                        <dd className="mt-0.5 text-stone-200">{lore.dislikes}</dd>
                      </div>
                    </dl>

                    <div className="border-t border-stone-800 pt-3">
                      <div className="mb-2 text-xs font-semibold text-stone-400">
                        Known Rivals
                      </div>
                      <div className="space-y-2 text-xs">
                        {Object.entries(quotes.rivals).map(([rivalId, line]) => {
                          const rival = getFighterById(rivalId as FighterId);
                          return (
                            <div key={rivalId} className="border-b border-stone-800/60 pb-1.5 last:border-b-0">
                              <span className="font-semibold text-amber-300">{rival.name}: </span>
                              <span className="italic text-stone-300">“{line}”</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
