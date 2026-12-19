import { getFighterById, getFighterPalette } from '../../data/characters/roster';
import type { FighterId, PaletteVariant } from '../../game/types';

interface FighterPortraitProps {
  fighterId: FighterId;
  size?: number;
  flip?: boolean;
  altPalette?: boolean;
  paletteVariant?: PaletteVariant;
  className?: string;
}

export function FighterPortrait({
  fighterId,
  size = 64,
  flip = false,
  altPalette = false,
  paletteVariant,
  className = '',
}: FighterPortraitProps) {
  const f = getFighterById(fighterId);
  const resolvedVariant: PaletteVariant = paletteVariant ?? (altPalette ? 'alt' : 'default');
  const p = getFighterPalette(fighterId, resolvedVariant);
  const v = f.visual;
  const gradId = `pbg_${f.id}_${resolvedVariant}`;
  const skinGradId = `skin_${f.id}_${resolvedVariant}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      role="img"
      aria-label={`${f.name} portrait`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.primaryDark} />
          <stop offset="58%" stopColor="#17121e" />
          <stop offset="100%" stopColor="#09070d" />
        </linearGradient>
        <linearGradient id={skinGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.skin} />
          <stop offset="68%" stopColor={p.skin} />
          <stop offset="100%" stopColor={p.skinShadow} />
        </linearGradient>
      </defs>

      {/* Backdrop + dynamic diagonal arcade speed lines */}
      <rect width="120" height="120" fill={`url(#${gradId})`} />
      <polygon points="0,120 68,0 96,0 28,120" fill={p.aura} opacity="0.18" />
      <polygon points="56,120 108,0 120,0 74,120" fill={p.accent} opacity="0.12" />
      <line x1="12" y1="0" x2="0" y2="30" stroke={p.aura} strokeWidth="2" opacity="0.4" />
      <line x1="106" y1="0" x2="64" y2="120" stroke={p.aura} strokeWidth="1.5" opacity="0.3" />

      {/* Weapon backdrop behind shoulders */}
      {v.weapon === 'katana' && (
        <g>
          <line x1="14" y1="108" x2="112" y2="12" stroke={p.outline} strokeWidth="9" />
          <line x1="14" y1="108" x2="112" y2="12" stroke="#f1f5f9" strokeWidth="5" />
          <line x1="18" y1="104" x2="104" y2="20" stroke={p.accent} strokeWidth="1.8" opacity="0.8" />
        </g>
      )}

      {/* Flowing scarf / headband tail behind neck */}
      {v.hasCapeOrSash && v.hasCapeOrSash !== 'none' && (
        <path
          d="M28,62 L4,78 L0,96 L24,84 L38,74 Z"
          fill={v.hasCapeOrSash === 'scarf' ? p.accent : p.secondary}
          stroke={p.outline}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}

      {/* Sculpted shoulders, collar & gear */}
      <path
        d="M4,120 L18,86 L40,78 L80,78 L102,86 L116,120 Z"
        fill={p.primary}
        stroke={p.outline}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Shadowed shoulder half */}
      <path
        d="M4,120 L18,86 L40,78 L54,78 L54,120 Z"
        fill={p.primaryDark}
        opacity="0.7"
      />
      {/* Samurai armored pauldrons */}
      {v.build === 'armored' && (
        <>
          <path
            d="M6,102 Q20,76 42,84 L38,108 L8,116 Z"
            fill={p.secondary}
            stroke={p.outline}
            strokeWidth="3"
          />
          <path
            d="M114,102 Q100,76 78,84 L82,108 L112,116 Z"
            fill={p.secondary}
            stroke={p.outline}
            strokeWidth="3"
          />
          <path d="M12,102 Q24,88 38,94" fill="none" stroke={p.accent} strokeWidth="2.5" />
          <path d="M108,102 Q96,88 82,94" fill="none" stroke={p.accent} strokeWidth="2.5" />
        </>
      )}

      {/* Open gi lapels / chest / collar */}
      {v.build === 'balanced' || v.build === 'brawler' ? (
        <>
          <path d="M40,78 L60,112 L80,78 Z" fill={p.skinShadow} />
          <path d="M36,78 L60,114 L84,78" fill="none" stroke={p.secondary} strokeWidth="9" strokeLinejoin="round" />
          <path d="M36,78 L60,114 L84,78" fill="none" stroke={p.accent} strokeWidth="2" opacity="0.75" />
        </>
      ) : (
        <path
          d="M36,78 L60,104 L84,78"
          fill="none"
          stroke={p.secondary}
          strokeWidth="9"
          strokeLinejoin="round"
        />
      )}

      {/* Thick neck + jaw shadow */}
      <path
        d="M46,66 L74,66 L76,88 L44,88 Z"
        fill={p.skinShadow}
        stroke={p.outline}
        strokeWidth="2.5"
      />
      <ellipse cx="60" cy="70" rx="16" ry="8" fill={p.outline} opacity="0.28" />

      {/* Ears */}
      <ellipse cx="30" cy="52" rx="5.5" ry="9" fill={p.skinShadow} stroke={p.outline} strokeWidth="2.8" />
      <ellipse cx="90" cy="52" rx="5.5" ry="9" fill={p.skin} stroke={p.outline} strokeWidth="2.8" />

      {/* Sculpted Head & Jawline */}
      <path
        d="M32,42 C32,20 88,20 88,42 L86,62 C82,78 70,86 60,88 C50,86 38,78 34,62 Z"
        fill={`url(#${skinGradId})`}
        stroke={p.outline}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Strong cheek shadow plane */}
      <path
        d="M33,44 L48,46 L46,81 C39,76 35,69 34,62 Z"
        fill={p.skinShadow}
        opacity="0.52"
      />
      {/* Subtle chin highlight */}
      <path d="M56,80 Q60,82 66,80" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.35" strokeLinecap="round" />

      {/* Sculpted Hair / Hood / Crest */}
      {v.hairStyle === 'spiky' || v.hairStyle === 'flame_sweep' ? (
        <g>
          <path
            d="M26,44 L16,24 L36,28 L42,6 L56,22 L72,4 L76,22 L96,12 L90,34 L102,42 L88,46 L82,32 L38,32 Z"
            fill={p.hair}
            stroke={p.outline}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Hair specular rim */}
          <path d="M44,18 L54,28 L68,14" fill="none" stroke={p.aura} strokeWidth="2" opacity="0.55" strokeLinecap="round" />
        </g>
      ) : v.hairStyle === 'hood' ? (
        <g>
          <path
            d="M16,84 L20,30 Q60,2 100,30 L104,84 L86,68 L84,36 Q60,20 36,36 L34,68 Z"
            fill={p.primary}
            stroke={p.outline}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M36,30 Q60,18 84,30" fill="none" stroke={p.accent} strokeWidth="2.5" opacity="0.7" />
        </g>
      ) : v.hairStyle === 'mohawk' ? (
        <g>
          <path
            d="M46,30 L48,4 L72,4 L74,30 Z"
            fill={p.hair}
            stroke={p.outline}
            strokeWidth="3"
          />
          <line x1="60" y1="8" x2="60" y2="26" stroke={p.accent} strokeWidth="2" opacity="0.5" />
        </g>
      ) : v.hairStyle === 'topknot' ? (
        <g>
          <path
            d="M30,44 Q60,12 90,44 L84,34 Q60,22 36,34 Z"
            fill={p.hair}
            stroke={p.outline}
            strokeWidth="3"
          />
          <circle cx="60" cy="14" r="9.5" fill={p.hair} stroke={p.outline} strokeWidth="3" />
          {/* Golden Kabuto Crest */}
          <path
            d="M60,28 L34,8 M60,28 L86,8"
            stroke={p.accent}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="60" cy="27" r="4.5" fill={p.accent} stroke={p.outline} strokeWidth="2" />
        </g>
      ) : v.hairStyle === 'ponytail' || v.hairStyle === 'high_ponytail' ? (
        <g>
          <path
            d="M28,44 Q60,10 92,44 L86,32 Q60,20 34,32 Z"
            fill={p.hair}
            stroke={p.outline}
            strokeWidth="3"
          />
          <ellipse cx="92" cy="22" rx="14" ry="8" fill={p.hair} stroke={p.outline} strokeWidth="2.8" />
        </g>
      ) : (
        <path
          d="M31,42 Q60,16 89,42 L84,31 Q60,22 36,31 Z"
          fill={p.hair}
          stroke={p.outline}
          strokeWidth="2.8"
        />
      )}

      {/* Headband / Muay Thai brow wrap */}
      {(v.headgear === 'headband' || v.headgear === 'wrap') && (
        <g>
          <rect x="30" y="33" width="60" height="9" fill={p.secondary} stroke={p.outline} strokeWidth="2.5" />
          <line x1="34" y1="36" x2="86" y2="36" stroke={p.accent} strokeWidth="1.5" opacity="0.55" />
        </g>
      )}

      {/* Face Mask OR Nose + Determined Mouth */}
      {v.headgear === 'mask' ? (
        <g>
          <path
            d="M32,56 L88,56 L83,76 Q60,90 37,76 Z"
            fill={p.secondary}
            stroke={p.outline}
            strokeWidth="3"
          />
          <path d="M40,65 Q60,72 80,65" fill="none" stroke={p.accent} strokeWidth="1.8" opacity="0.55" />
          <path d="M44,74 Q60,79 76,74" fill="none" stroke={p.outline} strokeWidth="1.6" opacity="0.5" />
        </g>
      ) : (
        <g>
          {/* Sculpted nose bridge & tip shadow */}
          <path
            d="M60,46 L62,62 L55,64"
            fill="none"
            stroke={p.outline}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle fighter scar for Bruno/Viktor */}
          {(f.id === 'bruno' || f.id === 'viktor') && (
            <line x1="74" y1="42" x2="78" y2="62" stroke={p.skinShadow} strokeWidth="2.5" strokeLinecap="round" />
          )}
          {/* Determined smirk / grit line */}
          <path
            d="M49,72 Q60,70 72,74"
            fill="none"
            stroke={p.outline}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Fierce Brows, Sclera, Colored Iris & Catchlight */}
      <line x1="39" y1="46" x2="54" y2="51" stroke={p.outline} strokeWidth="4" strokeLinecap="round" />
      <line x1="81" y1="46" x2="66" y2="51" stroke={p.outline} strokeWidth="4" strokeLinecap="round" />

      {f.id === 'shadow' ? (
        <>
          <polygon points="41,51 54,53 51,57 42,56" fill={p.accent} />
          <polygon points="79,51 66,53 69,57 78,56" fill={p.accent} />
        </>
      ) : (
        <>
          <polygon points="41,51 54,53 52,58 42,57" fill="#ffffff" stroke={p.outline} strokeWidth="1.6" />
          <polygon points="79,51 66,53 68,58 78,57" fill="#ffffff" stroke={p.outline} strokeWidth="1.6" />
          <rect x="46" y="52.5" width="4.5" height="4.5" fill={p.outline} />
          <rect x="69.5" y="52.5" width="4.5" height="4.5" fill={p.outline} />
          <circle cx="47.5" cy="53.8" r="1.1" fill="#ffffff" />
          <circle cx="71" cy="53.8" r="1.1" fill="#ffffff" />
        </>
      )}

      {/* Crisp inner frame accent */}
      <rect
        x="1.5"
        y="1.5"
        width="117"
        height="117"
        fill="none"
        stroke={p.accent}
        strokeWidth="2.5"
        opacity="0.62"
      />
    </svg>
  );
}
