export function WhaleReading({ className }: { className?: string }) {
  return (
    <>
      <style>{`
        @keyframes reading-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .reading-bob { animation: reading-bob 3.5s ease-in-out infinite; }
      `}</style>
      <svg
        viewBox="0 0 200 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="reading-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A9DB5" />
            <stop offset="100%" stopColor="#1A3E6F" />
          </linearGradient>
          <linearGradient id="reading-belly" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8E0ED" />
            <stop offset="100%" stopColor="#89CDE0" />
          </linearGradient>
        </defs>

        <g className="reading-bob">
          {/* Whale body */}
          <ellipse cx="95" cy="75" rx="60" ry="38" fill="url(#reading-body)" />

          {/* Belly */}
          <ellipse cx="92" cy="86" rx="42" ry="22" fill="url(#reading-belly)" />

          {/* Belly lines */}
          <path d="M65 80 Q92 83 120 80" stroke="#4A9DB5" strokeWidth="0.4" opacity="0.3" />
          <path d="M68 86 Q92 89 116 86" stroke="#4A9DB5" strokeWidth="0.4" opacity="0.3" />

          {/* Tail */}
          <path
            d="M155 72 Q175 55 185 42 Q172 62 165 72 Q172 82 185 100 Q175 88 155 78"
            fill="#1A3E6F"
          />

          {/* Dorsal fin */}
          <path
            d="M112 38 Q122 24 130 37 Q124 40 115 40Z"
            fill="#1A3E6F"
            opacity="0.8"
          />

          {/* Pectoral fin */}
          <path
            d="M72 98 Q58 118 50 115 Q56 104 66 96Z"
            fill="#1A3E6F"
            opacity="0.7"
          />

          {/* Eye */}
          <circle cx="55" cy="66" r="5.5" fill="white" />
          <circle cx="53.5" cy="65" r="3.5" fill="#1A3E6F" />
          <circle cx="52" cy="63.5" r="1.3" fill="white" />

          {/* Happy eyebrow */}
          <path
            d="M48 58 Q54 55 62 57"
            stroke="#1A3E6F"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Smile */}
          <path
            d="M48 80 Q55 88 65 84"
            stroke="#1A3E6F"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Blush */}
          <circle cx="46" cy="76" r="4" fill="#F07B6B" opacity="0.25" />

          {/* Small book */}
          <g transform="translate(60, 100) rotate(-10)">
            <rect x="0" y="0" width="26" height="20" rx="1.5" fill="#1A3E6F" />
            <rect x="0" y="0" width="3.5" height="20" rx="1" fill="#0F2A4D" />
            <rect x="4" y="1.5" width="20" height="17" rx="1" fill="#F5A623" opacity="0.9" />
            <rect x="5.5" y="3" width="17" height="14" rx="0.5" fill="#FFF8E7" />
            <line x1="7.5" y1="7" x2="19" y2="7" stroke="#1A3E6F" strokeWidth="0.7" opacity="0.3" />
            <line x1="7.5" y1="10" x2="17.5" y2="10" stroke="#1A3E6F" strokeWidth="0.7" opacity="0.3" />
            <line x1="7.5" y1="13" x2="15" y2="13" stroke="#1A3E6F" strokeWidth="0.7" opacity="0.3" />
          </g>

          {/* Water spout */}
          <path
            d="M95 36 Q92 24 88 18 M95 36 Q98 22 102 16"
            stroke="#B8E0ED"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.5"
          />
          <circle cx="86" cy="15" r="2" fill="#B8E0ED" opacity="0.3" />
          <circle cx="104" cy="13" r="1.8" fill="#B8E0ED" opacity="0.25" />
        </g>

        {/* Subtle bubbles */}
        <circle cx="160" cy="90" r="2.5" fill="#B8E0ED" opacity="0.35" />
        <circle cx="170" cy="100" r="1.8" fill="#B8E0ED" opacity="0.3" />
        <circle cx="155" cy="105" r="1.5" fill="#B8E0ED" opacity="0.25" />
      </svg>
    </>
  );
}
