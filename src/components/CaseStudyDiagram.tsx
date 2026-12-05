import React from 'react';

interface CaseStudyDiagramProps {
  type: 'seo' | 'godot';
}

export const CaseStudyDiagram: React.FC<CaseStudyDiagramProps> = ({ type }) => {
  if (type === 'seo') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#311042] p-8 text-white overflow-hidden">
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full max-w-[340px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          aria-hidden="true"
        >
          <defs>
            <pattern id="gridPatternColor" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(167,139,250,0.12)"
                strokeWidth="1"
              />
            </pattern>
            <linearGradient id="seoEdge" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#gridPatternColor)" />

          {/* Connecting vectors */}
          <line x1="200" y1="54" x2="90" y2="145" stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="1.8" />
          <line x1="200" y1="54" x2="200" y2="145" stroke="url(#seoEdge)" strokeWidth="2.2" />
          <line x1="200" y1="54" x2="310" y2="145" stroke="#F472B6" strokeOpacity="0.65" strokeWidth="1.8" />

          <line x1="90" y1="145" x2="55" y2="236" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="1.2" />
          <line x1="90" y1="145" x2="125" y2="236" stroke="#34D399" strokeOpacity="0.5" strokeWidth="1.2" />
          <line x1="200" y1="145" x2="200" y2="236" stroke="#A78BFA" strokeOpacity="0.7" strokeWidth="1.8" />
          <line x1="310" y1="145" x2="275" y2="236" stroke="#F472B6" strokeOpacity="0.5" strokeWidth="1.2" />
          <line x1="310" y1="145" x2="345" y2="236" stroke="#FBBF24" strokeOpacity="0.5" strokeWidth="1.2" />

          {/* Root canonical node */}
          <rect x="160" y="30" width="80" height="34" rx="6" fill="#38BDF8" />
          <text
            x="200"
            y="51"
            textAnchor="middle"
            fill="#0F172A"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="600"
          >
            Canonical
          </text>

          {/* Locale cluster nodes */}
          {[
            { x: 56, label: 'en-GB', stroke: '#38BDF8' },
            { x: 166, label: 'de-DE', stroke: '#A78BFA' },
            { x: 276, label: 'fr-FR', stroke: '#F472B6' },
          ].map((node) => (
            <g key={node.label}>
              <rect
                x={node.x}
                y="130"
                width="68"
                height="30"
                rx="6"
                fill="#1E293B"
                stroke={node.stroke}
                strokeWidth="1.5"
              />
              <text
                x={node.x + 34}
                y="149"
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {node.label}
              </text>
            </g>
          ))}

          {/* Leaf schema nodes */}
          {[
            { cx: 55, fill: '#38BDF8' },
            { cx: 125, fill: '#34D399' },
            { cx: 200, fill: '#A78BFA' },
            { cx: 275, fill: '#F472B6' },
            { cx: 345, fill: '#FBBF24' },
          ].map((leaf, i) => (
            <circle
              key={leaf.cx}
              cx={leaf.cx}
              cy="236"
              r={i === 2 ? 12 : 8.5}
              fill={leaf.fill}
              stroke="#0F172A"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#172554] to-[#4C0519] p-8 text-white overflow-hidden">
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full max-w-[340px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="isoGridColor" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1.2" fill="rgba(251,146,60,0.25)" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#isoGridColor)" />

        {/* Colorful tactical isometric board geometry */}
        <g transform="translate(200, 150)">
          <polygon
            points="0,-90 120,-24 0,42 -120,-24"
            fill="#1E293B"
            stroke="#38BDF8"
            strokeWidth="1.6"
          />
          <polygon
            points="-120,-24 0,42 0,68 -120,2"
            fill="#0F172A"
            stroke="#38BDF8"
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />
          <polygon
            points="120,-24 0,42 0,68 120,2"
            fill="#334155"
            stroke="#F43F5E"
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />

          {/* Grid subdivisions */}
          <line x1="-60" y1="-57" x2="60" y2="9" stroke="rgba(56,189,248,0.35)" strokeWidth="1" />
          <line x1="60" y1="-57" x2="-60" y2="9" stroke="rgba(244,63,94,0.35)" strokeWidth="1" />

          {/* Elevated vibrant coral-amber unit */}
          <polygon
            points="0,-66 34,-47 0,-28 -34,-47"
            fill="#FBBF24"
            stroke="#0F172A"
            strokeWidth="1"
          />
          <polygon points="-34,-47 0,-28 0,6 -34,-13" fill="#F97316" />
          <polygon points="34,-47 0,-28 0,6 34,-13" fill="#E11D48" />
        </g>
      </svg>
    </div>
  );
};
