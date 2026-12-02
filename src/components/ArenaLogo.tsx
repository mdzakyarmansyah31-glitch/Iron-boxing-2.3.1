import React from 'react';
import { ArenaId } from '../types/game';

interface ArenaLogoProps {
  arenaId: ArenaId;
  active?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ArenaLogo: React.FC<ArenaLogoProps> = ({
  arenaId,
  active = false,
  size = 'md',
}) => {
  const iconCls =
    size === 'lg'
      ? 'w-8 h-8 sm:w-9 sm:h-9'
      : size === 'sm'
        ? 'w-5 h-5'
        : 'w-6 h-6 sm:w-7 sm:h-7';

  const titleCls =
    size === 'lg'
      ? 'text-sm sm:text-lg'
      : size === 'sm'
        ? 'text-[10px] sm:text-xs'
        : 'text-[11px] sm:text-sm';

  const renderLogoContent = () => {
    switch (arenaId) {
      case 'iron_garden':
        return (
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 64 28" className={iconCls} fill="none">
              <path
                d="M6 25C10 10 20 4 32 4C44 4 54 10 58 25"
                stroke={active ? '#ef4444' : '#94a3b8'}
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M14 25C17 14 24 10 32 10C40 10 47 14 50 25"
                stroke={active ? '#eab308' : '#64748b'}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M4 25H60"
                stroke={active ? '#f8fafc' : '#64748b'}
                strokeWidth="2.2"
              />
              <polygon
                points="32,12 35,19 29,19"
                fill={active ? '#ef4444' : '#94a3b8'}
              />
            </svg>
            <div className={`font-display italic font-black tracking-[0.08em] uppercase leading-none ${titleCls}`}>
              <span className={active ? 'text-red-500' : 'text-slate-300'}>IRON RING </span>
              <span className={active ? 'text-white' : 'text-slate-400'}>GARDEN</span>
            </div>
          </div>
        );

      case 'old_school_gym':
        return (
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 64 28" className={iconCls} fill="none">
              <line x1="32" y1="2" x2="32" y2="7" stroke={active ? '#fbbf24' : '#94a3b8'} strokeWidth="2.2" />
              <rect
                x="25"
                y="7"
                width="14"
                height="18"
                rx="3"
                stroke={active ? '#f59e0b' : '#94a3b8'}
                strokeWidth="2.2"
                fill={active ? 'rgba(245,158,11,0.2)' : 'none'}
              />
              <line x1="25" y1="15" x2="39" y2="15" stroke={active ? '#fde68a' : '#64748b'} strokeWidth="2" />
              <path d="M12 25L18 9M52 25L46 9" stroke={active ? '#92400e' : '#475569'} strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div className={`font-display font-black tracking-[0.06em] uppercase leading-none ${titleCls}`}>
              <span className={active ? 'text-amber-400' : 'text-slate-300'}>SASANA </span>
              <span className={active ? 'text-amber-100' : 'text-slate-400'}>KLASIK</span>
            </div>
          </div>
        );

      case 'tokyo_korakuen':
        return (
          <div className="flex items-center gap-1.5">
            <svg viewBox="0 0 32 28" className={iconCls} fill="none">
              <circle
                cx="16"
                cy="14"
                r="10"
                fill={active ? '#dc2626' : '#64748b'}
                fillOpacity={active ? '0.9' : '0.4'}
              />
              <path
                d="M5 10H27M7 18H25"
                stroke={active ? '#ffffff' : '#cbd5e1'}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <div className={`font-display font-black tracking-[0.06em] uppercase leading-tight text-left ${titleCls}`}>
              <div className={active ? 'text-white' : 'text-slate-300'}>KORAKUEN</div>
              <div className={`text-[8px] sm:text-[9px] tracking-[0.18em] ${active ? 'text-rose-400' : 'text-slate-500'}`}>
                TOKYO HALL
              </div>
            </div>
          </div>
        );

      case 'vegas_grand':
        return (
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 64 28" className={iconCls} fill="none">
              <polygon
                points="32,3 44,14 32,25 20,14"
                stroke={active ? '#eab308' : '#94a3b8'}
                strokeWidth="2.2"
                fill={active ? 'rgba(234,179,8,0.22)' : 'none'}
              />
              <path
                d="M12 14H20M44 14H52M32 7V21"
                stroke={active ? '#fde047' : '#64748b'}
                strokeWidth="1.6"
              />
            </svg>
            <div className={`font-display font-black tracking-[0.12em] uppercase leading-none ${titleCls}`}>
              <span className={active ? 'text-amber-300' : 'text-slate-300'}>VEGAS </span>
              <span className={active ? 'text-white' : 'text-slate-400'}>GRAND</span>
            </div>
          </div>
        );

      case 'underground_warehouse':
        return (
          <div className="flex items-center gap-1.5">
            <svg viewBox="0 0 32 28" className={iconCls} fill="none">
              <polygon
                points="16,2 29,9 29,21 16,26 3,21 3,9"
                stroke={active ? '#fb923c' : '#94a3b8'}
                strokeWidth="2.2"
              />
              <path
                d="M10 10L22 18M22 10L10 18"
                stroke={active ? '#fed7aa' : '#64748b'}
                strokeWidth="2"
              />
            </svg>
            <div className={`font-display font-black tracking-[0.08em] uppercase leading-tight text-left ${titleCls}`}>
              <div className={active ? 'text-orange-400' : 'text-slate-300'}>DOCKYARD</div>
              <div className={`text-[8px] sm:text-[9px] tracking-[0.16em] ${active ? 'text-stone-300' : 'text-slate-500'}`}>
                FIGHT CLUB
              </div>
            </div>
          </div>
        );

      case 'rooftop_skyline':
        return (
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 64 28" className={iconCls} fill="none">
              <rect x="16" y="10" width="7" height="15" stroke={active ? '#38bdf8' : '#64748b'} strokeWidth="1.8" />
              <rect x="27" y="4" width="10" height="21" stroke={active ? '#e0f2fe' : '#94a3b8'} strokeWidth="2" />
              <rect x="41" y="12" width="7" height="13" stroke={active ? '#38bdf8' : '#64748b'} strokeWidth="1.8" />
              <line x1="8" y1="25" x2="56" y2="25" stroke={active ? '#38bdf8' : '#64748b'} strokeWidth="2" />
            </svg>
            <div className={`font-display italic font-black tracking-[0.08em] uppercase leading-none ${titleCls}`}>
              <span className={active ? 'text-sky-400' : 'text-slate-300'}>ROOFTOP </span>
              <span className={active ? 'text-white' : 'text-slate-400'}>SKYLINE</span>
            </div>
          </div>
        );

      case 'beachfront_resort':
        return (
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 64 28" className={iconCls} fill="none">
              <circle
                cx="32"
                cy="16"
                r="8"
                fill={active ? '#f97316' : '#64748b'}
                fillOpacity={active ? '0.85' : '0.35'}
              />
              <path
                d="M10 21C18 18 24 23 32 20C40 17 46 22 54 19"
                stroke={active ? '#2dd4bf' : '#94a3b8'}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M12 25C20 22 26 26 34 24C42 21 48 25 54 23"
                stroke={active ? '#99f6e4' : '#64748b'}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <div className={`font-display font-black tracking-[0.08em] uppercase leading-none ${titleCls}`}>
              <span className={active ? 'text-teal-300' : 'text-slate-300'}>SUNSET </span>
              <span className={active ? 'text-orange-300' : 'text-slate-400'}>BEACH</span>
            </div>
          </div>
        );

      case 'london_historic_hall':
        return (
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 64 28" className={iconCls} fill="none">
              <path
                d="M16 21L13 9L24 15L32 5L40 15L51 9L48 21H16Z"
                stroke={active ? '#d4af37' : '#94a3b8'}
                strokeWidth="2"
                fill={active ? 'rgba(212,175,55,0.2)' : 'none'}
              />
              <line x1="15" y1="25" x2="49" y2="25" stroke={active ? '#c084fc' : '#64748b'} strokeWidth="2.2" />
            </svg>
            <div className={`font-display font-black tracking-[0.1em] uppercase leading-none ${titleCls}`}>
              <span className={active ? 'text-amber-300' : 'text-slate-300'}>LONDON </span>
              <span className={active ? 'text-purple-300' : 'text-slate-400'}>ROYAL</span>
            </div>
          </div>
        );

      case 'mexico_plaza_open':
        return (
          <div className="flex items-center gap-1.5">
            <svg viewBox="0 0 36 28" className={iconCls} fill="none">
              <path
                d="M4 24V14C4 9 8 6 12 6C16 6 18 9 18 14V24M18 24V14C18 9 20 6 24 6C28 6 32 9 32 14V24"
                stroke={active ? '#10b981' : '#94a3b8'}
                strokeWidth="2.2"
              />
              <line x1="2" y1="24" x2="34" y2="24" stroke={active ? '#ef4444' : '#64748b'} strokeWidth="2.2" />
            </svg>
            <div className={`font-display font-black tracking-[0.06em] uppercase leading-tight text-left ${titleCls}`}>
              <div className={active ? 'text-emerald-400' : 'text-slate-300'}>PLAZA DE</div>
              <div className={`text-[9px] sm:text-[10px] tracking-[0.14em] ${active ? 'text-red-400' : 'text-slate-500'}`}>
                BOXEO
              </div>
            </div>
          </div>
        );

      case 'cyber_neon_dome':
        return (
          <div className="flex items-center gap-1.5">
            <svg viewBox="0 0 32 28" className={iconCls} fill="none">
              <polygon
                points="16,3 28,10 28,20 16,26 4,20 4,10"
                stroke={active ? '#06b6d4' : '#94a3b8'}
                strokeWidth="2"
              />
              <polygon
                points="16,8 23,12 23,18 16,22 9,18 9,12"
                stroke={active ? '#e879f9' : '#64748b'}
                strokeWidth="1.6"
              />
            </svg>
            <div className={`font-display italic font-black tracking-[0.08em] uppercase leading-tight text-left ${titleCls}`}>
              <div className={active ? 'text-cyan-300' : 'text-slate-300'}>NEON CYBER</div>
              <div className={`text-[8px] sm:text-[9px] tracking-[0.2em] ${active ? 'text-fuchsia-400' : 'text-slate-500'}`}>
                DOME
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={`inline-flex flex-col items-center justify-center transition-all duration-200 ${
        active
          ? 'opacity-100 scale-105 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]'
          : 'opacity-45 hover:opacity-80 scale-90'
      }`}
    >
      {renderLogoContent()}
    </div>
  );
};
