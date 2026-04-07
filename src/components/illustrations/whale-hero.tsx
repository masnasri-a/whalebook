export function WhaleHero({ className }: { className?: string }) {
  return (
    <>
      <style>{`
        @keyframes whale-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes bubble-rise {
          0% { opacity: 0.7; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-40px) scale(0.5); }
        }
        .whale-float { animation: whale-float 4s ease-in-out infinite; }
        .bubble-1 { animation: bubble-rise 3s ease-out infinite; }
        .bubble-2 { animation: bubble-rise 3.5s ease-out 0.8s infinite; }
        .bubble-3 { animation: bubble-rise 4s ease-out 1.6s infinite; }
      `}</style>
      <svg
        viewBox="0 0 400 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="hero-ocean" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8E0ED" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#4A9DB5" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="hero-whale-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A9DB5" />
            <stop offset="100%" stopColor="#1A3E6F" />
          </linearGradient>
          <linearGradient id="hero-whale-belly" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8E0ED" />
            <stop offset="100%" stopColor="#89CDE0" />
          </linearGradient>
        </defs>

        {/* Ocean background */}
        <rect width="400" height="300" fill="url(#hero-ocean)" rx="12" />

        {/* Water surface shimmer */}
        <path
          d="M0 220 Q40 210 80 220 T160 218 T240 222 T320 218 T400 220 V300 H0Z"
          fill="#4A9DB5"
          opacity="0.08"
        />
        <path
          d="M0 240 Q50 232 100 240 T200 238 T300 242 T400 238 V300 H0Z"
          fill="#1A3E6F"
          opacity="0.06"
        />

        {/* Small fish left */}
        <g opacity="0.3">
          <ellipse cx="55" cy="230" rx="8" ry="4" fill="#F5A623" />
          <polygon points="63,230 70,226 70,234" fill="#F5A623" />
          <circle cx="50" cy="229" r="1" fill="#1A3E6F" />
        </g>

        {/* Small fish right */}
        <g opacity="0.25">
          <ellipse cx="340" cy="250" rx="6" ry="3" fill="#F07B6B" />
          <polygon points="346,250 352,247 352,253" fill="#F07B6B" />
          <circle cx="336" cy="249" r="0.8" fill="#1A3E6F" />
        </g>

        {/* Floating whale group */}
        <g className="whale-float">
          {/* Water spout */}
          <path
            d="M205 68 Q200 50 195 40 M205 68 Q210 48 215 38"
            stroke="#B8E0ED"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.6"
          />
          <circle cx="193" cy="36" r="3" fill="#B8E0ED" opacity="0.4" />
          <circle cx="217" cy="34" r="2.5" fill="#B8E0ED" opacity="0.35" />
          <circle cx="205" cy="30" r="2" fill="#B8E0ED" opacity="0.3" />

          {/* Whale body */}
          <ellipse cx="200" cy="140" rx="95" ry="60" fill="url(#hero-whale-body)" />

          {/* Whale belly */}
          <ellipse cx="195" cy="158" rx="70" ry="35" fill="url(#hero-whale-belly)" />

          {/* Belly lines */}
          <path d="M150 148 Q195 152 240 148" stroke="#4A9DB5" strokeWidth="0.5" opacity="0.3" />
          <path d="M155 155 Q195 159 235 155" stroke="#4A9DB5" strokeWidth="0.5" opacity="0.3" />
          <path d="M160 162 Q195 166 230 162" stroke="#4A9DB5" strokeWidth="0.5" opacity="0.3" />

          {/* Tail */}
          <path
            d="M295 135 Q330 110 345 90 Q320 120 310 135 Q320 155 345 185 Q330 165 295 145"
            fill="#1A3E6F"
          />

          {/* Dorsal fin */}
          <path
            d="M220 82 Q235 60 250 80 Q240 85 225 85Z"
            fill="#1A3E6F"
            opacity="0.8"
          />

          {/* Pectoral fin (bottom) */}
          <path
            d="M160 170 Q140 200 125 195 Q135 180 150 168Z"
            fill="#1A3E6F"
            opacity="0.7"
          />

          {/* Eye */}
          <circle cx="130" cy="125" r="8" fill="white" />
          <circle cx="128" cy="124" r="5" fill="#1A3E6F" />
          <circle cx="126" cy="122" r="2" fill="white" />

          {/* Eyebrow (friendly) */}
          <path
            d="M120 114 Q128 110 138 113"
            stroke="#1A3E6F"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Smile */}
          <path
            d="M118 145 Q130 158 148 150"
            stroke="#1A3E6F"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Blush */}
          <circle cx="115" cy="140" r="6" fill="#F07B6B" opacity="0.25" />

          {/* Headphones band */}
          <path
            d="M112 108 Q115 80 145 78 Q170 78 175 100"
            stroke="#1A3E6F"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Left ear cup */}
          <rect x="104" y="104" width="16" height="20" rx="5" fill="#F5A623" />
          <rect x="107" y="107" width="10" height="14" rx="3" fill="#D4900F" />
          {/* Right ear cup */}
          <rect x="167" y="96" width="16" height="20" rx="5" fill="#F5A623" />
          <rect x="170" y="99" width="10" height="14" rx="3" fill="#D4900F" />

          {/* Book held by flipper */}
          <g transform="translate(140, 175) rotate(-15)">
            {/* Book cover */}
            <rect x="0" y="0" width="40" height="30" rx="2" fill="#1A3E6F" />
            {/* Book spine */}
            <rect x="0" y="0" width="5" height="30" rx="1" fill="#0F2A4D" />
            {/* Pages */}
            <rect x="6" y="2" width="32" height="26" rx="1" fill="#F5A623" opacity="0.9" />
            <rect x="8" y="4" width="28" height="22" rx="1" fill="#FFF8E7" />
            {/* Text lines */}
            <line x1="11" y1="9" x2="32" y2="9" stroke="#1A3E6F" strokeWidth="1" opacity="0.3" />
            <line x1="11" y1="13" x2="30" y2="13" stroke="#1A3E6F" strokeWidth="1" opacity="0.3" />
            <line x1="11" y1="17" x2="28" y2="17" stroke="#1A3E6F" strokeWidth="1" opacity="0.3" />
            <line x1="11" y1="21" x2="25" y2="21" stroke="#1A3E6F" strokeWidth="1" opacity="0.3" />
          </g>
        </g>

        {/* Bubbles */}
        <circle className="bubble-1" cx="280" cy="180" r="4" fill="#B8E0ED" opacity="0.5" />
        <circle className="bubble-2" cx="295" cy="195" r="3" fill="#B8E0ED" opacity="0.4" />
        <circle className="bubble-3" cx="270" cy="200" r="2.5" fill="#B8E0ED" opacity="0.45" />

        {/* Decorative seaweed left */}
        <path
          d="M30 300 Q25 270 35 255 Q28 240 38 225"
          stroke="#4A9DB5"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.2"
        />
        <path
          d="M50 300 Q45 275 55 260 Q48 248 55 235"
          stroke="#1A3E6F"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.15"
        />

        {/* Decorative seaweed right */}
        <path
          d="M370 300 Q365 272 375 258 Q368 245 378 230"
          stroke="#4A9DB5"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.2"
        />
      </svg>
    </>
  );
}
