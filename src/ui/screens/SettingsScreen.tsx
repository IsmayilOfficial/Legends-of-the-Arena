import { useEffect, useState } from 'react';
import { ArrowLeft, Maximize2, RotateCcw } from 'lucide-react';
import {
  DEFAULT_P1_KEY_BINDINGS,
  formatKeyCode,
} from '../../game/input/inputManager';
import type { Difficulty, GameSettings, PlayerKeyBindings } from '../../game/types';
import { requestLandscapeFullscreen } from '../../platform/mobile/capacitor';

const BINDABLE_ACTIONS: { key: keyof PlayerKeyBindings; label: string }[] = [
  { key: 'left', label: 'Move Left' },
  { key: 'right', label: 'Move Right' },
  { key: 'up', label: 'Jump' },
  { key: 'down', label: 'Crouch' },
  { key: 'punch', label: 'Punch' },
  { key: 'lightKick', label: 'Light Kick' },
  { key: 'heavyKick', label: 'Heavy Kick' },
  { key: 'throw', label: 'Throw / Grab' },
  { key: 'block', label: 'Block / Parry' },
  { key: 'special', label: 'Special' },
  { key: 'super', label: 'Super (100 SP)' },
];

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
  const [rebinding, setRebinding] = useState<keyof PlayerKeyBindings | null>(null);

  useEffect(() => {
    if (!rebinding) return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setRebinding(null);
        return;
      }
      onUpdate({
        keyBindingsP1: {
          ...settings.keyBindingsP1,
          [rebinding]: e.code,
        },
      });
      setRebinding(null);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [rebinding, settings.keyBindingsP1, onUpdate]);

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
            <span>Arcade Announcer (Voice)</span>
            <input
              type="checkbox"
              checked={settings.announcerEnabled}
              onChange={(e) => onUpdate({ announcerEnabled: e.target.checked })}
              className="h-4 w-4 accent-amber-400"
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

        {/* Custom P1 Key Remapping */}
        <section className="space-y-3 border border-stone-800 bg-[#15111a] p-5 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold italic text-stone-100">
              Custom P1 Key Bindings
            </h2>
            <button
              type="button"
              onClick={() => {
                setRebinding(null);
                onUpdate({ keyBindingsP1: undefined });
              }}
              className="flex items-center gap-1 border border-stone-600 px-3 py-1 text-[11px] font-semibold text-stone-300 hover:border-amber-400 hover:text-amber-300 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Defaults
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-3 md:grid-cols-4">
            {BINDABLE_ACTIONS.map(({ key, label }) => {
              const code = settings.keyBindingsP1?.[key] ?? DEFAULT_P1_KEY_BINDINGS[key];
              const active = rebinding === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRebinding(active ? null : key)}
                  className={`flex items-center justify-between border px-3 py-2 text-xs transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-stone-700 bg-stone-900/70 text-stone-200 hover:border-amber-400/70'
                  }`}
                >
                  <span className="truncate">{label}</span>
                  <span className="font-mono-nums ml-2 font-bold text-amber-300">
                    {active ? 'Press…' : formatKeyCode(code)}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-stone-400">
            Click any action and press a key to remap it (Esc cancels). Saved automatically to local storage.
          </p>
        </section>

        {/* Controls Reference & Save Reset */}
        <section className="flex flex-wrap items-center justify-between gap-4 border border-stone-800 bg-[#15111a] p-5 md:col-span-2 text-xs text-stone-300">
          <div className="space-y-1.5 leading-relaxed">
            <div>
              <strong className="text-amber-300">P1 (Solo / Versus):</strong> WASD Move · Double-Tap Dash/Backdash · J/F Punch · K/G Light Kick · L/H Heavy Kick · S+J Uppercut · S+L Sweep · O/V Throw · Shift Block/Parry · U/E Special · →+U EX Special (50 SP) · B or S+U Super (100 SP)
            </div>
            <div>
              <strong className="text-sky-300">P2 (Versus):</strong> Arrows Move · Double-Tap Dash · J/Num1 Punch · K/Num2 Light Kick · L/Num3 Heavy Kick · P/Num5 Throw · R-Shift Block/Parry · U/Num4 Special · Num6 Super (100 SP)
            </div>
            <div>
              <strong className="text-emerald-300">Gamepad / Fightstick:</strong> D-Pad/Stick Move · X Punch · A Light Kick · B Heavy Kick · Y Special · LB Block/Parry · RB Throw · LT/RT Super · Start Pause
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
