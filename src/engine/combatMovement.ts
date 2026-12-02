import * as THREE from 'three';

/**
 * Tunable movement & footwork parameters for Undisputed-style ring locomotion.
 */
export const MOVEMENT_TUNING = {
  baseMoveSpeed: 2.25,
  footworkSpeedScale: 0.0155,
  guardMoveMultiplier: 0.54,
  facingTurnRate: 14.5,
  facingAttackTurnRate: 9.0,
  /** Ground distance (meters) covered by one half-step of the step-and-slide cycle */
  stepStrideHalfLength: 0.44,
  /** Forward step-in velocity boost (m/s) when throwing punches while advancing */
  punchStepInAdvance: {
    jab: 1.45,
    hook: 1.55,
    heavy: 1.95,
    uppercut: 1.35,
  },
  /** Compact stationary pivot step-in (m/s) when throwing punches in place */
  punchStepInStationary: {
    jab: 0.78,
    hook: 0.85,
    heavy: 1.15,
    uppercut: 0.72,
  },
} as const;

export interface MovementFighterBody {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  facingAngle: number;
  isGuarding: boolean;
  stats: {
    footwork: number;
  };
  attackType: 'jab' | 'hook' | 'heavy' | 'uppercut' | null;
  attackTimer: number;
  attackActiveEnd: number;
  anim: {
    moveSpeed: number;
    moveForward: number;
    moveStrafe: number;
    gaitPhase: number;
    attackStepIn?: number;
  };
}

const _dirVec = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();

/**
 * Keeps the boxer smoothly oriented toward the opponent during ring footwork & combat.
 */
export function syncOpponentFacing(
  fighter: MovementFighterBody,
  opponent: MovementFighterBody,
  dt: number,
): void {
  _dirVec.subVectors(opponent.pos, fighter.pos);
  if (_dirVec.lengthSq() < 0.0001) return;

  const targetYaw = Math.atan2(_dirVec.x, _dirVec.z);
  let diff = targetYaw - fighter.facingAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;

  const turnRate = fighter.attackType
    ? MOVEMENT_TUNING.facingAttackTurnRate
    : MOVEMENT_TUNING.facingTurnRate;
  fighter.facingAngle += diff * Math.min(1, dt * turnRate);
}

/**
 * Applies camera-relative planar movement with athletic acceleration & deceleration.
 */
export function applyCameraRelativeMovement(
  fighter: MovementFighterBody,
  camLook: THREE.Vector3,
  camPos: THREE.Vector3,
  screenX: number,
  screenY: number,
  speed: number,
  dt: number,
  accelRate = 14,
): void {
  _camForward.subVectors(camLook, camPos).setY(0).normalize();
  _camRight.set(-_camForward.z, 0, _camForward.x);

  const targetVx = (_camRight.x * screenX + _camForward.x * screenY) * speed;
  const targetVz = (_camRight.z * screenX + _camForward.z * screenY) * speed;
  fighter.vel.x = THREE.MathUtils.damp(fighter.vel.x, targetVx, accelRate, dt);
  fighter.vel.z = THREE.MathUtils.damp(fighter.vel.z, targetVz, accelRate, dt);
  fighter.pos.x += fighter.vel.x * dt;
  fighter.pos.z += fighter.vel.z * dt;
}

/**
 * Applies opponent-relative planar movement (used by AI circling/stalking).
 */
export function applyOpponentRelativeMovement(
  fighter: MovementFighterBody,
  opponent: MovementFighterBody,
  strafeInput: number,
  forwardInput: number,
  speed: number,
  dt: number,
  accelRate = 11,
): void {
  _dirVec.subVectors(opponent.pos, fighter.pos).setY(0).normalize();
  _camRight.set(-_dirVec.z, 0, _dirVec.x);

  const targetVx = (_dirVec.x * forwardInput + _camRight.x * strafeInput) * speed;
  const targetVz = (_dirVec.z * forwardInput + _camRight.z * strafeInput) * speed;
  fighter.vel.x = THREE.MathUtils.damp(fighter.vel.x, targetVx, accelRate, dt);
  fighter.vel.z = THREE.MathUtils.damp(fighter.vel.z, targetVz, accelRate, dt);
  fighter.pos.x += fighter.vel.x * dt;
  fighter.pos.z += fighter.vel.z * dt;
}

/**
 * Computes realistic combat base movement speed accounting for footwork rating and high guard.
 */
export function getCombatMoveSpeed(fighter: MovementFighterBody): number {
  const base = MOVEMENT_TUNING.baseMoveSpeed + fighter.stats.footwork * MOVEMENT_TUNING.footworkSpeedScale;
  return fighter.isGuarding ? base * MOVEMENT_TUNING.guardMoveMultiplier : base;
}

/**
 * Applies ballistic ground-coupled step-in forward along facing axis while punching.
 */
export function applyPunchStepIn(fighter: MovementFighterBody, dt: number): void {
  if (!fighter.attackType || fighter.attackTimer >= fighter.attackActiveEnd) return;
  const stepPhase = THREE.MathUtils.clamp(
    fighter.attackTimer / Math.max(0.05, fighter.attackActiveEnd),
    0,
    1,
  );
  // Peaks during windup/extension and plants firmly at impact
  const stepCurve = Math.sin(stepPhase * Math.PI);
  const stepWeight = THREE.MathUtils.clamp(fighter.anim.attackStepIn ?? 0.45, 0, 1);
  const advanceSpd = MOVEMENT_TUNING.punchStepInAdvance[fighter.attackType];
  const statSpd = MOVEMENT_TUNING.punchStepInStationary[fighter.attackType];
  const lungeSpeed = THREE.MathUtils.lerp(statSpd, advanceSpd, stepWeight) * stepCurve;

  fighter.pos.x += Math.sin(fighter.facingAngle) * lungeSpeed * dt;
  fighter.pos.z += Math.cos(fighter.facingAngle) * lungeSpeed * dt;
}

/**
 * Projects world velocity onto the boxer's facing coordinate system and advances
 * footwork stride phase strictly in proportion to actual ground speed (prevents foot sliding).
 */
export function syncMovementToAnimFootwork(
  fighter: MovementFighterBody,
  dt: number,
  cadenceScale = 1,
): void {
  const speed = fighter.vel.length();
  fighter.anim.moveSpeed = speed;

  const fx = Math.sin(fighter.facingAngle);
  const fz = Math.cos(fighter.facingAngle);

  fighter.anim.moveForward = THREE.MathUtils.clamp((fighter.vel.x * fx + fighter.vel.z * fz) / 2.35, -1, 1);
  fighter.anim.moveStrafe = THREE.MathUtils.clamp((fighter.vel.x * fz - fighter.vel.z * fx) / 2.35, -1, 1);

  // Sync gait phase angular speed directly to ground speed / half-step stride distance
  if (speed > 0.05) {
    const strideRadPerSec = (speed / MOVEMENT_TUNING.stepStrideHalfLength) * Math.PI * cadenceScale;
    fighter.anim.gaitPhase = (fighter.anim.gaitPhase + strideRadPerSec * dt) % (Math.PI * 2);
  }
}
