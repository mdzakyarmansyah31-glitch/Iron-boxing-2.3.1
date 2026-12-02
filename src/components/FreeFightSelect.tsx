import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Shuffle,
  SlidersHorizontal,
  Star,
  Swords,
  X,
} from 'lucide-react';
import { ARENA_LIST, getArenaInfo } from '../data/arenas';
import {
  getFightersByWeightClass,
  getWeightClassInfo,
  PLAYABLE_FIGHTERS,
  WEIGHT_CLASS_LIST,
} from '../data/fighters';
import { soundEngine } from '../engine/audio';
import { getPostureDisplayName } from '../engine/boxerMesh';
import { ArenaId, BoxerStats, FighterProfile, WeightClassId } from '../types/game';
import { FighterPortrait } from './FighterPortrait';

interface FreeFightSelectProps {
  leftFighter: FighterProfile;
  rightFighter: FighterProfile;
  playerCorner: 'red' | 'blue';
  selectedArenaId: ArenaId;
  weightClass: WeightClassId | 'all';
  rounds: number;
  onSelectLeft: (fighter: FighterProfile) => void;
  onSelectRight: (fighter: FighterProfile) => void;
  onChangeWeightClass: (wc: WeightClassId | 'all') => void;
  onChangeRounds: (rounds: number) => void;
  onSelectCorner: (corner: 'red' | 'blue') => void;
  onSelectArena: (arenaId: ArenaId) => void;
  onParallaxChange?: (nx: number, ny: number) => void;
  onStartFight: () => void;
  onBackToSetup: () => void;
  onBack: () => void;
}

const WEIGHT_CYCLE: (WeightClassId | 'all')[] = [
  ...WEIGHT_CLASS_LIST.map((w) => w.id),
  'all',
];

function computeOverall(s: BoxerStats): number {
  return Math.round((s.power + s.speed + s.defense + s.footwork + s.stamina + s.chin) / 6);
}

function computeHalfStars(overall: number): number {
  const raw = 3.0 + ((overall - 70) / 24) * 2.0;
  return Math.max(3, Math.min(5, Math.round(raw * 2) / 2));
}

function splitFighterName(fullName: string): { first: string; last: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return { first: '', last: fullName.toUpperCase() };
  return {
    first: parts[0].toUpperCase(),
    last: parts.slice(1).join(' ').toUpperCase(),
  };
}

export const FreeFightSelect: React.FC<FreeFightSelectProps> = ({
  leftFighter,
  rightFighter,
  playerCorner,
  selectedArenaId,
  weightClass,
  rounds,
  onSelectLeft,
  onSelectRight,
  onChangeWeightClass,
  onChangeRounds,
  onSelectCorner,
  onSelectArena,
  onParallaxChange,
  onStartFight,
  onBackToSetup,
  onBack,
}) => {
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showCornerModal, setShowCornerModal] = useState(false);
  const [showArenaModal, setShowArenaModal] = useState(false);
  const [armedCorner, setArmedCorner] = useState<'red' | 'blue' | null>(null);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const reduceMotionRef = useRef(false);

  const activeArena = getArenaInfo(selectedArenaId);
  const visibleFighters = getFightersByWeightClass(weightClass);
  const anyModalOpen = showStatsModal || showCornerModal || showArenaModal;

  useEffect(() => {
    reduceMotionRef.current =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => {
      onParallaxChange?.(0, 0);
    };
  }, [onParallaxChange]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotionRef.current || anyModalOpen) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const nx = Math.max(-1, Math.min(1, (e.clientX / w - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, (e.clientY / h - 0.5) * 2));
    setParallax({ x: nx, y: ny });
    onParallaxChange?.(nx, ny);
  };

  const handlePointerLeave = () => {
    setParallax({ x: 0, y: 0 });
    onParallaxChange?.(0, 0);
  };

  const handleCycleWeightClass = (dir: -1 | 1) => {
    soundEngine.playUiClick();
    const idx = WEIGHT_CYCLE.indexOf(weightClass);
    const nextIdx = (idx + dir + WEIGHT_CYCLE.length) % WEIGHT_CYCLE.length;
    onChangeWeightClass(WEIGHT_CYCLE[nextIdx]);
  };

  const handleStepFighter = (side: 'left' | 'right', dir: -1 | 1) => {
    soundEngine.playUiClick();
    const pool = visibleFighters.length > 0 ? visibleFighters : PLAYABLE_FIGHTERS;
    const current = side === 'left' ? leftFighter : rightFighter;
    const curIdx = Math.max(
      0,
      pool.findIndex((f) => f.id === current.id),
    );
    const next = pool[(curIdx + dir + pool.length) % pool.length];
    if (side === 'left') onSelectLeft(next);
    else onSelectRight(next);
  };

  const handleRandomize = () => {
    soundEngine.playUiClick();
    const pool = visibleFighters.length >= 2 ? visibleFighters : PLAYABLE_FIGHTERS;
    const a = pool[Math.floor(Math.random() * pool.length)];
    let b = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && b.id === a.id) {
      b = pool[(pool.findIndex((f) => f.id === a.id) + 1) % pool.length];
    }
    onSelectLeft(a);
    onSelectRight(b);
  };

  const handleOpenCornerMenu = () => {
    soundEngine.playUiClick();
    setArmedCorner(null);
    setShowCornerModal(true);
  };

  const handleCornerCardPress = (corner: 'red' | 'blue') => {
    soundEngine.playUiClick();
    if (armedCorner !== corner) {
      setArmedCorner(corner);
      return;
    }
    onSelectCorner(corner);
    setArmedCorner(null);
    setShowCornerModal(false);
  };

  const leftName = splitFighterName(leftFighter.name);
  const rightName = splitFighterName(rightFighter.name);
  const leftOvr = computeOverall(leftFighter.baseStats);
  const rightOvr = computeOverall(rightFighter.baseStats);
  const leftStars = computeHalfStars(leftOvr);
  const rightStars = computeHalfStars(rightOvr);

  const activeDivisionTitle =
    weightClass === 'all'
      ? 'ALL WEIGHT CLASSES'
      : getWeightClassInfo(weightClass).name.toUpperCase();

  const renderStars = (rating: number, align: 'left' | 'right') => {
    const stars = [1, 2, 3, 4, 5];
    return (
      <div
        className={`flex items-center gap-0.5 ${align === 'right' ? 'justify-end' : 'justify-start'}`}
      >
        {stars.map((n) => {
          const filled = rating >= n;
          const half = !filled && rating >= n - 0.5;
          return (
            <Star
              key={n}
              className={`w-2.5 h-2.5 sm:[@media(min-height:521px)]:w-3.5 sm:[@media(min-height:521px)]:h-3.5 ${
                filled
                  ? 'text-white fill-white'
                  : half
                    ? 'text-slate-300 fill-slate-400/60'
                    : 'text-slate-600 fill-transparent'
              }`}
            />
          );
        })}
      </div>
    );
  };

  const renderPortraitTile = (
    f: FighterProfile,
    side: 'L' | 'R',
    selectedId: string,
    onSelect: (fighter: FighterProfile) => void,
    isAllMode: boolean,
  ) => {
    const selected = f.id === selectedId;
    const isPlayerSide =
      (side === 'L' && playerCorner === 'red') || (side === 'R' && playerCorner === 'blue');
    const badgeLabel = isPlayerSide ? 'P1' : 'CPU';

    const sizeClass = isAllMode
      ? 'h-[23px] sm:[@media(min-height:521px)]:h-9 lg:[@media(min-height:620px)]:h-11'
      : 'h-[36px] sm:[@media(min-height:521px)]:h-14 lg:[@media(min-height:620px)]:h-16';

    return (
      <button
        key={`${side}-${f.id}`}
        type="button"
        title={`${f.name} · ${getWeightClassInfo(f.weightClass).name} (${f.weightDisplay}) · ${getPostureDisplayName(f.postureStyle)}`}
        onClick={() => {
          soundEngine.playUiClick();
          onSelect(f);
        }}
        className={`relative group ${sizeClass} rounded-xs overflow-visible border transition-all duration-150 cursor-pointer ${
          selected
            ? side === 'L'
              ? 'border-2 border-red-500 z-20 scale-[1.06] shadow-[0_0_14px_rgba(239,68,68,0.65)]'
              : 'border-2 border-sky-400 z-20 scale-[1.06] shadow-[0_0_14px_rgba(56,189,248,0.65)]'
            : 'border-white/20 hover:border-white/70 opacity-85 hover:opacity-100 hover:z-10'
        }`}
      >
        <div className="w-full h-full overflow-hidden rounded-xs bg-[#0b0e17]">
          <FighterPortrait
            skinColor={f.appearance.skinColor}
            hairStyle={f.appearance.hairStyle}
            hairColor={f.appearance.hairColor}
            beardStyle={f.appearance.beardStyle}
            trunksColor={f.appearance.trunksColor}
            faceShape={f.appearance.faceShape}
            eyeColor={f.appearance.eyeColor}
            accentHex={side === 'L' ? '#ef4444' : '#38bdf8'}
            className="w-full h-full block"
          />
        </div>
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/70 via-transparent to-white/10" />
        <div className="absolute inset-x-0 bottom-0 px-0.5 py-[1px] text-[6px] sm:[@media(min-height:521px)]:text-[8px] leading-none font-bold text-white/95 truncate text-center pointer-events-none">
          {f.name.split(' ')[1] ?? f.name}
        </div>
        {selected && (
          <span
            className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full text-[7px] sm:text-[8px] font-black leading-none tracking-tight shadow-md pointer-events-none ${
              side === 'L' ? 'bg-white text-slate-950' : 'bg-white text-slate-950'
            }`}
          >
            {badgeLabel}
          </span>
        )}
      </button>
    );
  };

  const renderRosterSide = (
    side: 'L' | 'R',
    selectedId: string,
    onSelect: (fighter: FighterProfile) => void,
    tiltDeg: number,
  ) => {
    const isAllMode = weightClass === 'all';
    return (
      <div
        className="transition-transform duration-150 ease-out"
        style={{
          transform: `perspective(950px) rotateY(${(tiltDeg - parallax.x * 2.1).toFixed(2)}deg) rotateX(${(1.2 - parallax.y * 1.2).toFixed(2)}deg)`,
        }}
      >
        {isAllMode ? (
          <div className="max-h-[108px] sm:[@media(min-height:521px)]:max-h-[152px] overflow-y-auto career-scroll pr-1 space-y-1.5">
            {WEIGHT_CLASS_LIST.map((wc) => {
              const fightersInClass = getFightersByWeightClass(wc.id);
              return (
                <div key={`${side}-${wc.id}`}>
                  <div className="text-[7px] sm:text-[9px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-0.5 px-0.5">
                    {wc.name} · {wc.weightRange}
                  </div>
                  <div className="grid grid-cols-7 gap-0.5 sm:[@media(min-height:521px)]:gap-1">
                    {fightersInClass.map((f) =>
                      renderPortraitTile(f, side, selectedId, onSelect, true),
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1 sm:[@media(min-height:521px)]:gap-1.5">
            {visibleFighters.map((f) =>
              renderPortraitTile(f, side, selectedId, onSelect, false),
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="fixed inset-0 z-20 flex flex-col justify-end pointer-events-auto select-none overflow-hidden"
      style={{
        background:
          'linear-gradient(to top, rgba(4,5,10,0.94) 0%, rgba(4,5,10,0.68) 28%, rgba(4,5,10,0.12) 48%, transparent 72%)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Top subtle Return-to-Menu link only when needed (kept ultra-minimal so top stage stays 100% clean) */}
      <div className="absolute top-2 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            onBack();
          }}
          className="pointer-events-auto px-2 py-0.5 rounded bg-black/50 hover:bg-black/80 border border-white/10 text-[10px] font-semibold text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
        >
          Main Menu
        </button>
        <div className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase hidden sm:block">
          IRON RING · FREE FIGHT
        </div>
      </div>

      {/* LOWER BROADCAST OVERLAY — Fighter Names, Division Selector, Portrait Grids + VS, Bottom Console Strip */}
      <div className="pointer-events-auto w-full max-w-[1380px] mx-auto px-2.5 sm:px-6 pb-1.5 sm:pb-3">
        {/* ROW 1: LEFT FIGHTER NAME + CENTER DIVISION/ARENA + RIGHT FIGHTER NAME (UFC 5 Style) */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-5 mb-1 sm:[@media(min-height:521px)]:mb-2">
          {/* LEFT FIGHTER NAME & STARS */}
          <div className="min-w-0 text-left">
            {leftName.first && (
              <div className="font-display font-bold text-[10px] sm:[@media(min-height:521px)]:text-sm tracking-[0.14em] text-slate-200 leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                {leftName.first}
              </div>
            )}
            <div className="font-display font-black text-base sm:[@media(min-height:521px)]:text-3xl lg:text-4xl text-white tracking-tight leading-[0.92] truncate drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)]">
              {leftName.last}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 sm:mt-1 flex-wrap">
              {renderStars(leftStars, 'left')}
              <span className="text-[9px] sm:[@media(min-height:521px)]:text-xs font-bold tracking-wider uppercase text-slate-200 truncate">
                {leftFighter.styleLabel} · {getPostureDisplayName(leftFighter.postureStyle)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <button
                type="button"
                onClick={() => handleStepFighter('left', -1)}
                title="Previous Boxer"
                className="px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-slate-950 font-black text-[9px] leading-none cursor-pointer flex items-center"
              >
                <ChevronLeft className="w-2.5 h-2.5" />
                <span>LB</span>
              </button>
              <button
                type="button"
                onClick={() => handleStepFighter('left', 1)}
                title="Next Boxer"
                className="px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-slate-950 font-black text-[9px] leading-none cursor-pointer flex items-center"
              >
                <span>RB</span>
                <ChevronRight className="w-2.5 h-2.5" />
              </button>
              <span className="text-[9px] sm:[@media(min-height:521px)]:text-[11px] font-bold tracking-wider uppercase text-slate-200 truncate">
                RED CORNER · {leftFighter.weightDisplay}
              </span>
            </div>
          </div>

          {/* CENTER DIVISION & EVENT HEADER (LT / DIVISION + TICKS / MAIN EVENT · ARENA / RT) */}
          <div className="flex flex-col items-center justify-end pb-0.5 shrink-0">
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={() => handleCycleWeightClass(-1)}
                title="Previous Weight Class"
                className="px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-slate-950 font-black text-[9px] sm:text-[10px] tracking-wider cursor-pointer whitespace-nowrap"
              >
                LT
              </button>

              <div className="text-center min-w-[110px] sm:min-w-[175px]">
                <div className="font-display font-extrabold text-[11px] sm:[@media(min-height:521px)]:text-sm tracking-[0.12em] text-white uppercase leading-none">
                  {activeDivisionTitle}
                </div>
                {/* Horizontal Division Ticks (9 divisions + All) */}
                <div className="flex items-center justify-center gap-1 mt-1">
                  {WEIGHT_CYCLE.map((wc) => {
                    const active = wc === weightClass;
                    return (
                      <button
                        key={wc}
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          onChangeWeightClass(wc);
                        }}
                        title={
                          wc === 'all'
                            ? `All Divisions (${PLAYABLE_FIGHTERS.length})`
                            : getWeightClassInfo(wc).label
                        }
                        className={`h-[3px] w-2.5 sm:w-3.5 rounded-full transition-colors cursor-pointer ${
                          active ? 'bg-red-500' : 'bg-white/25 hover:bg-white/50'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCycleWeightClass(1)}
                title="Next Weight Class"
                className="px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-slate-950 font-black text-[9px] sm:text-[10px] tracking-wider cursor-pointer whitespace-nowrap"
              >
                RT
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setShowArenaModal(true);
              }}
              className="mt-1 text-[8px] sm:[@media(min-height:521px)]:text-[10px] font-bold tracking-[0.14em] text-slate-300 hover:text-amber-300 uppercase cursor-pointer whitespace-nowrap"
            >
              MAIN EVENT · {activeArena.name} · {rounds}R
            </button>
          </div>

          {/* RIGHT FIGHTER NAME & STARS */}
          <div className="min-w-0 text-right">
            {rightName.first && (
              <div className="font-display font-bold text-[10px] sm:[@media(min-height:521px)]:text-sm tracking-[0.14em] text-slate-200 leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                {rightName.first}
              </div>
            )}
            <div className="font-display font-black text-base sm:[@media(min-height:521px)]:text-3xl lg:text-4xl text-white tracking-tight leading-[0.92] truncate drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)]">
              {rightName.last}
            </div>
            <div className="flex items-center justify-end gap-1.5 mt-0.5 sm:mt-1 flex-wrap">
              <span className="text-[9px] sm:[@media(min-height:521px)]:text-xs font-bold tracking-wider uppercase text-slate-200 truncate">
                {getPostureDisplayName(rightFighter.postureStyle)} · {rightFighter.styleLabel}
              </span>
              {renderStars(rightStars, 'right')}
            </div>
            <div className="flex items-center justify-end gap-1.5 mt-1">
              <span className="text-[9px] sm:[@media(min-height:521px)]:text-[11px] font-bold tracking-wider uppercase text-slate-200 truncate">
                {rightFighter.weightDisplay} · BLUE CORNER
              </span>
              <button
                type="button"
                onClick={() => handleStepFighter('right', -1)}
                title="Previous Boxer"
                className="px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-slate-950 font-black text-[9px] leading-none cursor-pointer flex items-center"
              >
                <ChevronLeft className="w-2.5 h-2.5" />
                <span>LB</span>
              </button>
              <button
                type="button"
                onClick={() => handleStepFighter('right', 1)}
                title="Next Boxer"
                className="px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-slate-950 font-black text-[9px] leading-none cursor-pointer flex items-center"
              >
                <span>RB</span>
                <ChevronRight className="w-2.5 h-2.5" />
              </button>
            </div>
          </div>
        </div>

        {/* ROW 2: DUAL FIGHTER GRIDS + CENTER SLASH VS */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:[@media(min-height:521px)]:gap-4 py-1">
          {renderRosterSide('L', leftFighter.id, onSelectLeft, 3.5)}

          {/* Slanted Red & Blue VS Crest (matching reference) */}
          <div
            className="flex items-center justify-center px-0.5 sm:px-2 transition-transform duration-150 ease-out"
            style={{
              transform: `perspective(700px) translate3d(${(-parallax.x * 4).toFixed(1)}px, ${(-parallax.y * 2.5).toFixed(1)}px, 16px)`,
            }}
          >
            <span
              className="font-display font-black italic text-xl sm:[@media(min-height:521px)]:text-4xl lg:text-5xl tracking-tighter leading-none select-none"
              style={{
                background: 'linear-gradient(125deg, #ef4444 42%, #38bdf8 58%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.85))',
              }}
            >
              VS
            </span>
          </div>

          {renderRosterSide('R', rightFighter.id, onSelectRight, -3.5)}
        </div>

        {/* ROW 3: BOTTOM CONSOLE ACTION BAR (Left Player Card | Center Action Keys | Fight CTA | Right CPU Card) */}
        <div className="mt-1.5 sm:mt-2.5 pt-1.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          {/* Left Corner Tag */}
          <div className="hidden md:flex items-center gap-2 min-w-[165px] h-8 pr-3 rounded-xs bg-gradient-to-r from-red-900/75 via-red-950/45 to-transparent border-l-2 border-red-500">
            <div className="w-8 h-8 overflow-hidden bg-black/40 shrink-0">
              <FighterPortrait
                skinColor={leftFighter.appearance.skinColor}
                hairStyle={leftFighter.appearance.hairStyle}
                hairColor={leftFighter.appearance.hairColor}
                beardStyle={leftFighter.appearance.beardStyle}
                trunksColor={leftFighter.appearance.trunksColor}
                faceShape={leftFighter.appearance.faceShape}
                eyeColor={leftFighter.appearance.eyeColor}
                accentHex="#ef4444"
                className="w-full h-full block"
              />
            </div>
            <div className="leading-tight">
              <div className="text-[10px] font-extrabold text-white uppercase tracking-wider">
                {playerCorner === 'red' ? 'P1 · YOU' : 'CPU · NORMAL'}
              </div>
              <div className="text-[9px] font-mono-tabular text-red-300">
                OVR {leftOvr}
              </div>
            </div>
          </div>

          {/* Center Interactive Action Strip */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-3 flex-1">
            <button
              type="button"
              onClick={handleOpenCornerMenu}
              className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 text-[10px] sm:text-xs font-semibold text-slate-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="w-4 h-4 rounded-full bg-white text-slate-950 flex items-center justify-center font-black text-[9px]">
                <ArrowLeftRight className="w-2.5 h-2.5" />
              </span>
              <span>Change Corner</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onBackToSetup();
              }}
              className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 text-[10px] sm:text-xs font-semibold text-slate-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center font-black text-[9px]">
                <SlidersHorizontal className="w-2.5 h-2.5" />
              </span>
              <span>Setup</span>
            </button>

            <button
              type="button"
              onClick={handleRandomize}
              className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 text-[10px] sm:text-xs font-semibold text-slate-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="w-4 h-4 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center font-black text-[9px]">
                <Shuffle className="w-2.5 h-2.5" />
              </span>
              <span>Random</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setShowStatsModal(true);
              }}
              className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 text-[10px] sm:text-xs font-semibold text-slate-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-black text-[9px]">
                <BarChart3 className="w-2.5 h-2.5" />
              </span>
              <span>Stats</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setShowArenaModal(true);
              }}
              className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 text-[10px] sm:text-xs font-semibold text-slate-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-950 flex items-center justify-center font-black text-[9px]">
                <MapPin className="w-2.5 h-2.5" />
              </span>
              <span>Arena · {rounds}R</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onStartFight();
              }}
              className="flex items-center gap-1.5 px-3.5 py-1 sm:px-5 sm:py-1.5 rounded bg-red-600 hover:bg-red-500 text-white font-display font-black text-xs sm:text-base tracking-wider uppercase shadow-[0_0_18px_rgba(220,38,38,0.5)] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Swords className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>FIGHT NOW</span>
            </button>
          </div>

          {/* Right Corner Tag */}
          <div className="hidden md:flex items-center justify-end gap-2 min-w-[165px] h-8 pl-3 rounded-xs bg-gradient-to-l from-sky-900/75 via-sky-950/45 to-transparent border-r-2 border-sky-400">
            <div className="leading-tight text-right">
              <div className="text-[10px] font-extrabold text-white uppercase tracking-wider">
                {playerCorner === 'blue' ? 'P1 · YOU' : 'CPU · NORMAL'}
              </div>
              <div className="text-[9px] font-mono-tabular text-sky-300">
                OVR {rightOvr}
              </div>
            </div>
            <div className="w-8 h-8 overflow-hidden bg-black/40 shrink-0">
              <FighterPortrait
                skinColor={rightFighter.appearance.skinColor}
                hairStyle={rightFighter.appearance.hairStyle}
                hairColor={rightFighter.appearance.hairColor}
                beardStyle={rightFighter.appearance.beardStyle}
                trunksColor={rightFighter.appearance.trunksColor}
                faceShape={rightFighter.appearance.faceShape}
                eyeColor={rightFighter.appearance.eyeColor}
                accentHex="#38bdf8"
                className="w-full h-full block"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Change Corner Menu (Red Corner Left, Blue Corner Right — Double Tap Both) */}
      {showCornerModal && (
        <div className="fixed inset-0 z-30 bg-black/80 flex items-center justify-center p-3 sm:p-4 pointer-events-auto">
          <div className="w-full max-w-xl bg-[#0b101b] border border-white/15 rounded-xl p-4 sm:p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
              <div>
                <h3 className="font-display font-extrabold text-lg sm:text-2xl text-white tracking-wide uppercase leading-none">
                  CHANGE CORNER
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-1">
                  Tap Red Corner or Blue Corner twice to lock in your side.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setArmedCorner(null);
                  setShowCornerModal(false);
                }}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* LEFT: RED CORNER */}
              {(() => {
                const isActive = playerCorner === 'red';
                const isArmed = armedCorner === 'red';
                return (
                  <button
                    type="button"
                    onClick={() => handleCornerCardPress('red')}
                    className={`relative flex flex-col items-center text-center p-3 sm:p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      isArmed
                        ? 'bg-red-950/75 border-amber-400 ring-2 ring-amber-400/50 scale-[1.02]'
                        : isActive
                          ? 'bg-red-950/45 border-red-500'
                          : 'bg-[#111726] border-red-500/40 hover:border-red-400'
                    }`}
                  >
                    <span className="px-2 py-0.5 rounded bg-red-600/90 text-white font-display font-extrabold text-[10px] sm:text-xs tracking-widest uppercase">
                      RED CORNER
                    </span>
                    <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-red-400/50 my-2.5 bg-black/40">
                      <FighterPortrait
                        skinColor={leftFighter.appearance.skinColor}
                        hairStyle={leftFighter.appearance.hairStyle}
                        hairColor={leftFighter.appearance.hairColor}
                        beardStyle={leftFighter.appearance.beardStyle}
                        trunksColor={leftFighter.appearance.trunksColor}
                        faceShape={leftFighter.appearance.faceShape}
                        eyeColor={leftFighter.appearance.eyeColor}
                        accentHex="#ef4444"
                        className="w-full h-full block"
                      />
                    </div>
                    <div className="font-display font-bold text-sm sm:text-lg text-white truncate max-w-full">
                      {leftFighter.name}
                    </div>
                    <div className="text-[10px] sm:text-xs text-slate-400 truncate max-w-full">
                      {isActive ? 'Currently: YOUR CORNER' : 'Currently: CPU CORNER'}
                    </div>
                    <div
                      className={`mt-2.5 w-full py-1.5 rounded-md text-[10px] sm:text-xs font-bold tracking-wider uppercase border ${
                        isArmed
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-red-600/20 text-red-200 border-red-400/35'
                      }`}
                    >
                      {isArmed ? 'Tap Again to Confirm' : 'Tap Twice for Red'}
                    </div>
                  </button>
                );
              })()}

              {/* RIGHT: BLUE CORNER */}
              {(() => {
                const isActive = playerCorner === 'blue';
                const isArmed = armedCorner === 'blue';
                return (
                  <button
                    type="button"
                    onClick={() => handleCornerCardPress('blue')}
                    className={`relative flex flex-col items-center text-center p-3 sm:p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      isArmed
                        ? 'bg-sky-950/75 border-amber-400 ring-2 ring-amber-400/50 scale-[1.02]'
                        : isActive
                          ? 'bg-sky-950/45 border-sky-400'
                          : 'bg-[#111726] border-sky-500/40 hover:border-sky-400'
                    }`}
                  >
                    <span className="px-2 py-0.5 rounded bg-sky-600/90 text-white font-display font-extrabold text-[10px] sm:text-xs tracking-widest uppercase">
                      BLUE CORNER
                    </span>
                    <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-sky-400/50 my-2.5 bg-black/40">
                      <FighterPortrait
                        skinColor={rightFighter.appearance.skinColor}
                        hairStyle={rightFighter.appearance.hairStyle}
                        hairColor={rightFighter.appearance.hairColor}
                        beardStyle={rightFighter.appearance.beardStyle}
                        trunksColor={rightFighter.appearance.trunksColor}
                        faceShape={rightFighter.appearance.faceShape}
                        eyeColor={rightFighter.appearance.eyeColor}
                        accentHex="#38bdf8"
                        className="w-full h-full block"
                      />
                    </div>
                    <div className="font-display font-bold text-sm sm:text-lg text-white truncate max-w-full">
                      {rightFighter.name}
                    </div>
                    <div className="text-[10px] sm:text-xs text-slate-400 truncate max-w-full">
                      {isActive ? 'Currently: YOUR CORNER' : 'Currently: CPU CORNER'}
                    </div>
                    <div
                      className={`mt-2.5 w-full py-1.5 rounded-md text-[10px] sm:text-xs font-bold tracking-wider uppercase border ${
                        isArmed
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-sky-600/20 text-sky-200 border-sky-400/35'
                      }`}
                    >
                      {isArmed ? 'Tap Again to Confirm' : 'Tap Twice for Blue'}
                    </div>
                  </button>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* 10-Arena & Rounds Settings Modal */}
      {showArenaModal && (
        <div className="fixed inset-0 z-30 bg-black/80 flex items-center justify-center p-3 sm:p-4 pointer-events-auto">
          <div className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-[#0b101b] border border-white/15 rounded-xl p-4 sm:p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3 shrink-0 gap-2">
              <div>
                <h3 className="font-display font-extrabold text-lg sm:text-2xl text-white tracking-wide uppercase leading-none">
                  ARENA &amp; MATCH SETTINGS ({ARENA_LIST.length} VENUES)
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-1">
                  Pilih arena pertarungan dan jumlah ronde.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#111728] border border-white/15">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase mr-1">RND</span>
                  {[1, 3, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        onChangeRounds(r);
                      }}
                      className={`px-2 py-0.5 rounded text-xs font-display font-bold cursor-pointer ${
                        rounds === r
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {r}R
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setShowArenaModal(false);
                  }}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto career-scroll pr-1">
              {ARENA_LIST.map((arena, idx) => {
                const isSelected = arena.id === selectedArenaId;
                return (
                  <button
                    key={arena.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onSelectArena(arena.id);
                      setShowArenaModal(false);
                    }}
                    className={`flex flex-col text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/12 border-amber-400 ring-1 ring-amber-400/50'
                        : 'bg-[#111725] border-white/10 hover:border-white/30 hover:bg-[#161e30]'
                    }`}
                  >
                    <div className="w-full h-2 rounded-xs overflow-hidden flex mb-2">
                      <div className="flex-1" style={{ backgroundColor: arena.previewColors[0] }} />
                      <div className="flex-1" style={{ backgroundColor: arena.previewColors[1] }} />
                      <div className="flex-1" style={{ backgroundColor: arena.previewColors[2] }} />
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono-tabular text-slate-400">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-display font-extrabold text-sm sm:text-base text-white truncate">
                            {arena.name}
                          </span>
                        </div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300/90 mt-0.5">
                          {arena.category} · {arena.location}
                        </div>
                      </div>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-extrabold uppercase tracking-wider shrink-0">
                          <Check className="w-2.5 h-2.5" />
                          Active
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-300/90 mt-1.5 leading-snug line-clamp-2">
                      {arena.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tale of the Tape Stats Modal */}
      {showStatsModal && (
        <div className="fixed inset-0 z-30 bg-black/80 flex items-center justify-center p-4 pointer-events-auto">
          <div className="w-full max-w-lg bg-[#0d121c] border border-white/15 rounded-xl p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <h3 className="font-display font-extrabold text-2xl text-white tracking-wide">
                TALE OF THE TAPE
              </h3>
              <button
                type="button"
                onClick={() => setShowStatsModal(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 text-center text-xs font-bold pb-2 border-b border-white/10 mb-3">
              <div className="text-red-400 truncate">{leftFighter.name}</div>
              <div className="text-slate-500">ATTRIBUTE</div>
              <div className="text-sky-400 truncate">{rightFighter.name}</div>
            </div>

            <div className="space-y-2 text-xs">
              {(
                [
                  [
                    'Division',
                    getWeightClassInfo(leftFighter.weightClass).name,
                    getWeightClassInfo(rightFighter.weightClass).name,
                  ],
                  ['Height', leftFighter.heightDisplay, rightFighter.heightDisplay],
                  ['Weight', leftFighter.weightDisplay, rightFighter.weightDisplay],
                  ['Reach', leftFighter.reachDisplay, rightFighter.reachDisplay],
                  ['Stance', leftFighter.stance, rightFighter.stance],
                  [
                    'Kuda-Kuda',
                    getPostureDisplayName(leftFighter.postureStyle),
                    getPostureDisplayName(rightFighter.postureStyle),
                  ],
                ] as const
              ).map(([label, lv, rv]) => (
                <div key={label} className="grid grid-cols-3 text-center py-1 bg-white/[0.02] rounded">
                  <span className="text-white font-semibold">{lv}</span>
                  <span className="text-slate-400">{label}</span>
                  <span className="text-white font-semibold">{rv}</span>
                </div>
              ))}

              {(
                [
                  ['Power', leftFighter.baseStats.power, rightFighter.baseStats.power],
                  ['Speed', leftFighter.baseStats.speed, rightFighter.baseStats.speed],
                  ['Defense', leftFighter.baseStats.defense, rightFighter.baseStats.defense],
                  ['Footwork', leftFighter.baseStats.footwork, rightFighter.baseStats.footwork],
                  ['Stamina', leftFighter.baseStats.stamina, rightFighter.baseStats.stamina],
                  ['Chin', leftFighter.baseStats.chin, rightFighter.baseStats.chin],
                ] as const
              ).map(([label, lv, rv]) => (
                <div key={label} className="grid grid-cols-3 items-center text-center py-0.5 font-mono-tabular">
                  <span className={lv >= rv ? 'text-red-300 font-bold' : 'text-slate-400'}>{lv}</span>
                  <span className="font-sans text-slate-400">{label}</span>
                  <span className={rv >= lv ? 'text-sky-300 font-bold' : 'text-slate-400'}>{rv}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
