import { getFighterById } from '../../data/characters/roster';
import type { FighterId } from '../../game/types';

interface FighterPortraitProps {
  fighterId: FighterId;
  size?: number;
  flip?: boolean;
  className?: string;
}

export function FighterPortrait({
  fighterId,
  size = 64,
  flip = false,
  className = '',
}: FighterPortraitProps) {
  const f = getFighterById(fighterId);
  const p = f.palette;
  const gradId = `bg_${f.id}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      className={className}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      role="img"
      aria-label={`${f.name} portrait`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.primaryDark} />
          <stop offset="100%" stopColor="#120f17" />
        </linearGradient>
      </defs>

      <rect width="96" height="96" fill={`url(#${gradId})`} />
      {/* Subtle diagonal aura slash */}
      <polygon points="0,96 58,0 82,0 24,96" fill={p.aura} opacity="0.16" />

      {/* Shoulders / collar */}
      <path
        d="M8,96 L22,68 L74,68 L88,96 Z"
        fill={p.primary}
        stroke={p.outline}
        strokeWidth="3.5"
      />
      <path
        d="M32,68 L48,90 L64,68"
        fill="none"
        stroke={p.secondary}
        strokeWidth="7"
      />
      {f.visual.weapon === 'katana' && (
        <line
          x1="12"
          y1="88"
          x2="86"
          y2="16"
          stroke="#e2e8f0"
          strokeWidth="4.5"
          opacity="0.7"
        />
      )}

      {/* Neck */}
      <rect x="39" y="56" width="18" height="16" fill={p.skinShadow} />

      {/* Head */}
      <path
        d="M27,36 C27,18 69,18 69,36 L67,56 C63,68 33,68 29,56 Z"
        fill={p.skin}
        stroke={p.outline}
        strokeWidth="3"
      />
      {/* Shadow side */}
      <path d="M27,36 L40,36 L40,65 C33,64 29,59 29,55 Z" fill={p.skinShadow} opacity="0.45" />

      {/* Hair / Hood */}
      {f.visual.hairStyle === 'spiky' || f.visual.hairStyle === 'flame_sweep' ? (
        <path
          d="M22,38 L16,22 L32,26 L36,10 L48,22 L60,8 L64,22 L78,18 L72,38 L66,28 L30,28 Z"
          fill={p.hair}
          stroke={p.outline}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ) : f.visual.hairStyle === 'hood' ? (
        <path
          d="M16,66 L20,24 Q48,4 76,24 L80,66 L68,54 L66,28 Q48,18 30,28 L28,54 Z"
          fill={p.primary}
          stroke={p.outline}
          strokeWidth="3"
        />
      ) : f.visual.hairStyle === 'mohawk' ? (
        <path
          d="M40,26 L42,6 L54,6 L56,26 Z"
          fill={p.hair}
          stroke={p.outline}
          strokeWidth="2.5"
        />
      ) : f.visual.hairStyle === 'topknot' ? (
        <>
          <path
            d="M25,36 Q48,10 71,36 L66,29 Q48,20 30,29 Z"
            fill={p.hair}
            stroke={p.outline}
            strokeWidth="2.5"
          />
          <circle cx="48" cy="14" r="7" fill={p.hair} stroke={p.outline} strokeWidth="2.5" />
          <path
            d="M48,24 L30,8 M48,24 L66,8"
            stroke={p.accent}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          d="M25,38 Q48,10 71,38 L68,28 Q48,22 28,28 Z"
          fill={p.hair}
          stroke={p.outline}
          strokeWidth="2.5"
        />
      )}

      {/* Headband */}
      {(f.visual.headgear === 'headband' || f.visual.headgear === 'wrap') && (
        <rect
          x="25"
          y="29"
          width="46"
          height="7"
          fill={p.secondary}
          stroke={p.outline}
          strokeWidth="2"
        />
      )}

      {/* Face Mask */}
      {f.visual.headgear === 'mask' ? (
        <path
          d="M27,46 L69,46 L65,64 Q48,70 31,64 Z"
          fill={p.secondary}
          stroke={p.outline}
          strokeWidth="2.5"
        />
      ) : (
        <>
          {/* Sharp mouth line */}
          <path
            d="M40,56 Q48,54 57,57"
            fill="none"
            stroke={p.outline}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Fierce brows & eyes */}
      <line x1="33" y1="39" x2="44" y2="42" stroke={p.outline} strokeWidth="3" strokeLinecap="round" />
      <line x1="63" y1="39" x2="52" y2="42" stroke={p.outline} strokeWidth="3" strokeLinecap="round" />
      <rect
        x="35"
        y="42"
        width="8"
        height="4"
        fill={f.id === 'shadow' ? p.accent : '#ffffff'}
      />
      <rect
        x="53"
        y="42"
        width="8"
        height="4"
        fill={f.id === 'shadow' ? p.accent : '#ffffff'}
      />

      {/* Inner frame accent */}
      <rect
        x="1.5"
        y="1.5"
        width="93"
        height="93"
        fill="none"
        stroke={p.accent}
        strokeWidth="2"
        opacity="0.55"
      />
    </svg>
  );
}
