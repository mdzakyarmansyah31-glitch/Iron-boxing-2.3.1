import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  X,
} from 'lucide-react';
import { ARENA_LIST, getArenaInfo } from '../data/arenas';
import {
  getFightersByWeightClass,
  getWeightClassInfo,
  WEIGHT_CLASS_LIST,
} from '../data/fighters';
import { soundEngine } from '../engine/audio';
import { ArenaId, WeightClassId } from '../types/game';
import { ArenaLogo } from './ArenaLogo';

interface FreeFightSetupProps {
  playerCorner: 'red' | 'blue';
  selectedArenaId: ArenaId;
  selectedWeightClass: WeightClassId;
  rounds: number;
  onSelectCorner: (corner: 'red' | 'blue') => void;
  onSelectArena: (arenaId: ArenaId) => void;
  onSelectWeightClass: (wc: WeightClassId) => void;
  onChangeRounds: (rounds: number) => void;
  onContinue: () => void;
  onBack: () => void;
}

const ROUND_OPTIONS = [1, 3, 5] as const;

export const FreeFightSetup: React.FC<FreeFightSetupProps> = ({
  playerCorner,
  selectedArenaId,
  selectedWeightClass,
  rounds,
  onSelectCorner,
  onSelectArena,
  onSelectWeightClass,
  onChangeRounds,
  onContinue,
  onBack,
}) => {
  const [armedCorner, setArmedCorner] = useState<'red' | 'blue' | null>(null);
  const [showAllVenuesModal, setShowAllVenuesModal] = useState(false);

  const activeArenaIdx = Math.max(
    0,
    ARENA_LIST.findIndex((a) => a.id === selectedArenaId),
  );
  const activeArena = getArenaInfo(selectedArenaId);
  const activeWeightIdx = Math.max(
    0,
    WEIGHT_CLASS_LIST.findIndex((w) => w.id === selectedWeightClass),
  );
  const activeWeight = getWeightClassInfo(selectedWeightClass);

  const leftWeight =
    WEIGHT_CLASS_LIST[
      (activeWeightIdx - 1 + WEIGHT_CLASS_LIST.length) % WEIGHT_CLASS_LIST.length
    ];
  const rightWeight =
    WEIGHT_CLASS_LIST[(activeWeightIdx + 1) % WEIGHT_CLASS_LIST.length];

  const handleCornerPress = (corner: 'red' | 'blue') => {
    soundEngine.playUiClick();
    if (armedCorner !== corner) {
      setArmedCorner(corner);
      return;
    }
    onSelectCorner(corner);
    setArmedCorner(null);
  };

  const stepWeightClass = (dir: -1 | 1) => {
    soundEngine.playUiClick();
    const nextIdx =
      (activeWeightIdx + dir + WEIGHT_CLASS_LIST.length) % WEIGHT_CLASS_LIST.length;
    onSelectWeightClass(WEIGHT_CLASS_LIST[nextIdx].id);
  };

  const stepArena = (dir: -1 | 1) => {
    soundEngine.playUiClick();
    const nextIdx = (activeArenaIdx + dir + ARENA_LIST.length) % ARENA_LIST.length;
    onSelectArena(ARENA_LIST[nextIdx].id);
  };

  const stepRounds = (dir: -1 | 1) => {
    soundEngine.playUiClick();
    const curIdx = Math.max(0, ROUND_OPTIONS.indexOf(rounds as 1 | 3 | 5));
    const nextIdx = (curIdx + dir + ROUND_OPTIONS.length) % ROUND_OPTIONS.length;
    onChangeRounds(ROUND_OPTIONS[nextIdx]);
  };

  const getArenaAtOffset = (offset: number) => {
    const idx = (activeArenaIdx + offset + ARENA_LIST.length) % ARENA_LIST.length;
    return ARENA_LIST[idx];
  };

  const divisionCount = getFightersByWeightClass(selectedWeightClass).length;

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-auto select-none overflow-hidden bg-black"
      style={{
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* FULL-BLEED ACTIVE ARENA BACKDROP PHOTOGRAPH */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          key={activeArena.id}
          src={activeArena.backdropUrl}
          alt={activeArena.name}
          className="w-full h-full object-cover object-center scale-[1.02] transition-opacity duration-500"
        />
        {/* Dramatic Arena Radial Spotlight + Broadcast Dark Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(8,10,16,0.22) 0%, rgba(6,8,14,0.68) 58%, rgba(4,5,9,0.94) 100%)',
          }}
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black via-black/85 to-transparent" />
      </div>

      {/* MAIN VERTICAL BROADCAST STACK */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-between px-3 sm:px-8 pt-3 sm:pt-7 pb-2 sm:pb-4 overflow-y-auto career-scroll">
        {/* TOP HERO CAROUSEL: WEIGHT CLASS (Matches UFC 5 Top Mode Carousel) */}
        <section className="w-full max-w-6xl flex flex-col items-center pt-1 sm:pt-3">
          {/* Gold/Crimson Championship Division Crest */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-[#d4a017] text-black shadow-[0_2px_18px_rgba(212,160,23,0.45)] mb-1.5 sm:mb-2">
            <span className="font-display italic font-black text-xs sm:text-sm tracking-[0.14em] uppercase leading-none">
              IRON RING · {activeWeight.weightRange}
            </span>
          </div>

          {/* 3-Column Horizontal Weight Class Showcase */}
          <div className="w-full flex items-center justify-center gap-3 sm:gap-10">
            {/* Left Flanking Division */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onSelectWeightClass(leftWeight.id);
              }}
              className="hidden sm:flex flex-col items-center opacity-50 hover:opacity-85 transition-opacity cursor-pointer shrink-0 w-36"
            >
              <span
                className="font-display font-black text-[10px] tracking-[0.18em] uppercase px-2 py-0.5 bg-white/10 text-white mb-1"
                style={{ borderLeft: `2px solid ${leftWeight.accentHex}` }}
              >
                {leftWeight.weightRange}
              </span>
              <span className="font-display italic font-black text-sm tracking-[0.12em] uppercase text-slate-200">
                {leftWeight.name}
              </span>
            </button>

            {/* Center Active Division with < > Arrows */}
            <div className="flex items-center gap-2 sm:gap-5">
              <button
                type="button"
                onClick={() => stepWeightClass(-1)}
                aria-label="Previous weight class"
                className="p-1.5 text-white/75 hover:text-white hover:scale-110 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 sm:w-7 sm:h-7" />
              </button>

              <div className="text-center">
                <h1 className="font-display italic font-black text-2xl sm:text-5xl text-white uppercase tracking-[0.1em] leading-none drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]">
                  {activeWeight.name}
                </h1>
                <p className="text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-slate-200/90 mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                  {activeWeight.label.toUpperCase()} · {divisionCount} BOXERS ·{' '}
                  {activeWeight.statFocus.toUpperCase()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => stepWeightClass(1)}
                aria-label="Next weight class"
                className="p-1.5 text-white/75 hover:text-white hover:scale-110 transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 sm:w-7 sm:h-7" />
              </button>
            </div>

            {/* Right Flanking Division */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onSelectWeightClass(rightWeight.id);
              }}
              className="hidden sm:flex flex-col items-center opacity-50 hover:opacity-85 transition-opacity cursor-pointer shrink-0 w-36"
            >
              <span
                className="font-display font-black text-[10px] tracking-[0.18em] uppercase px-2 py-0.5 bg-white/10 text-white mb-1"
                style={{ borderLeft: `2px solid ${rightWeight.accentHex}` }}
              >
                {rightWeight.weightRange}
              </span>
              <span className="font-display italic font-black text-sm tracking-[0.12em] uppercase text-slate-200">
                {rightWeight.name}
              </span>
            </button>
          </div>
        </section>

        {/* CENTER STACKED SELECTOR BARS (GAME STYLE / WEIGHT CLASS / ROUNDS) */}
        <section className="w-full max-w-md flex flex-col items-center gap-2 sm:gap-3 my-2">
          {/* 1. PLAYER CORNER (DOUBLE-TAP LEFT RED / RIGHT BLUE) */}
          <div className="w-full flex flex-col items-center">
            <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.22em] uppercase text-slate-300/85 mb-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
              PLAYER CORNER (TAP 2X)
            </span>
            <div className="w-full max-w-[320px] sm:max-w-[360px] h-8 sm:h-9 bg-black/75 border border-white/15 grid grid-cols-2 overflow-hidden shadow-lg">
              {(['red', 'blue'] as const).map((corner) => {
                const isActive = playerCorner === corner;
                const isArmed = armedCorner === corner;
                const isRed = corner === 'red';
                return (
                  <button
                    key={corner}
                    type="button"
                    onClick={() => handleCornerPress(corner)}
                    className={`flex items-center justify-center gap-1.5 text-[10px] sm:text-xs font-display font-bold tracking-[0.12em] uppercase transition-all cursor-pointer ${
                      isArmed
                        ? 'bg-amber-400 text-slate-950'
                        : isActive
                          ? isRed
                            ? 'bg-[#dc2626]/85 text-white'
                            : 'bg-[#0284c7]/85 text-white'
                          : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <span>
                      {isArmed
                        ? 'TAP AGAIN TO LOCK'
                        : isRed
                          ? 'RED · KIRI'
                          : 'BLUE · KANAN'}
                    </span>
                    {isActive && !isArmed && <Check className="w-3 h-3 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. WEIGHT CLASS SELECTOR BAR */}
          <div className="w-full flex flex-col items-center">
            <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.22em] uppercase text-slate-300/85 mb-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
              WEIGHT CLASS
            </span>
            <div className="w-full max-w-[320px] sm:max-w-[360px] h-8 sm:h-9 bg-black/75 border border-white/15 flex items-center justify-between px-2 shadow-lg">
              <button
                type="button"
                onClick={() => stepWeightClass(-1)}
                aria-label="Previous weight class"
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-display font-bold text-xs sm:text-sm tracking-[0.14em] uppercase text-white">
                {activeWeight.name} ({activeWeightIdx + 1}/{WEIGHT_CLASS_LIST.length} · {divisionCount} BOXERS)
              </span>
              <button
                type="button"
                onClick={() => stepWeightClass(1)}
                aria-label="Next weight class"
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3. MATCH ROUNDS BAR */}
          <div className="w-full flex flex-col items-center">
            <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.22em] uppercase text-slate-300/85 mb-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
              BOUT LENGTH
            </span>
            <div className="w-full max-w-[320px] sm:max-w-[360px] h-8 sm:h-9 bg-black/75 border border-white/15 flex items-center justify-between px-2 shadow-lg">
              <button
                type="button"
                onClick={() => stepRounds(-1)}
                aria-label="Previous round format"
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-display font-bold text-xs sm:text-sm tracking-[0.14em] uppercase text-white">
                {rounds} {rounds === 1 ? 'ROUND' : 'ROUNDS'} ·{' '}
                {rounds === 5 ? 'CHAMPIONSHIP' : rounds === 3 ? 'MAIN EVENT' : 'BLITZ'}
              </span>
              <button
                type="button"
                onClick={() => stepRounds(1)}
                aria-label="Next round format"
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* BOTTOM VENUE CAROUSEL: 5 ARENA LOGOS + UNDERLINE + ACTION BAR */}
        <section className="w-full max-w-6xl flex flex-col items-center">
          <div className="text-[9px] sm:text-[10px] font-bold tracking-[0.26em] uppercase text-slate-300/85 mb-1.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
            VENUE · {activeArenaIdx + 1}/{ARENA_LIST.length}
          </div>

          {/* Horizontal Arena Logos Carousel */}
          <div className="w-full flex items-center justify-center gap-3 sm:gap-7 lg:gap-10">
            <button
              type="button"
              onClick={() => stepArena(-1)}
              aria-label="Previous arena"
              className="p-1.5 text-[#e11d48] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Offset -2 (Desktop/Tablet) */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onSelectArena(getArenaAtOffset(-2).id);
              }}
              className="hidden md:flex items-center justify-center w-32 cursor-pointer"
              title={getArenaAtOffset(-2).name}
            >
              <ArenaLogo arenaId={getArenaAtOffset(-2).id} size="sm" />
            </button>

            {/* Offset -1 */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onSelectArena(getArenaAtOffset(-1).id);
              }}
              className="hidden sm:flex items-center justify-center w-36 cursor-pointer"
              title={getArenaAtOffset(-1).name}
            >
              <ArenaLogo arenaId={getArenaAtOffset(-1).id} size="md" />
            </button>

            {/* Offset 0: ACTIVE CENTERED ARENA LOGO */}
            <div className="flex flex-col items-center min-w-[175px] sm:min-w-[220px]">
              <ArenaLogo arenaId={activeArena.id} active size="lg" />
              <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-300 mt-1">
                {activeArena.location} · {activeArena.category}
              </span>
              {/* Signature Crimson/Accent Underline Bar */}
              <div
                className="mt-1.5 h-[2px] w-40 sm:w-52 shadow-[0_0_12px_rgba(225,29,72,0.8)]"
                style={{ backgroundColor: activeArena.accentHex }}
              />
            </div>

            {/* Offset +1 */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onSelectArena(getArenaAtOffset(1).id);
              }}
              className="hidden sm:flex items-center justify-center w-36 cursor-pointer"
              title={getArenaAtOffset(1).name}
            >
              <ArenaLogo arenaId={getArenaAtOffset(1).id} size="md" />
            </button>

            {/* Offset +2 (Desktop/Tablet) */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onSelectArena(getArenaAtOffset(2).id);
              }}
              className="hidden md:flex items-center justify-center w-32 cursor-pointer"
              title={getArenaAtOffset(2).name}
            >
              <ArenaLogo arenaId={getArenaAtOffset(2).id} size="sm" />
            </button>

            <button
              type="button"
              onClick={() => stepArena(1)}
              aria-label="Next arena"
              className="p-1.5 text-[#e11d48] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          {/* Centered Action Row Directly Below Venue Underline (Matches X Start / [] Open Settings) */}
          <div className="mt-2.5 sm:mt-3.5 flex items-center justify-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onContinue();
              }}
              className="flex items-center gap-2 px-3 py-1.5 bg-[#e11d48] hover:bg-[#f43f5e] text-white transition-colors cursor-pointer shadow-[0_0_20px_rgba(225,29,72,0.45)]"
            >
              <span className="w-4 h-4 rounded-full bg-white text-[#e11d48] font-mono-tabular text-[10px] font-black flex items-center justify-center leading-none">
                A
              </span>
              <span className="font-display font-bold text-xs sm:text-sm tracking-[0.12em] uppercase">
                Pilih Karakter
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setShowAllVenuesModal(true);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-slate-200 hover:text-white bg-black/55 hover:bg-white/10 border border-white/15 transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-slate-300" />
              <span className="font-display font-bold text-xs sm:text-sm tracking-[0.1em] uppercase">
                All Maps ({ARENA_LIST.length})
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* BOTTOM LEFT BACK BAR (Matches O Back) */}
      <footer className="relative z-10 shrink-0 px-4 sm:px-8 pb-2 sm:pb-3 pt-1 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            onBack();
          }}
          className="flex items-center gap-2 text-slate-200 hover:text-white transition-colors cursor-pointer"
        >
          <span className="w-5 h-5 rounded-full border-2 border-white/80 text-[10px] font-mono-tabular font-bold flex items-center justify-center leading-none">
            B
          </span>
          <span className="text-xs sm:text-sm font-semibold tracking-wide">Back</span>
        </button>

        <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-400">
          <span className={playerCorner === 'red' ? 'text-red-400 font-semibold' : 'text-sky-400 font-semibold'}>
            {playerCorner === 'red' ? 'Red Corner' : 'Blue Corner'}
          </span>
          <span>·</span>
          <span className="text-slate-200">{activeWeight.name}</span>
          <span>·</span>
          <span className="text-white font-semibold">{activeArena.name}</span>
        </div>
      </footer>

      {/* ALL 10 MAPS QUICK BROWSER MODAL (Backdrop Preview + Logo for every Arena) */}
      {showAllVenuesModal && (
        <div className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center p-3 sm:p-6 pointer-events-auto">
          <div className="w-full max-w-5xl max-h-[88vh] flex flex-col bg-[#0b0e14] border border-white/15 border-t-2 border-t-[#e11d48] shadow-2xl">
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10">
              <div>
                <h2 className="font-display italic font-black text-xl sm:text-2xl text-white uppercase tracking-wide">
                  SELECT ARENA ({ARENA_LIST.length} VENUES)
                </h2>
                <p className="text-[11px] text-slate-400">
                  Pilih arena pertarungan — setiap lokasi memiliki logo dan latar belakang unik.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllVenuesModal(false)}
                className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Close arena list"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto career-scroll p-3 sm:p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
              {ARENA_LIST.map((arena) => {
                const isSelected = arena.id === selectedArenaId;
                return (
                  <button
                    key={arena.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onSelectArena(arena.id);
                      setShowAllVenuesModal(false);
                    }}
                    className={`group relative h-32 sm:h-36 overflow-hidden border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-white ring-2 ring-[#e11d48]'
                        : 'border-white/15 hover:border-white/50'
                    }`}
                  >
                    <img
                      src={arena.backdropUrl}
                      alt={arena.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/30" />

                    <div className="relative z-10 h-full flex flex-col justify-between p-2.5">
                      <div className="flex justify-end">
                        {isSelected && (
                          <span className="px-1.5 py-0.5 bg-[#e11d48] text-white text-[9px] font-bold uppercase tracking-wider">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col items-center text-center">
                        <ArenaLogo arenaId={arena.id} active={isSelected} size="sm" />
                        <span className="text-[9px] text-slate-300 mt-1 truncate max-w-full">
                          {arena.location}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
