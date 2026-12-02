export interface ShortsSkinWeights {
  pelvisW: number;
  hipW: number;
  rigidHipW: number;
  clothW: number;
}

/**
 * Bi-directional cubic Hermite smoothstep that works reliably whether `from < to` (ascending)
 * or `from > to` (descending, e.g. descending Y pelvis-to-thigh coordinates).
 * Returns 0 at/beyond `from` and 1 at/beyond `to`.
 */
export function smoothRange(value: number, from: number, to: number): number {
  const span = to - from;
  if (Math.abs(span) < 1e-8) {
    return value >= to ? 1 : 0;
  }
  const raw = (value - from) / span;
  const t = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
  return t * t * (3 - 2 * t);
}

/**
 * Computes normalized 3-bone vertex weights (pelvisBone, hipBone, shortsClothBone) for unified
 * boxing shorts so:
 * - Elastic waistband & upper pelvis (y >= +0.025) stay 100% locked to pelvisBone (zero warp).
 * - Crotch saddle center stays anchored to pelvisBone without pinching.
 * - Thigh sleeves smoothly ramp to 100% hip + secondary cloth weight below y = -0.132 so sleeves
 *   track every kick, stance, and lunge without leg poke-through.
 */
export function computeShortsSkinWeights(
  y: number,
  x: number,
  legSide: -1 | 0 | 1,
  isSaddleRow: boolean,
  clothWeight: number,
): ShortsSkinWeights {
  if (isSaddleRow && Math.abs(x) < 0.008) {
    return { pelvisW: 1, hipW: 0, rigidHipW: 0, clothW: 0 };
  }

  const hipDrop = smoothRange(y, 0.025, -0.105);
  const latMask = smoothRange(Math.abs(x), 0.008, 0.075);
  const thighRamp =
    legSide === 0 || isSaddleRow ? 0 : smoothRange(y, -0.055, -0.132);
  const hipW = Math.min(1, Math.max(0, Math.max(hipDrop * latMask * 0.78, thighRamp)));
  const pelvisW = 1 - hipW;

  const clampedCloth = Math.min(0.82, Math.max(0, clothWeight));
  const clothW = legSide === 0 || isSaddleRow ? 0 : clampedCloth * hipW;
  const rigidHipW = hipW - clothW;

  return { pelvisW, hipW, rigidHipW, clothW };
}

export interface UpperBodySkinWeights {
  indices: [number, number, number, number];
  weights: [number, number, number, number];
}

/**
 * Computes normalized 4-bone vertex weights for the continuous upper-body SkinnedMesh:
 * - Bone 0: torsoBone (ribcage, torso, shoulder socket rim)
 * - Bone 1/4: left/right shoulderBone (deltoid -> upper arm)
 * - Bone 2/5: left/right elbowBone (elbow -> upper forearm hinge)
 * - Bone 3/6: left/right forearmBone (forearm pronation/supination down to wrist cuff)
 * Socket rim (tArm = 0) stays 100% locked to torsoBone so shoulder sockets never crack open.
 */
export function computeUpperBodyArmSkinWeights(
  tArm: number,
  yInTorso: number,
  side: -1 | 1,
): UpperBodySkinWeights {
  const shIdx = side < 0 ? 1 : 4;
  const elIdx = side < 0 ? 2 : 5;
  const faIdx = side < 0 ? 3 : 6;

  const armBlend = smoothRange(tArm, 0.0, 0.26);
  const torsoW = 1 - armBlend;

  const elbowBlend = smoothRange(yInTorso, 0.2, 0.112);
  const rollBlend = smoothRange(yInTorso, 0.112, -0.055);

  const shW = armBlend * (1 - elbowBlend);
  const elW = armBlend * elbowBlend * (1 - rollBlend);
  const faW = armBlend * elbowBlend * rollBlend;

  return {
    indices: [0, shIdx, elIdx, faIdx],
    weights: [torsoW, shW, elW, faW],
  };
}

export interface LegSkinWeights {
  hipW: number;
  kneeW: number;
}

/**
 * Computes normalized 2-bone vertex weights (hipBone -> kneeBone) across the anatomical
 * patella/popliteal zone (y = -0.372..-0.468 in hip space, centered at knee y = -0.42).
 */
export function computeLegSkinWeights(yInHip: number): LegSkinWeights {
  const kneeW = smoothRange(yInHip, -0.372, -0.468);
  return {
    hipW: 1 - kneeW,
    kneeW,
  };
}

