import React, { useCallback, useEffect, useState } from 'react';
import { Check, Minus, Move, Plus, RotateCcw, X } from 'lucide-react';
import {
  AppLanguage,
  DEFAULT_TOUCH_CONTROLS,
  TouchControlId,
  TouchControlsConfig,
} from '../types/game';
import { getUiText } from '../i18n/translations';
import { soundEngine } from '../engine/audio';
import {
  cloneTouchControls,
  TOUCH_CONTROL_IDS,
  TOUCH_CONTROL_LABELS,
  TouchControlsLayer,
} from './TouchControlsLayer';

interface TouchControlsCustomizerProps {
  config: TouchControlsConfig;
  language?: AppLanguage;
  onSave: (nextConfig: TouchControlsConfig) => void;
  onCancel: () => void;
}

export const TouchControlsCustomizer: React.FC<TouchControlsCustomizerProps> = ({
  config,
  language = 'en',
  onSave,
  onCancel,
}) => {
  const t = getUiText(language);
  const [draft, setDraft] = useState<TouchControlsConfig>(() => cloneTouchControls(config));
  const [selectedId, setSelectedId] = useState<TouchControlId>('uppercut');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playUiClick();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onCancel]);

  const handleUpdateSlotOffset = useCallback(
    (id: TouchControlId, offsetX: number, offsetY: number) => {
      setDraft((prev) => ({
        ...prev,
        slots: {
          ...prev.slots,
          [id]: {
            ...prev.slots[id],
            offsetX,
            offsetY,
          },
        },
      }));
    },
    [],
  );

  const selectedSlot = draft.slots[selectedId] ?? DEFAULT_TOUCH_CONTROLS.slots[selectedId];
  const selectedScalePct = Math.round(selectedSlot.scale * 100);
  const globalBtnPct = Math.round(draft.globalButtonScale * 100);

  const setSelectedScale = (pct: number) => {
    const clamped = Math.max(65, Math.min(170, pct));
    setDraft((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [selectedId]: {
          ...prev.slots[selectedId],
          scale: Number((clamped / 100).toFixed(2)),
        },
      },
    }));
  };

  const setGlobalButtonScale = (pct: number) => {
    const clamped = Math.max(70, Math.min(150, pct));
    setDraft((prev) => ({
      ...prev,
      globalButtonScale: Number((clamped / 100).toFixed(2)),
    }));
  };

  const resetSelectedPosition = () => {
    soundEngine.playUiClick();
    setDraft((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [selectedId]: { offsetX: 0, offsetY: 0, scale: 1 },
      },
    }));
  };

  const resetAll = () => {
    soundEngine.playUiClick();
    setDraft(cloneTouchControls(DEFAULT_TOUCH_CONTROLS));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex flex-col justify-between px-2 py-1.5 sm:px-4 sm:py-2.5 select-none">
      {/* Subtle ring guide grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* COMPACT FLOATING CONTROL BAR AT TOP (Leaves entire bottom arena open for dragging) */}
      <div className="relative z-10 w-full max-w-2xl mx-auto pointer-events-auto">
        <div className="bg-[#0b0e14]/92 border border-white/20 border-t-2 border-t-[#e11d48] px-3 py-2 sm:px-4 sm:py-2.5 shadow-2xl">
          {/* Row 1: Header + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <Move className="w-4 h-4 text-[#fb7185] shrink-0" />
              <div className="min-w-0">
                <h2 className="font-display font-black text-sm sm:text-base tracking-wider uppercase text-white leading-none truncate">
                  {t.customizer.title}
                </h2>
                <p className="text-[10px] sm:text-[11px] text-slate-400 truncate mt-0.5">
                  {t.customizer.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={resetAll}
                className="flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/18 border border-white/15 text-[11px] font-semibold text-slate-200 cursor-pointer"
                title={t.common.reset}
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.common.reset}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onCancel();
                }}
                className="flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/18 border border-white/15 text-[11px] font-semibold text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.common.cancel}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onSave(cloneTouchControls(draft));
                }}
                className="flex items-center gap-1 px-3 py-1 bg-[#e11d48] hover:bg-[#f43f5e] text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t.common.save}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Quick Control Selector Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1.5 border-b border-white/10">
            {TOUCH_CONTROL_IDS.map((id) => {
              const active = selectedId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setSelectedId(id);
                  }}
                  className={`px-2 py-0.5 text-[10px] font-display font-bold uppercase tracking-wider whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-white/8 text-slate-300 border-white/10 hover:bg-white/15'
                  }`}
                >
                  {TOUCH_CONTROL_LABELS[id]}
                </button>
              );
            })}
          </div>

          {/* Row 3: Selected Size Slider + Global Button Size + Opacity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-[11px]">
            {/* Selected Control Scale */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-semibold text-amber-300 truncate">
                  {TOUCH_CONTROL_LABELS[selectedId]} {t.customizer.sizeSuffix}
                </span>
                <div className="flex items-center gap-1">
                  <span className="font-mono-tabular font-bold text-white">{selectedScalePct}%</span>
                  <button
                    type="button"
                    onClick={resetSelectedPosition}
                    className="text-[10px] text-slate-400 hover:text-white underline ml-1 cursor-pointer"
                  >
                    {t.customizer.center}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Decrease selected size"
                  onClick={() => setSelectedScale(selectedScalePct - 5)}
                  className="w-5 h-5 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <input
                  type="range"
                  aria-label="Selected control size"
                  min={65}
                  max={170}
                  step={5}
                  value={selectedScalePct}
                  onChange={(e) => setSelectedScale(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer h-1.5"
                />
                <button
                  type="button"
                  aria-label="Increase selected size"
                  onClick={() => setSelectedScale(selectedScalePct + 5)}
                  className="w-5 h-5 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* All Action Buttons Scale */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-semibold">{t.customizer.allButtons}</span>
                <span className="font-mono-tabular font-bold text-white">{globalBtnPct}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Decrease all buttons size"
                  onClick={() => setGlobalButtonScale(globalBtnPct - 5)}
                  className="w-5 h-5 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <input
                  type="range"
                  aria-label="All buttons size"
                  min={70}
                  max={150}
                  step={5}
                  value={globalBtnPct}
                  onChange={(e) => setGlobalButtonScale(Number(e.target.value))}
                  className="w-full accent-[#e11d48] cursor-pointer h-1.5"
                />
                <button
                  type="button"
                  aria-label="Increase all buttons size"
                  onClick={() => setGlobalButtonScale(globalBtnPct + 5)}
                  className="w-5 h-5 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Opacity Slider */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-semibold">{t.customizer.transparency}</span>
                <span className="font-mono-tabular font-bold text-white">{draft.opacity}%</span>
              </div>
              <input
                type="range"
                aria-label="Controls transparency"
                min={35}
                max={100}
                step={5}
                value={draft.opacity}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, opacity: Number(e.target.value) }))
                }
                className="w-full accent-[#e11d48] cursor-pointer h-1.5 mt-1"
              />
            </div>
          </div>
        </div>
      </div>

      {/* LIVE INTERACTIVE DRAG-AND-RESIZE CONTROLS OVERLAY */}
      <div className="relative z-10 w-full">
        <TouchControlsLayer
          mode="customize"
          config={draft}
          selectedId={selectedId}
          onSelectControl={setSelectedId}
          onUpdateSlotOffset={handleUpdateSlotOffset}
        />
      </div>
    </div>
  );
};
