import React, { useId } from 'react';

/**
 * Long, colorful, extruded 3D Arrow component.
 * Uses multi-layered SVG gradients, 3D depth extrusion, specular rim highlights,
 * and an inner neon core so arrows remain crystal clear at any rotation.
 */
export default function Arrow3D({
  angle = 0,
  color,
  size = 'md',
  label,
  isTarget = false,
}) {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `arrow-body-${uid}`;
  const bevelGradId = `arrow-bevel-${uid}`;
  const coreGradId = `arrow-core-${uid}`;

  // Square viewBox (220x220) ensures the long arrow (length ~164) never clips at any angle (0..315 deg)
  const sizeClass =
    size === 'sm'
      ? 'arrow-3d-svg arrow-3d-sm'
      : size === 'lg'
        ? 'arrow-3d-svg arrow-3d-lg'
        : 'arrow-3d-svg arrow-3d-md';

  return (
    <div
      className={`arrow-3d-wrap ${isTarget ? 'is-target' : ''}`}
      style={{ '--arrow-glow': color.glow }}
      title={label || color.name}
    >
      <svg
        viewBox="0 0 220 220"
        className={sizeClass}
        role="img"
        aria-label={label || `${color.name} 3D arrow`}
      >
        <defs>
          <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color.highlight} />
            <stop offset="28%" stopColor={color.primary} />
            <stop offset="100%" stopColor={color.secondary} />
          </linearGradient>

          <linearGradient id={bevelGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color.secondary} />
            <stop offset="100%" stopColor={color.dark} />
          </linearGradient>

          <linearGradient id={coreGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="100%" stopColor={color.highlight} stopOpacity="0.98" />
          </linearGradient>
        </defs>

        <g transform={`rotate(${angle} 110 110)`}>
          {/* 3D Extruded Depth Base (shifted down-back for volumetric thickness) */}
          <path
            d="M 24 98 L 136 98 L 128 74 L 200 114 L 128 154 L 136 130 L 24 130 Q 16 114 24 98 Z"
            fill={`url(#${bevelGradId})`}
            stroke="rgba(0,0,0,0.45)"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Main Long 3D Arrow Front Face */}
          <path
            d="M 22 92 L 134 92 L 126 67 L 198 108 L 126 149 L 134 124 L 22 124 Q 14 108 22 92 Z"
            fill={`url(#${bodyGradId})`}
            stroke={color.highlight}
            strokeOpacity="0.85"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Top Specular Lighting Edge */}
          <path
            d="M 25 96 L 138 96 L 132 76 L 188 108"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.58"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Inner Glowing Energy Core along the Long Shaft */}
          <path
            d="M 32 108 L 154 108"
            fill="none"
            stroke={`url(#${coreGradId})`}
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Tail Fin Accent Notch */}
          <circle cx="30" cy="108" r="3.5" fill="#ffffff" fillOpacity="0.88" />
        </g>
      </svg>
    </div>
  );
}
