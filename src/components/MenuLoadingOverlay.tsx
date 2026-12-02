import React from 'react';
import { IronRingEmblem } from './IronRingLogo';

interface MenuLoadingOverlayProps {
  visible: boolean;
  label?: string | null;
}

/**
 * Smooth screen-transition veil featuring a rotating IRB crest
 * anchored in the bottom-right corner while 3D stages & arenas swap cleanly.
 */
export const MenuLoadingOverlay: React.FC<MenuLoadingOverlayProps> = ({
  visible,
  label,
}) => {
  return (
    <div
      aria-live="polite"
      aria-hidden={!visible}
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        visible
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      }`}
      style={{
        background:
          'radial-gradient(circle at 85% 85%, rgba(225, 29, 72, 0.16) 0%, rgba(7, 9, 14, 0.92) 55%, rgba(5, 6, 10, 0.97) 100%)',
      }}
    >
      {/* Bottom-Right Rotating IRB Crest & Status */}
      <div className="fixed bottom-5 right-5 sm:bottom-7 sm:right-8 flex items-center gap-3.5 bg-[#090c14]/95 border border-rose-500/35 rounded-xl px-4 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col items-end text-right">
          <span className="font-display italic font-black text-sm sm:text-base tracking-wider text-white uppercase leading-none">
            IRB <span className="text-rose-500">· IRON RING</span>
          </span>
          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] text-slate-300 uppercase mt-1">
            {label || 'Loading...'}
          </span>
        </div>

        <div className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center shrink-0">
          {/* Outer Crimson Neon Spinner Ring */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-rose-500/20 border-t-rose-500 border-r-white/80 animate-[spin_0.9s_linear_infinite] motion-reduce:animate-none"
          />
          <IronRingEmblem size={40} spinning className="drop-shadow-[0_4px_12px_rgba(244,63,94,0.45)]" />
        </div>
      </div>
    </div>
  );
};
