import { ArrowLeft, CheckCircle2, Play, Sparkles } from 'lucide-react';
import { COMBO_TRIALS, getTrialsForFighter } from '../../data/comboTrials';
import { FIGHTER_ROSTER, getFighterById } from '../../data/characters/roster';
import type { FighterId } from '../../game/types';
import { FighterPortrait } from '../components/FighterPortrait';

interface ComboTrialsScreenProps {
  selectedFighterId: FighterId;
  completedTrials: string[];
  onSelectFighter: (id: FighterId) => void;
  onStartTrial: (fighterId: FighterId, trialId: string) => void;
  onBack: () => void;
}

export function ComboTrialsScreen({
  selectedFighterId,
  completedTrials,
  onSelectFighter,
  onStartTrial,
  onBack,
}: ComboTrialsScreenProps) {
  const completedSet = new Set(completedTrials);
  const fighter = getFighterById(selectedFighterId);
  const trials = getTrialsForFighter(selectedFighterId);
  const totalCleared = COMBO_TRIALS.filter((t) => completedSet.has(t.id)).length;

  return (
    <div className="flex h-screen w-screen flex-col bg-[#0d0b10] px-4 py-4 sm:px-8 sm:py-6 overflow-y-auto">
      {/* Header */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-stone-800 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-stone-300 hover:text-amber-300 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Menu
        </button>
        <div className="text-center">
          <h1 className="font-display text-3xl font-extrabold italic tracking-wider text-amber-300 sm:text-4xl leading-none">
            COMBO TRIALS
          </h1>
          <div className="font-mono-nums mt-0.5 text-[11px] font-bold tracking-widest text-emerald-300">
            {totalCleared} / {COMBO_TRIALS.length} CLEARED
          </div>
        </div>
        <div className="w-16" />
      </div>

      {/* Main Content */}
      <div className="mx-auto my-auto grid w-full max-w-5xl gap-6 py-5 md:grid-cols-[260px_1fr]">
        {/* Fighter Selector */}
        <div className="space-y-2 border border-stone-800 bg-[#15111a] p-3">
          <div className="font-mono-nums px-1 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
            Select Fighter
          </div>
          <div className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
            {FIGHTER_ROSTER.map((f) => {
              const fTrials = getTrialsForFighter(f.id);
              const fDone = fTrials.filter((t) => completedSet.has(t.id)).length;
              const active = f.id === selectedFighterId;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onSelectFighter(f.id)}
                  className={`flex items-center justify-between gap-2 border px-2 py-1.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                      : 'border-stone-800 bg-stone-900/60 text-stone-200 hover:border-stone-600'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FighterPortrait fighterId={f.id} size={28} />
                    <span className="font-display text-base font-bold italic truncate">
                      {f.name}
                    </span>
                  </div>
                  <span
                    className={`font-mono-nums text-[10px] font-bold ${
                      fDone === fTrials.length ? 'text-emerald-300' : 'text-stone-400'
                    }`}
                  >
                    {fDone}/{fTrials.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Fighter Trials */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 border border-stone-800 bg-[#15111a] p-4">
            <div className="overflow-hidden border-2 border-amber-400/80">
              <FighterPortrait fighterId={fighter.id} size={64} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-3xl font-extrabold italic leading-none text-white">
                {fighter.name.toUpperCase()}
              </h2>
              <p className="mt-1 text-xs text-stone-400">
                {fighter.title} · Special: <strong className="text-cyan-300">{fighter.specialName}</strong> · EX: <strong className="text-amber-300">→ + U (50 SP)</strong>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {trials.map((trial, idx) => {
              const cleared = completedSet.has(trial.id);
              const badgeColor =
                trial.difficulty === 'easy'
                  ? 'text-emerald-300 border-emerald-500/50 bg-emerald-500/10'
                  : trial.difficulty === 'medium'
                    ? 'text-amber-300 border-amber-500/50 bg-amber-500/10'
                    : 'text-rose-300 border-rose-500/50 bg-rose-500/10';
              return (
                <div
                  key={trial.id}
                  className={`flex flex-wrap items-center justify-between gap-4 border p-4 transition-colors ${
                    cleared
                      ? 'border-emerald-500/60 bg-[#121a18]'
                      : 'border-stone-800 bg-[#15111a]'
                  }`}
                >
                  <div className="min-w-[220px] flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-nums text-xs font-bold text-stone-400">
                        TRIAL {idx + 1}
                      </span>
                      <span className={`border px-1.5 py-0.5 font-mono-nums text-[9px] font-bold uppercase ${badgeColor}`}>
                        {trial.difficulty}
                      </span>
                      {cleared && (
                        <span className="inline-flex items-center gap-1 font-mono-nums text-[10px] font-bold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          CLEARED
                        </span>
                      )}
                    </div>
                    <h3 className="font-display mt-1 text-2xl font-bold italic text-amber-100 leading-tight">
                      {trial.title}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {trial.steps.map((step, sIdx) => (
                        <div key={sIdx} className="flex items-center gap-1.5">
                          <span className="border border-stone-700 bg-stone-900 px-2 py-1 font-mono-nums text-[11px] text-stone-100">
                            {step.label}{' '}
                            <strong className="ml-1 text-amber-300">{step.inputHint}</strong>
                          </span>
                          {sIdx < trial.steps.length - 1 && (
                            <span className="text-stone-500 text-xs">→</span>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] text-stone-400">
                      <Sparkles className="mr-1 inline h-3 w-3 text-amber-300" />
                      {trial.tip}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartTrial(fighter.id, trial.id)}
                    className="font-display flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xl font-extrabold italic tracking-wider text-stone-950 shadow-[0_3px_0_#78350f] hover:brightness-110 cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-stone-950" />
                    {cleared ? 'REPLAY' : 'START'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
