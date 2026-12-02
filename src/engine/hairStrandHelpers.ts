import { HairStyle } from '../types/game';

export interface MicroHairPlacement {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  sx: number;
  sy: number;
  sz: number;
  flexScale: number;
  phaseOffset: number;
  radialAngleY: number;
  tint: number;
}

export interface ScalpSampleOptions {
  outwardOffset?: number;
  upOffset?: number;
}

export const VALID_HAIR_STYLES: readonly HairStyle[] = [
  'buzz_fade',
  'burst_fade',
  'two_block_mullet',
  'two_block_comma',
  'wolf_cut',
  'curly_two_block',
  'spiky_crop',
  'bald',
] as const;

const LEGACY_HAIR_MAP: Record<string, HairStyle> = {
  buzz_fade: 'buzz_fade',
  burst_fade: 'burst_fade',
  two_block_mullet: 'two_block_mullet',
  two_block_comma: 'two_block_comma',
  wolf_cut: 'wolf_cut',
  curly_two_block: 'curly_two_block',
  spiky_crop: 'spiky_crop',
  bald: 'bald',
  // Legacy styles remapped onto the 7 photo cuts + bald
  buzz: 'buzz_fade',
  flattop: 'buzz_fade',
  fade: 'burst_fade',
  faux_hawk: 'burst_fade',
  mohawk: 'burst_fade',
  mullet: 'two_block_mullet',
  side_part: 'two_block_comma',
  slick: 'two_block_comma',
  undercut: 'two_block_comma',
  pompadour: 'two_block_comma',
  man_bun: 'two_block_comma',
  shaggy: 'wolf_cut',
  long_wavy: 'wolf_cut',
  curly_top: 'curly_two_block',
  afro: 'curly_two_block',
  high_top: 'curly_two_block',
  dreadlocks: 'curly_two_block',
  spiky: 'spiky_crop',
  cornrows: 'spiky_crop',
};

/**
 * Normalizes any persisted or external HairStyle identifier onto one of the 7 photo hairstyles or bald.
 */
export function normalizeHairStyle(raw: unknown): HairStyle {
  if (typeof raw === 'string' && raw in LEGACY_HAIR_MAP) {
    return LEGACY_HAIR_MAP[raw];
  }
  return 'two_block_comma';
}

/**
 * Deterministic PRNG in [0, 1) seeded by integer index + style salt so every character's
 * micro-hair strand placement is identical across reloads, replays, and thumbnails.
 */
function seededHash(index: number, salt: number): number {
  let n = Math.imul(index + 1, 374761393) ^ Math.imul(salt + 17, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Evaluates a point in `hairPivot` unscaled local coordinates that matches
 * `buildSculptedHairCapGeometry`'s exact skull contour (including occipital curve).
 */
export function sampleScalpPoint(
  angle: number,
  vNorm: number,
  opts: ScalpSampleOptions = {},
): { x: number; y: number; z: number } {
  const { outwardOffset = 0.005, upOffset = 0.004 } = opts;
  const v = clamp(vNorm, 0.14, 0.995);
  const t = Math.sin(v * Math.PI);
  const sinA = Math.sin(angle);
  const cosA = Math.cos(angle);

  const rx = 0.084 * Math.pow(Math.max(0, t), 0.5);
  const rz = 0.102 * Math.pow(Math.max(0, t), 0.5);

  let hx = sinA * rx;
  let hz = cosA * rz;
  let hy = v * 0.238;

  if (cosA <= 0) {
    hz -= Math.pow(-cosA, 1.5) * t * 0.013;
  }

  const radialThick = outwardOffset * (0.48 + 0.52 * t);
  hx += sinA * radialThick;
  hz += cosA * radialThick;

  const upBlend = Math.pow(Math.max(0, (v - 0.46) / 0.54), 0.72);
  hy += upOffset * upBlend;

  return {
    x: hx,
    y: hy - 0.164,
    z: hz + 0.004,
  };
}

/**
 * Computes minimum horizontal skull radius check used in tests/placement validation
 * to ensure no strand root sits deep inside the cranium.
 */
export function computeCraniumRadiusAt(angle: number, vNorm: number): number {
  const v = clamp(vNorm, 0.1, 0.999);
  const t = Math.sin(v * Math.PI);
  const sinA = Math.sin(angle);
  const cosA = Math.cos(angle);
  const rx = 0.084 * Math.pow(Math.max(0, t), 0.5);
  const rz = 0.102 * Math.pow(Math.max(0, t), 0.5);
  const hx = sinA * rx;
  let hz = cosA * rz;
  if (cosA <= 0) {
    hz -= Math.pow(-cosA, 1.5) * t * 0.013;
  }
  return Math.hypot(hx, hz + 0.004);
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function isCurlyMicroHairStyle(hairStyle: HairStyle): boolean {
  return normalizeHairStyle(hairStyle) === 'curly_two_block';
}

/**
 * Generates ~2,400–3,400 ultra-fine, individually oriented 3D micro-hair strand placements
 * matched to each of the 7 photo hairstyles plus bald, and deterministically interleaves them
 * so low-end mobile LOD slicing (`instancedMesh.count`) stays evenly distributed across the scalp.
 */
export function generateMicroHairPlacements(rawStyle: HairStyle): MicroHairPlacement[] {
  const hairStyle = normalizeHairStyle(rawStyle);
  if (hairStyle === 'bald') {
    return [];
  }

  const raw: MicroHairPlacement[] = [];

  const pushStrand = (
    angle: number,
    vNorm: number,
    outwardOffset: number,
    upOffset: number,
    rx: number,
    ry: number,
    rz: number,
    sx: number,
    sy: number,
    sz: number,
    flexScale: number,
    idx: number,
    salt: number,
  ) => {
    const p = sampleScalpPoint(angle, vNorm, { outwardOffset, upOffset });
    const h1 = seededHash(idx, salt + 101);
    const h2 = seededHash(idx, salt + 307);
    raw.push({
      x: p.x,
      y: p.y,
      z: p.z,
      rx,
      ry,
      rz,
      sx,
      sy,
      sz,
      flexScale,
      phaseOffset: h1 * Math.PI * 2,
      radialAngleY: ry,
      tint: 0.89 + h2 * 0.11,
    });
  };

  const fillZone = (
    count: number,
    salt: number,
    fn: (i: number, u: number, angle: number, hA: number, hB: number, hC: number) => void,
  ) => {
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const hA = seededHash(i, salt + 11);
      const hB = seededHash(i, salt + 29);
      const hC = seededHash(i, salt + 53);
      const rawAngle = (i * GOLDEN_ANGLE + hA * 0.28) % (Math.PI * 2);
      const angle = rawAngle > Math.PI ? rawAngle - Math.PI * 2 : rawAngle;
      fn(i, u, angle, hA, hB, hC);
    }
  };

  // Tangential dome pitch so -Y strands wrap seamlessly over cranium crown without spiky cone artifacts
  const domePitchAt = (vNorm: number, flare = 0.18): number => {
    const t = clamp((vNorm - 0.62) / 0.37, 0, 1);
    return -lerp(flare, 1.46, Math.pow(t, 0.88));
  };

  switch (hairStyle) {
    case 'buzz_fade': {
      // Crisp close-cropped buzz cut with skin-fade gradient along sides/back (IMG_db1b5d13)
      fillZone(600, 3, (i, u, angle, hA, hB) => {
        const cosA = Math.cos(angle);
        if (cosA > 0.72) return;
        const vMin = cosA >= 0 ? lerp(0.685, 0.59, 1 - cosA) : lerp(0.59, 0.42, -cosA);
        const vMax = cosA >= 0 ? lerp(0.715, 0.675, 1 - cosA) : lerp(0.675, 0.565, -cosA);
        const vNorm = lerp(vMin, vMax, u);
        pushStrand(
          angle,
          vNorm,
          0.0022,
          0.0018,
          domePitchAt(vNorm, 0.55) - hA * 0.18,
          angle + (hB - 0.5) * 0.14,
          0,
          0.56 + hA * 0.12,
          0.14 + hB * 0.05,
          0.55,
          0.1,
          i,
          3,
        );
      });

      fillZone(1820, 7, (i, u, angle, hA, hB) => {
        const cosA = Math.cos(angle);
        const vMin = cosA >= 0 ? lerp(0.692, 0.65, 1 - cosA) : lerp(0.65, 0.51, -cosA);
        const vNorm = lerp(vMin, 0.997, Math.pow(u, 0.76));
        pushStrand(
          angle,
          vNorm,
          0.0032,
          0.0028,
          domePitchAt(vNorm, 0.42),
          angle + (hA - 0.5) * 0.16,
          (hB - 0.5) * 0.1,
          0.58 + hA * 0.14,
          0.17 + hB * 0.06,
          0.58,
          0.18,
          i,
          7,
        );
      });
      break;
    }

    case 'burst_fade': {
      // Semicircular skin-fade carved cleanly around ears + choppy spiky crown + center-back V-tail (IMG_07719dfd)
      fillZone(520, 13, (i, u, angle, hA, hB) => {
        const cosA = Math.cos(angle);
        const absSin = Math.abs(Math.sin(angle));
        if (cosA > 0.65) return;
        const vMin = cosA >= 0 ? lerp(0.68, 0.635, 1 - cosA) : lerp(0.635, 0.36, -cosA);
        const vMax = cosA >= 0 ? lerp(0.71, 0.69, 1 - cosA) : lerp(0.69, 0.55, -cosA);
        const vNorm = lerp(vMin, vMax, u);
        const earArcDist = Math.hypot((absSin - 0.92) * 1.15, (vNorm - 0.55) * 3.15);
        if (earArcDist < 0.56) return;
        pushStrand(
          angle,
          vNorm,
          0.0026,
          0.002,
          domePitchAt(vNorm, 0.45) - hA * 0.16,
          angle + (hB - 0.5) * 0.14,
          0,
          0.58 + hA * 0.14,
          0.2 + hB * 0.08,
          0.58,
          0.18,
          i,
          13,
        );
      });

      // Clustered textured top & forward crop
      fillZone(1680, 17, (i, u, angle, hA, hB, hC) => {
        const cosA = Math.cos(angle);
        const absSin = Math.abs(Math.sin(angle));
        const backCenter = cosA < -0.45 ? Math.max(0, 1 - absSin * 1.48) : 0;
        const vMin =
          cosA >= 0
            ? lerp(0.69, 0.675, 1 - cosA)
            : lerp(0.675, lerp(0.56, 0.25, backCenter), -cosA);
        const vNorm = lerp(vMin, 0.998, Math.pow(u, 0.72));
        const isFront = cosA > 0.35 && vNorm < 0.79;
        const isBackTail = cosA < -0.45 && vNorm < 0.62;
        const lockYaw = Math.round(angle * 4.2) / 4.2;
        const pitch = isFront
          ? lerp(-0.26, -0.48, hC)
          : isBackTail
            ? lerp(-0.18, -0.32, hC)
            : domePitchAt(vNorm, 0.42) + (hC - 0.5) * 0.22;
        const ry = isBackTail
          ? lerp(angle, lockYaw, 0.45)
          : lerp(angle, lockYaw, 0.55) * 0.86;
        pushStrand(
          angle,
          vNorm,
          0.0056,
          0.0052,
          pitch,
          ry,
          (hB - 0.5) * 0.14,
          0.62 + hA * 0.16,
          (isFront ? 0.44 : isBackTail ? 0.8 : 0.64) + (isFront ? hB * 0.14 : hB * 0.22),
          0.7,
          isBackTail ? 1.05 : 0.86,
          i,
          17,
        );
      });

      // Center-back V-tapered burst tail
      for (let i = 0; i < 460; i++) {
        const hA = seededHash(i, 19);
        const hB = seededHash(i, 21);
        const hC = seededHash(i, 25);
        const off = (hA - 0.5) * 1.15;
        const angle = Math.PI + off;
        const centerTight = 1 - Math.abs(off) / 0.62;
        const vNorm = lerp(lerp(0.52, 0.24, centerTight), 0.66, hB);
        pushStrand(
          angle,
          vNorm,
          0.0062,
          0.0034,
          lerp(-0.16, -0.28, hC),
          angle + (hA - 0.5) * 0.12,
          (hC - 0.5) * 0.1,
          0.62 + hA * 0.16,
          lerp(0.68, 0.96, centerTight) + hB * 0.2,
          0.7,
          1.12,
          i,
          19,
        );
      }
      break;
    }

    case 'two_block_mullet': {
      // Buzzed temple undercut + textured crown + neat brow-level fringe + sleek neck mullet tail (IMG_adcc15a0)
      fillZone(380, 23, (i, u, angle, hA, hB) => {
        const cosA = Math.cos(angle);
        const absSin = Math.abs(Math.sin(angle));
        if (absSin < 0.66 || cosA < -0.44) return;
        const vNorm = lerp(0.54, 0.64, u);
        pushStrand(
          angle,
          vNorm,
          0.0024,
          0.0018,
          domePitchAt(vNorm, 0.42),
          angle,
          0,
          0.56 + hA * 0.14,
          0.16 + hB * 0.06,
          0.56,
          0.14,
          i,
          23,
        );
      });

      // Volumetric textured crown & brow-skimming textured bangs
      fillZone(1460, 29, (i, u, angle, hA, hB, hC) => {
        const cosA = Math.cos(angle);
        const vMin = cosA >= 0 ? lerp(0.685, 0.655, 1 - cosA) : lerp(0.655, 0.49, -cosA);
        const vNorm = lerp(vMin, 0.998, Math.pow(u, 0.72));
        const isFront = cosA > 0.3 && vNorm < 0.79;
        const lockAngle = Math.round(angle * 4.5) / 4.5;
        const pitch = isFront ? lerp(-0.14, -0.26, hB) : domePitchAt(vNorm, 0.28);
        const ry = isFront
          ? lerp(angle, lockAngle, 0.6) * 0.82
          : lerp(angle, lockAngle, 0.5);
        pushStrand(
          angle,
          vNorm,
          0.0038,
          0.0036,
          pitch,
          ry,
          (hC - 0.5) * 0.12,
          0.64 + hA * 0.18,
          (isFront ? 0.44 : 0.78) + (isFront ? hB * 0.12 : hB * 0.22),
          0.74,
          1.0,
          i,
          29,
        );
      });

      // Layered nape mullet tail flowing smoothly down neck
      for (let i = 0; i < 1120; i++) {
        const hA = seededHash(i, 31);
        const hB = seededHash(i, 37);
        const hC = seededHash(i, 41);
        const tier = i % 3;
        const off = lerp(-1.32, 1.32, (i + hA * 0.7) / 1120);
        const angle = Math.PI + Math.round(off * 4.5) / 4.5 + (off - Math.round(off * 4.5) / 4.5) * 0.35;
        const vNorm =
          tier === 0 ? lerp(0.46, 0.65, hB) : tier === 1 ? lerp(0.28, 0.47, hB) : lerp(0.18, 0.3, hB);
        pushStrand(
          angle,
          vNorm,
          tier === 2 ? 0.0082 : 0.0068,
          0.004,
          tier === 0 ? lerp(-0.18, -0.26, hC) : lerp(-0.14, -0.24, hC),
          angle + (hA - 0.5) * 0.08,
          (hC - 0.5) * 0.08,
          0.66 + hA * 0.18,
          1.12 + tier * 0.18 + hB * 0.22,
          0.76,
          1.34 + tier * 0.12,
          i,
          31,
        );
      }
      break;
    }

    case 'two_block_comma': {
      // Tapered two-block sides/nape + parted volumetric crown + eye-clear C-curved comma bangs (IMG_638ae7b5 / IMG_171cbcb9)
      fillZone(520, 47, (i, u, angle, hA, hB) => {
        const cosA = Math.cos(angle);
        if (cosA > 0.62) return;
        const vMin = cosA >= 0 ? lerp(0.675, 0.565, 1 - cosA) : lerp(0.565, 0.34, -cosA);
        const vMax = cosA >= 0 ? lerp(0.71, 0.65, 1 - cosA) : lerp(0.65, 0.5, -cosA);
        const vNorm = lerp(vMin, vMax, u);
        pushStrand(
          angle,
          vNorm,
          0.0028,
          0.0022,
          domePitchAt(vNorm, 0.32),
          angle + (hB - 0.5) * 0.14,
          0,
          0.58 + hA * 0.14,
          0.24 + hB * 0.08,
          0.6,
          0.22,
          i,
          47,
        );
      });

      // Smoothly parted crown draping radially over top skull dome
      fillZone(1580, 53, (i, u, angle, hA, hB, hC) => {
        const cosA = Math.cos(angle);
        const vMin = cosA >= 0 ? lerp(0.688, 0.635, 1 - cosA) : lerp(0.635, 0.45, -cosA);
        const vNorm = lerp(vMin, 0.998, Math.pow(u, 0.72));
        const sinA = Math.sin(angle);
        const partSign = sinA + 0.08 >= 0 ? 1 : -1;
        const lockYaw = Math.round(angle * 4) / 4;
        const isFrontCrown = cosA > 0.25 && vNorm < 0.8;
        const ry =
          cosA > 0.2 && vNorm < 0.82
            ? lerp(angle, lockYaw, 0.5) + partSign * 0.24
            : lerp(angle, lockYaw, 0.45);
        pushStrand(
          angle,
          vNorm,
          0.004,
          0.004,
          domePitchAt(vNorm, 0.22),
          ry,
          (cosA > 0.2 ? partSign * 0.12 : 0) + (hC - 0.5) * 0.08,
          0.64 + hA * 0.16,
          isFrontCrown ? 0.44 + hB * 0.14 : 0.8 + hB * 0.22,
          0.74,
          1.05,
          i,
          53,
        );
      });

      // Signature C-curved comma bangs framing outer forehead & temples while keeping center brow/eyes open
      for (let i = 0; i < 820; i++) {
        const hA = seededHash(i, 61);
        const hB = seededHash(i, 67);
        const hC = seededHash(i, 71);
        const sideSign = i % 2 === 0 ? -1 : 1;
        const partBias = -0.06;
        const angle = clamp(partBias + sideSign * lerp(0.2, 0.96, hA), -1.12, 1.12);
        const vNorm = lerp(0.685, 0.79, hB);
        const innerCheck = Math.abs(angle - partBias);
        const commaLen = lerp(0.42, 0.7, clamp(innerCheck / 0.68, 0, 1)) + hC * 0.08;
        const inwardCommaRoll = -sideSign * lerp(0.22, 0.42, hC);
        pushStrand(
          angle,
          vNorm,
          0.0042,
          0.0032,
          domePitchAt(vNorm, 0.14),
          angle * 0.84 + inwardCommaRoll * 0.35,
          sideSign * 0.16 + inwardCommaRoll,
          0.64 + hA * 0.16,
          commaLen,
          0.74,
          1.18,
          i,
          61,
        );
      }
      break;
    }

    case 'wolf_cut': {
      // Exact IMG_8c14c456 wolf-cut posture: silky tangential layered crown + brow-skimming parted bangs +
      // cheek-hugging pre-ear wisps + coherent 3-tier feathered nape wolf-tail
      fillZone(1340, 73, (i, u, angle, hA, hB, hC) => {
        const cosA = Math.cos(angle);
        const vMin = cosA >= 0 ? lerp(0.688, 0.59, 1 - cosA) : lerp(0.59, 0.44, -cosA);
        const vNorm = lerp(vMin, 0.998, Math.pow(u, 0.72));
        const lockYaw = Math.round(angle * 4.2) / 4.2;
        const partBias = Math.sin(angle) + 0.06 >= 0 ? 1 : -1;
        const isFrontCrown = cosA > 0.25 && vNorm < 0.81;
        const ry =
          cosA > 0.25 && vNorm < 0.84
            ? lerp(angle, lockYaw, 0.55) + partBias * 0.16
            : lerp(angle, lockYaw, 0.55);
        pushStrand(
          angle,
          vNorm,
          0.004,
          0.004,
          domePitchAt(vNorm, 0.16),
          ry,
          (hC - 0.5) * 0.09,
          0.64 + hA * 0.18,
          isFrontCrown ? 0.42 + hB * 0.12 : 0.84 + hB * 0.2,
          0.74,
          1.06,
          i,
          73,
        );
      });

      // Parted brow-skimming curtain bangs (clear above eyeballs) + sleek pre-ear cheek wisps
      for (let i = 0; i < 760; i++) {
        const hA = seededHash(i, 79);
        const hB = seededHash(i, 83);
        const hC = seededHash(i, 89);
        const sideSign = i % 2 === 0 ? -1 : 1;
        const isPreEarWisp = i >= 460;
        const partCenter = -0.06;
        const angle = isPreEarWisp
          ? sideSign * lerp(0.92, 1.4, Math.round(hA * 4) / 4 + (hB - 0.5) * 0.08)
          : clamp(partCenter + sideSign * lerp(0.18, 0.92, hA), -1.06, 1.06);
        const vNorm = isPreEarWisp ? lerp(0.52, 0.66, hB) : lerp(0.688, 0.792, hB);
        const distFromPart = Math.abs(angle - partCenter);
        // Wispy curtain bangs parted cleanly above eyebrows, lengthening smoothly only toward outer temples
        const bangScale = isPreEarWisp
          ? lerp(0.96, 1.24, hC)
          : lerp(0.38, 0.74, clamp(distFromPart / 0.88, 0, 1)) + hC * 0.08;
        pushStrand(
          angle,
          vNorm,
          0.0062,
          0.004,
          isPreEarWisp ? -0.06 - hB * 0.06 : domePitchAt(vNorm, 0.12),
          angle * 0.9 + (isPreEarWisp ? -sideSign * 0.08 : sideSign * 0.12),
          isPreEarWisp ? -sideSign * 0.08 : sideSign * 0.16,
          0.62 + hA * 0.16,
          bangScale,
          0.72,
          isPreEarWisp ? 1.22 : 1.1,
          i,
          79,
        );
      }

      // Coherent 3-tier feathered back & neck-flaring wolf-tail (clustered so locks stay sleek & silky!)
      for (let i = 0; i < 1300; i++) {
        const hA = seededHash(i, 97);
        const hB = seededHash(i, 101);
        const hC = seededHash(i, 103);
        const tier = i % 3;
        const baseOff = lerp(-1.54, 1.54, i / 1300);
        const lockCenter = Math.round(baseOff * 4.5) / 4.5;
        const off = lerp(lockCenter, baseOff, 0.35) + (hA - 0.5) * 0.05;
        const angle = Math.PI + off;
        const vNorm =
          tier === 0 ? lerp(0.46, 0.66, hB) : tier === 1 ? lerp(0.28, 0.47, hB) : lerp(0.17, 0.31, hB);
        pushStrand(
          angle,
          vNorm,
          tier === 2 ? 0.0086 : 0.0072,
          0.0044,
          tier === 0 ? lerp(-0.16, -0.24, hC) : tier === 1 ? lerp(-0.14, -0.22, hC) : lerp(-0.2, -0.32, hC),
          angle + (hA - 0.5) * 0.08,
          (hC - 0.5) * 0.09,
          0.66 + hA * 0.18,
          1.22 + tier * 0.2 + hB * 0.22,
          0.76,
          1.4 + tier * 0.14,
          i,
          97,
        );
      }
      break;
    }

    case 'curly_two_block': {
      // Softly tapered temple & low-nape undercut + 2,680 lush tousled coiled curls over crown & brow (IMG_940f4610)
      fillZone(480, 107, (i, u, angle, hA, hB) => {
        const cosA = Math.cos(angle);
        if (cosA > 0.62) return;
        const vMin = cosA >= 0 ? lerp(0.67, 0.56, 1 - cosA) : lerp(0.56, 0.34, -cosA);
        const vMax = cosA >= 0 ? lerp(0.7, 0.635, 1 - cosA) : lerp(0.635, 0.47, -cosA);
        const vNorm = lerp(vMin, vMax, u);
        pushStrand(
          angle,
          vNorm,
          0.0024,
          0.0018,
          domePitchAt(vNorm, 0.42),
          angle + (hB - 0.5) * 0.14,
          0,
          0.56 + hA * 0.14,
          0.18 + hB * 0.06,
          0.56,
          0.16,
          i,
          107,
        );
      });

      fillZone(2680, 113, (i, u, angle, hA, hB, hC) => {
        const cosA = Math.cos(angle);
        const vMin = cosA >= 0 ? lerp(0.675, 0.62, 1 - cosA) : lerp(0.62, 0.44, -cosA);
        const vNorm = lerp(vMin, 0.998, Math.pow(u, 0.72));
        const isFringe = cosA > 0.3 && vNorm < 0.79;
        const isBack = cosA < -0.22 && vNorm < 0.66;
        const clusterAngle = Math.round(angle * 5.5) / 5.5;
        const ry = lerp(angle, clusterAngle, 0.55) + (hA - 0.5) * 0.42;
        const pitch = isFringe
          ? lerp(-0.14, -0.34, hB)
          : isBack
            ? lerp(-0.18, -0.36, hB)
            : domePitchAt(vNorm, 0.24) + (hB - 0.5) * 0.28;
        pushStrand(
          angle,
          vNorm,
          0.0044,
          0.0044,
          pitch,
          ry,
          (hC - 0.5) * 0.55,
          0.64 + hA * 0.18,
          isFringe ? 0.5 + hB * 0.16 : (isBack ? 0.78 : 0.76) + hB * 0.24,
          0.8 + hC * 0.16,
          1.15,
          i,
          113,
        );
      });
      break;
    }

    case 'spiky_crop': {
      // Crisp high skin-fade sides/back + 28 grouped choppy upward/forward spiky tufts (IMG_cbf8da0e)
      fillZone(520, 127, (i, u, angle, hA, hB) => {
        const cosA = Math.cos(angle);
        if (cosA > 0.72) return;
        const vMin = cosA >= 0 ? lerp(0.675, 0.565, 1 - cosA) : lerp(0.565, 0.35, -cosA);
        const vMax = lerp(vMin, 0.715, 0.66);
        const vNorm = lerp(vMin, vMax, u);
        pushStrand(
          angle,
          vNorm,
          0.0024,
          0.0018,
          domePitchAt(vNorm, 0.44),
          angle,
          0,
          0.56 + hA * 0.14,
          0.18 + hB * 0.06,
          0.56,
          0.16,
          i,
          127,
        );
      });

      const spikeCount = 2280;
      const numLocks = 28;
      for (let i = 0; i < spikeCount; i++) {
        const hA = seededHash(i, 131);
        const hB = seededHash(i, 137);
        const hC = seededHash(i, 139);
        const isBaseLayer = i < spikeCount * 0.35;
        const lockIdx = i % numLocks;

        let angle: number;
        let vNorm: number;
        let pitch: number;
        let ry: number;

        if (isBaseLayer) {
          angle = ((i * GOLDEN_ANGLE) % (Math.PI * 2)) - Math.PI;
          vNorm = lerp(0.67, 0.998, Math.pow(hB, 0.68));
          const isFront = Math.cos(angle) > 0.38 && vNorm < 0.78;
          pitch = isFront ? lerp(-0.22, -0.44, hC) : domePitchAt(vNorm, 0.48);
          ry = angle * 0.85;
        } else {
          const lockBaseAngle = ((lockIdx * GOLDEN_ANGLE) % (Math.PI * 2)) - Math.PI;
          const lockBaseV = lerp(0.68, 0.985, (lockIdx % 6) / 5);
          angle = lockBaseAngle + (hA - 0.5) * 0.1;
          vNorm = clamp(lockBaseV + (hB - 0.5) * 0.05, 0.62, 0.998);
          ry = lockBaseAngle * 0.82;
          const isFrontLock = Math.cos(angle) > 0.4 && vNorm < 0.79;
          pitch = isFrontLock ? lerp(-0.24, -0.52, hC) : domePitchAt(vNorm, 0.58) - hC * 0.18;
        }

        const isFrontCrop = Math.cos(angle) > 0.38 && vNorm < 0.79;
        pushStrand(
          angle,
          vNorm,
          0.0056,
          0.0062,
          pitch,
          ry,
          (hA - 0.5) * 0.1,
          0.62 + hA * 0.16,
          isFrontCrop ? 0.46 + hB * 0.14 : (isBaseLayer ? 0.64 : 0.72) + hB * 0.2,
          0.74,
          0.92,
          i,
          131,
        );
      }
      break;
    }
  }

  // Deterministic LOD-uniform ordering: slicing the first N% for low-end mobile phones
  // preserves even coverage across crown, bangs, sides, and nape with zero patchy gaps.
  return raw
    .map((item, idx) => ({ item, order: seededHash(idx, 991 + raw.length) }))
    .sort((a, b) => a.order - b.order)
    .map((entry) => entry.item);
}
