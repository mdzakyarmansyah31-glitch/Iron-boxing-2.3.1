import React, { useId } from 'react';
import { normalizeHairStyle } from '../engine/hairStrandHelpers';
import { BeardStyle, FaceShapeId, HairStyle } from '../types/game';

interface FighterPortraitProps {
  skinColor: string;
  hairStyle: HairStyle;
  hairColor: string;
  beardStyle: BeardStyle;
  trunksColor?: string;
  faceShape?: FaceShapeId;
  eyeColor?: string;
  accentHex?: string;
  className?: string;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [180, 130, 100];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function adjustHex(hex: string, deltaR: number, deltaG = deltaR, deltaB = deltaR): string {
  const [r, g, b] = parseHexRgb(hex);
  return toHex(r + deltaR, g + deltaG, b + deltaB);
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = parseHexRgb(hexA);
  const [r2, g2, b2] = parseHexRgb(hexB);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function getJawPath(faceShape?: FaceShapeId): string {
  switch (faceShape) {
    case 'square_jaw':
    case 'broad_power':
      return 'M 28 40 C 28 22.5, 72 22.5, 72 40 L 70.5 56 C 69 65.5, 60.5 71.5, 50 72 C 39.5 71.5, 31 65.5, 29.5 56 Z';
    case 'oval_lean':
    case 'angular_hawk':
      return 'M 29.5 40 C 29.5 23, 70.5 23, 70.5 40 L 68.5 54.5 C 66.5 64.5, 57 71, 50 71.5 C 43 71, 33.5 64.5, 31.5 54.5 Z';
    case 'athletic_round':
      return 'M 28.5 41 C 28.5 23, 71.5 23, 71.5 41 C 71.2 57.5, 62.5 70.2, 50 70.8 C 37.5 70.2, 28.8 57.5, 28.5 41 Z';
    default:
      return 'M 28.5 40.5 C 28.5 22.5, 71.5 22.5, 71.5 40.5 L 69.5 55 C 67.8 65, 58.2 71, 50 71.5 C 41.8 71, 32.2 65, 30.5 55 Z';
  }
}

function renderBackHairLayer(style: HairStyle, fillRef: string, shadowColor: string) {
  switch (style) {
    case 'two_block_mullet':
      return (
        <g fill={fillRef}>
          {/* Feathered neck-length mullet nape tucked behind shaved sideburns & ears */}
          <path d="M 27 45 C 24 55, 23 66, 26 73 L 36 69 L 36 45 Z" />
          <path d="M 73 45 C 76 55, 77 66, 74 73 L 64 69 L 64 45 Z" />
          <path d="M 26 68 L 22 73 L 31 71 Z" fill={shadowColor} opacity="0.6" />
          <path d="M 74 68 L 78 73 L 69 71 Z" fill={shadowColor} opacity="0.6" />
        </g>
      );
    case 'wolf_cut':
      return (
        <g fill={fillRef}>
          {/* Layered airy wolf-cut nape & neck-hugging feathered locks */}
          <path d="M 25 36 C 19 49, 17.5 64, 21.5 75 L 34 69 L 34 39 Z" />
          <path d="M 75 36 C 81 49, 82.5 64, 78.5 75 L 66 69 L 66 39 Z" />
          <path d="M 21 67 L 16.5 74 L 27 72 Z" />
          <path d="M 79 67 L 83.5 74 L 73 72 Z" />
        </g>
      );
    case 'burst_fade':
      return (
        <g fill={fillRef}>
          {/* Tapered back crown edge visible subtly behind upper neck */}
          <path d="M 32 52 L 34 64 L 40 62 Z" opacity="0.7" />
          <path d="M 68 52 L 66 64 L 60 62 Z" opacity="0.7" />
        </g>
      );
    default:
      return null;
  }
}

function renderFrontHairLayer(
  style: HairStyle,
  fillRef: string,
  highlightColor: string,
  shadowColor: string,
) {
  switch (style) {
    case 'bald':
      return null;
    case 'buzz_fade':
      return (
        <g>
          {/* Crisp buzzed top + clean high skin-fade temples + razor-straight hairline */}
          <path
            d="M 28.2 38 C 28.2 21, 71.8 21, 71.8 38 C 70.4 33, 66.5 29.8, 63 29.2 L 37 29.2 C 33.5 29.8, 29.6 33, 28.2 38 Z"
            fill={fillRef}
            opacity="0.93"
          />
          <path
            d="M 28.6 37.5 C 29.5 32.8, 32 30.2, 35.5 29.4 L 35.5 34.5 C 32.4 34.8, 30 36, 28.6 38 Z"
            fill={fillRef}
            opacity="0.45"
          />
          <path
            d="M 71.4 37.5 C 70.5 32.8, 68 30.2, 64.5 29.4 L 64.5 34.5 C 67.6 34.8, 70 36, 71.4 38 Z"
            fill={fillRef}
            opacity="0.45"
          />
          <path
            d="M 35 27.5 C 44 22.8, 56 22.8, 65 27.5"
            stroke={highlightColor}
            strokeOpacity="0.28"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
    case 'burst_fade':
      return (
        <g>
          {/* Semicircular bald fade around ears + tousled choppy crown */}
          <path
            d="M 29.2 35.5 C 29.5 19, 41 14, 50 14.5 C 59 14, 70.5 19, 70.8 35.5 C 67.5 31.5, 62 29.5, 55 31 L 50 28.5 L 45 31 C 38 29.5, 32.5 31.5, 29.2 35.5 Z"
            fill={fillRef}
          />
          {/* Textured choppy crown tufts */}
          <path
            d="M 32 28 L 36 20 L 42 25 L 49 16 L 55 24 L 63 18 L 68 27"
            stroke={highlightColor}
            strokeOpacity="0.34"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'two_block_mullet':
      return (
        <g>
          {/* Clean tapered/shaved sideburns above ears + soft layered front bangs */}
          <path
            d="M 27.5 38 C 27 17.5, 73 17.5, 72.5 38 L 69 34.2 C 63 39.2, 56.5 35.5, 51 39 L 47 35.5 C 42 39.2, 36 35.5, 31 34.5 Z"
            fill={fillRef}
          />
          <path
            d="M 37 25 C 45 20, 56 20, 64 26"
            stroke={highlightColor}
            strokeOpacity="0.32"
            strokeWidth="1.7"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 38 35 L 41 39 M 49 34 L 50 40 M 61 34 L 58 39"
            stroke={shadowColor}
            strokeOpacity="0.55"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </g>
      );
    case 'two_block_comma':
      return (
        <g>
          {/* Neat tapered temples + signature parted comma/curtain bangs */}
          <path
            d="M 27.5 38 C 27.5 16.5, 72.5 16.5, 72.5 38 C 70 33.5, 67 31, 64.5 31 C 63 37.5, 58 41.5, 53 39.5 C 55.5 34.5, 55.5 29.5, 51 27 C 46.5 29.5, 45.5 35.5, 47 39.5 C 42 41.5, 37 37.5, 35.5 31 C 33 31, 30 33.5, 27.5 38 Z"
            fill={fillRef}
          />
          <path
            d="M 35 28 C 41 21, 47 21, 50.5 26 M 65 28 C 59 21, 53.5 21, 50.5 26"
            stroke={highlightColor}
            strokeOpacity="0.34"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 38.5 33 C 39.5 38, 43 40, 45.5 39 M 61.5 33 C 60.5 38, 57 40, 54.5 39"
            stroke={highlightColor}
            strokeOpacity="0.28"
            strokeWidth="1.2"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
    case 'wolf_cut':
      return (
        <g fill={fillRef}>
          {/* Airy layered crown + wispy brow-skimming side curtains */}
          <path d="M 24.5 43 C 23 15.5, 77 15, 75.5 43 L 71 35 C 67 42, 62 43, 57.5 33 L 52 40 L 47.5 33 C 42 42, 34 42, 29 35 Z" />
          <path d="M 33 22 L 42 13.5 L 50 18.5 L 60 12.5 L 67.5 22 Z" />
          <path
            d="M 35 23 L 40 35 M 52 20 L 50 37 M 65 24 L 61 36"
            stroke={highlightColor}
            strokeOpacity="0.34"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </g>
      );
    case 'curly_two_block':
      return (
        <g>
          {/* Tapered clean undercut sides + lush coiled/wavy two-block curls */}
          <path
            d="M 28.5 37 C 28.5 28, 34 25, 36 25 L 64 25 C 66 25, 71.5 28, 71.5 37 L 68 33 L 32 33 Z"
            fill={fillRef}
            opacity="0.72"
          />
          <g fill={fillRef}>
            <circle cx="35.5" cy="24.5" r="7.4" />
            <circle cx="44.5" cy="20.5" r="8.2" />
            <circle cx="54.5" cy="20" r="8.4" />
            <circle cx="64" cy="24.5" r="7.4" />
            <circle cx="32.5" cy="30.5" r="5.5" />
            <circle cx="41.5" cy="29.5" r="5.8" />
            <circle cx="50.5" cy="29" r="5.9" />
            <circle cx="59.5" cy="29.5" r="5.8" />
            <circle cx="67.5" cy="30.5" r="5.5" />
          </g>
          <path
            d="M 34 21 Q 42 15 49 20 M 51 19 Q 59 15 66 22 M 37 29 Q 45 25 53 29"
            stroke={highlightColor}
            strokeOpacity="0.34"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
    case 'spiky_crop':
      return (
        <g>
          {/* Clean skin-fade sides + short choppy upward/forward crown spikes & micro-fringe */}
          <path
            d="M 28.5 38 L 28.5 29 C 30.5 24, 34 21, 37 23 L 41 14.5 L 47.5 22 L 53 12.5 L 59.5 21.5 L 65.5 15 L 69 24 L 71.5 29 L 71.5 38 C 66.5 32.5, 60.5 30.5, 55 32.5 L 50 29.5 L 45 32.5 C 39.5 30.5, 33.5 32.5, 28.5 38 Z"
            fill={fillRef}
          />
          <path
            d="M 41.5 16.5 L 44.5 26 M 53 14.5 L 54.5 25.5 M 64.5 17 L 61.5 26"
            stroke={highlightColor}
            strokeOpacity="0.36"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </g>
      );
  }
}

export const FighterPortrait: React.FC<FighterPortraitProps> = ({
  skinColor,
  hairStyle: rawHairStyle,
  hairColor,
  beardStyle,
  trunksColor = '#1e293b',
  faceShape = 'classic_sculpted',
  eyeColor = '#2d2118',
  accentHex = '#e11d48',
  className = '',
}) => {
  const hairStyle = normalizeHairStyle(rawHairStyle);
  const uid = useId().replace(/:/g, '_');
  const bgId = `${uid}_bg`;
  const rimGlowId = `${uid}_rim`;
  const skinFaceId = `${uid}_skin_face`;
  const skinBodyId = `${uid}_skin_body`;
  const hairId = `${uid}_hair`;
  const beardId = `${uid}_beard`;
  const trunksId = `${uid}_trunks`;

  const skinHighlight = adjustHex(skinColor, 24, 19, 15);
  const skinMid = skinColor;
  const skinShadow = adjustHex(skinColor, -30, -34, -32);
  const skinDeep = adjustHex(skinColor, -52, -55, -50);
  const naturalLip = mixHex(skinShadow, '#9c4c48', 0.36);

  const hairHighlight = mixHex(hairColor, '#cbd5e1', 0.26);
  const hairShadow = adjustHex(hairColor, -26, -26, -26);
  const browColor = hairStyle === 'bald' ? adjustHex(skinShadow, -38, -38, -38) : hairShadow;
  const trunksDark = adjustHex(trunksColor, -30, -30, -30);
  const jawPath = getJawPath(faceShape);

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#1c2537" />
          <stop offset="55%" stopColor="#0e131e" />
          <stop offset="100%" stopColor="#06080e" />
        </linearGradient>

        <radialGradient id={rimGlowId} cx="0.78" cy="0.24" r="0.65">
          <stop offset="0%" stopColor={accentHex} stopOpacity="0.24" />
          <stop offset="100%" stopColor={accentHex} stopOpacity="0" />
        </radialGradient>

        <radialGradient id={skinFaceId} cx="0.45" cy="0.34" r="0.68">
          <stop offset="0%" stopColor={skinHighlight} />
          <stop offset="56%" stopColor={skinMid} />
          <stop offset="100%" stopColor={skinShadow} />
        </radialGradient>

        <linearGradient id={skinBodyId} x1="0.18" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor={skinHighlight} />
          <stop offset="50%" stopColor={skinMid} />
          <stop offset="100%" stopColor={skinShadow} />
        </linearGradient>

        <linearGradient id={hairId} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={hairHighlight} />
          <stop offset="42%" stopColor={hairColor} />
          <stop offset="100%" stopColor={hairShadow} />
        </linearGradient>

        <linearGradient id={beardId} x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor={hairColor} />
          <stop offset="100%" stopColor={hairShadow} />
        </linearGradient>

        <linearGradient id={trunksId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={trunksDark} />
          <stop offset="50%" stopColor={trunksColor} />
          <stop offset="100%" stopColor={trunksDark} />
        </linearGradient>
      </defs>

      <rect width="100" height="100" fill={`url(#${bgId})`} />
      <rect width="100" height="100" fill={`url(#${rimGlowId})`} />

      {/* Back Hair Layer (Wolf Cut / Two-Block Mullet / Burst Fade Nape) */}
      {renderBackHairLayer(hairStyle, `url(#${hairId})`, hairShadow)}

      {/* Shoulders, Traps & Sculpted Upper Chest */}
      <path
        d="M 10 100 C 12 78, 28 73, 40 70.5 L 60 70.5 C 72 73, 88 78, 90 100 Z"
        fill={`url(#${skinBodyId})`}
      />
      <path
        d="M 14 97 C 16 80, 29 75, 40 72"
        stroke={skinHighlight}
        strokeOpacity="0.42"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 27 81 Q 39 83 47 80 M 53 80 Q 61 83 73 81"
        stroke={skinShadow}
        strokeOpacity="0.38"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 28 92 Q 39 95 49 91 Q 61 95 72 92"
        stroke={skinDeep}
        strokeOpacity="0.26"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M 32 95 L 68 95 L 72 100 L 28 100 Z" fill={`url(#${trunksId})`} opacity="0.72" />

      {/* Smooth Neck with Chin Shadow & SCM Definition */}
      <rect x="40.5" y="59" width="19" height="16" rx="4" fill={`url(#${skinBodyId})`} />
      <path d="M 41 63 Q 50 70 59 63 L 59 67 Q 50 73 41 67 Z" fill={skinDeep} opacity="0.36" />
      <path d="M 43 66 L 46 74 M 57 66 L 54 74" stroke={skinShadow} strokeOpacity="0.35" strokeWidth="1.15" strokeLinecap="round" />

      {/* Ears */}
      <ellipse cx="28" cy="47.5" rx="3.9" ry="7.0" fill={skinShadow} />
      <ellipse cx="27.7" cy="47.5" rx="2.4" ry="5.0" fill={skinMid} />
      <ellipse cx="72" cy="47.5" rx="3.9" ry="7.0" fill={skinShadow} />
      <ellipse cx="72.3" cy="47.5" rx="2.4" ry="5.0" fill={skinMid} />

      {/* Cranium & Jaw */}
      <path d={jawPath} fill={`url(#${skinFaceId})`} />

      {/* Subtle Photo-Style Cheekbone Highlight & Jaw Contour */}
      <ellipse cx="38" cy="51.5" rx="4.4" ry="2.1" fill={skinHighlight} opacity="0.26" />
      <ellipse cx="62" cy="51.5" rx="4.4" ry="2.1" fill={skinHighlight} opacity="0.26" />
      <path
        d="M 31.5 55 C 33.5 61, 38.5 64.5, 42.5 66.5 M 68.5 55 C 66.5 61, 61.5 64.5, 57.5 66.5"
        stroke={skinShadow}
        strokeOpacity="0.28"
        strokeWidth="1.25"
        fill="none"
        strokeLinecap="round"
      />

      {/* Soft Natural Orbital Shading (subtle, no harsh dark rings) */}
      <ellipse cx="40" cy="45.8" rx="5.2" ry="2.5" fill={skinShadow} opacity="0.18" />
      <ellipse cx="60" cy="45.8" rx="5.2" ry="2.5" fill={skinShadow} opacity="0.18" />

      {/* Beard / Facial Hair */}
      {beardStyle === 'stubble' && (
        <path
          d="M 31 53 C 32.5 65.5, 42 70.5, 50 70.5 C 58 70.5, 67.5 65.5, 69 53 L 63.5 56 C 58 63, 42 63, 36.5 56 Z"
          fill={`url(#${beardId})`}
          opacity="0.32"
        />
      )}
      {beardStyle === 'goatee' && (
        <g>
          <path
            d="M 43 56.5 Q 50 55 57 56.5 L 55 58.2 Q 50 57 45 58.2 Z"
            fill={`url(#${beardId})`}
            opacity="0.82"
          />
          <path
            d="M 42 58 L 58 58 L 56 68.5 C 52 70.8, 48 70.8, 44 68.5 Z"
            fill={`url(#${beardId})`}
            opacity="0.9"
          />
        </g>
      )}
      {beardStyle === 'full' && (
        <g>
          <path
            d="M 29.5 50 C 30 66.5, 40.5 72.5, 50 72.5 C 59.5 72.5, 70 66.5, 70.5 50 L 65.5 53 C 60 60.5, 40 60.5, 34.5 53 Z"
            fill={`url(#${beardId})`}
            opacity="0.92"
          />
          <path
            d="M 41 56.5 Q 50 54.2 59 56.5 L 57.5 59 Q 50 57.5 42.5 59 Z"
            fill={hairHighlight}
            opacity="0.3"
          />
        </g>
      )}

      {/* Natural Groomed Brows & Clean Realistic Eyes (matched to portrait photos) */}
      <path d="M 34.8 41.8 Q 40 40.2 45.2 42.2" stroke={browColor} strokeWidth="2.15" fill="none" strokeLinecap="round" />
      <path d="M 54.8 42.2 Q 60 40.2 65.2 41.8" stroke={browColor} strokeWidth="2.15" fill="none" strokeLinecap="round" />

      <ellipse cx="40" cy="45.8" rx="3.45" ry="1.8" fill="#f1f5f9" />
      <ellipse cx="60" cy="45.8" rx="3.45" ry="1.8" fill="#f1f5f9" />
      <circle cx="40.1" cy="45.8" r="1.5" fill={eyeColor} />
      <circle cx="59.9" cy="45.8" r="1.5" fill={eyeColor} />
      <circle cx="40.1" cy="45.8" r="0.75" fill="#090d14" />
      <circle cx="59.9" cy="45.8" r="0.75" fill="#090d14" />
      <circle cx="39.4" cy="45.2" r="0.48" fill="#ffffff" />
      <circle cx="59.2" cy="45.2" r="0.48" fill="#ffffff" />
      {/* Upper Eyelid Crease & Lash */}
      <path d="M 36.4 44.5 Q 40 43.3 43.6 44.7" stroke={skinDeep} strokeOpacity="0.76" strokeWidth="1.0" fill="none" strokeLinecap="round" />
      <path d="M 56.4 44.7 Q 60 43.3 63.6 44.5" stroke={skinDeep} strokeOpacity="0.76" strokeWidth="1.0" fill="none" strokeLinecap="round" />

      {/* Refined Nose Bridge & Alar Shadow */}
      <path d="M 50 44.5 L 50 53.2" stroke={skinHighlight} strokeOpacity="0.42" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M 47.4 53.6 Q 50 55.3 52.6 53.6" stroke={skinDeep} strokeOpacity="0.36" strokeWidth="1.25" fill="none" strokeLinecap="round" />

      {/* Natural Cupid's-Bow Lips */}
      <path d="M 44.5 59.5 Q 47.5 58.3 50 59.1 Q 52.5 58.3 55.5 59.5 Q 50 60.6 44.5 59.5 Z" fill={naturalLip} opacity="0.62" />
      <path d="M 44.4 59.8 Q 50 60.9 55.6 59.8" stroke={skinDeep} strokeOpacity="0.52" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M 46.8 61.5 Q 50 62.6 53.2 61.5" stroke={naturalLip} strokeOpacity="0.45" strokeWidth="1.35" fill="none" strokeLinecap="round" />

      {/* Front Hair Layer */}
      {renderFrontHairLayer(hairStyle, `url(#${hairId})`, hairHighlight, hairShadow)}
    </svg>
  );
};

