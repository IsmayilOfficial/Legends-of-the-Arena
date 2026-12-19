import { ArrowLeft } from 'lucide-react';
import { FIGHTER_ROSTER, getFighterById } from '../../data/characters/roster';
import type { Difficulty, FighterId, GameMode } from '../../game/types';
import { FighterPortrait } from '../components/FighterPortrait';

interface CharacterSelectScreenProps {
  mode: GameMode;
  p1Id: FighterId;
  p2Id: FighterId;
  difficulty: Difficulty;
  onChangeP1: (id: FighterId) => void;
  onChangeP2: (id: FighterId) => void;
  onChangeDifficulty: (d: Difficulty) => void;
  onBack: () => void;
  onContinue: () => void;
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-12 text-stone-400 font-semibold">{label}</span>
      <div className="flex-1 h-2 bg-stone-800 overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${value * 10}%` }} />
      </div>
      <span className="font-mono-nums w-5 text-right text-stone-200">{value}</span>
    </div>
  );
}

export function CharacterSelectScreen({
  mode,
  p1Id,
  p2Id,
  difficulty,
  onChangeP1,
  onChangeP2,
  onChangeDifficulty,
  onBack,
  onContinue,
}: CharacterSelectScreenProps) {
  const p1 = getFighterById(p1Id);
  const p2 = getFighterById(p2Id);
  const showP2Picker = mode === 'versus' || mode === 'training';

  return (
    <div className="flex h-screen w-screen flex-col justify-between bg-[#0d0b10] px-4 py-4 sm:px-8 sm:py-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-stone-800 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-stone-300 hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="text-center">
          <h1 className="font-display text-3xl font-extrabold italic tracking-wider text-amber-300 sm:text-4xl">
            SELECT FIGHTER
          </h1>
          <div className="text-xs text-stone-400">
            {mode.toUpperCase()} MODE
            {mode !== 'versus' && (
              <>
                <span className="mx-2 text-stone-600">·</span>
                <span>{difficulty.toUpperCase()} AI</span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="font-display bg-amber-400 px-5 py-2 text-xl font-extrabold italic tracking-wider text-stone-950 hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap"
        >
          NEXT STAGE
        </button>
      </div>

      {/* Main Split: P1 Details | Roster Grid | P2 Details */}
      <div className="my-auto grid flex-1 items-center gap-4 py-4 lg:grid-cols-[260px_1fr_260px] lg:gap-6 min-h-0">
        {/* P1 Preview */}
        <div className="hidden lg:flex flex-col border border-amber-400/40 bg-[#15111a] p-4">
          <div className="text-xs font-bold tracking-wider text-amber-300 mb-2">PLAYER 1</div>
          <div className="mx-auto overflow-hidden border-2 border-amber-400/80">
            <FighterPortrait fighterId={p1.id} size={132} />
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold italic text-white leading-none">
            {p1.name}
          </div>
          <div className="text-xs text-amber-200/85 mt-0.5">{p1.title} · {p1.origin}</div>
          <p className="mt-2 text-xs leading-relaxed text-stone-300">{p1.bio}</p>
          <div className="mt-3 space-y-1.5 border-t border-stone-800 pt-3">
            <StatBar label="PWR" value={p1.stats.power} color="bg-orange-400" />
            <StatBar label="SPD" value={p1.stats.speed} color="bg-cyan-400" />
            <StatBar label="DEF" value={p1.stats.defense} color="bg-emerald-400" />
            <StatBar label="RNG" value={p1.stats.range} color="bg-amber-400" />
          </div>
          <div className="mt-3 text-xs text-stone-300">
            Special: <strong className="text-cyan-300">{p1.specialName}</strong>
          </div>
        </div>

        {/* Center 8-Fighter Grid */}
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="grid w-full max-w-[600px] grid-cols-4 gap-2.5 sm:gap-3">
            {FIGHTER_ROSTER.map((fighter) => {
              const isP1 = fighter.id === p1Id;
              const isP2 = showP2Picker && fighter.id === p2Id;
              return (
                <button
                  key={fighter.id}
                  type="button"
                  onClick={() => onChangeP1(fighter.id)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (showP2Picker) onChangeP2(fighter.id);
                  }}
                  className={`group relative flex flex-col items-center border-2 bg-[#17131d] p-1.5 transition-transform hover:-translate-y-0.5 cursor-pointer ${
                    isP1
                      ? 'border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                      : isP2
                        ? 'border-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.35)]'
                        : 'border-stone-700 hover:border-stone-400'
                  }`}
                >
                  <FighterPortrait fighterId={fighter.id} size={76} className="w-full h-auto" />
                  <span className="font-display mt-1 text-base font-extrabold italic tracking-wide text-stone-100 leading-tight sm:text-lg">
                    {fighter.name}
                  </span>
                  <span className="text-[10px] text-stone-400 truncate max-w-full">
                    {fighter.archetype}
                  </span>
                  {(isP1 || isP2) && (
                    <span
                      className={`absolute right-1 top-1 px-1 text-[10px] font-bold text-stone-950 ${
                        isP1 ? 'bg-amber-400' : 'bg-sky-400'
                      }`}
                    >
                      {isP1 && isP2 ? '1/2' : isP1 ? 'P1' : 'P2'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Mobile / Compact P2 Picker & Difficulty Selector */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            {mode !== 'versus' && (
              <div className="flex items-center gap-1 border border-stone-700 bg-[#15111a] p-1">
                {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onChangeDifficulty(d)}
                    className={`px-3 py-1 font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                      difficulty === d
                        ? 'bg-amber-400 text-stone-950'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}

            {showP2Picker && (
              <div className="flex items-center gap-2 text-stone-300">
                <span className="text-sky-300 font-semibold">Opponent:</span>
                <select
                  value={p2Id}
                  onChange={(e) => onChangeP2(e.target.value as FighterId)}
                  className="border border-stone-600 bg-[#15111a] px-2.5 py-1 text-stone-100 focus:border-sky-400 outline-none"
                >
                  {FIGHTER_ROSTER.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} — {f.archetype}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* P2 Preview */}
        <div className="hidden lg:flex flex-col border border-sky-400/40 bg-[#15111a] p-4">
          <div className="text-xs font-bold tracking-wider text-sky-300 mb-2">
            {mode === 'versus' ? 'PLAYER 2' : mode === 'arcade' ? 'LADDER OPPONENT' : 'OPPONENT'}
            {showP2Picker && p1Id === p2Id && (
              <span className="ml-2 text-amber-300">· ALT PALETTE</span>
            )}
          </div>
          <div className="mx-auto overflow-hidden border-2 border-sky-400/80">
            <FighterPortrait fighterId={p2.id} size={132} flip altPalette={p1Id === p2Id} />
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold italic text-white leading-none">
            {p2.name}
          </div>
          <div className="text-xs text-sky-200/85 mt-0.5">{p2.title} · {p2.origin}</div>
          <p className="mt-2 text-xs leading-relaxed text-stone-300">{p2.bio}</p>
          <div className="mt-3 space-y-1.5 border-t border-stone-800 pt-3">
            <StatBar label="PWR" value={p2.stats.power} color="bg-orange-400" />
            <StatBar label="SPD" value={p2.stats.speed} color="bg-cyan-400" />
            <StatBar label="DEF" value={p2.stats.defense} color="bg-emerald-400" />
            <StatBar label="RNG" value={p2.stats.range} color="bg-amber-400" />
          </div>
          <div className="mt-3 text-xs text-stone-300">
            Special: <strong className="text-cyan-300">{p2.specialName}</strong>
          </div>
        </div>
      </div>

      {/* Footer Matchup Summary */}
      <div className="flex items-center justify-between border-t border-stone-800 pt-3 text-xs text-stone-400">
        <span>
          Matchup: <strong className="text-amber-300">{p1.name}</strong> vs{' '}
          <strong className="text-sky-300">{mode === 'arcade' ? 'Arcade Ladder' : p2.name}</strong>
        </span>
        {showP2Picker && <span className="hidden sm:inline">Right-click any fighter card to assign P2</span>}
      </div>
    </div>
  );
}
