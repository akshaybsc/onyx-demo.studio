import React from "react";

/**
 * Suspended macro-detailed pair of roasted coffee beans (Stage 01)
 */
export function WholeBeansGraphic() {
  return (
    <svg viewBox="0 0 420 260" className="stage-svg stage-svg-beans" shapeRendering="geometricPrecision" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="beanGradLeft" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#7C4D32" />
          <stop offset="48%" stopColor="#3B2012" />
          <stop offset="100%" stopColor="#1B0D06" />
        </radialGradient>
        <radialGradient id="beanGradRight" cx="62%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#855337" />
          <stop offset="48%" stopColor="#3E2213" />
          <stop offset="100%" stopColor="#190C06" />
        </radialGradient>
        <radialGradient id="beanSpecular" cx="35%" cy="25%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <filter id="beanShadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="14" floodColor="#1A0E08" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Left Bean */}
      <g transform="translate(148, 125) rotate(-18)" filter="url(#beanShadow)">
        <ellipse cx="0" cy="0" rx="54" ry="82" fill="url(#beanGradLeft)" />
        <ellipse cx="-14" cy="-22" rx="30" ry="44" fill="url(#beanSpecular)" />
        <path
          d="M -4 -76 C 14 -32, -16 28, 5 76"
          stroke="#120703"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M -1 -74 C 16 -30, -13 28, 7 74"
          stroke="#9B6749"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.6"
        />
      </g>

      {/* Right Bean */}
      <g transform="translate(272, 128) rotate(22)" filter="url(#beanShadow)">
        <ellipse cx="0" cy="0" rx="54" ry="82" fill="url(#beanGradRight)" />
        <ellipse cx="-12" cy="-24" rx="28" ry="42" fill="url(#beanSpecular)" />
        <path
          d="M 4 -76 C -15 -28, 16 30, -4 76"
          stroke="#120703"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 1 -74 C -17 -28, 13 30, -6 74"
          stroke="#A67050"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.6"
        />
      </g>
    </svg>
  );
}

/**
 * Glass-and-brass laboratory brewing/grinding chamber (Stages 01 -> 02)
 */
export function GrindChamberGraphic({ fillProgress = 0.45 }) {
  const clamped = Math.max(0.22, Math.min(0.85, fillProgress));
  const liquidTop = 415 - clamped * 175;

  return (
    <svg viewBox="0 0 460 520" className="stage-svg stage-svg-chamber" shapeRendering="geometricPrecision" fill="none" style={{ overflow: "visible" }} aria-hidden="true">
      <defs>
        <linearGradient id="glassWall" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="16%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="50%" stopColor="#E9E5DD" stopOpacity="0.08" />
          <stop offset="86%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.58" />
        </linearGradient>
        <linearGradient id="coffeeBedGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4A2717" />
          <stop offset="35%" stopColor="#2B160C" />
          <stop offset="100%" stopColor="#140904" />
        </linearGradient>
        <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6CC89" />
          <stop offset="48%" stopColor="#C5A358" />
          <stop offset="100%" stopColor="#84682C" />
        </linearGradient>
        <linearGradient id="brassVert" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E9D092" />
          <stop offset="50%" stopColor="#B89448" />
          <stop offset="100%" stopColor="#755A22" />
        </linearGradient>
        <clipPath id="cylinderInteriorClip">
          <rect x="135" y="130" width="190" height="300" rx="18" />
        </clipPath>
        <filter id="chamberShadow" filterUnits="userSpaceOnUse" x="-60" y="20" width="580" height="520">
          <feDropShadow dx="0" dy="22" stdDeviation="18" floodColor="#141414" floodOpacity="0.14" />
        </filter>
      </defs>

      {/* Soft Table Shadow */}
      <ellipse cx="230" cy="444" rx="116" ry="18" fill="#141414" opacity="0.09" />

      {/* Brass Spigot Valve on Lower-Left */}
      <g filter="url(#chamberShadow)">
        <rect x="86" y="348" width="52" height="18" rx="4" fill="url(#brassVert)" />
        <path
          d="M 86 357 L 64 357 C 56 357 52 362 52 370 L 52 388"
          stroke="url(#brassGrad)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <rect x="65" y="328" width="16" height="24" rx="4" fill="url(#brassGrad)" />
        <rect x="53" y="322" width="40" height="8" rx="4" fill="url(#brassGrad)" />
      </g>

      {/* Coffee Grounds & Espresso Bed Inside Glass */}
      <g clipPath="url(#cylinderInteriorClip)">
        <rect x="135" y={liquidTop} width="190" height={435 - liquidTop} fill="url(#coffeeBedGrad)" />
        {/* Rich Crema / Grounds Surface */}
        <ellipse cx="230" cy={liquidTop} rx="95" ry="13" fill="#683D27" />
        <ellipse cx="230" cy={liquidTop} rx="78" ry="8" fill="#8D583B" opacity="0.45" />
        {/* Grounds texture speckles */}
        <circle cx="176" cy={liquidTop + 26} r="2.2" fill="#7D4E35" opacity="0.55" />
        <circle cx="212" cy={liquidTop + 42} r="1.8" fill="#7D4E35" opacity="0.45" />
        <circle cx="268" cy={liquidTop + 34} r="2.5" fill="#7D4E35" opacity="0.5" />
        <circle cx="242" cy={liquidTop + 62} r="2" fill="#7D4E35" opacity="0.4" />
        <circle cx="192" cy={liquidTop + 70} r="1.6" fill="#7D4E35" opacity="0.4" />
      </g>

      {/* Glass Cylinder Body */}
      <g filter="url(#chamberShadow)">
        <rect
          x="130"
          y="124"
          width="200"
          height="312"
          rx="20"
          fill="url(#glassWall)"
          stroke="#CFCBC3"
          strokeWidth="2"
        />
        {/* Top Rim */}
        <ellipse
          cx="230"
          cy="126"
          rx="100"
          ry="16"
          fill="rgba(255,255,255,0.45)"
          stroke="#C8C3BA"
          strokeWidth="2"
        />
        {/* Specular Vertical Highlight */}
        <rect x="148" y="148" width="14" height="260" rx="7" fill="#FFFFFF" opacity="0.48" />
        <rect x="304" y="152" width="6" height="252" rx="3" fill="#FFFFFF" opacity="0.34" />
      </g>

      {/* Precision Measurement Ticks */}
      <g stroke="#7A766E" strokeWidth="1.4" opacity="0.55">
        <line x1="292" y1="210" x2="314" y2="210" />
        <line x1="300" y1="245" x2="314" y2="245" />
        <line x1="292" y1="280" x2="314" y2="280" />
        <line x1="300" y1="315" x2="314" y2="315" />
        <line x1="292" y1="350" x2="314" y2="350" />
      </g>
    </svg>
  );
}

/**
 * Fluted terracotta V60 ceramic dripper + glass server carafe + gooseneck pour (Stage 04)
 */
export function PourOverDripperGraphic({ brewProgress = 0.5 }) {
  const carafeLevel = 342 - Math.max(0, Math.min(1, brewProgress)) * 68;

  return (
    <svg viewBox="0 0 540 520" className="stage-svg stage-svg-dripper" shapeRendering="geometricPrecision" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="terracottaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7C3C24" />
          <stop offset="32%" stopColor="#B86646" />
          <stop offset="68%" stopColor="#9D5336" />
          <stop offset="100%" stopColor="#6D331E" />
        </linearGradient>
        <linearGradient id="woodCollar" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#5C3B24" />
          <stop offset="45%" stopColor="#8E6240" />
          <stop offset="100%" stopColor="#4F321E" />
        </linearGradient>
        <linearGradient id="amberCoffee" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8A3E1D" stopOpacity="0.92" />
          <stop offset="45%" stopColor="#4D1E0C" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#260D04" stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id="kettleBlack" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B3B3B" />
          <stop offset="50%" stopColor="#1A1A1A" />
          <stop offset="100%" stopColor="#0C0C0C" />
        </linearGradient>
        <linearGradient id="waterStream" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E6F2F5" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#BFE0EA" stopOpacity="0.7" />
        </linearGradient>
        <clipPath id="carafeClip">
          <path d="M 164 275 L 336 275 L 366 420 C 370 438 354 452 332 452 L 168 452 C 146 452 130 438 134 420 Z" />
        </clipPath>
        <filter id="v60Shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#141414" floodOpacity="0.14" />
        </filter>
      </defs>

      {/* Base Shadow */}
      <ellipse cx="250" cy="462" rx="120" ry="16" fill="#141414" opacity="0.1" />

      {/* Glass Server Carafe Handle */}
      <path
        d="M 340 294 C 392 294 396 382 350 398"
        stroke="#C7C3BA"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 340 294 C 392 294 396 382 350 398"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.65"
        fill="none"
      />

      {/* Amber Coffee Inside Carafe */}
      <g clipPath="url(#carafeClip)">
        <rect x="125" y={carafeLevel} width="250" height={460 - carafeLevel} fill="url(#amberCoffee)" />
        <ellipse cx="250" cy={carafeLevel} rx="108" ry="12" fill="#A55029" opacity="0.82" />
      </g>

      {/* Drip stream from V60 into carafe */}
      <path
        d="M 250 264 L 250 340"
        stroke="#62260F"
        strokeWidth="3"
        strokeLinecap="round"
        className="liquid-stream-flow"
        opacity="0.72"
      />

      {/* Glass Carafe Outer Shell */}
      <g filter="url(#v60Shadow)">
        <path
          d="M 164 275 L 336 275 L 366 420 C 370 438 354 452 332 452 L 168 452 C 146 452 130 438 134 420 Z"
          fill="rgba(255,255,255,0.2)"
          stroke="#CFCBC2"
          strokeWidth="2.2"
        />
        <path
          d="M 168 292 L 148 416"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.52"
        />
      </g>

      {/* Wooden Support Collar */}
      <rect x="148" y="258" width="204" height="18" rx="9" fill="url(#woodCollar)" />

      {/* Fluted Terracotta V60 Dripper */}
      <g filter="url(#v60Shadow)">
        <path d="M 134 114 L 366 114 L 284 260 L 216 260 Z" fill="url(#terracottaGrad)" />
        {/* Fluting ribs */}
        <path d="M 164 118 L 225 256" stroke="#6E331D" strokeWidth="2.2" opacity="0.55" />
        <path d="M 198 118 L 236 256" stroke="#D38564" strokeWidth="2" opacity="0.55" />
        <path d="M 234 118 L 247 256" stroke="#6E331D" strokeWidth="2.2" opacity="0.5" />
        <path d="M 270 118 L 258 256" stroke="#D38564" strokeWidth="2" opacity="0.55" />
        <path d="M 306 118 L 269 256" stroke="#6E331D" strokeWidth="2.2" opacity="0.55" />
        <path d="M 338 118 L 278 256" stroke="#D38564" strokeWidth="2" opacity="0.45" />
        {/* Top Rim & Coffee Bloom Inside */}
        <ellipse cx="250" cy="114" rx="116" ry="22" fill="#8C4329" stroke="#C57757" strokeWidth="2" />
        <ellipse cx="250" cy="116" rx="98" ry="15" fill="#3B2012" />
        <ellipse cx="246" cy="116" rx="48" ry="8" fill="#8C583B" opacity="0.7" />
      </g>

      {/* Matte-Black Gooseneck Kettle Spout from Top-Right */}
      <g>
        <path
          d="M 520 44 C 460 54 432 94 378 82 C 344 74 328 42 292 54"
          stroke="url(#kettleBlack)"
          strokeWidth="18"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 518 40 C 458 50 430 90 378 78"
          stroke="#5C5C5C"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.55"
          fill="none"
        />
      </g>

      {/* Pouring Water Stream */}
      <path
        d="M 290 56 C 272 68 258 92 252 117"
        stroke="url(#waterStream)"
        strokeWidth="4.5"
        strokeLinecap="round"
        className="liquid-stream-flow"
      />
      <circle cx="252" cy="117" r="6" fill="#B97B55" opacity="0.65" />
    </svg>
  );
}

/**
 * Tilted glass carafe pouring amber coffee into speckled stoneware mug (Stage 05)
 */
export function CarafePourGraphic() {
  return (
    <svg viewBox="0 0 540 520" className="stage-svg stage-svg-dripper" shapeRendering="geometricPrecision" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="pourStreamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A64B22" />
          <stop offset="50%" stopColor="#63250C" />
          <stop offset="100%" stopColor="#3B1405" />
        </linearGradient>
        <linearGradient id="stonewareBody" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#DCD5C9" />
          <stop offset="35%" stopColor="#F4EFE6" />
          <stop offset="75%" stopColor="#E6DFD3" />
          <stop offset="100%" stopColor="#C8C0B2" />
        </linearGradient>
        <filter id="pourShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#141414" floodOpacity="0.14" />
        </filter>
      </defs>

      {/* Ground Shadow under Mug */}
      <ellipse cx="290" cy="458" rx="92" ry="15" fill="#141414" opacity="0.1" />

      {/* Tilted Glass Carafe Top-Left */}
      <g transform="translate(150, 128) rotate(36)" filter="url(#pourShadow)">
        <path
          d="M -66 -70 L 66 -70 L 90 52 C 92 68 78 82 58 82 L -58 82 C -78 82 -92 68 -90 52 Z"
          fill="rgba(255,255,255,0.28)"
          stroke="#CAC5BC"
          strokeWidth="2.2"
        />
        {/* Remaining amber coffee angled inside tilted carafe */}
        <path
          d="M -52 10 L 78 -20 L 86 52 C 88 66 74 78 56 78 L -56 78 C -72 78 -84 68 -82 52 Z"
          fill="#63240C"
          opacity="0.9"
        />
        <path d="M -52 -55 L -68 48" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
      </g>

      {/* Glossy Arcing Coffee Stream */}
      <path
        d="M 218 148 C 266 176, 286 248, 290 326"
        stroke="url(#pourStreamGrad)"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 222 152 C 264 182, 282 248, 287 322"
        stroke="#C77346"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="liquid-stream-flow"
        opacity="0.72"
        fill="none"
      />

      {/* Speckled Stoneware Mug */}
      <g filter="url(#pourShadow)">
        {/* Mug Handle */}
        <path
          d="M 366 336 C 414 336 414 416 362 416"
          stroke="#E7E0D4"
          strokeWidth="16"
          strokeLinecap="round"
          fill="none"
        />
        {/* Mug Body */}
        <path
          d="M 206 314 L 374 314 L 364 432 C 362 448 346 458 326 458 L 254 458 C 234 458 218 448 216 432 Z"
          fill="url(#stonewareBody)"
        />
        {/* Stoneware Speckles */}
        <circle cx="240" cy="356" r="1.8" fill="#7C6E5D" opacity="0.55" />
        <circle cx="272" cy="392" r="2.2" fill="#7C6E5D" opacity="0.5" />
        <circle cx="318" cy="368" r="1.6" fill="#7C6E5D" opacity="0.6" />
        <circle cx="338" cy="414" r="2" fill="#7C6E5D" opacity="0.5" />
        <circle cx="255" cy="422" r="1.7" fill="#7C6E5D" opacity="0.45" />
        <circle cx="298" cy="436" r="2.1" fill="#7C6E5D" opacity="0.55" />
        <circle cx="226" cy="394" r="1.5" fill="#7C6E5D" opacity="0.5" />
        {/* Rim & Coffee Splash */}
        <ellipse cx="290" cy="314" rx="84" ry="18" fill="#DDD5C8" />
        <ellipse cx="290" cy="316" rx="74" ry="13" fill="#461A09" />
        <ellipse cx="290" cy="316" rx="34" ry="6" fill="#9E5734" opacity="0.7" />
      </g>
    </svg>
  );
}

/**
 * Overhead / 3-4 Speckled Stoneware Mug with Rosetta Latte Art & Scattered Beans (Stage 06)
 */
export function LatteArtCupGraphic() {
  return (
    <svg viewBox="0 0 520 480" className="stage-svg stage-svg-latte" shapeRendering="geometricPrecision" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="cremaSurface" cx="46%" cy="44%" r="55%">
          <stop offset="0%" stopColor="#B87A4B" />
          <stop offset="55%" stopColor="#8A4F2B" />
          <stop offset="100%" stopColor="#5E3016" />
        </radialGradient>
        <radialGradient id="mugRimGrad" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F5F0E7" />
          <stop offset="65%" stopColor="#E4DDD0" />
          <stop offset="100%" stopColor="#C8BFB1" />
        </radialGradient>
        <filter id="cupDrop" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="22" stdDeviation="20" floodColor="#141414" floodOpacity="0.16" />
        </filter>
      </defs>

      {/* Scattered Whole Coffee Beans Around Mug */}
      <g transform="translate(105, 164) rotate(-32)">
        <ellipse cx="0" cy="0" rx="14" ry="22" fill="#321B0F" />
        <path d="M 0 -19 C 4 -6, -4 6, 0 19" stroke="#120703" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g transform="translate(132, 376) rotate(48)">
        <ellipse cx="0" cy="0" rx="13" ry="20" fill="#3D2112" />
        <path d="M 0 -17 C -4 -5, 4 5, 0 17" stroke="#120703" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g transform="translate(402, 138) rotate(28)">
        <ellipse cx="0" cy="0" rx="14" ry="21" fill="#351C0F" />
        <path d="M 0 -18 C 3 -6, -3 6, 0 18" stroke="#120703" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g transform="translate(422, 342) rotate(-24)">
        <ellipse cx="0" cy="0" rx="15" ry="23" fill="#2D170C" />
        <path d="M 0 -20 C -4 -7, 4 7, 0 20" stroke="#120703" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g transform="translate(204, 418) rotate(68)">
        <ellipse cx="0" cy="0" rx="12" ry="19" fill="#432414" />
        <path d="M 0 -16 C 3 -5, -3 5, 0 16" stroke="#120703" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Speckled Mug Base & Handle */}
      <g filter="url(#cupDrop)">
        {/* Handle */}
        <path
          d="M 380 212 C 440 202 444 282 378 278"
          stroke="#E4DDD0"
          strokeWidth="22"
          strokeLinecap="round"
          fill="none"
        />
        {/* Ceramic Rim */}
        <circle cx="260" cy="240" r="134" fill="url(#mugRimGrad)" />
        {/* Ceramic Speckles */}
        <circle cx="152" cy="182" r="2.2" fill="#7D6F5E" opacity="0.55" />
        <circle cx="372" cy="196" r="2" fill="#7D6F5E" opacity="0.55" />
        <circle cx="164" cy="312" r="2.4" fill="#7D6F5E" opacity="0.5" />
        <circle cx="348" cy="322" r="1.9" fill="#7D6F5E" opacity="0.55" />
        <circle cx="256" cy="116" r="1.7" fill="#7D6F5E" opacity="0.5" />

        {/* Crema Cup Interior */}
        <circle cx="260" cy="240" r="114" fill="url(#cremaSurface)" />

        {/* Rosetta Microfoam Latte Art */}
        <g fill="#FAF6EE" opacity="0.96">
          {/* Heart Crown */}
          <path d="M 260 194 C 242 162, 200 176, 224 206 C 240 222, 256 226, 260 228 C 264 226, 280 222, 296 206 C 320 176, 278 162, 260 194 Z" />
          {/* Rosetta Leaves */}
          <path d="M 260 232 C 232 222, 198 228, 212 246 C 228 256, 250 250, 260 246 C 270 250, 292 256, 308 246 C 322 228, 288 222, 260 232 Z" />
          <path d="M 260 254 C 234 248, 206 256, 218 272 C 234 282, 252 274, 260 270 C 268 274, 286 282, 302 272 C 314 256, 286 248, 260 254 Z" />
          <path d="M 260 276 C 238 272, 220 282, 230 296 C 244 304, 255 294, 260 290 C 265 294, 276 304, 290 296 C 300 282, 282 272, 260 276 Z" />
          <path d="M 260 296 C 246 296, 236 306, 246 316 C 254 322, 259 314, 260 310 C 261 314, 266 322, 274 316 C 284 306, 274 296, 260 296 Z" />
          {/* Fine center pull stem */}
          <path d="M 260 178 L 260 326" stroke="#8C4F2B" strokeWidth="2.8" strokeLinecap="round" opacity="0.65" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Minimalist specialty coffee pouch graphic for weekly catalog
 */
export function CoffeeBagGraphic({
  pouchColor = "#C59B6D",
  labelAccent = "#9D5336",
  shortLabel = "WORKA SAKARO",
  roastLevel = "LIGHT ROAST",
  size = "default",
}) {
  const width = size === "thumb" ? 44 : 185;
  const height = size === "thumb" ? 56 : 235;

  return (
    <svg viewBox="0 0 210 265" width={width} height={height} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`pouchShade-${shortLabel}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.14" />
          <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="78%" stopColor="#000000" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
        </linearGradient>
        <filter id="bagShadow" x="-20%" y="-15%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#141414" floodOpacity="0.16" />
        </filter>
      </defs>

      <ellipse cx="105" cy="248" rx="64" ry="8" fill="#141414" opacity="0.12" />

      <g filter="url(#bagShadow)">
        {/* Pouch Body */}
        <path
          d="M 46 28 L 164 28 L 174 228 C 174 238 164 244 152 244 L 58 244 C 46 244 36 238 36 228 Z"
          fill={pouchColor}
        />
        <path
          d="M 46 28 L 164 28 L 174 228 C 174 238 164 244 152 244 L 58 244 C 46 244 36 238 36 228 Z"
          fill={`url(#pouchShade-${shortLabel})`}
        />

        {/* Top Heat-Seal Crimp & Zip Seam */}
        <rect x="46" y="28" width="118" height="14" fill="#000000" opacity="0.12" />
        <line x1="45" y1="54" x2="165" y2="54" stroke="#000000" strokeOpacity="0.15" strokeWidth="1.5" />

        {/* Editorial Paper Label */}
        <rect x="54" y="76" width="102" height="122" rx="4" fill="#F8F8F6" />
        <rect x="54" y="76" width="102" height="6" rx="2" fill={labelAccent} />

        {size !== "thumb" && (
          <>
            <text
              x="66"
              y="104"
              fill="#141414"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontSize="16"
              fontWeight="600"
              letterSpacing="-0.02em"
            >
              Onyx
            </text>
            <text
              x="66"
              y="134"
              fill="#141414"
              fontFamily="Inter, sans-serif"
              fontSize="8.5"
              fontWeight="600"
              letterSpacing="0.08em"
            >
              {shortLabel}
            </text>
            <text
              x="66"
              y="150"
              fill="#6E6B65"
              fontFamily="Inter, sans-serif"
              fontSize="6"
              fontWeight="500"
              letterSpacing="0.08em"
            >
              {roastLevel}
            </text>
            <line x1="66" y1="166" x2="144" y2="166" stroke="#141414" strokeOpacity="0.12" strokeWidth="1" />
            <text
              x="66"
              y="182"
              fill="#8E8B84"
              fontFamily="Inter, sans-serif"
              fontSize="6.5"
              letterSpacing="0.06em"
            >
              250G · WHOLE BEAN
            </text>
          </>
        )}
      </g>
    </svg>
  );
}
