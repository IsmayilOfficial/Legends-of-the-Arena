import { getFighterById } from '../../data/characters/roster';
import { getVictoryQuote } from '../../data/characters/quotes';
import type { MatchResultSummary } from '../../game/types';
import { FighterPortrait } from '../components/FighterPortrait';

interface ResultModalProps {
  summary: MatchResultSummary;
  hasNextArcadeStage: boolean;
  canSaveReplay?: boolean;
  replaySaved?: boolean;
  onSaveReplay?: () => void;
  onContinueNext: () => void;
  onRematch: () => void;
  onChangeFighter: () => void;
  onReturnMenu: () => void;
}

export function ResultModal({
  summary,
  hasNextArcadeStage,
  canSaveReplay = false,
  replaySaved = false,
  onSaveReplay,
  onContinueNext,
  onRematch,
  onChangeFighter,
  onReturnMenu,
}: ResultModalProps) {
  const winnerCfg = getFighterById(summary.winnerId);
  const loserId = summary.winnerId === summary.p1Id ? summary.p2Id : summary.p1Id;
  const victoryQuote = getVictoryQuote(summary.winnerId, loserId);
  const heading = summary.arcadeCompleted
    ? 'CHAMPION!'
    : summary.mode === 'versus'
      ? `${winnerCfg.name.toUpperCase()} WINS`
      : summary.won
        ? 'VICTORY'
        : 'DEFEAT';

  const canAdvanceSurvival = summary.mode === 'survival' && summary.won;
  const isTournament = summary.mode === 'tournament';
  const showNextButton = hasNextArcadeStage || canAdvanceSurvival || isTournament;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/76 px-4">
      <div className="w-full max-w-md border-2 border-amber-400/85 bg-[#141019] p-6 text-center shadow-2xl">
        <h2
          className={`font-display text-5xl font-extrabold italic tracking-wider ${
            summary.won || summary.mode === 'versus' ? 'text-amber-300' : 'text-red-400'
          }`}
        >
          {heading}
        </h2>
        <p className="mt-1 text-xs uppercase tracking-wider text-stone-400">
          {summary.mode} · {summary.difficulty}
          {summary.newHighScore ? ' · New High Score' : ''}
        </p>

        <div className="mx-auto mt-4 w-fit overflow-hidden border-2 border-amber-400/80">
          <FighterPortrait fighterId={summary.winnerId} size={96} />
        </div>
        <div className="mt-2 font-display text-2xl font-bold italic text-white">
          {winnerCfg.name} — {winnerCfg.title}
        </div>
        <blockquote className="mt-2 border-l-2 border-amber-400/80 bg-[#1b1522] px-3 py-2 text-xs italic leading-relaxed text-amber-100/90">
          “{victoryQuote}”
        </blockquote>

        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-stone-800 py-3 text-center">
          <div>
            <div className="text-[11px] uppercase text-stone-400">Score</div>
            <div className="font-mono-nums text-lg font-bold text-amber-200">
              {summary.score.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase text-stone-400">Max Combo</div>
            <div className="font-mono-nums text-lg font-bold text-cyan-300">
              {summary.maxCombo} Hit
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase text-stone-400">
              {summary.mode === 'survival' ? 'Streak' : 'Rounds'}
            </div>
            <div className="font-mono-nums text-lg font-bold text-stone-100">
              {summary.mode === 'survival'
                ? `${summary.survivalWins}`
                : `${summary.roundsWon}-${summary.roundsLost}`}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          {showNextButton ? (
            <button
              type="button"
              onClick={onContinueNext}
              className="font-display bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2.5 text-2xl font-extrabold italic tracking-wider text-stone-950 hover:brightness-110 transition-all cursor-pointer"
            >
              {isTournament
                ? 'VIEW BRACKET'
                : canAdvanceSurvival
                  ? 'NEXT CHALLENGER'
                  : 'NEXT STAGE'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onRematch}
              className="font-display bg-amber-400 px-6 py-2.5 text-2xl font-extrabold italic tracking-wider text-stone-950 hover:bg-amber-300 transition-colors cursor-pointer"
            >
              PLAY AGAIN
            </button>
          )}
          {canSaveReplay && onSaveReplay && (
            <button
              type="button"
              disabled={replaySaved}
              onClick={onSaveReplay}
              className={`font-display border px-4 py-1.5 text-base font-bold italic tracking-wider transition-colors ${
                replaySaved
                  ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-300 cursor-default'
                  : 'border-cyan-400/70 bg-[#10181f] text-cyan-200 hover:border-cyan-300 cursor-pointer'
              }`}
            >
              {replaySaved ? 'REPLAY SAVED' : 'SAVE REPLAY'}
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onChangeFighter}
              className="font-display border border-stone-600 bg-stone-900 px-4 py-2 text-lg font-bold italic text-stone-200 hover:border-amber-400 transition-colors cursor-pointer"
            >
              FIGHTERS
            </button>
            <button
              type="button"
              onClick={onReturnMenu}
              className="font-display border border-stone-600 bg-stone-900 px-4 py-2 text-lg font-bold italic text-stone-200 hover:border-amber-400 transition-colors cursor-pointer"
            >
              MAIN MENU
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
