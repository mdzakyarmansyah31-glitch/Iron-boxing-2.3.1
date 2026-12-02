import * as THREE from 'three';
import { AttackTarget, AttackType } from '../types/game';

/**
 * Mutable joint angle/offset target block evaluated before spring damping in boxerMesh.ts.
 */
export interface CombatPoseAngles {
  pelvisYOffset: number;
  pelvisXOffset: number;
  pelvisZOffset: number;
  pelvisRotX: number;
  pelvisRotY: number;
  pelvisRotZ: number;

  torsoRotX: number;
  torsoRotY: number;
  torsoRotZ: number;

  headRotX: number;
  headRotY: number;
  headRotZ: number;

  leadShX: number;
  leadShY: number;
  leadShZ: number;
  leadElX: number;
  leadElY: number;
  leadElZ: number;
  leadRoll: number;

  rearShX: number;
  rearShY: number;
  rearShZ: number;
  rearElX: number;
  rearElY: number;
  rearElZ: number;
  rearRoll: number;

  leadHipX: number;
  leadHipZ: number;
  leadKneeX: number;
  leadAnkleBias: number;

  rearHipX: number;
  rearHipZ: number;
  rearKneeX: number;
  rearAnkleBias: number;
}

export interface CombatPoseInputState {
  time: number;
  moveSpeed: number;
  moveForward: number;
  moveStrafe: number;
  smoothForward: number;
  smoothStrafe: number;
  gaitPhase: number;
  gaitWeight: number;
  isGuarding: boolean;
  guardShock: number;
  dodgeTimer: number;
  dodgeDuration: number;
  dodgeDirX: number;
  dodgeForward?: number;
  dodgeStrafe?: number;
  attackType: AttackType | null;
  attackTarget?: AttackTarget;
  attackProgress: number;
  attackStepIn?: number;
  hitStunTimer: number;
  hitReactionType?: AttackType | 'guard_break' | null;
  hitReactionTarget?: AttackTarget;
  hitReactionSide?: number;
  hitReactionDuration?: number;
  torsoSpringX: number;
  torsoSpringY: number;
  torsoSpringZ: number;
  headSpringX: number;
  headSpringZ: number;
}

/**
 * 1. Living Athletic Idle, Chin/Temple Guard Rhythm & Step-and-Slide Boxing Footwork
 */
export function applyUndisputedFootworkAndIdle(
  pose: CombatPoseAngles,
  state: CombatPoseInputState,
  pStyle: string,
  cadenceScale: number,
  bounceFreq: number,
  mirror: 1 | -1,
  d: number,
): void {
  const t = state.time;
  const normSpeed = THREE.MathUtils.clamp(state.moveSpeed / 2.25, 0, 1.2);
  const targetWeight = state.attackType ? normSpeed * 0.2 : Math.min(1, normSpeed * 1.15);
  state.gaitWeight = THREE.MathUtils.damp(state.gaitWeight, targetWeight, 12, d);
  state.smoothForward = THREE.MathUtils.damp(state.smoothForward, state.moveForward, 13, d);
  state.smoothStrafe = THREE.MathUtils.damp(state.smoothStrafe, state.moveStrafe, 13, d);

  const w = state.gaitWeight;
  const fwd = state.smoothForward;
  const str = state.smoothStrafe;
  const phase = state.gaitPhase;

  // Living boxing idle rhythm: stable staggered base, supple knees, front-rear pendulum & protected chin/temple guard
  const weightShift = Math.sin(t * 2.45 * bounceFreq);
  const bouncePulse = Math.abs(Math.sin(t * 4.15 * bounceFreq));
  const idleFactor = 1 - w * 0.78;

  pose.pelvisZOffset += weightShift * 0.02 * idleFactor;
  pose.pelvisXOffset += Math.sin(t * 1.75 * cadenceScale) * 0.01 * idleFactor * mirror;
  pose.pelvisYOffset -= bouncePulse * 0.011 * idleFactor;
  pose.pelvisRotY += weightShift * 0.036 * idleFactor * mirror;
  pose.torsoRotY -= weightShift * 0.028 * idleFactor * mirror;
  pose.torsoRotZ += weightShift * 0.028 * idleFactor;
  pose.headRotZ -= weightShift * 0.016 * idleFactor;

  const frontWeight = Math.max(0, weightShift);
  const backWeight = Math.max(0, -weightShift);
  pose.leadHipX -= (frontWeight * 0.034 + bouncePulse * 0.024) * idleFactor;
  pose.leadKneeX += (frontWeight * 0.062 + bouncePulse * 0.05) * idleFactor;
  pose.rearHipX += (backWeight * 0.028 - bouncePulse * 0.018) * idleFactor;
  pose.rearKneeX += (backWeight * 0.058 + bouncePulse * 0.048) * idleFactor;
  pose.rearAnkleBias += 0.14 + (frontWeight * 0.07 + bouncePulse * 0.065) * idleFactor;

  // Subtle guard rhythm protecting chin and temples
  const handFeint = Math.max(0, Math.sin(t * 2.0 * cadenceScale));
  if (pStyle === 'hitman_flicker') {
    pose.leadShX -= handFeint * 0.16 * idleFactor;
    pose.leadElX += handFeint * 0.2 * idleFactor;
    pose.rearShX += Math.sin(t * 2.3) * 0.018 * idleFactor;
  } else if (pStyle === 'peekaboo') {
    const weave = Math.sin(t * 3.2 * cadenceScale);
    pose.torsoRotZ += weave * 0.08 * idleFactor;
    pose.headRotZ += weave * 0.05 * idleFactor;
    pose.leadShX += Math.sin(t * 4.0) * 0.026 * idleFactor;
  } else if (pStyle === 'soviet_pendulum') {
    pose.pelvisZOffset += weightShift * 0.024 * idleFactor;
    pose.leadShX -= handFeint * 0.07 * idleFactor;
    pose.leadElX += handFeint * 0.08 * idleFactor;
  } else if (pStyle === 'slugger_wide') {
    const load = Math.sin(t * 1.65 * cadenceScale);
    pose.torsoRotY += load * 0.05 * idleFactor * mirror;
    pose.rearShX -= Math.max(0, load) * 0.045 * idleFactor;
  } else {
    pose.leadShX -= handFeint * 0.04 * idleFactor;
    pose.leadElX += handFeint * 0.055 * idleFactor;
    pose.rearShX += Math.sin(t * 2.7) * 0.018 * idleFactor;
  }

  // Authentic step-and-slide footwork locked to actual movement direction & speed
  if (w > 0.005) {
    const absFwd = Math.abs(fwd);
    const absStr = Math.abs(str);
    const dirScale = Math.min(1, Math.hypot(fwd, str));
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const stepPulse = Math.pow(Math.max(0, s), 0.78);
    const slidePulse = Math.pow(Math.max(0, -s), 0.85);

    if (absFwd > 0.03) {
      if (fwd >= 0) {
        // Advancing: lead foot steps out first, then rear foot drives and slides up cleanly
        pose.leadHipX -= absFwd * (0.27 * stepPulse + (1 - c) * 0.032) * w;
        pose.rearHipX -= absFwd * (0.15 * slidePulse - 0.1 * stepPulse) * w;
        pose.leadKneeX += (stepPulse * 0.36 + slidePulse * 0.08) * absFwd * w;
        pose.rearKneeX += (slidePulse * 0.28 + stepPulse * 0.14) * absFwd * w;
        pose.leadAnkleBias += (-stepPulse * 0.2 + slidePulse * 0.13) * absFwd * w;
        pose.rearAnkleBias += (stepPulse * 0.26 + slidePulse * 0.09) * absFwd * w;
      } else {
        // Retreating: rear foot steps back first to catch weight, then lead foot slides back
        pose.rearHipX += absFwd * (0.27 * stepPulse + (1 - c) * 0.032) * w;
        pose.leadHipX += absFwd * (0.15 * slidePulse - 0.09 * stepPulse) * w;
        pose.rearKneeX += (stepPulse * 0.34 + slidePulse * 0.09) * absFwd * w;
        pose.leadKneeX += (slidePulse * 0.3 + stepPulse * 0.12) * absFwd * w;
        pose.rearAnkleBias += (stepPulse * 0.14 + 0.08) * absFwd * w;
        pose.leadAnkleBias += (stepPulse * 0.18 - slidePulse * 0.14) * absFwd * w;
      }
    }

    // Circling side-step: leading foot toward direction opens first, trailing foot gathers without crossing
    if (absStr > 0.03) {
      const leadSideStrafe = -str * mirror;
      if (leadSideStrafe >= 0) {
        pose.leadHipZ -= mirror * (0.18 * stepPulse + 0.035) * absStr * w;
        pose.rearHipZ -= mirror * 0.1 * slidePulse * absStr * w;
        pose.leadKneeX += stepPulse * 0.24 * absStr * w;
        pose.rearKneeX += slidePulse * 0.22 * absStr * w;
        pose.rearAnkleBias += stepPulse * 0.18 * absStr * w;
        pose.leadAnkleBias += (-stepPulse * 0.12 + slidePulse * 0.1) * absStr * w;
      } else {
        pose.rearHipZ += mirror * (0.18 * stepPulse + 0.035) * absStr * w;
        pose.leadHipZ += mirror * 0.1 * slidePulse * absStr * w;
        pose.rearKneeX += stepPulse * 0.24 * absStr * w;
        pose.leadKneeX += slidePulse * 0.22 * absStr * w;
        pose.leadAnkleBias += stepPulse * 0.18 * absStr * w;
        pose.rearAnkleBias += (-stepPulse * 0.1 + slidePulse * 0.12) * absStr * w;
      }
    }

    // Preserve staggered athletic boxing base & knee flexion at all times
    pose.leadHipX = Math.min(-0.08, pose.leadHipX);
    pose.rearHipX = Math.max(0.06, pose.rearHipX);
    pose.leadKneeX = Math.max(0.32, pose.leadKneeX);
    pose.rearKneeX = Math.max(0.26, pose.rearKneeX);

    pose.pelvisYOffset -= (0.014 + Math.abs(s) * 0.018) * dirScale * w;
    pose.pelvisZOffset += (fwd * 0.034 + c * 0.022 * absFwd) * w;
    pose.pelvisXOffset += (str * 0.028 - s * 0.018 * absStr) * w;

    const fwdSign = fwd >= 0 ? 1 : -1;
    const twist = (c * 0.085 * fwdSign + str * 0.1) * dirScale * w;
    pose.pelvisRotY += twist * mirror;
    pose.torsoRotY -= twist * 1.1 * mirror;
    pose.pelvisRotZ += (-str * 0.04 + s * 0.022 * dirScale) * w;

    pose.torsoRotX += fwd * 0.1 * w;
    pose.torsoRotZ -= (str * 0.095 + s * 0.032 * dirScale) * w;

    const stepBob = Math.cos(phase * 2) * 0.022 * w;
    pose.leadShX += stepBob;
    pose.rearShX += stepBob * 0.85;
  }

  // Strictly prevent legs from crossing or knees pinching inward while circling
  if (mirror === 1) {
    pose.leadHipZ = Math.min(-0.055, Math.max(-0.34, pose.leadHipZ));
    pose.rearHipZ = Math.max(0.055, Math.min(0.34, pose.rearHipZ));
  } else {
    pose.leadHipZ = Math.max(0.055, Math.min(0.34, pose.leadHipZ));
    pose.rearHipZ = Math.min(-0.055, Math.max(-0.34, pose.rearHipZ));
  }
}

/**
 * 2. Smooth Upper-Body Head Slip / Pull-Back Dodge Without Breaking Foot Base
 */
export function applyBoxingDodgeSlip(
  pose: CombatPoseAngles,
  state: CombatPoseInputState,
  mirror: 1 | -1,
): void {
  if (state.dodgeTimer <= 0 || state.dodgeDuration <= 0) return;

  const p = 1 - state.dodgeTimer / state.dodgeDuration;
  const curve = Math.sin(p * Math.PI);
  const dFwd = state.dodgeForward ?? 0;
  const dStr = state.dodgeStrafe ?? state.dodgeDirX;
  const backPull = Math.max(0, -dFwd);
  const slipFwd = Math.max(0, dFwd);
  const latMag = Math.abs(dStr);

  // Slip & pull driven from waist/ribs/head while keeping feet grounded in stance
  pose.torsoRotX += (0.24 + slipFwd * 0.28 + latMag * 0.14 - backPull * 0.44) * curve;
  pose.torsoRotZ -= dStr * curve * 0.54;
  pose.torsoRotY -= dStr * curve * 0.4;
  pose.pelvisRotZ -= dStr * curve * 0.12;
  pose.pelvisRotY -= dStr * curve * 0.16;
  pose.headRotX -= backPull * curve * 0.18;
  pose.headRotZ -= dStr * curve * 0.24;

  pose.pelvisXOffset += dStr * curve * 0.042;
  pose.pelvisZOffset += (slipFwd * 0.045 - backPull * 0.055) * curve;
  pose.pelvisYOffset -= (0.04 + slipFwd * 0.048) * curve;

  // Grounded knee sink & ankle load (never wildly kicking feet out of stance)
  pose.leadKneeX += (0.26 + slipFwd * 0.18 - backPull * 0.08) * curve;
  pose.rearKneeX += (0.24 + backPull * 0.2) * curve;
  pose.rearAnkleBias += (0.08 + slipFwd * 0.1) * curve;
  pose.leadAnkleBias -= backPull * 0.12 * curve;

  // Keep gloves tightly glued to jaw/temples during evasion
  pose.leadShX = THREE.MathUtils.lerp(pose.leadShX, -1.34, curve * 0.7);
  pose.leadElX = THREE.MathUtils.lerp(pose.leadElX, -1.86, curve * 0.7);
  pose.rearShX = THREE.MathUtils.lerp(pose.rearShX, -1.38, curve * 0.7);
  pose.rearElX = THREE.MathUtils.lerp(pose.rearElX, -1.88, curve * 0.7);
}

/**
 * 3. Ballistic Punch Kinetics (Shoulder/Hip Rotation, Step-In, Guard Retraction)
 */
export function applyRealisticPunchMechanics(
  pose: CombatPoseAngles,
  state: CombatPoseInputState,
  mirror: 1 | -1,
): void {
  if (!state.attackType) return;

  const p = THREE.MathUtils.clamp(state.attackProgress, 0, 1);
  const stepBias = THREE.MathUtils.lerp(0.65, 1.28, THREE.MathUtils.clamp(state.attackStepIn ?? 0.45, 0, 1));

  const loadEnv =
    p < 0.16 ? Math.sin((p / 0.16) * (Math.PI / 2)) : Math.max(0, 1 - (p - 0.16) / 0.14);
  const hipDrive =
    p < 0.1
      ? 0
      : p < 0.38
        ? Math.pow(Math.sin(((p - 0.1) / 0.28) * (Math.PI / 2)), 0.7)
        : p < 0.5
          ? 1
          : Math.cos(((p - 0.5) / 0.5) * (Math.PI / 2));
  const ext =
    p < 0.15
      ? 0
      : p < 0.38
        ? Math.pow(Math.sin(((p - 0.15) / 0.23) * (Math.PI / 2)), 0.52)
        : p < 0.49
          ? 1
          : Math.cos(((p - 0.49) / 0.51) * (Math.PI / 2));
  const retractElbowDrop = p > 0.49 ? Math.sin(((p - 0.49) / 0.51) * Math.PI) * 0.18 : 0;

  if (state.attackType === 'jab') {
    pose.pelvisYOffset -= loadEnv * 0.014 + ext * 0.012;
    pose.pelvisZOffset += ext * 0.068 * stepBias;
    pose.pelvisRotY += (-loadEnv * 0.06 + hipDrive * 0.2) * mirror;
    pose.leadHipX -= ext * 0.16 * stepBias;
    pose.leadKneeX += ext * 0.22 * stepBias;
    pose.leadAnkleBias -= ext * 0.1;
    pose.rearHipX += ext * 0.08 * stepBias;
    pose.rearAnkleBias += ext * 0.24;

    pose.torsoRotY += (-loadEnv * 0.08 + ext * 0.44) * mirror;
    pose.torsoRotX += ext * 0.12;
    pose.torsoRotZ -= ext * 0.08 * mirror;
    pose.headRotY -= ext * 0.18 * mirror;
    pose.headRotZ += ext * 0.06 * mirror;

    pose.leadShX = THREE.MathUtils.lerp(pose.leadShX, -1.88 + retractElbowDrop * 0.5, ext);
    pose.leadShY = THREE.MathUtils.lerp(pose.leadShY, -0.1 * mirror, ext);
    pose.leadShZ = THREE.MathUtils.lerp(pose.leadShZ, 0.24 * mirror, ext);
    pose.leadElX = THREE.MathUtils.lerp(pose.leadElX, -0.12 - retractElbowDrop, ext);
    pose.leadRoll = THREE.MathUtils.lerp(pose.leadRoll, -1.52 * mirror, ext);
    pose.rearShX = -1.38;
    pose.rearShY = -0.3 * mirror;
    pose.rearElX = -1.94;
  } else if (state.attackType === 'hook') {
    const coil =
      p < 0.22 ? Math.sin((p / 0.22) * (Math.PI / 2)) : Math.max(0, 1 - (p - 0.22) / 0.14);
    const whip =
      p < 0.18
        ? 0
        : p < 0.48
          ? Math.pow(Math.sin(((p - 0.18) / 0.3) * (Math.PI / 2)), 0.58)
          : p < 0.56
            ? 1
            : Math.cos(((p - 0.56) / 0.44) * (Math.PI / 2));

    pose.pelvisYOffset -= coil * 0.026 + whip * 0.015;
    pose.pelvisZOffset += (coil * 0.032 - whip * 0.025) * stepBias;
    pose.pelvisXOffset -= whip * 0.035 * mirror;
    pose.leadHipX -= whip * 0.11 * stepBias;
    pose.leadKneeX += coil * 0.14 + whip * 0.18;
    pose.leadAnkleBias += whip * 0.22;
    pose.rearKneeX += whip * 0.22;
    pose.rearAnkleBias += whip * 0.14;
    pose.pelvisRotY += (whip * 0.46 - coil * 0.16) * mirror;
    pose.torsoRotY += (whip * 0.8 - coil * 0.28) * mirror;
    pose.torsoRotX += whip * 0.08;
    pose.torsoRotZ += (coil * 0.14 - whip * 0.22) * mirror;
    pose.headRotY -= whip * 0.38 * mirror;

    const lift = Math.max(coil * 0.88, whip);
    const sweepY = -0.38 * coil + 0.88 * whip;
    pose.leadShX = THREE.MathUtils.lerp(pose.leadShX, -0.44 + retractElbowDrop * 0.4, lift);
    pose.leadShY = THREE.MathUtils.lerp(pose.leadShY, sweepY * mirror, lift);
    pose.leadShZ = THREE.MathUtils.lerp(pose.leadShZ, -1.52 * mirror, lift);
    pose.leadElX = THREE.MathUtils.lerp(pose.leadElX, -1.54 - retractElbowDrop * 0.5, lift);
    pose.leadElZ = 0;
    pose.leadRoll = THREE.MathUtils.lerp(pose.leadRoll, 1.54 * mirror, lift);

    pose.rearShX = -1.4;
    pose.rearShY = -0.36 * mirror;
    pose.rearElX = -1.94;
  } else if (state.attackType === 'heavy') {
    pose.pelvisYOffset -= loadEnv * 0.022 + ext * 0.025;
    pose.pelvisZOffset += ext * 0.095 * stepBias;
    pose.pelvisRotY += (loadEnv * 0.12 - hipDrive * 0.58) * mirror;
    pose.torsoRotY += (loadEnv * 0.18 - ext * 0.7) * mirror;
    pose.torsoRotX += ext * 0.25;
    pose.torsoRotZ -= ext * 0.16 * mirror;
    pose.headRotY += ext * 0.22 * mirror;
    pose.headRotZ += ext * 0.14 * mirror;

    pose.leadHipX -= ext * 0.18 * stepBias;
    pose.leadKneeX += ext * 0.25 * stepBias;
    pose.rearHipX += ext * 0.1 * stepBias;
    pose.rearKneeX += ext * 0.14;
    pose.rearAnkleBias += ext * 0.44;

    pose.rearShX = THREE.MathUtils.lerp(pose.rearShX, -1.98 + retractElbowDrop * 0.4, ext);
    pose.rearShY = THREE.MathUtils.lerp(pose.rearShY, 0.16 * mirror, ext);
    pose.rearShZ = THREE.MathUtils.lerp(pose.rearShZ, -0.24 * mirror, ext);
    pose.rearElX = THREE.MathUtils.lerp(pose.rearElX, -0.12 - retractElbowDrop, ext);
    pose.rearRoll = THREE.MathUtils.lerp(pose.rearRoll, 1.52 * mirror, ext);

    pose.leadShX = -1.36;
    pose.leadShY = 0.34 * mirror;
    pose.leadElX = -1.92;
  } else if (state.attackType === 'uppercut') {
    const load = p < 0.26 ? Math.sin((p / 0.26) * (Math.PI / 2)) : Math.max(0, 1 - (p - 0.26) / 0.14);
    const drive =
      p < 0.21
        ? 0
        : p < 0.52
          ? Math.pow(Math.sin(((p - 0.21) / 0.31) * (Math.PI / 2)), 0.6)
          : p < 0.6
            ? 1
            : Math.cos(((p - 0.6) / 0.4) * (Math.PI / 2));

    pose.pelvisYOffset += -load * 0.055 + drive * 0.036;
    pose.pelvisZOffset += (-load * 0.03 + drive * 0.065) * stepBias;
    pose.leadHipX -= load * 0.2;
    pose.leadKneeX += load * 0.42;
    pose.rearHipX += load * 0.1 - drive * 0.1;
    pose.rearKneeX += load * 0.46 - drive * 0.16;
    pose.rearAnkleBias += drive * 0.34;
    pose.pelvisRotY += (load * 0.18 - drive * 0.5) * mirror;

    pose.torsoRotX = THREE.MathUtils.lerp(pose.torsoRotX, 0.36, load);
    pose.torsoRotX = THREE.MathUtils.lerp(pose.torsoRotX, -0.05, drive);
    pose.torsoRotY += (load * 0.36 - drive * 0.6) * mirror;
    pose.torsoRotZ += (load * 0.18 - drive * 0.15) * mirror;
    pose.headRotY += drive * 0.3 * mirror;

    pose.rearShX = THREE.MathUtils.lerp(pose.rearShX, -0.34, load);
    pose.rearShX = THREE.MathUtils.lerp(pose.rearShX, -1.44, drive);
    pose.rearShY = THREE.MathUtils.lerp(pose.rearShY, -0.28 * mirror, load);
    pose.rearShY = THREE.MathUtils.lerp(pose.rearShY, 0.24 * mirror, drive);
    pose.rearShZ = THREE.MathUtils.lerp(pose.rearShZ, -0.14 * mirror, load);
    pose.rearShZ = THREE.MathUtils.lerp(pose.rearShZ, -0.18 * mirror, drive);

    pose.rearElX = THREE.MathUtils.lerp(pose.rearElX, -1.8, load);
    pose.rearElX = THREE.MathUtils.lerp(pose.rearElX, -1.16, drive);
    pose.rearElZ = -0.12 * drive * mirror;
    pose.rearRoll = THREE.MathUtils.lerp(pose.rearRoll, -0.82 * mirror, Math.max(load * 0.6, drive));

    pose.leadShX = -1.38;
    pose.leadShY = 0.36 * mirror;
    pose.leadElX = -1.94;
  }

  if (state.attackTarget === 'body') {
    const bp = Math.sin(p * Math.PI);
    const isLeadPunch = state.attackType === 'jab' || state.attackType === 'hook';
    pose.torsoRotX += bp * 0.34;
    pose.torsoRotZ += bp * (isLeadPunch ? 0.18 : -0.18) * mirror;
    pose.pelvisYOffset -= bp * 0.105;
    pose.leadHipX -= bp * 0.16;
    pose.leadKneeX += bp * 0.28;
    pose.rearKneeX += bp * 0.22;
    if (isLeadPunch) {
      pose.leadShX += bp * 0.48;
    } else {
      pose.rearShX += bp * 0.5;
    }
  }
}

/**
 * 4. Directional Impact Recoil According to Strike Weight, Type & Target
 */
export function applyCombatHitRecoil(
  pose: CombatPoseAngles,
  state: CombatPoseInputState,
  mirror: 1 | -1,
): void {
  pose.torsoRotX += state.torsoSpringX;
  pose.torsoRotY += state.torsoSpringY;
  pose.torsoRotZ += state.torsoSpringZ;
  pose.headRotX += state.headSpringX;
  pose.headRotZ += state.headSpringZ;

  if (state.hitStunTimer <= 0) return;

  const dur = Math.max(0.12, state.hitReactionDuration ?? 0.28);
  const stunNorm = THREE.MathUtils.clamp(state.hitStunTimer / dur, 0, 1);
  const snap = Math.sin(stunNorm * Math.PI) * 0.72 + stunNorm * 0.42;
  const hitKind = state.hitReactionType ?? 'jab';
  const hitTarget = state.hitReactionTarget ?? 'head';
  const hitSide = Math.sign(state.hitReactionSide || 1) || 1;

  if (hitKind === 'guard_break') {
    pose.torsoRotX -= snap * 0.26;
    pose.headRotX -= snap * 0.3;
    pose.pelvisZOffset -= snap * 0.065;
    pose.pelvisYOffset -= snap * 0.032;
    pose.leadShZ += snap * 0.68 * mirror;
    pose.rearShZ -= snap * 0.74 * mirror;
    pose.leadElX += snap * 0.56;
    pose.rearElX += snap * 0.56;
    pose.leadKneeX += snap * 0.16;
    pose.rearKneeX += snap * 0.18;
  } else if (hitTarget === 'body') {
    const amp = hitKind === 'jab' ? 0.68 : hitKind === 'uppercut' ? 1.18 : 1.02;
    pose.torsoRotX += snap * 0.45 * amp;
    pose.torsoRotY += hitSide * snap * 0.18 * amp;
    pose.headRotX += snap * 0.24 * amp;
    pose.pelvisYOffset -= snap * 0.068 * amp;
    pose.pelvisZOffset -= snap * 0.052 * amp;
    pose.leadShX += snap * 0.38 * amp;
    pose.rearShX += snap * 0.36 * amp;
    pose.leadShY += snap * 0.24 * mirror * amp;
    pose.rearShY -= snap * 0.2 * mirror * amp;
    pose.leadKneeX += snap * 0.2 * amp;
    pose.rearKneeX += snap * 0.25 * amp;
  } else if (hitKind === 'uppercut') {
    pose.headRotX -= snap * 0.56;
    pose.torsoRotX -= snap * 0.32;
    pose.pelvisZOffset -= snap * 0.072;
    pose.leadShX += snap * 0.36;
    pose.rearShX += snap * 0.36;
    pose.leadShZ += snap * 0.28 * mirror;
    pose.rearShZ -= snap * 0.28 * mirror;
    pose.leadKneeX = Math.max(0.08, pose.leadKneeX - snap * 0.08);
    pose.rearKneeX += snap * 0.16;
  } else if (hitKind === 'hook') {
    pose.headRotY += hitSide * snap * 0.5;
    pose.headRotZ += hitSide * snap * 0.35;
    pose.torsoRotY += hitSide * snap * 0.3;
    pose.torsoRotZ += hitSide * snap * 0.24;
    pose.pelvisXOffset += hitSide * snap * 0.072;
    pose.pelvisZOffset -= snap * 0.048;
    pose.pelvisYOffset -= snap * 0.024;
    pose.leadShX += snap * 0.32;
    pose.rearShX += snap * 0.34;
    pose.leadShZ += snap * 0.26 * mirror;
    pose.rearShZ -= snap * 0.22 * mirror;
    pose.leadKneeX += snap * 0.14;
    pose.rearKneeX += snap * 0.22;
  } else {
    const heavyScale = hitKind === 'heavy' ? 1.54 : 0.9;
    pose.headRotX -= snap * 0.3 * heavyScale;
    pose.headRotY += hitSide * snap * 0.22 * heavyScale;
    pose.torsoRotX -= snap * 0.19 * heavyScale;
    pose.torsoRotY += hitSide * snap * 0.14 * heavyScale;
    pose.pelvisZOffset -= snap * 0.056 * heavyScale;
    pose.pelvisYOffset -= snap * 0.018 * heavyScale;
    pose.leadShX += snap * 0.3 * heavyScale;
    pose.rearShX += snap * 0.3 * heavyScale;
    pose.leadAnkleBias -= snap * 0.14 * heavyScale;
    pose.rearKneeX += snap * 0.12 * heavyScale;
  }
}
