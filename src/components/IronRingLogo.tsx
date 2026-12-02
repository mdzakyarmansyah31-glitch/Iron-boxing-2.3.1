import React, { useId } from 'react';

interface IronRingEmblemProps {
  size?: number;
  className?: string;
  spinning?: boolean;
}

/**
 * IRB (Iron Ring Boxing) Emblem:
 * Pure white circular crest featuring a bold black slanted boxing glove silhouette.
 */
export const IronRingEmblem: React.FC<IronRingEmblemProps> = ({
  size = 64,
  className = '',
  spinning = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      aria-hidden="true"
      className={`${spinning ? 'animate-[spin_1.35s_linear_infinite] motion-reduce:animate-none' : ''} ${className}`}
    >
      {/* Crisp White Circular Emblem Base */}
      <circle cx="128" cy="128" r="112" fill="#ffffff" />

      {/* Bold Slanted Black Boxing Glove Icon */}
      <g transform="rotate(-34 128 128)">
        <path
          d="M84 102 C84 68, 108 50, 140 52 C166 54, 182 74, 180 104 C178 128, 168 142, 155 148 L155 162 L95 162 L95 144 C86 135, 84 120, 84 102 Z"
          fill="#07080c"
        />
        <path
          d="M104 72 C121 63, 146 64, 160 74"
          stroke="#ffffff"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M148 88 C158 92, 164 100, 165 111"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeOpacity="0.88"
        />
        <path
          d="M84 106 C67 106, 62 122, 72 135 C80 145, 96 144, 105 135"
          fill="#07080c"
          stroke="#ffffff"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="93" y="165" width="64" height="32" rx="6" fill="#07080c" />
        <rect x="104" y="175" width="42" height="11" rx="3" fill="#ffffff" />
      </g>
    </svg>
  );
};

interface IronRingWordmarkProps {
  compact?: boolean;
}

export const IronRingWordmark: React.FC<IronRingWordmarkProps> = ({ compact = false }) => {
  return (
    <div className="flex flex-col items-start select-none">
      <span
        className={`font-display italic font-black tracking-tighter text-white leading-none ${
          compact ? 'text-3xl sm:text-4xl' : 'text-6xl sm:text-7xl lg:text-8xl'
        }`}
      >
        IRB
      </span>
      <span
        className={`mt-1 font-display font-bold tracking-[0.28em] text-slate-300 uppercase leading-none ${
          compact ? 'text-[9px]' : 'text-[11px] sm:text-xs'
        }`}
      >
        IRON RING BOXING
      </span>
    </div>
  );
};

interface IrbHeroLogoProps {
  className?: string;
}

/**
 * Pure transparent-background IRB Logo SVG matching the user's attached emblem:
 * White circle + black slanted boxing glove + heavy italic white IRB with diagonal slash.
 * Zero rectangular backdrop or background tint.
 */
export const IrbHeroLogo: React.FC<IrbHeroLogoProps> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const slashLeftMask = `irb-left-${uid}`;
  const slashRightMask = `irb-right-${uid}`;

  return (
    <svg
      viewBox="0 0 650 216"
      fill="none"
      role="img"
      aria-label="IRB — Iron Ring Boxing"
      className={`w-full h-auto drop-shadow-[0_8px_28px_rgba(0,0,0,0.9)] select-none ${className}`}
    >
      <defs>
        {/* Split IRB wordmark cleanly along the signature diagonal slash */}
        <mask id={slashLeftMask}>
          <rect width="650" height="216" fill="#ffffff" />
          <polygon points="484,12 650,12 650,216 378,216" fill="#000000" />
          {/* Diagonal distress scratches along the cut on R */}
          <line x1="418" y1="62" x2="432" y2="74" stroke="#000000" strokeWidth="2.4" />
          <line x1="406" y1="88" x2="424" y2="96" stroke="#000000" strokeWidth="2" />
          <line x1="398" y1="116" x2="414" y2="122" stroke="#000000" strokeWidth="2.2" />
          <circle cx="430" cy="54" r="1.8" fill="#000000" />
          <circle cx="408" cy="103" r="1.6" fill="#000000" />
        </mask>

        <mask id={slashRightMask}>
          <rect width="650" height="216" fill="#000000" />
          <polygon points="491,12 650,12 650,216 385,216" fill="#ffffff" />
        </mask>
      </defs>

      {/* Left Emblem: Solid White Circle + Slanted Black Boxing Glove */}
      <circle cx="106" cy="108" r="88" fill="#ffffff" />
      <g transform="translate(106 108) rotate(-34)">
        <path
          d="M-36,-6 C-36,-34 -16,-48 10,-46 C31,-44 44,-28 42,-3 C40,16 32,27 22,32 L22,44 L-26,44 L-26,29 C-34,21 -36,9 -36,-6 Z"
          fill="#07080c"
        />
        <path
          d="M-20,-30 C-6,-37 14,-36 25,-28"
          stroke="#ffffff"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M16,-17 C24,-13 29,-6 30,3"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M-36,-2 C-50,-2 -54,11 -45,21 C-38,29 -25,28 -18,21"
          fill="#07080c"
          stroke="#ffffff"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="-28" y="46" width="52" height="25" rx="5" fill="#07080c" />
        <rect x="-19" y="54" width="34" height="8.5" rx="2.5" fill="#ffffff" />
      </g>

      {/* Right Wordmark: Heavy Bold Italic IRB cut by diagonal slash (no background) */}
      <g mask={`url(#${slashLeftMask})`}>
        <text
          x="212"
          y="162"
          fill="#ffffff"
          fontFamily='"Barlow Condensed", "Arial Black", sans-serif'
          fontStyle="italic"
          fontWeight="900"
          fontSize="168"
          letterSpacing="-6"
        >
          IRB
        </text>
      </g>

      <g mask={`url(#${slashRightMask})`} transform="translate(5 -3)">
        <text
          x="212"
          y="162"
          fill="#ffffff"
          fontFamily='"Barlow Condensed", "Arial Black", sans-serif'
          fontStyle="italic"
          fontWeight="900"
          fontSize="168"
          letterSpacing="-6"
        >
          IRB
        </text>
      </g>

      {/* Tapered Razor Diagonal Slash Accent */}
      <polygon points="498,10 502,12 374,202 371,200" fill="#ffffff" fillOpacity="0.92" />
    </svg>
  );
};
