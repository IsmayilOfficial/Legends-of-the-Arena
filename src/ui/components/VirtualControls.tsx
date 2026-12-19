import { useRef, useState } from 'react';
import { virtualTouchInput } from '../../game/input/inputManager';

interface VirtualControlsProps {
  scale: number;
  opacity: number;
  specialReady: boolean;
  superReady: boolean;
}

export function VirtualControls({
  scale,
  opacity,
  specialReady,
  superReady,
}: VirtualControlsProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const activeSpecialAction = useRef<'special' | 'super'>('special');
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [pressedActions, setPressedActions] = useState<Record<string, boolean>>({});

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    const ox = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const oy = dist > 0 ? Math.sin(angle) * clampedDist : 0;
    setKnobOffset({ x: ox, y: oy });
    virtualTouchInput.setDirection(1, ox / maxR, oy / maxR);
  };

  const resetStick = () => {
    activePointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    virtualTouchInput.setDirection(1, 0, 0);
  };

  const bindActionButton = (
    action: 'punch' | 'lightKick' | 'heavyKick' | 'block' | 'special' | 'throw',
  ) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setPressedActions((prev) => ({ ...prev, [action]: true }));
      virtualTouchInput.setAction(1, action, true);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      setPressedActions((prev) => ({ ...prev, [action]: false }));
      virtualTouchInput.setAction(1, action, false);
    },
    onPointerCancel: () => {
      setPressedActions((prev) => ({ ...prev, [action]: false }));
      virtualTouchInput.setAction(1, action, false);
    },
  });

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-4 pb-4 sm:px-7 sm:pb-6"
      style={{ opacity }}
    >
      {/* Left Virtual Joystick */}
      <div
        ref={padRef}
        className="pointer-events-auto relative flex items-center justify-center rounded-full border-2 border-stone-200/45 bg-stone-950/55 shadow-lg"
        style={{
          width: `${Math.round(132 * scale)}px`,
          height: `${Math.round(132 * scale)}px`,
          touchAction: 'none',
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          activePointerId.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId.current === e.pointerId) {
            updateStick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          if (activePointerId.current === e.pointerId) {
            resetStick();
          }
        }}
        onPointerCancel={resetStick}
        aria-label="Directional joystick"
      >
        <div className="pointer-events-none absolute top-2 text-[10px] font-bold text-stone-300/75">▲</div>
        <div className="pointer-events-none absolute bottom-2 text-[10px] font-bold text-stone-300/75">▼</div>
        <div className="pointer-events-none absolute left-2 text-[10px] font-bold text-stone-300/75">◀</div>
        <div className="pointer-events-none absolute right-2 text-[10px] font-bold text-stone-300/75">▶</div>
        <div
          className="h-14 w-14 rounded-full border-2 border-amber-300/80 bg-amber-400/35 shadow-inner"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Right Action Buttons */}
      <div
        className="pointer-events-auto grid grid-cols-3 gap-2.5"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'bottom right',
        }}
      >
        <button
          type="button"
          {...bindActionButton('block')}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-sm font-extrabold tracking-wider transition-transform ${
            pressedActions.block
              ? 'scale-92 border-sky-200 bg-sky-500/85 text-white'
              : 'border-sky-300/70 bg-stone-950/65 text-sky-200'
          }`}
          style={{ touchAction: 'none' }}
        >
          BLK
        </button>
        <button
          type="button"
          {...bindActionButton('heavyKick')}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-sm font-extrabold tracking-wider transition-transform ${
            pressedActions.heavyKick
              ? 'scale-92 border-orange-200 bg-orange-500/85 text-white'
              : 'border-orange-300/70 bg-stone-950/65 text-orange-200'
          }`}
          style={{ touchAction: 'none' }}
        >
          HK
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            const targetAction: 'special' | 'super' = superReady ? 'super' : 'special';
            activeSpecialAction.current = targetAction;
            setPressedActions((prev) => ({ ...prev, special: true }));
            virtualTouchInput.setAction(1, targetAction, true);
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            setPressedActions((prev) => ({ ...prev, special: false }));
            virtualTouchInput.setAction(1, activeSpecialAction.current, false);
            virtualTouchInput.setAction(1, 'special', false);
            virtualTouchInput.setAction(1, 'super', false);
          }}
          onPointerCancel={() => {
            setPressedActions((prev) => ({ ...prev, special: false }));
            virtualTouchInput.setAction(1, activeSpecialAction.current, false);
            virtualTouchInput.setAction(1, 'special', false);
            virtualTouchInput.setAction(1, 'super', false);
          }}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-xs font-extrabold tracking-wider transition-transform ${
            pressedActions.special
              ? superReady
                ? 'scale-92 border-white bg-amber-300 text-stone-950'
                : 'scale-92 border-white bg-cyan-400 text-stone-950'
              : superReady
                ? 'border-amber-200 bg-amber-400/90 text-stone-950 shadow-[0_0_20px_rgba(251,191,36,0.8)]'
                : specialReady
                  ? 'border-cyan-200 bg-cyan-500/75 text-stone-950 shadow-[0_0_16px_rgba(34,211,238,0.65)]'
                  : 'border-stone-500/70 bg-stone-950/65 text-stone-400'
          }`}
          style={{ touchAction: 'none' }}
        >
          {superReady ? 'MAX' : 'SP'}
        </button>

        <button
          type="button"
          {...bindActionButton('throw')}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-xs font-extrabold tracking-wider transition-transform ${
            pressedActions.throw
              ? 'scale-92 border-purple-200 bg-purple-500 text-white'
              : 'border-purple-300/75 bg-stone-950/65 text-purple-200'
          }`}
          style={{ touchAction: 'none' }}
        >
          GRB
        </button>
        <button
          type="button"
          {...bindActionButton('punch')}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-sm font-extrabold tracking-wider transition-transform ${
            pressedActions.punch
              ? 'scale-92 border-amber-100 bg-amber-400 text-stone-950'
              : 'border-amber-300/80 bg-stone-950/65 text-amber-200'
          }`}
          style={{ touchAction: 'none' }}
        >
          P
        </button>
        <button
          type="button"
          {...bindActionButton('lightKick')}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-sm font-extrabold tracking-wider transition-transform ${
            pressedActions.lightKick
              ? 'scale-92 border-rose-100 bg-rose-500 text-white'
              : 'border-rose-300/80 bg-stone-950/65 text-rose-200'
          }`}
          style={{ touchAction: 'none' }}
        >
          K
        </button>
      </div>
    </div>
  );
}
