import * as THREE from 'three';
import { AttackTarget, AttackType } from '../types/game';

export type BoxerStance = 'Orthodox' | 'Southpaw';

/**
 * Tunable combat timings, stamina, dodge parameters, and hit-recoil weights.
 */
export const COMBAT_TUNING = {
  punches: {
    jab: { stamina: 7, windup: 0.095, activeEnd: 0.195, duration: 0.31, reach: 1.5, damage: 6.5, guardDamage: 9 },
    hook: { stamina: 13, windup: 0.145, activeEnd: 0.275, duration: 0.45, reach: 1.48, damage: 13.5, guardDamage: 21 },
    heavy: { stamina: 15, windup: 0.21, activeEnd: 0.33, duration: 0.54, reach: 1.58, damage: 15.5, guardDamage: 24 },
    uppercut: { stamina: 18, windup: 0.22, activeEnd: 0.35, duration: 0.57, reach: 1.44, damage: 19.5, guardDamage: 30 },
  },
  dodge: {
    staminaCost: 10,
    duration: 0.38,
    cooldown: 0.18,
    baseInvuln: 0.27,
    slipSpeed: 3.1,
  },
  hitStun: {
    jab: 0.17,
    hook: 0.29,
    heavy: 0.32,
    uppercut: 0.38,
  },
} as const;

export interface CombatFighterState {
  stance: BoxerStance;
  stats: {
    speed: number;
    stamina: number;
    defense: number;
    footwork: number;
  };
  stamina: number;
  maxStamina: number;
  guard: number;
  maxGuard: number;
  isGuarding: boolean;
  wasGuarding: boolean;
  guardJustRaisedTimer: number;
  hitStunTimer: number;
  guardBreakTimer: number;
  dodgeTimer: number;
  dodgeDuration: number;
  dodgeCooldown: number;
  dodgeDirX: number;
  dodgeDirZ: number;
  invulnTimer: number;
  counterWindowTimer: number;
  comboCount: number;
  comboResetTimer: number;
  sweatLevel: number;
  bruiseLevel: number;
  bodyBruiseLevel: number;
  attackType: AttackType | null;
  attackTarget: AttackTarget;
  attackTimer: number;
  attackWindup: number;
  attackActiveEnd: number;
  attackDuration: number;
  attackHasHit: boolean;
  anim: {
    time: number;
    hitFlash: number;
    sweatLevel?: number;
    bruiseLevel?: number;
    bodyBruiseLevel?: number;
    clinchMode?: boolean;
    cornerRestMode?: boolean;
    attackTarget?: AttackTarget;
    attackStepIn?: number;
  };
}

/**
 * Advances per-frame combat cooldowns, guard recovery, stamina regeneration, and sweat state.
 */
export function tickCombatTimers(fighter: CombatFighterState, dt: number): void {
  fighter.anim.time += dt;
  fighter.anim.hitFlash = Math.max(0, fighter.anim.hitFlash - dt * 6.5);
  fighter.hitStunTimer = Math.max(0, fighter.hitStunTimer - dt);
  fighter.guardBreakTimer = Math.max(0, fighter.guardBreakTimer - dt);
  fighter.dodgeCooldown = Math.max(0, fighter.dodgeCooldown - dt);
  fighter.invulnTimer = Math.max(0, fighter.invulnTimer - dt);
  fighter.counterWindowTimer = Math.max(0, fighter.counterWindowTimer - dt);
  fighter.guardJustRaisedTimer = Math.max(0, fighter.guardJustRaisedTimer - dt);

  fighter.sweatLevel = Math.min(1, fighter.sweatLevel + dt * (fighter.attackType ? 0.022 : 0.008));
  fighter.anim.sweatLevel = fighter.sweatLevel;
  fighter.anim.bruiseLevel = fighter.bruiseLevel;
  fighter.anim.bodyBruiseLevel = fighter.bodyBruiseLevel;
  fighter.anim.clinchMode = false;
  fighter.anim.cornerRestMode = false;

  if (fighter.comboResetTimer > 0) {
    fighter.comboResetTimer -= dt;
    if (fighter.comboResetTimer <= 0) fighter.comboCount = 0;
  }

  const stamRegenBase = 11 + fighter.stats.stamina * 0.14;
  if (!fighter.attackType && fighter.dodgeTimer <= 0) {
    const guardMult = fighter.isGuarding ? 0.38 : 1.0;
    fighter.stamina = Math.min(fighter.maxStamina, fighter.stamina + stamRegenBase * guardMult * dt);
  }
  if (!fighter.isGuarding && fighter.guardBreakTimer <= 0) {
    fighter.guard = Math.min(fighter.maxGuard, fighter.guard + (14 + fighter.stats.defense * 0.14) * dt);
  }
}

/**
 * Initiates a boxing punch with speed-scaled windup/active/retraction timings and step-in intensity.
 */
export function initFighterAttack(
  fighter: CombatFighterState,
  type: AttackType,
  target: AttackTarget,
  stepInWeight = 0.45,
): boolean {
  const cfg = COMBAT_TUNING.punches[type];
  if (fighter.stamina < Math.min(5, cfg.stamina * 0.5)) return false;

  fighter.stamina = Math.max(0, fighter.stamina - cfg.stamina);
  const clampedMod = THREE.MathUtils.clamp(1 - (fighter.stats.speed - 50) * 0.0038, 0.76, 1.18);

  fighter.attackType = type;
  fighter.attackTarget = target;
  fighter.anim.attackTarget = target;
  fighter.anim.attackStepIn = THREE.MathUtils.clamp(stepInWeight, 0, 1);
  fighter.attackTimer = 0;
  fighter.attackHasHit = false;
  fighter.isGuarding = false;

  fighter.attackWindup = cfg.windup * clampedMod;
  fighter.attackActiveEnd = cfg.activeEnd * clampedMod;
  fighter.attackDuration = cfg.duration * clampedMod;
  return true;
}

/**
 * Initiates a boxing upper-body slip or pull-back dodge while maintaining stance stability.
 */
export function initFighterDodge(
  fighter: CombatFighterState,
  inputX: number,
  inputY: number,
): boolean {
  if (
    fighter.dodgeTimer > 0 ||
    fighter.dodgeCooldown > 0 ||
    fighter.hitStunTimer > 0 ||
    fighter.guardBreakTimer > 0 ||
    fighter.stamina < 8
  ) {
    return false;
  }

  // Allow smooth late-recovery cancel into slip/pull
  if (fighter.attackType && fighter.attackTimer < fighter.attackActiveEnd) return false;
  fighter.attackType = null;

  fighter.stamina = Math.max(0, fighter.stamina - COMBAT_TUNING.dodge.staminaCost);
  const footFactor = 1 + (fighter.stats.footwork - 50) * 0.004;
  fighter.dodgeDuration = COMBAT_TUNING.dodge.duration;
  fighter.dodgeTimer = fighter.dodgeDuration;
  fighter.dodgeCooldown = COMBAT_TUNING.dodge.cooldown;
  fighter.invulnTimer = COMBAT_TUNING.dodge.baseInvuln * footFactor;

  if (Math.hypot(inputX, inputY) > 0.2) {
    fighter.dodgeDirX = inputX;
    fighter.dodgeDirZ = inputY;
  } else {
    fighter.dodgeDirX = Math.random() > 0.5 ? 0.78 : -0.78;
    fighter.dodgeDirZ = -0.62;
  }

  const len = Math.hypot(fighter.dodgeDirX, fighter.dodgeDirZ) || 1;
  fighter.dodgeDirX /= len;
  fighter.dodgeDirZ /= len;
  return true;
}

/**
 * Computes direction-accurate hit recoil parameters based on punch type, target, and attacker stance.
 */
export function resolveHitRecoilProfile(
  type: AttackType,
  target: AttackTarget,
  attackerStance: BoxerStance,
  isCounter: boolean,
): {
  hitStunDur: number;
  orientedSide: number;
  impulseStrength: number;
} {
  const hitStunDur = COMBAT_TUNING.hitStun[type];
  // Lead shots (jab/hook) rotate defender away from attacker's lead arm; rear power shots rotate opposite
  const atkMirror = attackerStance === 'Southpaw' ? -1 : 1;
  const rawSide = type === 'jab' ? 0.65 : type === 'hook' ? 1.48 : type === 'heavy' ? -1.15 : -0.75;
  const orientedSide = rawSide * atkMirror;

  const baseImpulse =
    type === 'jab' ? 0.68 : type === 'hook' ? 1.32 : type === 'heavy' ? 1.28 : 1.48;
  const impulseStrength =
    baseImpulse * (isCounter ? 1.25 : 1.0) * (target === 'body' ? 0.74 : 1.0);

  return { hitStunDur, orientedSide, impulseStrength };
}
