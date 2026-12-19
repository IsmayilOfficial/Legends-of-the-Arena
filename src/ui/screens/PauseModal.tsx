import { useState } from 'react';
import type { FighterId } from '../../game/types';
import { MoveListPanel } from '../components/MoveListPanel';

interface PauseModalProps {
  fighterId: FighterId;
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onQuitToMenu: () => void;
}

export function PauseModal({
  fighterId,
  onResume,
  onRestart,
  onOpenSettings,
  onQuitToMenu,
}: PauseModalProps) {
  const [showMoves, setShowMoves] = useState(false);

  if (showMoves) {
    return <MoveListPanel fighterId={fighterId} onClose={() => setShowMoves(false)} />;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-sm border-2 border-amber-400/80 bg-[#141019] p-6 text-center shadow-2xl">
        <h2 className="font-display text-5xl font-extrabold italic tracking-wider text-amber-300">
          PAUSED
        </h2>
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="font-display bg-amber-400 px-6 py-2.5 text-2xl font-extrabold italic tracking-wider text-stone-950 hover:bg-amber-300 transition-colors cursor-pointer"
          >
            RESUME
          </button>
          <button
            type="button"
            onClick={() => setShowMoves(true)}
            className="font-display border border-cyan-500/70 bg-stone-900 px-6 py-2.5 text-xl font-bold italic tracking-wider text-cyan-200 hover:border-cyan-300 transition-colors cursor-pointer"
          >
            MOVE LIST
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="font-display border border-stone-600 bg-stone-900 px-6 py-2.5 text-xl font-bold italic tracking-wider text-stone-100 hover:border-amber-400 transition-colors cursor-pointer"
          >
            RESTART MATCH
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="font-display border border-stone-600 bg-stone-900 px-6 py-2.5 text-xl font-bold italic tracking-wider text-stone-100 hover:border-amber-400 transition-colors cursor-pointer"
          >
            SETTINGS
          </button>
          <button
            type="button"
            onClick={onQuitToMenu}
            className="font-display border border-stone-700 bg-transparent px-6 py-2 text-lg font-bold italic tracking-wider text-stone-400 hover:border-red-400 hover:text-red-300 transition-colors cursor-pointer"
          >
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
