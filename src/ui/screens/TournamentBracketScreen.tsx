import { ArrowLeft, Trophy } from 'lucide-react';
import { getFighterById } from '../../data/characters/roster';
import {
  getNextPlayerMatch,
  type TournamentBracket,
  type TournamentMatch,
} from '../../game/tournament/bracket';
import { FighterPortrait } from '../components/FighterPortrait';

interface TournamentBracketScreenProps {
  bracket: TournamentBracket;
  onStartNextMatch: () => void;
  onRestartTournament: () => void;
  onExit: () => void;
}

function MatchCard({
  match,
  playerId,
  isNext,
}: {
  match: TournamentMatch;
  playerId: string;
  isNext: boolean;
}) {
  const renderSlot = (id: TournamentMatch['p1']) => {
    if (!id) {
      return (
        <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-stone-500">
          <div className="h-6 w-6 border border-stone-800 bg-stone-900/60" />
          <span>TBD</span>
        </div>
      );
    }
    const fighter = getFighterById(id);
    const isWinner = match.winner === id;
    const isLoser = match.winner !== null && match.winner !== id;
    const isPlayer = id === playerId;
    return (
      <div
        className={`flex items-center justify-between gap-2 px-2 py-1.5 text-xs ${
          isWinner
            ? 'bg-amber-400/15 text-amber-200'
            : isLoser
              ? 'text-stone-500 line-through opacity-70'
              : 'text-stone-100'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <FighterPortrait fighterId={id} size={24} />
          <span className="font-display text-sm font-bold italic truncate">
            {fighter.name}
          </span>
        </div>
        {isPlayer && (
          <span className="font-mono-nums text-[9px] font-bold text-amber-300">YOU</span>
        )}
      </div>
    );
  };

  return (
    <div
      className={`border bg-[#15111a] ${
        isNext
          ? 'border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)]'
          : 'border-stone-800'
      }`}
    >
      <div className="divide-y divide-stone-800/80">
        {renderSlot(match.p1)}
        {renderSlot(match.p2)}
      </div>
    </div>
  );
}

export function TournamentBracketScreen({
  bracket,
  onStartNextMatch,
  onRestartTournament,
  onExit,
}: TournamentBracketScreenProps) {
  const nextMatch = getNextPlayerMatch(bracket);
  const playerWonTournament = bracket.champion === bracket.playerId;

  return (
    <div className="flex h-screen w-screen flex-col bg-[#0d0b10] px-4 py-4 sm:px-8 sm:py-6 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-stone-800 pb-3">
        <button
          type="button"
          onClick={onExit}
          className="flex items-center gap-2 text-sm font-semibold text-stone-300 hover:text-amber-300 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Menu
        </button>
        <h1 className="font-display text-3xl font-extrabold italic tracking-wider text-amber-300 sm:text-4xl">
          TOURNAMENT BRACKET
        </h1>
        <div className="w-16" />
      </div>

      {/* Bracket Grid */}
      <div className="mx-auto my-auto grid w-full max-w-5xl gap-6 py-6 md:grid-cols-[1fr_1fr_1fr]">
        {/* Quarterfinals */}
        <div className="space-y-3">
          <h2 className="font-mono-nums text-xs font-bold uppercase tracking-[0.2em] text-stone-400">
            Quarterfinals
          </h2>
          {bracket.quarters.map((m) => (
            <MatchCard
              key={m.id}
              match={m}
              playerId={bracket.playerId}
              isNext={nextMatch?.id === m.id}
            />
          ))}
        </div>

        {/* Semifinals */}
        <div className="flex flex-col justify-around gap-4">
          <h2 className="font-mono-nums text-xs font-bold uppercase tracking-[0.2em] text-stone-400 md:-mb-6">
            Semifinals
          </h2>
          {bracket.semis.map((m) => (
            <MatchCard
              key={m.id}
              match={m}
              playerId={bracket.playerId}
              isNext={nextMatch?.id === m.id}
            />
          ))}
        </div>

        {/* Final & Champion */}
        <div className="flex flex-col justify-center gap-4">
          <h2 className="font-mono-nums text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Grand Final
          </h2>
          <MatchCard
            match={bracket.final}
            playerId={bracket.playerId}
            isNext={nextMatch?.id === bracket.final.id}
          />

          {bracket.champion && (
            <div
              className={`mt-2 border-2 p-4 text-center ${
                playerWonTournament
                  ? 'border-amber-400 bg-amber-500/12'
                  : 'border-stone-700 bg-[#15111a]'
              }`}
            >
              <Trophy
                className={`mx-auto h-7 w-7 ${
                  playerWonTournament ? 'text-amber-300' : 'text-stone-400'
                }`}
              />
              <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-stone-400">
                {playerWonTournament ? 'Tournament Champion!' : 'Eliminated'}
              </div>
              <div className="font-display text-3xl font-extrabold italic text-amber-200">
                {getFighterById(bracket.champion).name.toUpperCase()}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-center gap-3 border-t border-stone-800 pt-4">
        {nextMatch ? (
          <button
            type="button"
            onClick={onStartNextMatch}
            className="font-display bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 px-8 py-3 text-2xl font-extrabold italic tracking-wider text-stone-950 shadow-[0_5px_0_#78350f] hover:brightness-110 cursor-pointer"
          >
            {nextMatch.round === 'final'
              ? 'FIGHT GRAND FINAL'
              : nextMatch.round === 'semi'
                ? 'FIGHT SEMIFINAL'
                : 'FIGHT QUARTERFINAL'}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onRestartTournament}
              className="font-display bg-amber-400 px-7 py-2.5 text-xl font-extrabold italic tracking-wider text-stone-950 hover:brightness-110 cursor-pointer"
            >
              NEW TOURNAMENT
            </button>
            <button
              type="button"
              onClick={onExit}
              className="font-display border border-stone-600 bg-stone-900 px-7 py-2.5 text-xl font-bold italic tracking-wider text-stone-200 hover:border-amber-400 cursor-pointer"
            >
              MAIN MENU
            </button>
          </>
        )}
      </div>
    </div>
  );
}
