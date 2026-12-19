import { ArrowLeft, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/achievements';
import { getFighterById } from '../../data/characters/roster';
import type { SaveData } from '../../game/types';
import { FighterPortrait } from '../components/FighterPortrait';

interface HighScoresScreenProps {
  save: SaveData;
  onBack: () => void;
}

export function HighScoresScreen({ save, onBack }: HighScoresScreenProps) {
  return (
    <div className="flex h-screen w-screen flex-col bg-[#0d0b10] px-5 py-5 sm:px-10 sm:py-6 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between border-b border-stone-800 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-stone-300 hover:text-amber-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <h1 className="font-display text-3xl font-extrabold italic tracking-wider text-amber-300 sm:text-4xl">
          HIGH SCORES
        </h1>
        <div className="w-12" />
      </div>

      <div className="mx-auto mt-6 w-full max-w-3xl space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-center">
          <div className="border border-stone-800 bg-[#15111a] p-3">
            <div className="text-[11px] uppercase text-stone-400">Arcade Clears</div>
            <div className="font-mono-nums text-2xl font-bold text-amber-300">
              {save.arcadeVictories}
            </div>
          </div>
          <div className="border border-stone-800 bg-[#15111a] p-3">
            <div className="text-[11px] uppercase text-stone-400">Tournaments</div>
            <div className="font-mono-nums text-2xl font-bold text-yellow-200">
              {save.tournamentVictories}
            </div>
          </div>
          <div className="border border-stone-800 bg-[#15111a] p-3">
            <div className="text-[11px] uppercase text-stone-400">Total Wins</div>
            <div className="font-mono-nums text-2xl font-bold text-emerald-300">
              {save.totalWins}
            </div>
          </div>
          <div className="border border-stone-800 bg-[#15111a] p-3">
            <div className="text-[11px] uppercase text-stone-400">Total Losses</div>
            <div className="font-mono-nums text-2xl font-bold text-stone-300">
              {save.totalLosses}
            </div>
          </div>
          <div className="border border-stone-800 bg-[#15111a] p-3">
            <div className="text-[11px] uppercase text-stone-400">Best Survival</div>
            <div className="font-mono-nums text-2xl font-bold text-cyan-300">
              {save.bestSurvivalStreak}
            </div>
          </div>
        </div>

        <div className="border border-stone-800 bg-[#15111a]">
          {save.highScores.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-stone-400">
              No completed matches yet. Enter the arena to claim the top rank.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-800 text-xs uppercase text-stone-400">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Fighter</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody>
                {save.highScores.map((entry, idx) => {
                  const fighter = getFighterById(entry.fighterId);
                  return (
                    <tr
                      key={entry.id}
                      className="border-b border-stone-800/70 last:border-b-0"
                    >
                      <td className="font-mono-nums px-4 py-2.5 font-bold text-amber-300">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <FighterPortrait fighterId={entry.fighterId} size={30} />
                          <span className="font-display text-lg font-bold italic text-stone-100">
                            {fighter.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 uppercase text-xs text-stone-300">
                        {entry.mode}
                      </td>
                      <td className="px-4 py-2.5 uppercase text-xs text-stone-400">
                        {entry.difficulty}
                      </td>
                      <td className="font-mono-nums px-4 py-2.5 text-right font-bold text-amber-200">
                        {entry.score.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Unlockable Achievements Trophy Grid */}
        <section className="space-y-3 pb-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display flex items-center gap-2 text-2xl font-bold italic text-amber-300">
              <Trophy className="h-5 w-5" />
              ACHIEVEMENTS
            </h2>
            <span className="font-mono-nums text-xs text-stone-400">
              {save.unlockedAchievements.length} / {ACHIEVEMENTS.length} Unlocked
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = save.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`flex items-start gap-3 border p-3 ${
                    unlocked
                      ? ach.tier === 'gold'
                        ? 'border-amber-400/80 bg-amber-500/10'
                        : ach.tier === 'silver'
                          ? 'border-cyan-400/70 bg-cyan-500/10'
                          : 'border-orange-400/60 bg-orange-500/10'
                      : 'border-stone-800 bg-[#15111a]/60 opacity-55'
                  }`}
                >
                  <Trophy
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      unlocked
                        ? ach.tier === 'gold'
                          ? 'text-amber-300'
                          : ach.tier === 'silver'
                            ? 'text-cyan-300'
                            : 'text-orange-300'
                        : 'text-stone-600'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="font-display text-lg font-bold italic leading-tight text-stone-100">
                      {ach.title}
                    </div>
                    <div className="text-[11px] text-stone-400">{ach.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
