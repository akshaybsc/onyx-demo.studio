import React, { useId } from 'react';

const BAG_STYLES = {
  tan: {
    base: '#C49A6C',
    light: '#D7B38A',
    dark: '#A37A50',
    side: '#8E6740',
    top: '#CFA87E',
    accent: '#9D5336',
    shadow: 'rgba(92, 66, 38, 0.24)',
  },
  espresso: {
    base: '#2D1B12',
    light: '#432B1E',
    dark: '#1D110B',
    side: '#140B07',
    top: '#382217',
    accent: '#C5A358',
    shadow: 'rgba(20, 14, 10, 0.34)',
  },
  sage: {
    base: '#7F907D',
    light: '#97A895',
    dark: '#637461',
    side: '#51614F',
    top: '#8E9F8B',
    accent: '#2F3E2E',
    shadow: 'rgba(58, 74, 56, 0.25)',
  },
};

export default function CoffeeBagArt({ bagColor = 'tan', name = '', origin, roastLevel, price }) {
  const uid = useId().replace(/:/g, '');
  const palette = BAG_STYLES[bagColor] || BAG_STYLES.tan;
  const words = name.toUpperCase().split(' ');
  const line1 = words[0] || '';
  const line2 = words.slice(1).join(' ');

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '6px 0 10px',
      }}
    >
      <svg
        viewBox="0 0 240 296"
        width="195"
        height="240"
        role="img"
        aria-label={`${name} standing coffee pouch`}
      >
        <defs>
          <linearGradient id={`pouchBody-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={palette.dark} />
            <stop offset="22%" stopColor={palette.light} />
            <stop offset="56%" stopColor={palette.base} />
            <stop offset="88%" stopColor={palette.dark} />
            <stop offset="100%" stopColor={palette.side} />
          </linearGradient>
          <linearGradient id={`pouchTop-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.light} />
            <stop offset="55%" stopColor={palette.top} />
            <stop offset="100%" stopColor={palette.dark} />
          </linearGradient>
          <linearGradient id={`pouchCrease-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
            <stop offset="48%" stopColor="rgba(255,255,255,0.0)" />
            <stop offset="52%" stopColor="rgba(0,0,0,0.12)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.0)" />
          </linearGradient>
          <radialGradient id={`floorShadow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.shadow} />
            <stop offset="65%" stopColor="rgba(20,20,20,0.08)" />
            <stop offset="100%" stopColor="rgba(20,20,20,0)" />
          </radialGradient>
          <filter id={`labelDrop-${uid}`} x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.14" />
          </filter>
        </defs>

        {/* Ground contact studio shadow */}
        <ellipse cx="120" cy="268" rx="76" ry="14" fill={`url(#floorShadow-${uid})`} />

        {/* Left & Right side gussets */}
        <path d="M52 46 L66 46 L60 258 L40 246 Q46 144 52 46 Z" fill={palette.side} />
        <path d="M174 46 L188 46 Q194 144 200 246 L180 258 L174 46 Z" fill={palette.side} />

        {/* Top heat-sealed crimp */}
        <path d="M56 24 L184 24 L190 46 L50 46 Z" fill={`url(#pouchTop-${uid})`} />
        <line x1="56" y1="30" x2="184" y2="30" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
        <line x1="54" y1="35" x2="186" y2="35" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
        <line x1="52" y1="40" x2="188" y2="40" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        {/* Tear notch */}
        <path d="M51 39 L56 41 L51 43" fill="#F2F1ED" />
        <path d="M189 39 L184 41 L189 43" fill="#F2F1ED" />

        {/* Main standing pouch front */}
        <path
          d="M54 46 L186 46 C188 124, 191 200, 184 258 Q120 271 56 258 C49 200, 52 124, 54 46 Z"
          fill={`url(#pouchBody-${uid})`}
        />

        {/* Realistic matte pouch fold highlights */}
        <path
          d="M54 46 L186 46 C188 124, 191 200, 184 258 Q120 271 56 258 C49 200, 52 124, 54 46 Z"
          fill={`url(#pouchCrease-${uid})`}
          opacity="0.7"
        />
        <path
          d="M64 218 Q120 232 176 218 L181 255 Q120 268 59 255 Z"
          fill="rgba(0,0,0,0.08)"
        />

        {/* One-way degassing valve */}
        <circle cx="120" cy="69" r="5.5" fill="rgba(255,255,255,0.18)" />
        <circle cx="120" cy="69" r="2.2" fill="rgba(0,0,0,0.28)" />

        {/* Crisp cream-white paper front label */}
        <rect
          x="74"
          y="92"
          width="92"
          height="136"
          rx="2.5"
          fill="#FAF9F6"
          filter={`url(#labelDrop-${uid})`}
        />
        <rect
          x="74"
          y="92"
          width="92"
          height="136"
          rx="2.5"
          fill="none"
          stroke="rgba(20,20,20,0.08)"
          strokeWidth="0.75"
        />

        {/* Subtle label accent bar */}
        <rect x="74" y="92" width="92" height="3.5" rx="1" fill={palette.accent} opacity="0.88" />

        <text
          x="120"
          y="115"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontWeight="500"
          fontSize="17"
          letterSpacing="-0.02em"
          fill="#141414"
        >
          Onyx.
        </text>
        <line x1="90" y1="123" x2="150" y2="123" stroke="rgba(20,20,20,0.14)" strokeWidth="0.75" />

        <text
          x="120"
          y="141"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="600"
          fontSize="7.4"
          letterSpacing="0.06em"
          fill="#141414"
        >
          {line1}
        </text>
        {line2 && (
          <text
            x="120"
            y="152"
            textAnchor="middle"
            fontFamily="Inter, sans-serif"
            fontWeight="600"
            fontSize="7.4"
            letterSpacing="0.06em"
            fill="#141414"
          >
            {line2}
          </text>
        )}

        <text
          x="120"
          y="170"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="400"
          fontSize="5.8"
          letterSpacing="0.08em"
          fill="#5C5A55"
        >
          {(origin || '').toUpperCase()}
        </text>
        <text
          x="120"
          y="181"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="400"
          fontSize="5.6"
          letterSpacing="0.08em"
          fill="#8E8B84"
        >
          {(roastLevel || '').toUpperCase()} · WHOLE BEAN
        </text>

        <line x1="92" y1="194" x2="148" y2="194" stroke="rgba(20,20,20,0.1)" strokeWidth="0.75" />

        <text
          x="120"
          y="212"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontWeight="500"
          fontSize="12"
          fill="#141414"
        >
          {price} · 250G
        </text>
      </svg>
    </div>
  );
}
