import React, { useId } from 'react';

export default function CherryLogo({ size = 34, showWordmark = true }) {
  const uid = useId().replace(/:/g, '');
  const gradBg = `ce_bg_${uid}`;
  const gradGlow = `ce_glow_${uid}`;

  return (
    <span className="ce-logo-wrap">
      <span className="ce-mark" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradBg} x1="4" y1="2" x2="62" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#c8103e" />
              <stop offset="48%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
            <radialGradient id={gradGlow} cx="22%" cy="16%" r="65%">
              <stop offset="0%" stopColor="#ffe4e6" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Glossy squircle badge */}
          <rect x="2" y="2" width="60" height="60" rx="18" fill={`url(#${gradBg})`} />
          <rect x="2" y="2" width="60" height="60" rx="18" fill={`url(#${gradGlow})`} />
          <rect
            x="2.75"
            y="2.75"
            width="58.5"
            height="58.5"
            rx="17.25"
            stroke="rgba(255,255,255,0.38)"
            strokeWidth="1.5"
          />

          {/* Tiny golden-amber leaf/sparkle accent at top-right */}
          <path
            d="M46.5 14.5C49.5 11.2 53.5 10.6 55.6 12.2C54.4 15.2 51.4 17.5 47.4 17.4C46.7 16.5 46.3 15.4 46.5 14.5Z"
            fill="#fde047"
          />
          <circle cx="44.5" cy="17.2" r="2.2" fill="#fef08a" opacity="0.9" />

          {/* Sculpted "ce" bold editorial monogram */}
          <text
            x="31"
            y="43"
            textAnchor="middle"
            fontFamily="'Plus Jakarta Sans', -apple-system, sans-serif"
            fontWeight="800"
            fontSize="30"
            letterSpacing="-0.8"
            fill="#ffffff"
          >
            ce
          </text>
        </svg>
      </span>
      {showWordmark && (
        <span className="brand-wordmark">
          cherry<span className="brand-dot">.</span>
        </span>
      )}
    </span>
  );
}
