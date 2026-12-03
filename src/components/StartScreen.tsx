import React, { useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../engine/audio';
import { getUiText } from '../i18n/translations';
import { AppLanguage } from '../types/game';
import { IrbHeroLogo } from './IronRingLogo';

interface StartScreenProps {
  language?: AppLanguage;
  muted: boolean;
  onToggleMute: () => void;
  onEnterMenu: () => void;
  blockInput?: boolean;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  language = 'en',
  muted,
  onToggleMute,
  onEnterMenu,
  blockInput = false,
}) => {
  const t = getUiText(language);
  useEffect(() => {
    if (blockInput) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (
        e.key === 'Shift' ||
        e.key === 'Control' ||
        e.key === 'Alt' ||
        e.key === 'Meta'
      ) {
        return;
      }
      e.preventDefault();
      soundEngine.unlock();
      soundEngine.playBell(1);
      onEnterMenu();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEnterMenu, blockInput]);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Press any button to enter menu"
      onClick={() => {
        if (blockInput) return;
        soundEngine.unlock();
        soundEngine.playBell(1);
        onEnterMenu();
      }}
      className="fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8 lg:p-11 cursor-pointer select-none overflow-hidden bg-transparent"
    >
      {/* Top Right Minimal Audio Control */}
      <div className="relative z-10 flex items-center justify-end">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.unlock();
            onToggleMute();
          }}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex items-center gap-2 px-2.5 py-1.5 text-slate-300 hover:text-white text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{muted ? t.common.muted : t.common.audioOn}</span>
        </button>
      </div>

      {/* Bottom-Left Pure Transparent IRB Logo + Title + Prompt (No Background Box) */}
      <div className="relative z-10 flex flex-col items-start justify-end max-w-[300px] sm:max-w-[390px] lg:max-w-[440px]">
        <IrbHeroLogo className="w-full" />

        <div className="mt-2 sm:mt-3 pl-1 flex flex-col gap-1.5">
          <span className="text-xs sm:text-sm font-display font-bold tracking-[0.34em] text-slate-200 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,1)]">
            {t.start.subtitle}
          </span>
          <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] text-rose-400 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,1)] animate-pulse motion-reduce:animate-none">
            {t.start.pressAnyButton}
          </span>
        </div>
      </div>
    </div>
  );
};
