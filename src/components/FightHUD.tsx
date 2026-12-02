import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Eye,
  Move,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Shield,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AttackTarget,
  AttackType,
  CameraMode,
  CombatHudSnapshot,
  DEFAULT_TOUCH_CONTROLS,
  GameSettings,
} from '../types/game';
import { soundEngine } from '../engine/audio';
import { SettingsPanel } from './SettingsPanel';
import { TouchControlsCustomizer } from './TouchControlsCustomizer';
import { TouchControlsLayer } from './TouchControlsLayer';

interface FightHUDProps {
  hud: CombatHudSnapshot;
  playerName: string;
  opponentName: string;
  opponentNickname: string;
  playerCorner?: 'red' | 'blue';
  isCareerFight: boolean;
  isTournamentFight?: boolean;
  purseInfo?: { purse: number; winBonus: number; koBonus: number };
  paused: boolean;
  muted: boolean;
  settings: GameSettings;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onAnalogChange: (x: number, y: number) => void;
  onAttack: (type: AttackType, targetOverride?: AttackTarget) => void;
  onToggleBodyTarget: () => void;
  onClinch: () => void;
  onCornerFocus: (focus: 'stamina' | 'guard' | 'damage') => void;
  onSkipBetweenRounds: () => void;
  onDodge: () => void;
  onGuardChange: (active: boolean) => void;
  onSkipHighlight: () => void;
  onSkipWalkout?: () => void;
  onSkipCelebration?: () => void;
  onFinishExit: () => void;
  onRematch?: () => void;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

function getBroadcastName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BOXER';
  if (parts.length === 1) return parts[0].toUpperCase();
  return parts[parts.length - 1].toUpperCase();
}

const FistIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M8.5 11.2c-1.4 0-2.5 1.1-2.5 2.5v3.1c0 1.4.9 2.5 2.1 2.8v-6.1c0-.8.2-1.6.4-2.3zm3.2-2.2c-1.5 0-2.7 1.2-2.7 2.7v5.7c0 1.1.9 2 2 2h.6v-8.3c0-.8.1-1.5.1-2.1zm4.6-.8c-1.6 0-2.9 1.3-2.9 2.9v6.3c0 1.1.9 2 2 2h.8V10.6c0-.8.1-1.7.1-2.4zm4.8.7c-1.5 0-2.7 1.2-2.7 2.7v5.8c0 1.1.9 2 2 2h.5v-8.5c0-.7.2-1.4.2-2zm4.6 1.5c-1.3 0-2.4 1-2.4 2.3v5.1c0 .9.8 1.6 1.7 1.6h.6c1.1 0 2-.9 2-2v-5c0-1.1-.8-2-1.9-2zM9.2 21c-.9 0-1.6.8-1.3 1.7.8 2.4 2.9 4.2 5.9 4.6 1.8.2 4.1.1 6-.4 2.6-.7 4.7-2.4 5.5-4.8.3-.8-.3-1.7-1.2-1.7-2.6.2-5.4.5-8.5.4-2.3-.1-4.4-.2-6.4.2z" />
  </svg>
);

const DashIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <circle cx="21.5" cy="7.5" r="2.6" />
    <path d="M16.2 11.4l-4.2 1.2c-.6.2-1 .8-.8 1.4.2.6.8 1 1.4.8l3.1-.9 1.7 2.2-4 4.1-4.1.6c-.7.1-1.2.7-1.1 1.4.1.7.7 1.2 1.4 1.1l4.8-.7c.3-.1.6-.2.8-.4l3.5-3.6 2.1 2.1-1.6 5.2c-.2.7.2 1.4.9 1.6.7.2 1.4-.2 1.6-.9l1.9-6.2c.2-.5 0-1-.3-1.4l-2.6-2.7 1.9-1.9 2.4 1.5c.6.4 1.4.2 1.7-.4.4-.6.2-1.3-.4-1.7l-3.2-2c-.5-.3-1.1-.3-1.6 0l-1.9 1.4-1.8-1.9c-.4-.4-1-.6-1.7-.4z" />
    <rect x="4" y="12.2" width="5.5" height="1.4" rx="0.7" />
    <rect x="2.5" y="15.4" width="6.5" height="1.4" rx="0.7" />
    <rect x="4.5" y="18.6" width="4.5" height="1.4" rx="0.7" />
  </svg>
);

export const FightHUD: React.FC<FightHUDProps> = React.memo(({
  hud,
  playerName,
  opponentName,
  opponentNickname,
  playerCorner = 'red',
  isCareerFight,
  isTournamentFight = false,
  purseInfo,
  paused,
  muted,
  settings,
  onUpdateSettings,
  onToggleMute,
  onTogglePause,
  onAnalogChange,
  onAttack,
  onToggleBodyTarget,
  onClinch,
  onCornerFocus,
  onSkipBetweenRounds,
  onDodge,
  onGuardChange,
  onSkipHighlight,
  onSkipWalkout,
  onSkipCelebration,
  onFinishExit,
  onRematch,
}) => {
  const [pauseSettingsOpen, setPauseSettingsOpen] = useState(false);
  const [pauseCustomizerOpen, setPauseCustomizerOpen] = useState(false);

  useEffect(() => {
    if (!paused) {
      setPauseSettingsOpen(false);
      setPauseCustomizerOpen(false);
    }
  }, [paused]);

  const playerHpPct = Math.max(0, Math.min(100, (hud.playerHp / Math.max(1, hud.playerMaxHp)) * 100));
  const playerStamPct = Math.max(0, Math.min(100, (hud.playerStamina / Math.max(1, hud.playerMaxStamina)) * 100));
  const playerGuardPct = Math.max(0, Math.min(100, (hud.playerGuard / Math.max(1, hud.playerMaxGuard)) * 100));

  const oppHpPct = Math.max(0, Math.min(100, (hud.oppHp / Math.max(1, hud.oppMaxHp)) * 100));
  const oppStamPct = Math.max(0, Math.min(100, (hud.oppStamina / Math.max(1, hud.oppMaxStamina)) * 100));
  const oppGuardPct = Math.max(0, Math.min(100, (hud.oppGuard / Math.max(1, hud.oppMaxGuard)) * 100));

  // Red Corner is always Left, Blue Corner is always Right
  const playerIsLeft = playerCorner === 'red';
  const leftFighter = playerIsLeft
    ? {
        name: getBroadcastName(playerName),
        hpPct: playerHpPct,
        stamPct: playerStamPct,
        guardPct: playerGuardPct,
        knockdowns: hud.playerKnockdowns,
        isPlayer: true,
      }
    : {
        name: getBroadcastName(opponentName),
        hpPct: oppHpPct,
        stamPct: oppStamPct,
        guardPct: oppGuardPct,
        knockdowns: hud.oppKnockdowns,
        isPlayer: false,
      };

  const rightFighter = playerIsLeft
    ? {
        name: getBroadcastName(opponentName),
        hpPct: oppHpPct,
        stamPct: oppStamPct,
        guardPct: oppGuardPct,
        knockdowns: hud.oppKnockdowns,
        isPlayer: false,
      }
    : {
        name: getBroadcastName(playerName),
        hpPct: playerHpPct,
        stamPct: playerStamPct,
        guardPct: playerGuardPct,
        knockdowns: hud.playerKnockdowns,
        isPlayer: true,
      };

  const calloutColor =
    hud.calloutTone === 'gold'
      ? 'text-amber-400'
      : hud.calloutTone === 'cyan'
        ? 'text-sky-400'
        : hud.calloutTone === 'red'
          ? 'text-red-500'
          : 'text-white';

  const earnedPreview =
    purseInfo && hud.winner
      ? purseInfo.purse +
        (hud.winner === 'player' ? purseInfo.winBonus : 0) +
        (hud.winner === 'player' && (hud.winMethod === 'KO' || hud.winMethod === 'TKO')
          ? purseInfo.koBonus
          : 0)
      : 0;

  const isHighlight = hud.phase === 'highlight';
  const isWalkout = hud.phase === 'walkout';
  const isCelebration = hud.phase === 'celebration';
  const isCinematicBarPhase = isHighlight || isWalkout || isCelebration;
  const celebrationWinnerName = hud.winner === 'player' ? playerName : opponentName;
  const highlightAttackerName =
    hud.highlightAttacker === 'player' ? playerName : opponentName;
  const highlightPunchLabel =
    hud.highlightPunch === 'uppercut'
      ? 'Uppercut'
      : hud.highlightPunch === 'hook'
        ? 'Lead Hook'
        : hud.highlightPunch === 'heavy'
          ? 'Heavy Cross'
          : 'Lead Jab';

  // Center broadcast ruler ticks (visual round/momentum progress strip like UFC 5)
  const totalTicks = 12;
  const activeTicks = Math.max(
    1,
    Math.min(totalTicks, Math.round((hud.round / Math.max(1, hud.maxRounds)) * totalTicks)),
  );

  const downedCountForTarget =
    hud.knockdownTarget === 'player' ? hud.playerKnockdowns : hud.oppKnockdowns;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between px-2 py-1.5 sm:px-4 sm:py-2.5">

      {/* PRE-FIGHT WALKOUT BROADCAST STRIP */}
      {isWalkout && (
        <>
          <div className="fixed top-0 inset-x-0 h-10 sm:h-12 bg-black flex items-center justify-between px-4 sm:px-6 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="font-display italic font-black tracking-wider text-[#e11d48]">
                RING WALKOUT
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-300 font-medium">
                {playerCorner === 'blue' ? 'Blue Corner' : 'Red Corner'} & Coach
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-20 sm:w-28 h-1 bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-[#e11d48] transition-[width] duration-75"
                  style={{ width: `${Math.round(hud.phaseProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="fixed bottom-0 inset-x-0 h-11 sm:h-14 bg-black flex items-center justify-between px-4 sm:px-6 border-t border-white/10 pointer-events-auto">
            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="font-display italic font-black tracking-wide text-white uppercase truncate">
                {playerName}
              </span>
              <span className="text-slate-500 uppercase text-[11px]">vs</span>
              <span className="font-display font-bold tracking-wide text-slate-300 uppercase truncate">
                {opponentName}
              </span>
            </div>

            {onSkipWalkout && (
              <button
                type="button"
                onClick={onSkipWalkout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/18 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
              >
                <span>Skip Entrance</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </>
      )}

      {/* POST-WIN VICTORY CELEBRATION BROADCAST STRIP */}
      {isCelebration && (
        <>
          <div className="fixed top-0 inset-x-0 h-10 sm:h-12 bg-black flex items-center justify-between px-4 sm:px-6 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="font-display italic font-black tracking-wider text-amber-400">
                VICTORY CELEBRATION
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-300 font-medium">
                {hud.winMethod === 'KO'
                  ? 'Knockout'
                  : hud.winMethod === 'TKO'
                    ? 'Technical Knockout'
                    : 'Unanimous Decision'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-20 sm:w-28 h-1 bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-[width] duration-75"
                  style={{ width: `${Math.round(hud.phaseProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="fixed bottom-0 inset-x-0 h-11 sm:h-14 bg-black flex items-center justify-between px-4 sm:px-6 border-t border-white/10 pointer-events-auto">
            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="font-display italic font-black tracking-wide text-white uppercase truncate">
                {celebrationWinnerName}
              </span>
              <span className="text-slate-400">—</span>
              <span className="text-amber-300 font-semibold whitespace-nowrap">
                Corner Celebration
              </span>
            </div>

            {onSkipCelebration && (
              <button
                type="button"
                onClick={onSkipCelebration}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
              >
                <span>Official Results</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </>
      )}

      {/* CINEMATIC SLOW-MOTION KNOCKDOWN HIGHLIGHT OVERLAY */}
      {isHighlight && (
        <>
          <div className="fixed top-0 inset-x-0 h-10 sm:h-12 bg-black flex items-center justify-between px-4 sm:px-6 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="font-display italic font-black tracking-wider text-amber-400">
                INSTANT REPLAY
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-300 font-medium">Slow Motion</span>
              {hud.highlightIsCounter && (
                <>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span className="text-sky-400 font-semibold">Counter</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="w-20 sm:w-28 h-1 bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-[width] duration-75"
                  style={{ width: `${Math.round(hud.highlightProgress * 100)}%` }}
                />
              </div>
              <span className="font-mono-tabular text-[11px] text-slate-400">0.2x</span>
            </div>
          </div>

          <div className="fixed bottom-0 inset-x-0 h-11 sm:h-14 bg-black flex items-center justify-between px-4 sm:px-6 border-t border-white/10 pointer-events-auto">
            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="font-display italic font-black tracking-wide text-white uppercase truncate">
                {highlightAttackerName}
              </span>
              <span className="text-slate-400">—</span>
              <span className="text-amber-300 font-semibold whitespace-nowrap">
                {hud.highlightIsCounter ? `Counter ${highlightPunchLabel}` : highlightPunchLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onSkipHighlight}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/18 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
            >
              <span>Skip Replay</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      )}

      {/* UFC-STYLE TOP BROADCAST HUD (RED CORNER LEFT · ROUND/CLOCK CENTER · BLUE CORNER RIGHT) */}
      {!isCinematicBarPhase && (
        <div className="w-full max-w-[1160px] mx-auto flex flex-col items-center">
          <div className="w-full flex items-start justify-between gap-2 sm:gap-5 landscape-compact-topbar">
            {/* LEFT FIGHTER: RED CORNER */}
            <div className="flex-1 min-w-0">
              {/* Name Banner ONLY (Not Health — Fades Out to Right) */}
              <div
                className="relative h-[22px] sm:h-[26px] w-full overflow-hidden flex items-center justify-between pl-2.5 sm:pl-3.5 pr-2"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(185, 28, 28, 0.92) 0%, rgba(185, 28, 28, 0.72) 40%, rgba(153, 27, 27, 0.24) 76%, rgba(153, 27, 27, 0) 100%)',
                }}
              >
                {/* Subtle Diagonal Hash Stripes on Left Edge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-32 opacity-30"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(-68deg, rgba(255,255,255,0.45) 0 1.5px, transparent 1.5px 5px)',
                    maskImage: 'linear-gradient(90deg, black 0%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(90deg, black 0%, transparent 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1px]"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 80%)',
                  }}
                />
                <div className="relative z-10 flex items-center gap-2 min-w-0">
                  <span className="font-display font-black text-sm sm:text-xl leading-none tracking-[0.06em] uppercase text-white truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                    {leftFighter.name}
                  </span>
                  <div
                    className="flex items-center gap-1 shrink-0"
                    title={`${leftFighter.knockdowns}/3 Knockdowns`}
                  >
                    {[0, 1, 2].map((idx) => (
                      <span
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-full border transition-all ${
                          idx < leftFighter.knockdowns
                            ? 'bg-amber-300 border-white shadow-[0_0_5px_rgba(252,211,77,0.95)]'
                            : 'bg-black/35 border-white/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* UFC 5 Stamina Bar with Warm Amber Glow & Yellow-to-Lime Fill */}
              <div className="mt-[2px] relative h-[13px] sm:h-[15px] w-full bg-black/60 border border-white/60 overflow-hidden shadow-[0_0_12px_rgba(245,158,11,0.5)]">
                <div
                  className="h-full bg-gradient-to-r from-[#eab308] via-[#facc15] to-[#4ade80] transition-[width] duration-75"
                  style={{ width: `${leftFighter.stamPct}%` }}
                />
                <span className="absolute inset-y-0 left-2 flex items-center font-display font-extrabold text-[9px] sm:text-[10px] tracking-[0.08em] uppercase text-slate-950 drop-shadow-[0_0_2px_rgba(255,255,255,0.7)] pointer-events-none">
                  STAMINA
                </span>
              </div>

              {/* Sub-Bars: HEAD (Health) & BLOCK (Guard) + Counter Eye */}
              <div className="mt-1.5 flex items-start justify-between gap-2 px-0.5">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-9 sm:w-11 font-display font-bold text-[10px] sm:text-[11px] leading-none tracking-[0.08em] uppercase text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                      HEAD
                    </span>
                    <div className="w-20 sm:w-32 h-[6px] sm:h-[7px] bg-white/25 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#dc2626] to-[#ef4444] transition-[width] duration-100"
                        style={{ width: `${leftFighter.hpPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-9 sm:w-11 font-display font-bold text-[10px] sm:text-[11px] leading-none tracking-[0.08em] uppercase text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                      BLOCK
                    </span>
                    <div className="w-20 sm:w-32 h-[6px] sm:h-[7px] bg-white/25 overflow-hidden">
                      <div
                        className={`h-full transition-[width] duration-75 ${
                          leftFighter.guardPct > 35
                            ? 'bg-gradient-to-r from-[#10b981] to-[#34d399]'
                            : 'bg-amber-400'
                        }`}
                        style={{ width: `${leftFighter.guardPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {leftFighter.isPlayer && (
                  <div className="flex items-center gap-1.5 pt-0.5">
                    {hud.bodyShotsMode === 'body' && (
                      <span className="font-display font-bold text-[9px] tracking-[0.12em] uppercase text-amber-300 bg-black/55 px-1.5 py-0.5 border border-amber-400/40">
                        BODY
                      </span>
                    )}
                    <Shield
                      className={`w-3.5 h-3.5 ${
                        hud.isPlayerGuarding
                          ? 'text-emerald-300 drop-shadow-[0_0_5px_rgba(52,211,153,0.9)]'
                          : 'text-white/45'
                      }`}
                    />
                    <Eye
                      className={`w-4 h-4 transition-all ${
                        hud.isCounterWindow
                          ? 'text-emerald-300 scale-110 drop-shadow-[0_0_8px_rgba(52,211,153,1)]'
                          : 'text-emerald-400/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]'
                      }`}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* CENTER: TICK RULER + ROUND BADGE + CLOCK + COMPACT PAUSE/MUTE */}
            <div className="shrink-0 flex flex-col items-center px-1 sm:px-2 pt-0.5">
              <div className="flex items-center gap-1.5">
                <div className="hidden xs:flex sm:flex items-center gap-[2px]" aria-hidden="true">
                  {Array.from({ length: totalTicks }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`w-[1.5px] h-2.5 ${
                        idx < activeTicks ? 'bg-white' : 'bg-white/30'
                      }`}
                    />
                  ))}
                </div>
                <span className="bg-white text-[#090b10] font-display font-black text-[10px] sm:text-xs px-1.5 py-[2px] leading-none tracking-wider shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                  R{hud.round}
                </span>
              </div>

              <div className="mt-0.5 font-display font-bold text-lg sm:text-2xl text-white tabular-nums leading-none tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                {formatClock(hud.roundTimer)}
              </div>

              <div className="mt-1 flex items-center gap-1 pointer-events-auto">
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={muted ? 'Unmute' : 'Mute'}
                  className="px-1.5 py-0.5 rounded bg-black/45 hover:bg-black/75 border border-white/12 text-white/75 hover:text-white transition-colors cursor-pointer"
                >
                  {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                </button>
                <button
                  type="button"
                  onClick={onTogglePause}
                  aria-label="Pause fight"
                  className="px-1.5 py-0.5 rounded bg-black/45 hover:bg-black/75 border border-white/12 text-white/75 hover:text-white transition-colors cursor-pointer"
                >
                  <Pause className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* RIGHT FIGHTER: BLUE CORNER */}
            <div className="flex-1 min-w-0">
              {/* Name Banner ONLY (Not Health — Fades Out to Left) */}
              <div
                className="relative h-[22px] sm:h-[26px] w-full overflow-hidden flex items-center justify-end pr-2.5 sm:pr-3.5 pl-2"
                style={{
                  background:
                    'linear-gradient(270deg, rgba(2, 132, 199, 0.92) 0%, rgba(2, 132, 199, 0.72) 40%, rgba(3, 105, 161, 0.24) 76%, rgba(3, 105, 161, 0) 100%)',
                }}
              >
                {/* Subtle Diagonal Hash Stripes on Right Edge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-32 opacity-30"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(68deg, rgba(255,255,255,0.45) 0 1.5px, transparent 1.5px 5px)',
                    maskImage: 'linear-gradient(270deg, black 0%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(270deg, black 0%, transparent 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1px]"
                  style={{
                    background:
                      'linear-gradient(270deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 80%)',
                  }}
                />
                <div className="relative z-10 flex items-center gap-2 min-w-0">
                  <div
                    className="flex items-center gap-1 shrink-0"
                    title={`${rightFighter.knockdowns}/3 Knockdowns`}
                  >
                    {[0, 1, 2].map((idx) => (
                      <span
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-full border transition-all ${
                          idx < rightFighter.knockdowns
                            ? 'bg-amber-300 border-white shadow-[0_0_5px_rgba(252,211,77,0.95)]'
                            : 'bg-black/35 border-white/30'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-display font-black text-sm sm:text-xl leading-none tracking-[0.06em] uppercase text-white truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                    {rightFighter.name}
                  </span>
                </div>
              </div>

              {/* UFC 5 Stamina Bar with Warm Amber Glow & Yellow-to-Lime Fill */}
              <div className="mt-[2px] relative h-[13px] sm:h-[15px] w-full bg-black/60 border border-white/60 overflow-hidden shadow-[0_0_12px_rgba(245,158,11,0.5)]">
                <div
                  className="h-full ml-auto bg-gradient-to-l from-[#eab308] via-[#facc15] to-[#4ade80] transition-[width] duration-75"
                  style={{ width: `${rightFighter.stamPct}%` }}
                />
                <span className="absolute inset-y-0 right-2 flex items-center font-display font-extrabold text-[9px] sm:text-[10px] tracking-[0.08em] uppercase text-slate-950 drop-shadow-[0_0_2px_rgba(255,255,255,0.7)] pointer-events-none">
                  STAMINA
                </span>
              </div>

              {/* Sub-Bars: HEAD (Health) & BLOCK (Guard) + Counter Eye if Player is Blue */}
              <div className="mt-1.5 flex items-start justify-between gap-2 px-0.5">
                {rightFighter.isPlayer ? (
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <Eye
                      className={`w-4 h-4 transition-all ${
                        hud.isCounterWindow
                          ? 'text-emerald-300 scale-110 drop-shadow-[0_0_8px_rgba(52,211,153,1)]'
                          : 'text-emerald-400/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]'
                      }`}
                    />
                    <Shield
                      className={`w-3.5 h-3.5 ${
                        hud.isPlayerGuarding
                          ? 'text-emerald-300 drop-shadow-[0_0_5px_rgba(52,211,153,0.9)]'
                          : 'text-white/45'
                      }`}
                    />
                    {hud.bodyShotsMode === 'body' && (
                      <span className="font-display font-bold text-[9px] tracking-[0.12em] uppercase text-amber-300 bg-black/55 px-1.5 py-0.5 border border-amber-400/40">
                        BODY
                      </span>
                    )}
                  </div>
                ) : (
                  <span />
                )}

                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-20 sm:w-32 h-[6px] sm:h-[7px] bg-white/25 overflow-hidden flex justify-end">
                      <div
                        className="h-full bg-gradient-to-l from-[#dc2626] to-[#ef4444] transition-[width] duration-100"
                        style={{ width: `${rightFighter.hpPct}%` }}
                      />
                    </div>
                    <span className="w-9 sm:w-11 text-right font-display font-bold text-[10px] sm:text-[11px] leading-none tracking-[0.08em] uppercase text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                      HEAD
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-20 sm:w-32 h-[6px] sm:h-[7px] bg-white/25 overflow-hidden flex justify-end">
                      <div
                        className={`h-full transition-[width] duration-75 ${
                          rightFighter.guardPct > 35
                            ? 'bg-gradient-to-l from-[#10b981] to-[#34d399]'
                            : 'bg-amber-400'
                        }`}
                        style={{ width: `${rightFighter.guardPct}%` }}
                      />
                    </div>
                    <span className="w-9 sm:w-11 text-right font-display font-bold text-[10px] sm:text-[11px] leading-none tracking-[0.08em] uppercase text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                      BLOCK
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Non-occluding upper-band referee 3-second countdown */}
          {hud.phase === 'intro' && hud.refereeCountdown > 0 && (
            <div className="mt-2 flex flex-col items-center">
              <div className="bg-black/80 border border-white/15 px-5 py-1.5 text-center shadow-xl">
                <div className="text-[10px] font-display font-bold tracking-[0.22em] text-slate-300 uppercase">
                  REFEREE COUNTDOWN
                </div>
                <div className="font-display italic font-black text-4xl sm:text-5xl text-white tabular-nums leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                  {hud.refereeCountdown}
                </div>
              </div>
            </div>
          )}

          {/* Non-occluding upper-band callouts */}
          {hud.phase !== 'knockdown' &&
            hud.calloutText &&
            !(hud.phase === 'intro' && hud.refereeCountdown > 0) && (
              <div
                className={`mt-1.5 font-display italic font-black text-lg sm:text-2xl uppercase tracking-wider drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] ${calloutColor}`}
              >
                {hud.calloutText}
              </div>
            )}

          {hud.isCounterWindow && hud.phase === 'fighting' && !hud.calloutText && (
            <div className="mt-1.5 font-display italic font-black text-sm sm:text-base uppercase tracking-[0.16em] text-emerald-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              COUNTER WINDOW
            </div>
          )}
        </div>
      )}

      {/* CENTER KNOCKDOWN COUNT ONLY (Zero occlusion during active fighting) */}
      {hud.phase === 'knockdown' && (
        <div className="flex flex-col items-center justify-center my-auto">
          <div className="bg-black/85 border-l-4 border-red-500 px-7 py-4 text-center shadow-2xl">
            <div className="text-[10px] font-display font-bold tracking-[0.22em] uppercase text-amber-300 mb-0.5">
              KNOCKDOWN {Math.min(3, downedCountForTarget)} / 3
            </div>
            <div className="text-xs font-display font-bold tracking-[0.2em] uppercase text-red-400 mb-0.5">
              {hud.knockdownTarget === 'player'
                ? 'YOU ARE DOWN'
                : `${opponentName.toUpperCase()} IS DOWN`}
            </div>
            <div className="font-display italic font-black text-5xl sm:text-6xl text-white tabular-nums leading-none">
              {hud.knockdownCount}
            </div>
            {downedCountForTarget >= 3 ? (
              <div className="text-xs text-red-300 mt-1.5 font-semibold uppercase tracking-wider">
                3rd Knockdown · Fight Stopped
              </div>
            ) : (
              hud.knockdownTarget === 'player' && (
                <div className="text-xs text-amber-300 mt-1.5 font-medium">
                  Tap any punch or Dash button to get back up
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* BETWEEN ROUNDS CORNER STOOL / CUTMAN ADVICE */}
      {hud.phase === 'between_rounds' && !paused && (
        <div className="my-auto mx-auto w-full max-w-md pointer-events-auto">
          <div className="bg-[#0b0e14]/94 border border-white/15 border-t-2 border-t-[#e11d48] p-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-display italic font-black text-lg tracking-wider uppercase text-white">
                CORNER STOOL · ROUND {hud.round} COMPLETE
              </span>
              <span className="font-mono-tabular text-xs font-bold text-amber-400">
                {Math.max(1, Math.ceil(hud.betweenRoundsTimer))}s
              </span>
            </div>
            {hud.cornerAdvice && (
              <p className="text-xs text-slate-200 bg-black/50 border border-white/10 px-3 py-2 mb-3">
                {hud.cornerAdvice}
              </p>
            )}
            <div className="grid grid-cols-3 gap-2 mb-3">
              <button
                type="button"
                disabled={hud.cornerFocusUsed}
                onClick={() => onCornerFocus('stamina')}
                className="py-2 px-2 border border-lime-400/40 bg-lime-500/15 hover:bg-lime-500/25 disabled:opacity-40 text-lime-200 text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors"
              >
                Recover Wind
              </button>
              <button
                type="button"
                disabled={hud.cornerFocusUsed}
                onClick={() => onCornerFocus('guard')}
                className="py-2 px-2 border border-sky-400/40 bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-40 text-sky-200 text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors"
              >
                Restore Guard
              </button>
              <button
                type="button"
                disabled={hud.cornerFocusUsed}
                onClick={() => onCornerFocus('damage')}
                className="py-2 px-2 border border-red-400/40 bg-red-500/15 hover:bg-red-500/25 disabled:opacity-40 text-red-200 text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors"
              >
                Cutman Ice
              </button>
            </div>
            <button
              type="button"
              onClick={onSkipBetweenRounds}
              className="w-full flex items-center justify-center gap-1.5 py-2 bg-[#e11d48] hover:bg-[#f43f5e] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <span>Ready for Round {hud.round + 1}</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM VIRTUAL CONTROLS: CUSTOMIZABLE TRANSPARENT TOUCH LAYER */}
      {hud.phase !== 'finished' && hud.phase !== 'between_rounds' && !isCinematicBarPhase && !paused && (
        <TouchControlsLayer
          mode="play"
          config={settings.touchControls ?? DEFAULT_TOUCH_CONTROLS}
          isPlayerGuarding={hud.isPlayerGuarding}
          resetSignal={isCinematicBarPhase}
          onAnalogChange={onAnalogChange}
          onAttack={onAttack}
          onDodge={onDodge}
          onGuardChange={onGuardChange}
        />
      )}

      {/* PAUSE MODAL */}
      {paused && hud.phase !== 'finished' && pauseCustomizerOpen && (
        <div className="pointer-events-auto">
          <TouchControlsCustomizer
            config={settings.touchControls ?? DEFAULT_TOUCH_CONTROLS}
            onSave={(nextConfig) => {
              onUpdateSettings({ touchControls: nextConfig });
              setPauseCustomizerOpen(false);
            }}
            onCancel={() => setPauseCustomizerOpen(false)}
          />
        </div>
      )}

      {paused && hud.phase !== 'finished' && pauseSettingsOpen && !pauseCustomizerOpen && (
        <SettingsPanel
          settings={settings}
          onUpdateSettings={onUpdateSettings}
          onClose={() => setPauseSettingsOpen(false)}
        />
      )}

      {paused && hud.phase !== 'finished' && !pauseSettingsOpen && !pauseCustomizerOpen && (
        <div className="fixed inset-0 z-30 bg-black/75 flex items-center justify-center p-4 pointer-events-auto">
          <div className="w-full max-w-sm max-h-[90vh] overflow-y-auto career-scroll bg-[#0d1016] border border-white/15 border-t-2 border-t-[#e11d48] p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display italic text-3xl font-black uppercase text-white tracking-wide">
                Bout Paused
              </h2>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              {playerName} vs {opponentName} “{opponentNickname}”
            </p>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#e11d48] hover:bg-[#f43f5e] text-white font-display font-bold uppercase tracking-wider text-lg cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Resume Fight</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    const order: CameraMode[] = ['broadcast', 'closeup', 'shoulder'];
                    const next = order[(order.indexOf(settings.cameraMode) + 1) % order.length];
                    onUpdateSettings({ cameraMode: next });
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white/10 hover:bg-white/15 text-white text-sm font-medium cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>
                    Camera:{' '}
                    {settings.cameraMode === 'broadcast'
                      ? 'Broadcast'
                      : settings.cameraMode === 'closeup'
                        ? 'Close-Up'
                        : 'Over Shoulder'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setPauseCustomizerOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white/10 hover:bg-white/15 text-white text-sm font-medium cursor-pointer"
                >
                  <Move className="w-4 h-4" />
                  <span>Customize Touch Controls</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setPauseSettingsOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white/10 hover:bg-white/15 text-white text-sm font-medium cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings &amp; Graphics</span>
                </button>
                <button
                  type="button"
                  onClick={onFinishExit}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white/8 hover:bg-white/14 text-slate-200 text-sm font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>
                    {isCareerFight
                      ? 'Forfeit & Return to Gym'
                      : isTournamentFight
                        ? 'Forfeit & Return to Bracket'
                        : 'Exit to Title Screen'}
                  </span>
                </button>
              </div>
          </div>
        </div>
      )}

      {/* POST-FIGHT RESULT MODAL */}
      {hud.phase === 'finished' && (
        <div className="fixed inset-0 z-30 bg-black/78 flex items-center justify-center p-3 sm:p-4 pointer-events-auto">
          <div className="w-full max-w-md max-h-[92vh] overflow-y-auto career-scroll bg-[#0d1016] border border-white/15 border-t-2 border-t-[#e11d48] p-5 sm:p-6 shadow-2xl">
            <div className="text-xs font-display font-bold tracking-[0.2em] uppercase text-[#e11d48] mb-1">
              OFFICIAL DECISION · ROUND {hud.round}
            </div>
            <h2 className="font-display italic text-4xl font-black text-white uppercase tracking-wide mb-1">
              {hud.winner === 'player' ? 'VICTORY' : 'DEFEAT'}
            </h2>
            <p className="text-sm text-slate-300 mb-4">
              {hud.winner === 'player' ? playerName : opponentName} wins by{' '}
              {hud.winMethod === 'KO'
                ? 'Knockout (KO)'
                : hud.winMethod === 'TKO'
                  ? 'Technical Knockout (TKO)'
                  : 'Unanimous Decision'}
            </p>

            {/* CompuBox Fight Stats */}
            <div className="grid grid-cols-2 gap-2.5 bg-black/45 border border-white/10 p-3.5 mb-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Landed / Thrown</span>
                <span className="font-mono-tabular text-white font-semibold">
                  {hud.statsSummary.landed} / {hud.statsSummary.thrown}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Accuracy</span>
                <span className="font-mono-tabular text-white font-semibold">
                  {hud.statsSummary.thrown > 0
                    ? Math.round((hud.statsSummary.landed / hud.statsSummary.thrown) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Counters / Parries</span>
                <span className="font-mono-tabular text-sky-400 font-semibold">
                  {hud.statsSummary.counters} / {hud.statsSummary.parries}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Body Shots</span>
                <span className="font-mono-tabular text-amber-300 font-semibold">
                  {hud.statsSummary.bodyShotsLanded}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Dodges / Blocks</span>
                <span className="font-mono-tabular text-amber-400 font-semibold">
                  {hud.statsSummary.dodges} / {hud.statsSummary.blocks}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Knockdowns</span>
                <span className="font-mono-tabular text-white font-semibold">
                  {hud.oppKnockdowns} - {hud.playerKnockdowns}
                </span>
              </div>
            </div>

            {/* 3-Judge 10-Point Must Scorecard */}
            {hud.roundScores.length > 0 && (
              <div className="bg-black/45 border border-white/10 p-3 mb-4">
                <div className="text-[11px] font-bold tracking-wider text-slate-300 uppercase mb-2">
                  Official Judges&apos; Scorecard
                </div>
                <div className="grid grid-cols-4 gap-1 text-[11px] font-mono-tabular text-center">
                  <div className="text-left text-slate-400">Round</div>
                  <div className="text-slate-400">Judge 1</div>
                  <div className="text-slate-400">Judge 2</div>
                  <div className="text-slate-400">Judge 3</div>
                  {hud.roundScores.map((rs) => (
                    <React.Fragment key={rs.round}>
                      <div className="text-left text-slate-300">R{rs.round}</div>
                      {rs.judges.map(([pj, oj], ji) => (
                        <div
                          key={ji}
                          className={
                            pj > oj
                              ? 'text-amber-300 font-bold'
                              : pj < oj
                                ? 'text-sky-300 font-bold'
                                : 'text-slate-200'
                          }
                        >
                          {pj}-{oj}
                        </div>
                      ))}
                    </React.Fragment>
                  ))}
                  <div className="text-left text-white font-bold border-t border-white/10 pt-1 mt-1">
                    Total
                  </div>
                  {[0, 1, 2].map((ji) => {
                    const pSum = hud.roundScores.reduce((acc, r) => acc + r.judges[ji][0], 0);
                    const oSum = hud.roundScores.reduce((acc, r) => acc + r.judges[ji][1], 0);
                    return (
                      <div
                        key={ji}
                        className="text-white font-bold border-t border-white/10 pt-1 mt-1"
                      >
                        {pSum}-{oSum}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Career Purse Breakdown */}
            {isCareerFight && purseInfo && (
              <div className="bg-amber-500/10 border border-amber-400/30 p-3.5 mb-5">
                <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
                  <span>Show Purse</span>
                  <span className="font-mono-tabular">${purseInfo.purse.toLocaleString()}</span>
                </div>
                {hud.winner === 'player' && (
                  <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
                    <span>Win Bonus</span>
                    <span className="font-mono-tabular">+${purseInfo.winBonus.toLocaleString()}</span>
                  </div>
                )}
                {hud.winner === 'player' && (hud.winMethod === 'KO' || hud.winMethod === 'TKO') && (
                  <div className="flex items-center justify-between text-xs text-amber-300 mb-1">
                    <span>Knockout Bonus</span>
                    <span className="font-mono-tabular">+${purseInfo.koBonus.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm font-bold text-amber-400 border-t border-amber-400/20 pt-2 mt-2">
                  <span>Total Fight Earnings</span>
                  <span className="font-mono-tabular text-base">
                    +${earnedPreview.toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            <div className="flex gap-2.5">
              {!isCareerFight && !isTournamentFight && onRematch && (
                <button
                  type="button"
                  onClick={onRematch}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-white/10 hover:bg-white/15 text-white font-display font-bold uppercase tracking-wider text-base cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Rematch</span>
                </button>
              )}
              <button
                type="button"
                onClick={onFinishExit}
                className="flex-1 py-2.5 px-4 bg-[#e11d48] hover:bg-[#f43f5e] text-white font-display font-extrabold uppercase tracking-wider text-lg cursor-pointer"
              >
                {isCareerFight
                  ? 'Return to Career Hub'
                  : isTournamentFight
                    ? 'Return to Bracket'
                    : 'Back to Title'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
