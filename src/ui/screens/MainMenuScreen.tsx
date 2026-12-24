import { useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { TITLE_BACKDROP_PATH } from '../../data/stages/stages';
import type { GameMode } from '../../game/types';
import { ArcadeLogo } from '../components/ArcadeLogo';

interface MainMenuScreenProps {
  muted: boolean;
  arcadeVictories: number;
  bestSurvivalStreak: number;
  unlockedGalleryCount: number;
  savedReplaysCount: number;
  onToggleMute: () => void;
  onQuickPlay: () => void;
  onSelectMode: (mode: GameMode) => void;
  onOpenCharacters: () => void;
  onOpenGallery: () => void;
  onOpenReplays: () => void;
  onOpenSettings: () => void;
  onOpenJukebox: () => void;
  onOpenHighScores: () => void;
}

export function MainMenuScreen({
  muted,
  arcadeVictories,
  bestSurvivalStreak,
  unlockedGalleryCount,
  savedReplaysCount,
  onToggleMute,
  onQuickPlay,
  onSelectMode,
  onOpenCharacters,
  onOpenGallery,
  onOpenReplays,
  onOpenSettings,
  onOpenJukebox,
  onOpenHighScores,
}: MainMenuScreenProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onQuickPlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onQuickPlay]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0d0b10]">
      {/* Illustrated Key Art Backdrop */}
      <img
        src={TITLE_BACKDROP_PATH}
        alt="Golden canyon arena backdrop"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Measured contrast scrim keeping right side vibrant and left calm for title & menu */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0d0b10]/90 via-[#0d0b10]/58 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b10]/85 via-transparent to-[#0d0b10]/35" />

      {/* Quiet audio toggle top-right */}
      <div className="absolute right-5 top-5 z-20 flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenHighScores}
          className="text-xs font-semibold tracking-wider uppercase text-stone-200/90 hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
        >
          High Scores
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex h-10 w-10 items-center justify-center border border-stone-500/60 bg-[#0d0b10]/70 text-stone-100 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Main content anchored in the calm left negative space */}
      <div className="relative z-10 flex h-full flex-col justify-between px-6 py-8 sm:px-12 sm:py-10">
        <div className="my-auto max-w-[560px]">
          <ArcadeLogo className="w-full max-w-[490px] -ml-2" />

          {/* Primary Play CTA + clean secondary arcade mode buttons */}
          <div className="mt-6 flex flex-col gap-3 max-w-[340px]">
            <button
              type="button"
              onClick={onQuickPlay}
              className="font-display w-full bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 px-8 py-3.5 text-3xl font-extrabold italic tracking-wider text-stone-950 shadow-[0_6px_0_#78350f] hover:brightness-110 active:translate-y-0.5 active:shadow-[0_3px_0_#78350f] transition-all cursor-pointer whitespace-nowrap"
            >
              PLAY NOW
            </button>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onSelectMode('arcade')}
                className="font-display border border-stone-500/60 bg-[#141019]/85 px-4 py-2.5 text-xl font-bold italic tracking-wider text-stone-100 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                ARCADE
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('versus')}
                className="font-display border border-stone-500/60 bg-[#141019]/85 px-4 py-2.5 text-xl font-bold italic tracking-wider text-stone-100 hover:border-sky-400 hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                VERSUS 2P
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('training')}
                className="font-display border border-stone-500/60 bg-[#141019]/85 px-4 py-2.5 text-xl font-bold italic tracking-wider text-stone-100 hover:border-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                TRAINING
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('survival')}
                className="font-display border border-stone-500/60 bg-[#141019]/85 px-4 py-2.5 text-xl font-bold italic tracking-wider text-stone-100 hover:border-rose-400 hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                SURVIVAL
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('tournament')}
                className="font-display border border-amber-400/60 bg-[#1c1512]/90 px-3 py-2.5 text-lg font-bold italic tracking-wider text-amber-200 hover:border-amber-300 hover:bg-[#281e16] transition-colors cursor-pointer whitespace-nowrap"
              >
                TOURNAMENT
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('combo_trials')}
                className="font-display border border-cyan-400/60 bg-[#10181f]/90 px-3 py-2.5 text-lg font-bold italic tracking-wider text-cyan-200 hover:border-cyan-300 hover:bg-[#16232e] transition-colors cursor-pointer whitespace-nowrap"
              >
                COMBO TRIALS
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-sm font-semibold text-stone-300">
              <button
                type="button"
                onClick={onOpenCharacters}
                className="hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Characters
              </button>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <button
                type="button"
                onClick={onOpenGallery}
                className="hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Gallery ({unlockedGalleryCount}/8)
              </button>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <button
                type="button"
                onClick={onOpenReplays}
                className="hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Replays ({savedReplaysCount})
              </button>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <button
                type="button"
                onClick={onOpenJukebox}
                className="hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Jukebox
              </button>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <button
                type="button"
                onClick={onOpenSettings}
                className="hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Settings
              </button>
              {(arcadeVictories > 0 || bestSurvivalStreak > 0) && (
                <>
                  <span aria-hidden="true" className="text-stone-600">·</span>
                  <span className="font-mono-nums text-xs text-stone-400 whitespace-nowrap">
                    {arcadeVictories} Clears · {bestSurvivalStreak} Streak
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Single flat control-hint line at bottom */}
        <p className="text-xs tracking-wide text-stone-300/85">
          WASD Move · J Punch · K Kick · L Heavy · Shift Block · U Special · N Super Dash · Esc Pause
        </p>
      </div>
    </div>
  );
}
