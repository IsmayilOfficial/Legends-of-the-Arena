import { getFighterById } from '../../data/characters/roster';
import type { HudSnapshot } from '../../game/types';
import { FighterPortrait } from './FighterPortrait';

interface VersusCardOverlayProps {
  hud: HudSnapshot;
  onSkip: () => void;
}

export function VersusCardOverlay({ hud, onSkip }: VersusCardOverlayProps) {
  const p1 = getFighterById(hud.p1.id);
  const p2 = getFighterById(hud.p2.id);
  const banter = hud.versusBanter;

  return (
    <button
      type="button"
      onClick={onSkip}
      aria-label="Skip versus intro"
      className="pointer-events-auto fixed inset-0 z-30 flex cursor-pointer flex-col items-center justify-center bg-[#09070e]/88 px-4 py-6 text-left backdrop-blur-[2px]"
    >
      {/* Top Stage Header */}
      <div className="mb-4 text-center">
        <div className="font-mono-nums text-xs font-bold uppercase tracking-[0.35em] text-amber-300/90">
          {hud.mode === 'arcade'
            ? `Stage ${hud.arcadeStageIndex + 1} of ${hud.arcadeTotalStages}`
            : hud.mode === 'survival'
              ? `Survival Streak · ${hud.survivalWins}`
              : hud.mode === 'tournament'
                ? 'Tournament Bracket Bout'
                : 'Local Versus'}
        </div>
        <h2 className="font-display mt-0.5 text-2xl font-extrabold italic tracking-wider text-stone-100 sm:text-3xl">
          {hud.stageName.toUpperCase()}
        </h2>
      </div>

      {/* Split VS Card */}
      <div className="mx-auto grid w-full max-w-4xl grid-cols-[1fr_auto_1fr] items-stretch gap-2 sm:gap-5">
        {/* P1 Card */}
        <div className="relative flex flex-col items-center border-2 border-amber-400/85 bg-gradient-to-br from-[#231910]/95 via-[#161018]/95 to-[#0e0b12]/95 p-3 shadow-[0_0_32px_rgba(245,158,11,0.22)] sm:p-5">
          <div className="mb-2 w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300 sm:text-xs">
            <span>Player 1</span>
            <span>{p1.archetype}</span>
          </div>
          <div className="overflow-hidden border-2 border-amber-300/80 shadow-xl">
            <FighterPortrait
              fighterId={hud.p1.id}
              size={112}
              paletteVariant={hud.p1.paletteVariant}
              className="sm:h-36 sm:w-36"
            />
          </div>
          <div className="font-display mt-2.5 text-3xl font-extrabold italic leading-none text-amber-100 sm:text-5xl">
            {p1.name.toUpperCase()}
          </div>
          <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300/85">
            {p1.title}
          </div>
          {banter?.p1Line && (
            <p className="mt-3 w-full border-l-2 border-amber-400 bg-black/45 px-2.5 py-2 text-center text-xs italic leading-snug text-amber-100/95 sm:text-sm">
              “{banter.p1Line}”
            </p>
          )}
        </div>

        {/* Center VS Badge */}
        <div className="flex flex-col items-center justify-center px-1">
          <div className="font-display text-5xl font-extrabold italic leading-none text-amber-300 drop-shadow-[0_6px_0_#000] sm:text-7xl">
            VS
          </div>
        </div>

        {/* P2 Card */}
        <div className="relative flex flex-col items-center border-2 border-sky-400/85 bg-gradient-to-bl from-[#101c28]/95 via-[#13101a]/95 to-[#0e0b12]/95 p-3 shadow-[0_0_32px_rgba(56,189,248,0.22)] sm:p-5">
          <div className="mb-2 w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-sky-300 sm:text-xs">
            <span>{p2.archetype}</span>
            <span>
              {hud.mode === 'versus' ? 'Player 2' : 'CPU'}
              {hud.p2.useAltPalette ? ' · ALT' : ''}
            </span>
          </div>
          <div className="overflow-hidden border-2 border-sky-300/80 shadow-xl">
            <FighterPortrait
              fighterId={hud.p2.id}
              size={112}
              flip
              altPalette={Boolean(hud.p2.useAltPalette)}
              paletteVariant={hud.p2.paletteVariant}
              className="sm:h-36 sm:w-36"
            />
          </div>
          <div className="font-display mt-2.5 text-3xl font-extrabold italic leading-none text-sky-100 sm:text-5xl">
            {p2.name.toUpperCase()}
          </div>
          <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-sky-300/85">
            {p2.title}
          </div>
          {banter?.p2Line && (
            <p className="mt-3 w-full border-r-2 border-sky-400 bg-black/45 px-2.5 py-2 text-center text-xs italic leading-snug text-sky-100/95 sm:text-sm">
              “{banter.p2Line}”
            </p>
          )}
        </div>
      </div>

      {/* Skip cue */}
      <div className="mt-5 font-mono-nums text-[11px] uppercase tracking-[0.28em] text-stone-300/80">
        Click or press any attack to skip
      </div>
    </button>
  );
}
