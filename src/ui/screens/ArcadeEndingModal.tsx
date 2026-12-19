import { Trophy } from 'lucide-react';
import { FIGHTER_ENDINGS } from '../../data/characters/endings';
import { getFighterById } from '../../data/characters/roster';
import type { FighterId } from '../../game/types';
import { FighterPortrait } from '../components/FighterPortrait';

interface ArcadeEndingModalProps {
  fighterId: FighterId;
  score: number;
  onContinue: () => void;
}

export function ArcadeEndingModal({
  fighterId,
  score,
  onContinue,
}: ArcadeEndingModalProps) {
  const fighter = getFighterById(fighterId);
  const ending = FIGHTER_ENDINGS[fighterId];

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#09070e]/92 px-4">
      <div className="w-full max-w-xl border-2 border-amber-400 bg-[#141019] p-6 text-center shadow-[0_0_50px_rgba(245,158,11,0.3)] sm:p-8">
        <div className="mx-auto mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-amber-300">
          <Trophy className="h-4 w-4" />
          Arcade Champion · Ending
        </div>

        <div className="mx-auto my-3 w-fit overflow-hidden border-2 border-amber-300 shadow-lg">
          <FighterPortrait fighterId={fighterId} size={96} />
        </div>

        <h2 className="font-display text-4xl font-extrabold italic tracking-wide text-amber-200 sm:text-5xl">
          {ending.epilogueTitle.toUpperCase()}
        </h2>
        <div className="mt-1 text-xs font-semibold uppercase tracking-widest text-stone-400">
          {fighter.name} — {fighter.title}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-stone-200 sm:text-base">
          {ending.story}
        </p>

        <blockquote className="mt-4 border-y border-stone-800 py-2.5 text-xs italic text-amber-200 sm:text-sm">
          “{ending.closingLine}”
        </blockquote>

        <div className="mt-4 font-mono-nums text-xs text-stone-400">
          Final Arcade Score:{' '}
          <strong className="text-amber-300">{score.toLocaleString()}</strong>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="font-display mt-5 bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 px-8 py-2.5 text-2xl font-extrabold italic tracking-wider text-stone-950 shadow-[0_4px_0_#78350f] hover:brightness-110 cursor-pointer"
        >
          CONTINUE
        </button>
      </div>
    </div>
  );
}
