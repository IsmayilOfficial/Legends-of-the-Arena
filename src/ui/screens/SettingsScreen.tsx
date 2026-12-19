import { ArrowLeft, Maximize2 } from 'lucide-react';
import type { Difficulty, GameSettings } from '../../game/types';
import { requestLandscapeFullscreen } from '../../platform/mobile/capacitor';

interface SettingsScreenProps {
  settings: GameSettings;
  onUpdate: (patch: Partial<GameSettings>) => void;
  onResetSave: () => void;
  onBack: () => void;
}

export function SettingsScreen({
  settings,
  onUpdate,
  onResetSave,
  onBack,
}: SettingsScreenProps) {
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
          SETTINGS
        </h1>
        <button
          type="button"
          onClick={() => void requestLandscapeFullscreen()}
          className="flex items-center gap-1.5 text-xs font-semibold text-stone-300 hover:text-amber-300 cursor-pointer whitespace-nowrap"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Fullscreen
        </button>
      </div>

      <div className="mx-auto mt-6 grid w-full max-w-3xl gap-6 md:grid-cols-2">
        {/* Audio */}
        <section className="space-y-4 border border-stone-800 bg-[#15111a] p-5">
          <h2 className="font-display text-2xl font-bold italic text-stone-100">Audio</h2>

          <label className="block space-y-1.5 text-xs text-stone-300">
            <div className="flex justify-between">
              <span>Music Volume</span>
              <span className="font-mono-nums">{Math.round(settings.musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) => onUpdate({ musicVolume: parseFloat(e.target.value) })}
              className="w-full accent-amber-400"
            />
          </label>

          <label className="block space-y-1.5 text-xs text-stone-300">
            <div className="flex justify-between">
              <span>SFX Volume</span>
              <span className="font-mono-nums">{Math.round(settings.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) => onUpdate({ sfxVolume: parseFloat(e.target.value) })}
              className="w-full accent-amber-400"
            />
          </label>

          <label className="flex items-center justify-between text-xs text-stone-200 cursor-pointer">
            <span>Mute All Audio</span>
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(e) => onUpdate({ muted: e.target.checked })}
              className="h-4 w-4 accent-amber-400"
            />
          </label>
        </section>

        {/* Gameplay */}
        <section className="space-y-4 border border-stone-800 bg-[#15111a] p-5">
          <h2 className="font-display text-2xl font-bold italic text-stone-100">Gameplay</h2>

          <div className="space-y-1.5 text-xs text-stone-300">
            <div>AI Difficulty</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onUpdate({ difficulty: d })}
                  className={`py-1.5 font-semibold uppercase transition-colors cursor-pointer ${
                    settings.difficulty === d
                      ? 'bg-amber-400 text-stone-950'
                      : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-stone-300">
            <div>Rounds to Win</div>
            <div className="grid grid-cols-3 gap-1.5">
              {([1, 2, 3] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onUpdate({ roundsToWin: r })}
                  className={`py-1.5 font-semibold transition-colors cursor-pointer ${
                    settings.roundsToWin === r
                      ? 'bg-amber-400 text-stone-950'
                      : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                  }`}
                >
                  Best of {r * 2 - 1}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between text-xs text-stone-200 cursor-pointer">
            <span>CRT Scanlines</span>
            <input
              type="checkbox"
              checked={settings.crtEffect}
              onChange={(e) => onUpdate({ crtEffect: e.target.checked })}
              className="h-4 w-4 accent-amber-400"
            />
          </label>

          <label className="flex items-center justify-between text-xs text-stone-200 cursor-pointer">
            <span>Show Hitboxes (Debug)</span>
            <input
              type="checkbox"
              checked={settings.showHitboxes}
              onChange={(e) => onUpdate({ showHitboxes: e.target.checked })}
              className="h-4 w-4 accent-amber-400"
            />
          </label>
        </section>

        {/* Mobile Touch Controls */}
        <section className="space-y-4 border border-stone-800 bg-[#15111a] p-5 md:col-span-2">
          <h2 className="font-display text-2xl font-bold italic text-stone-100">
            Mobile Touch Controls
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 text-xs text-stone-300">
              <div>Visibility</div>
              <div className="grid grid-cols-3 gap-1">
                {(['auto', 'always', 'off'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onUpdate({ showTouchControls: m })}
                    className={`py-1.5 font-semibold uppercase cursor-pointer ${
                      settings.showTouchControls === m
                        ? 'bg-amber-400 text-stone-950'
                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1.5 text-xs text-stone-300">
              <div className="flex justify-between">
                <span>Control Size</span>
                <span className="font-mono-nums">{Math.round(settings.touchControlScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={1.25}
                step={0.05}
                value={settings.touchControlScale}
                onChange={(e) => onUpdate({ touchControlScale: parseFloat(e.target.value) })}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="block space-y-1.5 text-xs text-stone-300">
              <div className="flex justify-between">
                <span>Opacity</span>
                <span className="font-mono-nums">{Math.round(settings.touchControlOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.35}
                max={0.95}
                step={0.05}
                value={settings.touchControlOpacity}
                onChange={(e) => onUpdate({ touchControlOpacity: parseFloat(e.target.value) })}
                className="w-full accent-amber-400"
              />
            </label>
          </div>
        </section>

        {/* Controls Reference & Save Reset */}
        <section className="flex flex-wrap items-center justify-between gap-4 border border-stone-800 bg-[#15111a] p-5 md:col-span-2 text-xs text-stone-300">
          <div className="space-y-1.5 leading-relaxed">
            <div>
              <strong className="text-amber-300">P1 (Solo / Versus):</strong> WASD Move · Double-Tap Dash/Backdash · J/F Punch · K/G Light Kick · L/H Heavy Kick · S+J Uppercut · S+L Sweep · O/V Throw · Shift Block · U/E Special · B or S+U Super (100 SP)
            </div>
            <div>
              <strong className="text-sky-300">P2 (Versus):</strong> Arrows Move · Double-Tap Dash · J/Num1 Punch · K/Num2 Light Kick · L/Num3 Heavy Kick · P/Num5 Throw · R-Shift Block · U/Num4 Special · Num6 Super (100 SP)
            </div>
            <div>
              <strong className="text-emerald-300">Gamepad / Fightstick:</strong> D-Pad/Stick Move · X Punch · A Light Kick · B Heavy Kick · Y Special · LB Block · RB Throw · LT/RT Super · Start Pause
            </div>
          </div>
          <button
            type="button"
            onClick={onResetSave}
            className="border border-red-500/60 px-4 py-2 font-semibold text-red-300 hover:bg-red-500/15 transition-colors cursor-pointer whitespace-nowrap"
          >
            Reset Progress
          </button>
        </section>
      </div>
    </div>
  );
}
