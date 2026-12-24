import { X } from 'lucide-react';
import { ATTACK_FRAME_DATA } from '../../game/config/constants';
import { getFighterById } from '../../data/characters/roster';
import type { FighterId } from '../../game/types';
import { FighterPortrait } from './FighterPortrait';

interface MoveListPanelProps {
  fighterId: FighterId;
  onClose: () => void;
}

export function MoveListPanel({ fighterId, onClose }: MoveListPanelProps) {
  const fighter = getFighterById(fighterId);

  const moves = [
    {
      name: 'Punch',
      input: 'J / F / Z',
      touch: 'P',
      data: ATTACK_FRAME_DATA.punch,
      note: 'Fast jab · cancels into Kicks, Uppercut, Sweep, or Special',
    },
    {
      name: 'Light Kick',
      input: 'K / G / X',
      touch: 'K',
      data: ATTACK_FRAME_DATA.light_kick,
      note: 'Hits low · bypasses standing back-block',
    },
    {
      name: 'Heavy Kick',
      input: 'L / H / C',
      touch: 'HK',
      data: ATTACK_FRAME_DATA.heavy_kick,
      note: 'High knockback · knockdown on hit',
    },
    {
      name: 'Anti-Air Uppercut',
      input: 'S + J  (Down + Punch)',
      touch: '↓ + P',
      data: ATTACK_FRAME_DATA.uppercut,
      note: 'Rising launcher · brief launch invulnerability · defeats jump-ins',
    },
    {
      name: 'Crouching Sweep',
      input: 'S + L  (Down + Heavy Kick)',
      touch: '↓ + HK',
      data: ATTACK_FRAME_DATA.sweep,
      note: 'Long-range low trip · ducks highs & knocks opponent down',
    },
    {
      name: 'Throw / Grab',
      input: 'O / V  (or P + K)',
      touch: 'GRB',
      data: ATTACK_FRAME_DATA.throw,
      note: 'Unblockable close-range toss · whiffs on airborne foes · double-throw clashes',
    },
    {
      name: fighter.specialName,
      input: 'U / E / Enter',
      touch: 'SP',
      data: ATTACK_FRAME_DATA.special,
      note: `Costs ${fighter.specialCost} SP · cancels from any landed normal`,
    },
    {
      name: `EX ${fighter.specialName}`,
      input: '→ + U  (Forward + Special)',
      touch: '→ + SP',
      data: ATTACK_FRAME_DATA.ex_special,
      note: 'Costs 50 SP · faster startup, brief invulnerability, gold afterimages & bonus damage',
    },
    {
      name: `SUPER: ${fighter.superName}`,
      input: 'B  (or S + U)',
      touch: 'MAX',
      data: ATTACK_FRAME_DATA.super,
      note: 'Requires 100 SP · cinematic dark freeze & massive finisher wave',
    },
  ];

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/78 px-4">
      <div className="w-full max-w-2xl border-2 border-amber-400/85 bg-[#141019] p-5 shadow-2xl max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="overflow-hidden border border-amber-400/80">
              <FighterPortrait fighterId={fighter.id} size={48} />
            </div>
            <div>
              <h3 className="font-display text-2xl font-extrabold italic tracking-wide text-amber-300 leading-none">
                {fighter.name.toUpperCase()} — MOVE LIST
              </h3>
              <div className="text-xs text-stone-400 mt-0.5">
                {fighter.title} · {fighter.archetype}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close move list"
            className="flex h-9 w-9 items-center justify-center border border-stone-600 bg-stone-900 text-stone-200 hover:border-amber-400 hover:text-amber-300 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-stone-800/80">
          {moves.map((m) => (
            <div
              key={m.name}
              className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 py-2.5 text-xs"
            >
              <div className="min-w-0 flex-1 pr-3">
                <div className="font-display text-lg font-bold italic text-stone-100 leading-tight">
                  {m.name}
                </div>
                <div className="text-[11px] text-stone-400">{m.note}</div>
              </div>

              <div className="flex shrink-0 items-center gap-4">
                <div className="text-right font-mono-nums">
                  <div className="text-amber-200 font-bold">{m.input}</div>
                  <div className="text-[10px] text-stone-500">Touch: {m.touch}</div>
                </div>
                <div className="w-20 text-right font-mono-nums text-[11px] text-stone-300">
                  <div>
                    <strong className="text-cyan-300">{m.data.damage}</strong> dmg
                  </div>
                  <div className="text-stone-500">{m.data.hitHeight}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-stone-800 pt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400">
          <span>
            <strong className="text-stone-200">Dash:</strong> Double-tap ← ← / → → (Backdash has brief invulnerability)
          </span>
          <span>
            <strong className="text-cyan-300">Super Dash (N):</strong> Homing chase (15 SP) · cancel into air normals or specials
          </span>
          <span>
            <strong className="text-amber-300">Air Combat:</strong> Jump-ins beat crouch block · Hold Back/Block mid-air to Air Block
          </span>
          <span>
            <strong className="text-red-300">Rage Boost:</strong> At ≤ 25% HP deal 1.2× dmg with faster SP gain
          </span>
          <span>
            <strong className="text-orange-300">Corner Hazards:</strong> Smash arena props (+12 SP) or launch foes through them (+8 dmg)
          </span>
          <span>
            <strong className="text-cyan-300">Parry:</strong> Tap Block/Back right before impact (0 dmg, +18 SP, stuns foe)
          </span>
          <span>
            <strong className="text-rose-300">Counter / Juggle:</strong> Hit startup for 1.25× dmg · Corner launch triggers Wall Bounce
          </span>
          <span>
            <strong className="text-stone-200">Combo:</strong> P → K → Uppercut / Sweep / HK → Special / Air Special / Super
          </span>
        </div>
      </div>
    </div>
  );
}
