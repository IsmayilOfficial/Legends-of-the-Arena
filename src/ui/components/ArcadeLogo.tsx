export function ArcadeLogo({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 185"
      className={className}
      role="img"
      aria-label="Legends of the Arena"
    >
      <defs>
        <linearGradient id="goldTitleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="48%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="crimsonSubGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="50%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <filter id="arcadeDrop" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="3" floodColor="#09070c" floodOpacity="0.92" />
        </filter>
      </defs>

      {/* Subtle crossed crest bar behind title */}
      <g filter="url(#arcadeDrop)">
        <polygon points="18,96 622,96 606,106 34,106" fill="#0d0b10" opacity="0.88" />
        <polygon points="48,99 592,99 582,103 58,103" fill="url(#crimsonSubGrad)" />

        {/* LEGENDS */}
        <text
          x="320"
          y="88"
          textAnchor="middle"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight="800"
          fontStyle="italic"
          fontSize="106"
          letterSpacing="5"
          fill="#0d0b10"
          stroke="#0d0b10"
          strokeWidth="16"
          strokeLinejoin="round"
        >
          LEGENDS
        </text>
        <text
          x="320"
          y="88"
          textAnchor="middle"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight="800"
          fontStyle="italic"
          fontSize="106"
          letterSpacing="5"
          fill="url(#goldTitleGrad)"
          stroke="#451a03"
          strokeWidth="2.5"
          strokeLinejoin="round"
        >
          LEGENDS
        </text>

        {/* OF THE ARENA */}
        <text
          x="320"
          y="162"
          textAnchor="middle"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight="800"
          fontStyle="italic"
          fontSize="58"
          letterSpacing="12"
          fill="#0d0b10"
          stroke="#0d0b10"
          strokeWidth="12"
          strokeLinejoin="round"
        >
          OF THE ARENA
        </text>
        <text
          x="320"
          y="162"
          textAnchor="middle"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight="800"
          fontStyle="italic"
          fontSize="58"
          letterSpacing="12"
          fill="#fafaf9"
          stroke="#7f1d1d"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          OF THE ARENA
        </text>
      </g>
    </svg>
  );
}
