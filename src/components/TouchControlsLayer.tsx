import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Shield } from 'lucide-react';
import {
  AttackTarget,
  AttackType,
  DEFAULT_TOUCH_CONTROLS,
  TouchControlId,
  TouchControlSlotConfig,
  TouchControlsConfig,
} from '../types/game';
import { soundEngine } from '../engine/audio';

export const TOUCH_CONTROL_LABELS: Record<TouchControlId, string> = {
  stick: 'Joystick',
  block: 'Block',
  jab: 'Jab',
  straight: 'Straight',
  hookHead: 'Hook (Head)',
  dash: 'Dash',
  hookBody: 'Hook (Body)',
  uppercut: 'Uppercut',
};

export const TOUCH_CONTROL_IDS: TouchControlId[] = [
  'stick',
  'block',
  'jab',
  'straight',
  'hookHead',
  'dash',
  'hookBody',
  'uppercut',
];

export function cloneTouchControls(src?: TouchControlsConfig): TouchControlsConfig {
  const base = src ?? DEFAULT_TOUCH_CONTROLS;
  return {
    globalButtonScale: base.globalButtonScale ?? 1,
    globalStickScale: base.globalStickScale ?? 1,
    opacity: base.opacity ?? 95,
    slots: {
      stick: { ...(base.slots?.stick ?? DEFAULT_TOUCH_CONTROLS.slots.stick) },
      block: { ...(base.slots?.block ?? DEFAULT_TOUCH_CONTROLS.slots.block) },
      jab: { ...(base.slots?.jab ?? DEFAULT_TOUCH_CONTROLS.slots.jab) },
      straight: { ...(base.slots?.straight ?? DEFAULT_TOUCH_CONTROLS.slots.straight) },
      hookHead: { ...(base.slots?.hookHead ?? DEFAULT_TOUCH_CONTROLS.slots.hookHead) },
      dash: { ...(base.slots?.dash ?? DEFAULT_TOUCH_CONTROLS.slots.dash) },
      hookBody: { ...(base.slots?.hookBody ?? DEFAULT_TOUCH_CONTROLS.slots.hookBody) },
      uppercut: { ...(base.slots?.uppercut ?? DEFAULT_TOUCH_CONTROLS.slots.uppercut) },
    },
  };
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

interface TouchControlsLayerProps {
  mode: 'play' | 'customize';
  config: TouchControlsConfig;
  isPlayerGuarding?: boolean;
  resetSignal?: string | boolean;
  selectedId?: TouchControlId;
  onSelectControl?: (id: TouchControlId) => void;
  onUpdateSlotOffset?: (id: TouchControlId, offsetX: number, offsetY: number) => void;
  onAnalogChange?: (x: number, y: number) => void;
  onAttack?: (type: AttackType, targetOverride?: AttackTarget) => void;
  onDodge?: () => void;
  onGuardChange?: (active: boolean) => void;
}

export const TouchControlsLayer: React.FC<TouchControlsLayerProps> = ({
  mode,
  config,
  isPlayerGuarding = false,
  resetSignal,
  selectedId,
  onSelectControl,
  onUpdateSlotOffset,
  onAnalogChange,
  onAttack,
  onDodge,
  onGuardChange,
}) => {
  const isCustomize = mode === 'customize';

  // Play-mode stick & guard state
  const stickRef = useRef<HTMLDivElement | null>(null);
  const stickPointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [guardActive, setGuardActive] = useState(false);

  // Customize-mode drag tracking
  const dragRef = useRef<{
    id: TouchControlId;
    pointerId: number;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  } | null>(null);

  const stickSlot = config.slots.stick ?? DEFAULT_TOUCH_CONTROLS.slots.stick;
  const stickScale = Math.max(0.55, Math.min(2.1, config.globalStickScale * stickSlot.scale));
  const MAX_STICK_RADIUS = 34;

  const updateStickFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const el = stickRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = (clientX - cx) / stickScale;
      let dy = (clientY - cy) / stickScale;
      const dist = Math.hypot(dx, dy);
      if (dist > MAX_STICK_RADIUS) {
        dx = (dx / dist) * MAX_STICK_RADIUS;
        dy = (dy / dist) * MAX_STICK_RADIUS;
      }
      setKnobOffset({ x: dx, y: dy });
      onAnalogChange?.(dx / MAX_STICK_RADIUS, -dy / MAX_STICK_RADIUS);
    },
    [onAnalogChange, stickScale],
  );

  const resetStick = useCallback(() => {
    stickPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onAnalogChange?.(0, 0);
  }, [onAnalogChange]);

  useEffect(() => {
    if (isCustomize) return;
    const onBlur = () => {
      resetStick();
      setGuardActive(false);
      onGuardChange?.(false);
    };
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [isCustomize, resetStick, onGuardChange]);

  useEffect(() => {
    if (isCustomize) return;
    if (resetSignal) {
      resetStick();
      setGuardActive(false);
      onGuardChange?.(false);
    }
  }, [isCustomize, resetSignal, resetStick, onGuardChange]);

  const getSlot = (id: TouchControlId): TouchControlSlotConfig =>
    config.slots[id] ?? DEFAULT_TOUCH_CONTROLS.slots[id];

  const getActionTransform = (id: TouchControlId, baseOffsetClass = ''): React.CSSProperties => {
    const slot = getSlot(id);
    const scale = Math.max(0.55, Math.min(2.1, config.globalButtonScale * slot.scale));
    return {
      transform: `translate3d(${slot.offsetX}px, ${slot.offsetY}px, 0) scale(${scale})`,
      transformOrigin: 'center center',
    };
    void baseOffsetClass;
  };

  const startCustomizeDrag = (id: TouchControlId, e: React.PointerEvent<HTMLElement>) => {
    if (!isCustomize) return;
    e.preventDefault();
    e.stopPropagation();
    onSelectControl?.(id);
    const slot = getSlot(id);
    dragRef.current = {
      id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: slot.offsetX,
      origOffsetY: slot.offsetY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const moveCustomizeDrag = (id: TouchControlId, e: React.PointerEvent<HTMLElement>) => {
    if (!isCustomize) return;
    const d = dragRef.current;
    if (!d || d.id !== id || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    const maxW = typeof window !== 'undefined' ? window.innerWidth * 0.85 : 900;
    const maxH = typeof window !== 'undefined' ? window.innerHeight * 0.8 : 650;
    const nextX = Math.max(-maxW, Math.min(maxW, Math.round(d.origOffsetX + dx)));
    const nextY = Math.max(-maxH, Math.min(maxH, Math.round(d.origOffsetY + dy)));
    onUpdateSlotOffset?.(id, nextX, nextY);
  };

  const endCustomizeDrag = (id: TouchControlId, e: React.PointerEvent<HTMLElement>) => {
    if (!isCustomize) return;
    const d = dragRef.current;
    if (d && d.id === id && d.pointerId === e.pointerId) {
      dragRef.current = null;
    }
  };

  const getSelectionClass = (id: TouchControlId) =>
    isCustomize && selectedId === id
      ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-black/40 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.75)]'
      : isCustomize
        ? 'border-white/95 hover:border-amber-200 cursor-move'
        : '';

  const opacityFraction = Math.max(0.35, Math.min(1, config.opacity / 100));

  return (
    <div
      className="flex items-end justify-between gap-3 w-full max-w-6xl mx-auto pb-1 select-none"
      style={{ opacity: opacityFraction }}
    >
      {/* LEFT: TRANSPARENT DOUBLE-RING VIRTUAL JOYSTICK */}
      <div className="pointer-events-auto flex items-center justify-center landscape-compact-hud">
        <div
          ref={stickRef}
          onPointerDown={(e) => {
            if (isCustomize) {
              startCustomizeDrag('stick', e);
              return;
            }
            e.preventDefault();
            soundEngine.unlock();
            stickPointerId.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateStickFromClient(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (isCustomize) {
              moveCustomizeDrag('stick', e);
              return;
            }
            if (stickPointerId.current === e.pointerId) {
              updateStickFromClient(e.clientX, e.clientY);
            }
          }}
          onPointerUp={(e) => {
            if (isCustomize) {
              endCustomizeDrag('stick', e);
              return;
            }
            if (stickPointerId.current === e.pointerId) {
              resetStick();
            }
          }}
          onPointerCancel={(e) => {
            if (isCustomize) {
              endCustomizeDrag('stick', e);
              return;
            }
            if (stickPointerId.current === e.pointerId) {
              resetStick();
            }
          }}
          onLostPointerCapture={() => {
            if (!isCustomize) resetStick();
          }}
          style={{
            transform: `translate3d(${stickSlot.offsetX}px, ${stickSlot.offsetY}px, 0) scale(${stickScale})`,
            transformOrigin: 'center center',
          }}
          className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-transparent border-[1.5px] border-white/85 shadow-[0_0_10px_rgba(255,255,255,0.2)] touch-none flex items-center justify-center ${
            isCustomize ? 'cursor-move' : 'cursor-grab active:cursor-grabbing'
          } ${getSelectionClass('stick')}`}
          aria-label="Movement analog stick"
        >
          {/* Inner concentric white ring */}
          <div className="absolute inset-[3px] sm:inset-1 rounded-full border border-white/65 pointer-events-none" />

          {/* Four crisp directional white arrows */}
          <svg
            viewBox="0 0 12 12"
            fill="currentColor"
            aria-hidden="true"
            className="absolute top-1.5 w-2.5 h-2.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] pointer-events-none"
          >
            <path d="M6 1.5L10.2 6.2H7.4V10.5H4.6V6.2H1.8L6 1.5Z" />
          </svg>
          <svg
            viewBox="0 0 12 12"
            fill="currentColor"
            aria-hidden="true"
            className="absolute bottom-1.5 w-2.5 h-2.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] pointer-events-none"
          >
            <path d="M6 10.5L1.8 5.8H4.6V1.5H7.4V5.8H10.2L6 10.5Z" />
          </svg>
          <svg
            viewBox="0 0 12 12"
            fill="currentColor"
            aria-hidden="true"
            className="absolute left-1.5 w-2.5 h-2.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] pointer-events-none"
          >
            <path d="M1.5 6L6.2 1.8V4.6H10.5V7.4H6.2V10.2L1.5 6Z" />
          </svg>
          <svg
            viewBox="0 0 12 12"
            fill="currentColor"
            aria-hidden="true"
            className="absolute right-1.5 w-2.5 h-2.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] pointer-events-none"
          >
            <path d="M10.5 6L5.8 10.2V7.4H1.5V4.6H5.8V1.8L10.5 6Z" />
          </svg>

          {/* Transparent frosted thumb knob */}
          <div
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/15 border-[1.5px] border-white/90 shadow-[0_0_8px_rgba(255,255,255,0.28)] pointer-events-none transition-transform duration-75"
            style={{
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            }}
          />
        </div>
      </div>

      {/* RIGHT: FLOATING BLOCK + COMPACT CURVED 6-BUTTON ACTION CLUSTER */}
      <div className="pointer-events-auto flex flex-col items-end touch-none landscape-compact-hud-right">
        {/* TOP-RIGHT BLOCK BUTTON */}
        <div
          className="flex flex-col items-center mr-1 mb-2.5 sm:mb-3"
          style={getActionTransform('block')}
        >
          <button
            type="button"
            aria-label="Hold to Block"
            onPointerDown={(e) => {
              if (isCustomize) {
                startCustomizeDrag('block', e);
                return;
              }
              e.preventDefault();
              soundEngine.unlock();
              e.currentTarget.setPointerCapture(e.pointerId);
              setGuardActive(true);
              onGuardChange?.(true);
            }}
            onPointerMove={(e) => moveCustomizeDrag('block', e)}
            onPointerUp={(e) => {
              if (isCustomize) {
                endCustomizeDrag('block', e);
                return;
              }
              setGuardActive(false);
              onGuardChange?.(false);
            }}
            onPointerCancel={(e) => {
              if (isCustomize) {
                endCustomizeDrag('block', e);
                return;
              }
              setGuardActive(false);
              onGuardChange?.(false);
            }}
            onLostPointerCapture={() => {
              if (!isCustomize) {
                setGuardActive(false);
                onGuardChange?.(false);
              }
            }}
            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border-[1.5px] flex items-center justify-center transition-all duration-100 cursor-pointer touch-none ${
              guardActive || isPlayerGuarding
                ? 'bg-white/25 border-white text-white scale-95 shadow-[0_0_12px_rgba(255,255,255,0.55)]'
                : 'bg-transparent border-white/90 text-white shadow-[0_0_8px_rgba(255,255,255,0.2)] active:scale-90'
            } ${getSelectionClass('block')}`}
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/60 flex items-center justify-center pointer-events-none">
              <Shield className="w-4 h-4 fill-white text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]" />
            </div>
          </button>
          <span className="mt-0.5 font-display font-bold text-[9px] sm:text-[10px] leading-none tracking-[0.08em] uppercase text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] pointer-events-none">
            BLOCK
          </span>
        </div>

        {/* UPPER ARC ROW: JAB · STRAIGHT · HOOK */}
        <div className="flex items-end gap-2 sm:gap-2.5 pr-0.5">
          <div className="translate-y-2.5 sm:translate-y-3">
            <button
              type="button"
              onPointerDown={(e) => {
                if (isCustomize) {
                  startCustomizeDrag('jab', e);
                  return;
                }
                e.preventDefault();
                soundEngine.unlock();
                onAttack?.('jab');
              }}
              onPointerMove={(e) => moveCustomizeDrag('jab', e)}
              onPointerUp={(e) => endCustomizeDrag('jab', e)}
              onPointerCancel={(e) => endCustomizeDrag('jab', e)}
              style={getActionTransform('jab')}
              className={`w-[42px] h-[42px] sm:w-[46px] sm:h-[46px] rounded-full bg-transparent active:bg-white/20 active:scale-90 border-[1.5px] border-white/90 text-white shadow-[0_0_8px_rgba(255,255,255,0.2)] flex flex-col items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${getSelectionClass('jab')}`}
            >
              <FistIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none" />
              <span className="font-display font-bold text-[9px] sm:text-[10px] leading-none tracking-wide uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none">
                JAB
              </span>
            </button>
          </div>

          <div className="translate-y-1 sm:translate-y-1.5">
            <button
              type="button"
              onPointerDown={(e) => {
                if (isCustomize) {
                  startCustomizeDrag('straight', e);
                  return;
                }
                e.preventDefault();
                soundEngine.unlock();
                onAttack?.('heavy');
              }}
              onPointerMove={(e) => moveCustomizeDrag('straight', e)}
              onPointerUp={(e) => endCustomizeDrag('straight', e)}
              onPointerCancel={(e) => endCustomizeDrag('straight', e)}
              style={getActionTransform('straight')}
              className={`w-[46px] h-[46px] sm:w-[50px] sm:h-[50px] rounded-full bg-transparent active:bg-white/20 active:scale-90 border-[1.5px] border-white/90 text-white shadow-[0_0_8px_rgba(255,255,255,0.2)] flex flex-col items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${getSelectionClass('straight')}`}
            >
              <FistIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none" />
              <span className="font-display font-bold text-[8px] sm:text-[9px] leading-none tracking-tight uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none">
                STRAIGHT
              </span>
            </button>
          </div>

          <div>
            <button
              type="button"
              onPointerDown={(e) => {
                if (isCustomize) {
                  startCustomizeDrag('hookHead', e);
                  return;
                }
                e.preventDefault();
                soundEngine.unlock();
                onAttack?.('hook', 'head');
              }}
              onPointerMove={(e) => moveCustomizeDrag('hookHead', e)}
              onPointerUp={(e) => endCustomizeDrag('hookHead', e)}
              onPointerCancel={(e) => endCustomizeDrag('hookHead', e)}
              style={getActionTransform('hookHead')}
              className={`w-[48px] h-[48px] sm:w-[54px] sm:h-[54px] rounded-full bg-transparent active:bg-white/20 active:scale-90 border-[1.5px] border-white/90 text-white shadow-[0_0_8px_rgba(255,255,255,0.2)] flex flex-col items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${getSelectionClass('hookHead')}`}
            >
              <FistIcon className="w-5 h-5 sm:w-5.5 sm:h-5.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none" />
              <span className="font-display font-bold text-[9px] sm:text-[10px] leading-none tracking-wide uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none">
                HOOK
              </span>
            </button>
          </div>
        </div>

        {/* LOWER ARC ROW: DASH · HOOK (BODY) · UPPERCUT */}
        <div className="flex items-end gap-2 sm:gap-2.5 mt-2 sm:mt-2.5">
          <div className="-translate-x-2.5 sm:-translate-x-3">
            <button
              type="button"
              onPointerDown={(e) => {
                if (isCustomize) {
                  startCustomizeDrag('dash', e);
                  return;
                }
                e.preventDefault();
                soundEngine.unlock();
                onDodge?.();
              }}
              onPointerMove={(e) => moveCustomizeDrag('dash', e)}
              onPointerUp={(e) => endCustomizeDrag('dash', e)}
              onPointerCancel={(e) => endCustomizeDrag('dash', e)}
              style={getActionTransform('dash')}
              className={`w-[48px] h-[48px] sm:w-[52px] sm:h-[52px] rounded-full bg-transparent active:bg-white/20 active:scale-90 border-[1.5px] border-white/90 text-white shadow-[0_0_8px_rgba(255,255,255,0.2)] flex flex-col items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${getSelectionClass('dash')}`}
            >
              <DashIcon className="w-5 h-5 sm:w-5.5 sm:h-5.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none" />
              <span className="font-display font-bold text-[9px] sm:text-[10px] leading-none tracking-wide uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none">
                DASH
              </span>
            </button>
          </div>

          <div>
            <button
              type="button"
              onPointerDown={(e) => {
                if (isCustomize) {
                  startCustomizeDrag('hookBody', e);
                  return;
                }
                e.preventDefault();
                soundEngine.unlock();
                onAttack?.('hook', 'body');
              }}
              onPointerMove={(e) => moveCustomizeDrag('hookBody', e)}
              onPointerUp={(e) => endCustomizeDrag('hookBody', e)}
              onPointerCancel={(e) => endCustomizeDrag('hookBody', e)}
              style={getActionTransform('hookBody')}
              className={`w-[46px] h-[46px] sm:w-[50px] sm:h-[50px] rounded-full bg-transparent active:bg-white/20 active:scale-90 border-[1.5px] border-white/90 text-white shadow-[0_0_8px_rgba(255,255,255,0.2)] flex flex-col items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${getSelectionClass('hookBody')}`}
            >
              <FistIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none" />
              <span className="font-display font-bold text-[9px] sm:text-[10px] leading-none tracking-wide uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none">
                HOOK
              </span>
            </button>
          </div>

          <div>
            <button
              type="button"
              onPointerDown={(e) => {
                if (isCustomize) {
                  startCustomizeDrag('uppercut', e);
                  return;
                }
                e.preventDefault();
                soundEngine.unlock();
                onAttack?.('uppercut');
              }}
              onPointerMove={(e) => moveCustomizeDrag('uppercut', e)}
              onPointerUp={(e) => endCustomizeDrag('uppercut', e)}
              onPointerCancel={(e) => endCustomizeDrag('uppercut', e)}
              style={getActionTransform('uppercut')}
              className={`w-[52px] h-[52px] sm:w-[56px] sm:h-[56px] rounded-full bg-transparent active:bg-white/20 active:scale-90 border-[1.5px] border-white/90 text-white shadow-[0_0_10px_rgba(255,255,255,0.22)] flex flex-col items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${getSelectionClass('uppercut')}`}
            >
              <FistIcon className="w-5 h-5 sm:w-6 sm:h-6 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none" />
              <span className="font-display font-bold text-[8px] sm:text-[9px] leading-none tracking-tight uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none">
                UPPERCUT
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
