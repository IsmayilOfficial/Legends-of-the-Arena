import { ArrowLeft } from 'lucide-react';
import { STAGE_LIST, getStageById } from '../../data/stages/stages';
import type { StageId } from '../../game/types';

interface StageSelectScreenProps {
  stageId: StageId;
  onChangeStage: (id: StageId) => void;
  onBack: () => void;
  onStartFight: () => void;
}

export function StageSelectScreen({
  stageId,
  onChangeStage,
  onBack,
  onStartFight,
}: StageSelectScreenProps) {
  const activeStage = getStageById(stageId);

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

        <h1 className="font-display text-3xl font-extrabold italic tracking-wider text-amber-300 sm:text-4xl">
          SELECT ARENA
        </h1>

        <button
          type="button"
          onClick={onStartFight}
          className="font-display bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2 text-2xl font-extrabold italic tracking-wider text-stone-950 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
        >
          FIGHT!
        </button>
      </div>

      {/* Main Preview + 5 Stage Thumbnails */}
      <div className="my-auto flex flex-1 flex-col items-center justify-center gap-4 py-3 min-h-0">
        <div className="relative w-full max-w-[820px] flex-1 max-h-[380px] overflow-hidden border-2 border-amber-400/75 bg-stone-950 shadow-2xl">
          <img
            src={activeStage.imagePath}
            alt={activeStage.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/88 via-black/45 to-transparent px-5 py-4">
            <div className="font-display text-3xl font-extrabold italic tracking-wider text-amber-200 sm:text-4xl">
              {activeStage.name}
            </div>
            <div className="text-xs text-stone-300">
              {activeStage.subtitle} · {activeStage.location}
            </div>
          </div>
        </div>

        <div className="grid w-full max-w-[920px] grid-cols-5 gap-2 sm:gap-3">
          {STAGE_LIST.map((stage) => {
            const selected = stage.id === stageId;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onChangeStage(stage.id)}
                className={`group overflow-hidden border-2 text-left transition-transform hover:-translate-y-0.5 cursor-pointer bg-[#15111a] ${
                  selected
                    ? 'border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                    : 'border-stone-700 hover:border-stone-400'
                }`}
              >
                <div className="aspect-video w-full overflow-hidden">
                  <img
                    src={stage.imagePath}
                    alt={stage.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="px-2 py-1.5">
                  <div className="font-display text-sm font-bold italic leading-tight text-stone-100 truncate sm:text-base">
                    {stage.name}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-stone-800 pt-3 text-center text-xs text-stone-400">
        Each stage features animated environmental effects and its own retro synth soundtrack
      </div>
    </div>
  );
}
