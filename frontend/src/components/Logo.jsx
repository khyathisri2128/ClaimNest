import React from 'react';

export default function Logo({ className = '', layout = 'horizontal', iconSize = 40, colorTheme = 'light' }) {
  const isVertical = layout === 'vertical';

  const primaryColor = colorTheme === 'dark' ? '#f8fafc' : '#0c2d57';
  const secondaryColor = colorTheme === 'dark' ? '#4ade80' : '#2e7d32';
  const documentBorder = colorTheme === 'dark' ? '#334155' : '#1e3a6e';
  const lineStroke = colorTheme === 'dark' ? '#e2e8f0' : '#c8d7ea';
  const badgeLine = colorTheme === 'dark' ? 'bg-white/20' : 'bg-[#0c2d57]/40';

  const logoIcon = (
    <svg
      width={iconSize}
      height={iconSize}
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="geometricPrecision"
      className="shrink-0"
    >
      {/* === NEST WINGS (curved feathered base) === */}
      {/* Left wing */}
      <path
        d="M10,78 Q22,58 38,68 Q26,62 42,74 Q30,66 48,78"
        stroke={primaryColor}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
      <path
        d="M6,84 Q20,65 40,74"
        stroke={primaryColor}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M12,90 Q28,72 46,80"
        stroke={primaryColor}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />

      {/* Right wing */}
      <path
        d="M110,78 Q98,58 82,68 Q94,62 78,74 Q90,66 72,78"
        stroke={primaryColor}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
      <path
        d="M114,84 Q100,65 80,74"
        stroke={primaryColor}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M108,90 Q92,72 74,80"
        stroke={primaryColor}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />

      {/* === NEST CUP BASE === */}
      <path
        d="M30,82 Q60,100 90,82"
        stroke={primaryColor}
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* === DOCUMENT === */}
      <rect x="36" y="14" width="48" height="62" rx="4" ry="4" fill="white" stroke={documentBorder} strokeWidth="2.5" />
      {/* Folded top-right corner */}
      <path d="M72,14 L84,26 L72,26 Z" fill="#dde8f5" stroke={documentBorder} strokeWidth="1.5" />
      {/* Document lines */}
      <line x1="44" y1="54" x2="76" y2="54" stroke={lineStroke} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="44" y1="63" x2="76" y2="63" stroke={lineStroke} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="44" y1="72" x2="62" y2="72" stroke={secondaryColor} strokeWidth="3" strokeLinecap="round" />

      {/* === SHIELD === */}
      <path
        d="M60,17 C60,17 74,22 74,32 C74,44 67,52 60,56 C53,52 46,44 46,32 C46,22 60,17 60,17 Z"
        fill={primaryColor}
      />
      {/* Checkmark inside shield */}
      <polyline
        points="53,34 58,40 68,28"
        fill="none"
        stroke="#4ade80"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* === GREEN LEAVES === */}
      <path
        d="M87,38 C92,30 100,22 100,22 C100,22 94,34 88,40 C85,42 84,40 87,38 Z"
        fill="#2e7d32"
      />
      <path
        d="M84,50 C89,44 95,38 95,38 C95,38 90,48 85,53 C82,55 81,52 84,50 Z"
        fill="#388e3c"
        opacity="0.85"
      />
      <path
        d="M88,54 Q90,42 100,22"
        stroke="#2e7d32"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
    </svg>
  );

  if (isVertical) {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        {logoIcon}
        <div className="mt-3">
          <p className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${colorTheme === 'dark' ? 'text-white' : 'text-[#0c2d57]'}`}>
            Claim<span className={colorTheme === 'dark' ? 'text-emerald-400' : 'text-[#2e7d32]'}>Nest</span>
          </p>
          <div className="flex items-center justify-center gap-2 mt-1">
            <div className={`h-px w-8 ${badgeLine}`}></div>
            <p className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-widest ${colorTheme === 'dark' ? 'text-slate-400' : 'text-[#0c2d57]/60'}`}>
              Your Claim. Our Commitment.
            </p>
            <div className={`h-px w-8 ${badgeLine}`}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {logoIcon}
      <div className="flex flex-col leading-none">
        <span className={`text-[22px] sm:text-[24px] font-extrabold tracking-tight ${colorTheme === 'dark' ? 'text-white' : 'text-[#0c2d57]'}`}>
          Claim<span className={colorTheme === 'dark' ? 'text-emerald-400' : 'text-[#2e7d32]'}>Nest</span>
        </span>
        <div className="flex items-center gap-1 mt-[3px]">
          <div className={`h-px w-3 ${badgeLine}`}></div>
          <span className={`text-[7px] font-bold uppercase tracking-widest ${colorTheme === 'dark' ? 'text-slate-400' : 'text-[#0c2d57]/55'} whitespace-nowrap`}>
            Your Claim. Our Commitment.
          </span>
          <div className={`h-px w-3 ${badgeLine}`}></div>
        </div>
      </div>
    </div>
  );
}
