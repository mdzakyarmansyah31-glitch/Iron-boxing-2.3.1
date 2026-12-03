import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Gamepad2,
  Monitor,
  Move,
  Music,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react';
import { soundEngine } from '../engine/audio';
import { getUiText, LANGUAGE_LABELS } from '../i18n/translations';
import {
  AppLanguage,
  BloomQuality,
  CameraMode,
  CameraShakeLevel,
  CrowdDensity,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_TOUCH_CONTROLS,
  GameSettings,
  GraphicsQuality,
  LightingQuality,
  MotionBlurQuality,
  ShadowQuality,
  SongTrackMode,
} from '../types/game';
import { cloneTouchControls } from './TouchControlsLayer';
import { TouchControlsCustomizer } from './TouchControlsCustomizer';

export type SettingsTabId = 'gameplay' | 'controls' | 'graphics' | 'audio' | 'music';

interface SettingsPanelProps {
  settings: GameSettings;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onClose?: () => void;
  initialTab?: SettingsTabId;
  compact?: boolean;
}

interface TrackMeta {
  id: SongTrackMode;
  title: string;
  subtitle: string;
  tempo: string;
  description: string;
}

const TRACK_CATALOG: TrackMeta[] = [
  {
    id: 'sucker_for_pain',
    title: 'Sucker for Pain',
    subtitle: 'Arena Main Event Anthem',
    tempo: 'MP3 · High Energy',
    description:
      'Anthemic main-event walkout and locker room soundtrack with heavy sub-bass and crisp vocal hooks.',
  },
  {
    id: 'body_pata_pata',
    title: 'Body Pata Pata',
    subtitle: 'Rhythm & Cadence Groove',
    tempo: 'MP3 · Upbeat Bounce',
    description:
      'High-tempo rhythmic groove ideal for fast-paced footwork drills and locker room prep.',
  },
  {
    id: 'vendetta_rap',
    title: 'Vendetta Rap',
    subtitle: 'Dark Championship Hip-Hop',
    tempo: 'MP3 · Aggressive',
    description:
      'Hard-hitting underground championship rap track built for intense title bout walkouts.',
  },
  {
    id: 'big_youth',
    title: 'Big Youth (feat. El-P)',
    subtitle: 'Gritty Underground Hip-Hop',
    tempo: 'MP3 · Heavy Boom-Bap',
    description:
      'Gritty underground anthem featuring El-P with dark basslines, sharp lyricism, and relentless arena energy.',
  },
  {
    id: 'number_one_candidate',
    title: 'Number One Candidate',
    subtitle: 'Championship UK Rap',
    tempo: 'MP3 · Arena Swagger',
    description:
      'High-confidence UK rap walkout track with horn stabs, bouncy 808s, and #1 contender swagger.',
  },
  {
    id: 'auto',
    title: 'Auto Mix Rotation',
    subtitle: 'Dynamic Multi-Track Shuffle',
    tempo: 'Playlist · Continuous',
    description:
      'Automatically rotates across all arena MP3 anthems and procedural rap instrumentals between cycles.',
  },
  {
    id: 'track1',
    title: 'Rap 1 · Cypher',
    subtitle: '94 BPM Boom-Bap Instrumental',
    tempo: '94 BPM · C Minor',
    description:
      'Procedural golden-era boom-bap rap beat with warm Rhodes chords, punchy snare, and sub-bass.',
  },
  {
    id: 'track2',
    title: 'Rap 2 · Trap',
    subtitle: '134 BPM Half-Time Trap',
    tempo: '134 BPM · F Minor',
    description:
      'Procedural half-time trap instrumental with rolling hi-hats, 808 glides, and flute melodies.',
  },
];

const TAB_IDS: SettingsTabId[] = ['gameplay', 'controls', 'graphics', 'audio', 'music'];

interface SettingRowDef {
  id: string;
  label: string;
  tag?: string;
  tagColor?: 'red' | 'cyan' | 'amber';
  valueLabel: string;
  description: string;
  extraNote?: string;
  kind: 'cycle' | 'slider' | 'track' | 'action';
  sliderValue?: number;
  sliderMin?: number;
  sliderMax?: number;
  sliderStep?: number;
  trackId?: SongTrackMode;
  onStep: (dir: -1 | 1) => void;
  onSliderChange?: (val: number) => void;
  onAction?: () => void;
}

function cycleArray<T>(arr: readonly T[], current: T, dir: -1 | 1): T {
  const idx = arr.indexOf(current);
  const safeIdx = idx === -1 ? 0 : idx;
  return arr[(safeIdx + dir + arr.length) % arr.length];
}

function applyPresetGraphics(quality: Exclude<GraphicsQuality, 'custom'>): Partial<GameSettings> {
  if (quality === 'low') {
    return {
      graphicsQuality: 'low',
      resolutionScale: 75,
      shadowQuality: 'off',
      bloom: 'off',
      motionBlur: 'off',
      antiAliasing: false,
      crowdDensity: 'low',
      lightingQuality: 'low',
    };
  }
  if (quality === 'medium') {
    return {
      graphicsQuality: 'medium',
      resolutionScale: 100,
      shadowQuality: 'medium',
      bloom: 'low',
      motionBlur: 'low',
      antiAliasing: true,
      crowdDensity: 'medium',
      lightingQuality: 'medium',
    };
  }
  return {
    graphicsQuality: 'high',
    resolutionScale: 100,
    shadowQuality: 'high',
    bloom: 'high',
    motionBlur: 'low',
    antiAliasing: true,
    crowdDensity: 'high',
    lightingQuality: 'high',
  };
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdateSettings,
  onClose,
  initialTab = 'graphics',
}) => {
  const t = getUiText(settings.language);
  const [activeTab, setActiveTab] = useState<SettingsTabId>(initialTab);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(() => soundEngine.isSongPlaying());
  const [resetFlash, setResetFlash] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const tabs = useMemo(
    () => [
      { id: 'gameplay' as const, label: t.settings.tabs.gameplay, icon: <Gamepad2 className="w-4 h-4" /> },
      { id: 'controls' as const, label: t.settings.tabs.controls, icon: <SlidersHorizontal className="w-4 h-4" /> },
      { id: 'graphics' as const, label: t.settings.tabs.graphics, icon: <Monitor className="w-4 h-4" /> },
      { id: 'audio' as const, label: t.settings.tabs.audio, icon: <Volume2 className="w-4 h-4" /> },
      { id: 'music' as const, label: t.settings.tabs.music, icon: <Music className="w-4 h-4" /> },
    ],
    [t],
  );

  const updateCustomGraphics = useCallback(
    (partial: Partial<GameSettings>) => {
      onUpdateSettings({
        ...partial,
        graphicsQuality: 'custom',
      });
    },
    [onUpdateSettings],
  );

  const rows = useMemo<SettingRowDef[]>(() => {
    if (activeTab === 'gameplay') {
      const langs: AppLanguage[] = ['en', 'id', 'ja', 'es'];
      const camModes: CameraMode[] = ['broadcast', 'closeup', 'shoulder'];
      const camLabels: Record<CameraMode, string> = {
        broadcast: 'Broadcast',
        closeup: 'Close-Up',
        shoulder: 'Over Shoulder',
      };
      const shakeLevels: CameraShakeLevel[] = ['off', 'low', 'high'];
      const shakeLabels: Record<CameraShakeLevel, string> = {
        off: 'Off',
        low: 'Subtle',
        high: 'Dynamic',
      };

      return [
        {
          id: 'language',
          label: t.settings.languageLabel,
          tag: '(ID / EN / JP / ES)',
          tagColor: 'cyan',
          valueLabel: LANGUAGE_LABELS[settings.language] ?? LANGUAGE_LABELS.en,
          description: t.settings.languageDesc,
          kind: 'cycle',
          onStep: (dir) =>
            onUpdateSettings({ language: cycleArray(langs, settings.language ?? 'en', dir) }),
        },
        {
          id: 'simpleControls',
          label: t.settings.simpleControlsLabel,
          tag: '(ASSIST)',
          tagColor: settings.simpleControls ? 'red' : 'cyan',
          valueLabel: settings.simpleControls ? 'On' : 'Off',
          description:
            'Simple Controls assists punch selection in real time, automatically angling body shots when your opponent keeps a high guard and turning openings into power counters.',
          extraNote: 'Recommended for casual play or rapid combo chaining.',
          kind: 'cycle',
          onStep: () => onUpdateSettings({ simpleControls: !settings.simpleControls }),
        },
        {
          id: 'cameraMode',
          label: t.settings.cameraStyleLabel,
          valueLabel: camLabels[settings.cameraMode],
          description:
            'Switch between TV Broadcast side-angle framing, tight Close-Up ring action, or Over-Shoulder fighter perspective. Press [V] anytime mid-bout to cycle.',
          kind: 'cycle',
          onStep: (dir) =>
            onUpdateSettings({ cameraMode: cycleArray(camModes, settings.cameraMode, dir) }),
        },
        {
          id: 'cameraShake',
          label: t.settings.cameraShakeLabel,
          valueLabel: shakeLabels[settings.cameraShake],
          description:
            'Controls camera impact tremor on heavy hooks, counter punches, guard breaks, and knockdowns.',
          kind: 'cycle',
          onStep: (dir) =>
            onUpdateSettings({ cameraShake: cycleArray(shakeLevels, settings.cameraShake, dir) }),
        },
        {
          id: 'hitSlowMo',
          label: t.settings.hitStopLabel,
          valueLabel: settings.hitSlowMo ? 'On' : 'Off',
          description:
            'Applies split-second freeze-frame emphasis on clean hooks, uppercuts, parries, and knockdown punches for heavier strike feedback.',
          kind: 'cycle',
          onStep: () => onUpdateSettings({ hitSlowMo: !settings.hitSlowMo }),
        },
        {
          id: 'gameplayTips',
          label: t.settings.gameplayTipsLabel,
          valueLabel: settings.gameplayTips ? 'On' : 'Off',
          description:
            'Displays keyboard shortcuts and tactical hints on the Fight HUD during active rounds. Turn off for a clean broadcast presentation.',
          kind: 'cycle',
          onStep: () => onUpdateSettings({ gameplayTips: !settings.gameplayTips }),
        },
        {
          id: 'announcerVoice',
          label: t.settings.announcerLabel,
          valueLabel: settings.announcerVoice ? 'On' : 'Off',
          description:
            'Enables spoken fighter introductions, round calls, and victory announcements before and after bouts.',
          kind: 'cycle',
          onStep: () => onUpdateSettings({ announcerVoice: !settings.announcerVoice }),
        },
      ];
    }

    if (activeTab === 'controls') {
      const tc = settings.touchControls ?? DEFAULT_TOUCH_CONTROLS;
      const btnPct = Math.round(tc.globalButtonScale * 100);
      const stickPct = Math.round(tc.globalStickScale * 100);

      return [
        {
          id: 'openTouchCustomizer',
          label: t.settings.customizeControlsRow,
          tag: '(DRAG & RESIZE)',
          tagColor: 'red',
          valueLabel: t.settings.openEditorBtn,
          description:
            'Open the interactive full-screen layout editor to freely drag every punch button, Block, Dash, and the Joystick to any position and adjust each control size individually.',
          extraNote: 'Works on both touchscreens and mouse drag.',
          kind: 'action',
          onStep: () => setCustomizerOpen(true),
          onAction: () => setCustomizerOpen(true),
        },
        {
          id: 'globalButtonScale',
          label: t.settings.allButtonsSize,
          valueLabel: `${btnPct}%`,
          description:
            'Scales all right-hand touch buttons (Jab, Straight, Hook, Dash, Uppercut, Block) together so you can make them larger or more compact.',
          kind: 'slider',
          sliderValue: btnPct,
          sliderMin: 70,
          sliderMax: 150,
          sliderStep: 5,
          onStep: (dir) => {
            const next = Math.max(70, Math.min(150, btnPct + dir * 5));
            onUpdateSettings({
              touchControls: {
                ...cloneTouchControls(tc),
                globalButtonScale: Number((next / 100).toFixed(2)),
              },
            });
          },
          onSliderChange: (val) => {
            onUpdateSettings({
              touchControls: {
                ...cloneTouchControls(tc),
                globalButtonScale: Number((val / 100).toFixed(2)),
              },
            });
          },
        },
        {
          id: 'globalStickScale',
          label: t.settings.joystickSize,
          valueLabel: `${stickPct}%`,
          description:
            'Adjusts the overall diameter of the left directional movement joystick ring.',
          kind: 'slider',
          sliderValue: stickPct,
          sliderMin: 70,
          sliderMax: 150,
          sliderStep: 5,
          onStep: (dir) => {
            const next = Math.max(70, Math.min(150, stickPct + dir * 5));
            onUpdateSettings({
              touchControls: {
                ...cloneTouchControls(tc),
                globalStickScale: Number((next / 100).toFixed(2)),
              },
            });
          },
          onSliderChange: (val) => {
            onUpdateSettings({
              touchControls: {
                ...cloneTouchControls(tc),
                globalStickScale: Number((val / 100).toFixed(2)),
              },
            });
          },
        },
        {
          id: 'touchOpacity',
          label: t.settings.controlOpacity,
          valueLabel: `${tc.opacity}%`,
          description:
            'Adjusts visibility opacity of the transparent white touch control rings so the ring action remains unobstructed.',
          kind: 'slider',
          sliderValue: tc.opacity,
          sliderMin: 35,
          sliderMax: 100,
          sliderStep: 5,
          onStep: (dir) => {
            const next = Math.max(35, Math.min(100, tc.opacity + dir * 5));
            onUpdateSettings({
              touchControls: {
                ...cloneTouchControls(tc),
                opacity: next,
              },
            });
          },
          onSliderChange: (val) => {
            onUpdateSettings({
              touchControls: {
                ...cloneTouchControls(tc),
                opacity: val,
              },
            });
          },
        },
        {
          id: 'resetTouchLayout',
          label: t.settings.resetControlLayout,
          valueLabel: t.settings.restoreDefault,
          description:
            'Resets all custom button positions, individual button scales, joystick size, and transparency back to the compact default arc.',
          kind: 'action',
          onStep: () =>
            onUpdateSettings({ touchControls: cloneTouchControls(DEFAULT_TOUCH_CONTROLS) }),
          onAction: () =>
            onUpdateSettings({ touchControls: cloneTouchControls(DEFAULT_TOUCH_CONTROLS) }),
        },
      ];
    }

    if (activeTab === 'graphics') {
      const presets: Exclude<GraphicsQuality, 'custom'>[] = ['low', 'medium', 'high'];
      const resScales = [50, 75, 100, 125, 150];
      const shadowOpts: ShadowQuality[] = ['off', 'low', 'medium', 'high'];
      const bloomOpts: BloomQuality[] = ['off', 'low', 'high'];
      const blurOpts: MotionBlurQuality[] = ['off', 'low', 'high'];
      const crowdOpts: CrowdDensity[] = ['low', 'medium', 'high'];
      const lightOpts: LightingQuality[] = ['low', 'medium', 'high'];

      const presetLabel =
        settings.graphicsQuality === 'custom'
          ? 'Custom'
          : settings.graphicsQuality === 'low'
            ? 'Low'
            : settings.graphicsQuality === 'medium'
              ? 'Medium'
              : 'High';

      const shadowLabels: Record<ShadowQuality, string> = {
        off: 'Off',
        low: 'Low (512px)',
        medium: 'Medium (1024px)',
        high: 'High (2048px)',
      };

      const bloomLabels: Record<BloomQuality, string> = {
        off: 'Off',
        low: 'Subtle',
        high: 'Cinematic',
      };

      const blurLabels: Record<MotionBlurQuality, string> = {
        off: 'Off',
        low: 'Subtle',
        high: 'High',
      };

      return [
        {
          id: 'graphicsQuality',
          label: t.settings.graphicsPreset,
          tag: settings.graphicsQuality === 'custom' ? '(CUSTOM)' : undefined,
          tagColor: 'amber',
          valueLabel: presetLabel,
          description:
            'Master visual preset configuring resolution scale, shadows, bloom, motion blur, anti-aliasing, lighting, and arena crowd density together.',
          kind: 'cycle',
          onStep: (dir) => {
            const current =
              settings.graphicsQuality === 'custom' ? 'high' : settings.graphicsQuality;
            const next = cycleArray(presets, current, dir);
            onUpdateSettings(applyPresetGraphics(next));
          },
        },
        {
          id: 'resolutionScale',
          label: t.settings.resolutionScale,
          valueLabel: `${settings.resolutionScale}%`,
          description:
            'Adjusts internal 3D WebGL render pixel ratio. Lowering to 75% boosts frame rates on mobile devices; 125%–150% sharpens edges via supersampling.',
          kind: 'cycle',
          onStep: (dir) => {
            const next = cycleArray(resScales, settings.resolutionScale, dir);
            updateCustomGraphics({ resolutionScale: next });
          },
        },
        {
          id: 'shadowQuality',
          label: t.settings.shadowQuality,
          valueLabel: shadowLabels[settings.shadowQuality],
          description:
            'Controls real-time directional shadow map resolution beneath boxers, referee, and ring ropes. Higher values deliver crisper soft shadows.',
          kind: 'cycle',
          onStep: (dir) =>
            updateCustomGraphics({
              shadowQuality: cycleArray(shadowOpts, settings.shadowQuality, dir),
            }),
        },
        {
          id: 'bloom',
          label: t.settings.bloom,
          valueLabel: bloomLabels[settings.bloom],
          description:
            'Adds realistic HDR light halo glow around arena spotlights, camera flashes, neon signs, and heavy impact sparks.',
          kind: 'cycle',
          onStep: (dir) =>
            updateCustomGraphics({ bloom: cycleArray(bloomOpts, settings.bloom, dir) }),
        },
        {
          id: 'motionBlur',
          label: t.settings.motionBlur,
          valueLabel: blurLabels[settings.motionBlur],
          description:
            'Applies camera velocity and radial punch-impact blur during fast slips, dodges, heavy hooks, and slow-motion knockdowns.',
          kind: 'cycle',
          onStep: (dir) =>
            updateCustomGraphics({
              motionBlur: cycleArray(blurOpts, settings.motionBlur, dir),
            }),
        },
        {
          id: 'antiAliasing',
          label: t.settings.antiAliasing,
          valueLabel: settings.antiAliasing ? 'On' : 'Off',
          description:
            'Smooths jagged polygon edges along ring ropes, fighter silhouettes, and stadium trusses using fast post-process FXAA.',
          kind: 'cycle',
          onStep: () => updateCustomGraphics({ antiAliasing: !settings.antiAliasing }),
        },
        {
          id: 'crowdDensity',
          label: t.settings.crowdDensity,
          valueLabel:
            settings.crowdDensity === 'low'
              ? 'Low'
              : settings.crowdDensity === 'medium'
                ? 'Medium'
                : 'High',
          description:
            'Controls the number of animated ringside spectators and impact spark particles rendered around the arena.',
          kind: 'cycle',
          onStep: (dir) =>
            updateCustomGraphics({
              crowdDensity: cycleArray(crowdOpts, settings.crowdDensity, dir),
            }),
        },
        {
          id: 'lightingQuality',
          label: t.settings.arenaLighting,
          valueLabel:
            settings.lightingQuality === 'low'
              ? 'Low'
              : settings.lightingQuality === 'medium'
                ? 'Medium'
                : 'High',
          description:
            'Toggles overhead ring spotlight, cool rim backlight, and studio environment reflections on skin sweat and satin boxing trunks.',
          kind: 'cycle',
          onStep: (dir) =>
            updateCustomGraphics({
              lightingQuality: cycleArray(lightOpts, settings.lightingQuality, dir),
            }),
        },
        {
          id: 'brightness',
          label: t.settings.brightness,
          valueLabel: `${settings.brightness}%`,
          description:
            'Fine-tunes ACES Filmic tone-mapping exposure for the arena and locker room lighting.',
          kind: 'slider',
          sliderValue: settings.brightness,
          sliderMin: 75,
          sliderMax: 135,
          sliderStep: 5,
          onStep: (dir) =>
            updateCustomGraphics({
              brightness: Math.max(75, Math.min(135, settings.brightness + dir * 5)),
            }),
          onSliderChange: (val) => updateCustomGraphics({ brightness: val }),
        },
      ];
    }

    if (activeTab === 'audio') {
      return [
        {
          id: 'muted',
          label: t.settings.masterAudio,
          tag: settings.muted ? '(MUTED)' : undefined,
          tagColor: 'red',
          valueLabel: settings.muted ? t.common.muted : 'On',
          description:
            'Master mute toggle for all game sound effects, stadium crowd reactions, announcer calls, and arena music.',
          kind: 'cycle',
          onStep: () => {
            soundEngine.unlock();
            onUpdateSettings({ muted: !settings.muted });
          },
        },
        {
          id: 'sfxVolume',
          label: t.settings.sfxVolume,
          valueLabel: `${settings.sfxVolume}%`,
          description:
            'Adjusts punch impacts, leather glove snaps, block thuds, ring bell, countdown ticks, and menu feedback clicks.',
          kind: 'slider',
          sliderValue: settings.sfxVolume,
          sliderMin: 0,
          sliderMax: 100,
          sliderStep: 5,
          onStep: (dir) => {
            soundEngine.unlock();
            onUpdateSettings({ sfxVolume: Math.max(0, Math.min(100, settings.sfxVolume + dir * 5)) });
          },
          onSliderChange: (val) => {
            soundEngine.unlock();
            onUpdateSettings({ sfxVolume: val });
          },
        },
        {
          id: 'crowdVolume',
          label: t.settings.crowdVolume,
          valueLabel: `${settings.crowdVolume}%`,
          description:
            'Controls ambient stadium murmur, cheering swells on combos, and explosive crowd roars after knockdowns.',
          kind: 'slider',
          sliderValue: settings.crowdVolume,
          sliderMin: 0,
          sliderMax: 100,
          sliderStep: 5,
          onStep: (dir) => {
            soundEngine.unlock();
            onUpdateSettings({
              crowdVolume: Math.max(0, Math.min(100, settings.crowdVolume + dir * 5)),
            });
          },
          onSliderChange: (val) => {
            soundEngine.unlock();
            onUpdateSettings({ crowdVolume: val });
          },
        },
        {
          id: 'announcerVoiceAudio',
          label: t.settings.announcerVoiceAudio,
          valueLabel: settings.announcerVoice ? 'On' : 'Off',
          description:
            'Toggles synthesized ring announcer voiceovers for round starts, referee breaks, and fight decisions.',
          kind: 'cycle',
          onStep: () => onUpdateSettings({ announcerVoice: !settings.announcerVoice }),
        },
      ];
    }

    // MUSIC TAB
    const trackIds = TRACK_CATALOG.map((track) => track.id);
    const activeTrackMeta =
      TRACK_CATALOG.find((track) => track.id === settings.songTrack) ?? TRACK_CATALOG[0];

    return [
      {
        id: 'songVolume',
        label: t.settings.musicVolume,
        valueLabel: `${settings.songVolume}%`,
        description:
          'Sets overall volume for locker room music, walkout anthems, and arena soundtrack playback.',
        kind: 'slider',
        sliderValue: settings.songVolume,
        sliderMin: 0,
        sliderMax: 100,
        sliderStep: 5,
        onStep: (dir) => {
          soundEngine.unlock();
          onUpdateSettings({
            songVolume: Math.max(0, Math.min(100, settings.songVolume + dir * 5)),
          });
        },
        onSliderChange: (val) => {
          soundEngine.unlock();
          onUpdateSettings({ songVolume: val });
        },
      },
      {
        id: 'musicDucking',
        label: t.settings.fightDucking,
        valueLabel: settings.musicDucking ? 'Auto-Soften' : 'Full Level',
        description:
          'When Auto-Soften is enabled, music automatically lowers and warms during active rounds so punches, parries, and the bell remain crisp.',
        kind: 'cycle',
        onStep: () => onUpdateSettings({ musicDucking: !settings.musicDucking }),
      },
      {
        id: 'musicInFight',
        label: t.settings.musicInFight,
        valueLabel: settings.musicInFight ? 'Menus & Fights' : 'Menus Only',
        description:
          'Choose whether the soundtrack keeps playing softly behind active rounds or pauses when the bell rings for pure arena realism.',
        kind: 'cycle',
        onStep: () => onUpdateSettings({ musicInFight: !settings.musicInFight }),
      },
      ...TRACK_CATALOG.map((track): SettingRowDef => {
        const isCurrent = settings.songTrack === track.id;
        return {
          id: `track_${track.id}`,
          label: track.title.toUpperCase(),
          tag: isCurrent ? '(ACTIVE)' : undefined,
          tagColor: 'red',
          valueLabel: isCurrent ? 'Playing' : track.tempo,
          description: track.description,
          extraNote: `Track style: ${track.subtitle} · ${track.tempo}`,
          kind: 'track',
          trackId: track.id,
          onStep: (dir) => {
            soundEngine.unlock();
            const nextTrack = cycleArray(trackIds, settings.songTrack, dir);
            onUpdateSettings({ songTrack: nextTrack });
            setMusicPlaying(true);
          },
        };
      }),
      ...(activeTrackMeta ? [] : []),
    ];
  }, [activeTab, settings, t, onUpdateSettings, updateCustomGraphics]);

  // Clamp selectedIndex when switching tabs
  useEffect(() => {
    setSelectedIndex((prev) => Math.max(0, Math.min(prev, rows.length - 1)));
  }, [rows.length, activeTab]);

  const selectedRow = rows[selectedIndex] ?? rows[0];

  const handleResetDefaults = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    onUpdateSettings(DEFAULT_GAME_SETTINGS);
    setResetFlash(true);
    window.setTimeout(() => setResetFlash(false), 1200);
  }, [onUpdateSettings]);

  const stepTab = useCallback((dir: -1 | 1) => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    setActiveTab((prev) => {
      const next = cycleArray(TAB_IDS, prev, dir);
      return next;
    });
    setSelectedIndex(0);
  }, []);

  // Keyboard navigation matching UFC-style console menu (Up/Down, Left/Right, Q/E, R, Esc)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (customizerOpen) return;
      if (e.key === 'Escape') {
        if (onClose) {
          e.preventDefault();
          e.stopPropagation();
          soundEngine.playUiClick();
          onClose();
        }
        return;
      }
      if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        stepTab(-1);
        return;
      }
      if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        stepTab(1);
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleResetDefaults();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        soundEngine.playUiClick();
        setSelectedIndex((prev) => (prev + 1) % rows.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        soundEngine.playUiClick();
        setSelectedIndex((prev) => (prev - 1 + rows.length) % rows.length);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playUiClick();
        selectedRow?.onStep(-1);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playUiClick();
        if (selectedRow?.kind === 'track' && selectedRow.trackId) {
          onUpdateSettings({ songTrack: selectedRow.trackId });
          setMusicPlaying(true);
        } else if (selectedRow?.kind === 'action') {
          selectedRow.onAction?.();
        } else {
          selectedRow?.onStep(1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    customizerOpen,
    onClose,
    stepTab,
    handleResetDefaults,
    rows.length,
    selectedRow,
    onUpdateSettings,
  ]);

  const activeTrackInfo =
    TRACK_CATALOG.find((t) => t.id === settings.songTrack) ?? TRACK_CATALOG[0];

  return (
    <div
      className="fixed inset-0 z-40 pointer-events-auto flex flex-col text-slate-100 select-none overflow-hidden"
      style={{
        background:
          'linear-gradient(90deg, rgba(10,12,17,0.94) 0%, rgba(12,14,20,0.86) 54%, rgba(12,14,20,0.68) 100%)',
      }}
    >
      {/* Subtle arena top vignette & dark grunge gradient */}
      <div className="flex flex-1 min-h-0">
        {/* LEFT SLIM VERTICAL NAVIGATION STRIP (matches UFC 5 left rail) */}
        <aside className="w-10 sm:w-12 shrink-0 border-r border-white/10 bg-black/55 flex flex-col items-center justify-between py-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose?.();
            }}
            aria-label="Back"
            className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 rounded transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div
            className="font-display font-bold text-[11px] tracking-[0.28em] text-slate-400 uppercase"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            {t.settings.sidebarTitle}
          </div>

          <div className="flex flex-col items-center gap-2">
            {tabs.map((tab) => {
              const isTab = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-label={tab.label}
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playUiClick();
                    setActiveTab(tab.id);
                    setSelectedIndex(0);
                  }}
                  className={`w-7 h-7 flex items-center justify-center rounded transition-colors cursor-pointer ${
                    isTab
                      ? 'text-[#f43f5e] bg-[#e11d48]/15 border border-[#e11d48]/50'
                      : 'text-slate-500 hover:text-slate-200'
                  }`}
                >
                  {tab.icon}
                </button>
              );
            })}
          </div>
        </aside>

        {/* MAIN SETTINGS WORKSPACE */}
        <div className="flex-1 min-w-0 flex flex-col px-4 py-3 sm:px-8 sm:py-5 lg:px-12 lg:py-6">
          {/* TOP CATEGORY TAB BAR (L1/R1 style Q / E switchers + Crimson Underline) */}
          <header className="flex items-center justify-between gap-4 border-b border-white/10 pb-2.5 mb-3 sm:mb-4 shrink-0">
            <div className="flex items-center gap-2 sm:gap-5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => stepTab(-1)}
                className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 border border-white/20 text-[10px] font-mono-tabular font-bold text-slate-200 cursor-pointer shrink-0"
                title="Previous category (Q)"
              >
                Q
              </button>
              <button
                type="button"
                onClick={() => stepTab(1)}
                className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 border border-white/20 text-[10px] font-mono-tabular font-bold text-slate-200 cursor-pointer shrink-0"
                title="Next category (E)"
              >
                E
              </button>

              <nav aria-label="Settings Categories" className="flex items-center gap-4 sm:gap-7">
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playUiClick();
                        setActiveTab(tab.id);
                        setSelectedIndex(0);
                      }}
                      className={`relative pb-2 pt-1 font-display font-extrabold text-sm sm:text-base tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 right-0 -bottom-[11px] h-[3px] bg-[#e11d48]"
                        />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="hidden sm:flex items-center gap-3 text-xs text-slate-400 whitespace-nowrap shrink-0">
              <span>{settings.graphicsQuality.toUpperCase()} GFX</span>
              <span aria-hidden="true">·</span>
              <span>{settings.muted ? 'MUTED' : `${settings.songVolume}% MUSIC`}</span>
            </div>
          </header>

          {/* TWO-COLUMN CONTENT SPLIT */}
          <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] gap-5 lg:gap-10 items-start">
            {/* LEFT COLUMN: SETTING ROWS LIST */}
            <div className="h-full max-h-full overflow-y-auto career-scroll pr-1 space-y-1">
              {rows.map((row, idx) => {
                const selected = idx === selectedIndex;
                const isTrackRow = row.kind === 'track';
                const isActiveTrack = isTrackRow && row.trackId === settings.songTrack;

                return (
                  <div
                    key={row.id}
                      onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playUiClick();
                      setSelectedIndex(idx);
                      if (isTrackRow && row.trackId) {
                        onUpdateSettings({ songTrack: row.trackId });
                        setMusicPlaying(true);
                      } else if (row.kind === 'action') {
                        row.onAction?.();
                      } else if (selected && row.kind === 'cycle') {
                        row.onStep(1);
                      }
                    }}
                    className={`group relative px-3.5 py-2.5 transition-all cursor-pointer border ${
                      selected
                        ? 'border-[#e11d48] ring-1 ring-[#e11d48] bg-gradient-to-r from-[#e11d48]/20 via-[#e11d48]/10 to-black/45'
                        : isActiveTrack
                          ? 'border-amber-400/35 bg-amber-500/[0.07] hover:bg-white/[0.06]'
                          : 'border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {isTrackRow && (
                          <Disc3
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isActiveTrack ? 'text-[#f43f5e]' : 'text-slate-500'
                            }`}
                          />
                        )}
                        <span
                          className={`font-display font-bold text-sm sm:text-[15px] tracking-wider uppercase truncate ${
                            selected ? 'text-white' : 'text-slate-200'
                          }`}
                        >
                          {row.label}
                        </span>
                        {row.tag && (
                          <span
                            className={`font-display font-bold text-xs tracking-wider uppercase shrink-0 ${
                              row.tagColor === 'cyan'
                                ? 'text-sky-400'
                                : row.tagColor === 'amber'
                                  ? 'text-amber-400'
                                  : 'text-[#fb7185]'
                            }`}
                          >
                            {row.tag}
                          </span>
                        )}
                      </div>

                      {/* RIGHT VALUE + ARROWS OR ACTION BUTTON */}
                      {row.kind === 'action' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            soundEngine.unlock();
                            soundEngine.playUiClick();
                            setSelectedIndex(idx);
                            row.onAction?.();
                          }}
                          className={`px-3 py-1 text-xs font-display font-bold uppercase tracking-wider shrink-0 cursor-pointer transition-colors ${
                            row.id === 'openTouchCustomizer'
                              ? 'bg-[#e11d48] hover:bg-[#f43f5e] text-white'
                              : 'bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200'
                          }`}
                        >
                          {row.valueLabel}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 shrink-0">
                          {row.kind !== 'track' && (
                            <button
                              type="button"
                              aria-label={`Decrease ${row.label}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                soundEngine.unlock();
                                soundEngine.playUiClick();
                                setSelectedIndex(idx);
                                row.onStep(-1);
                              }}
                              className={`w-6 h-6 flex items-center justify-center rounded transition-colors cursor-pointer ${
                                selected
                                  ? 'text-[#fb7185] hover:bg-[#e11d48]/25'
                                  : 'text-slate-500 opacity-60 group-hover:opacity-100 hover:text-white'
                              }`}
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                          )}

                          <span
                            className={`min-w-[88px] sm:min-w-[112px] text-center font-sans text-xs sm:text-sm font-semibold tabular-nums ${
                              selected
                                ? 'text-white'
                                : isActiveTrack
                                  ? 'text-amber-300'
                                  : 'text-slate-300'
                            }`}
                          >
                            {row.valueLabel}
                          </span>

                          {row.kind !== 'track' && (
                            <button
                              type="button"
                              aria-label={`Increase ${row.label}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                soundEngine.unlock();
                                soundEngine.playUiClick();
                                setSelectedIndex(idx);
                                row.onStep(1);
                              }}
                              className={`w-6 h-6 flex items-center justify-center rounded transition-colors cursor-pointer ${
                                selected
                                  ? 'text-[#fb7185] hover:bg-[#e11d48]/25'
                                  : 'text-slate-500 opacity-60 group-hover:opacity-100 hover:text-white'
                              }`}
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* INLINE RANGE SLIDER WHEN SELECTED SLIDER ROW */}
                    {row.kind === 'slider' && selected && row.onSliderChange && (
                      <div
                        className="mt-2 pt-2 border-t border-white/10 flex items-center gap-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="range"
                          aria-label={row.label}
                          min={row.sliderMin ?? 0}
                          max={row.sliderMax ?? 100}
                          step={row.sliderStep ?? 5}
                          value={row.sliderValue ?? 50}
                          onChange={(e) => row.onSliderChange?.(Number(e.target.value))}
                          className="w-full accent-[#e11d48] cursor-pointer h-1.5"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* RIGHT COLUMN: CONTEXTUAL DETAIL & LIVE PREVIEW PANEL */}
            <div className="hidden md:flex flex-col justify-between h-full max-h-full overflow-y-auto career-scroll pl-1">
              <div className="space-y-4">
                <div>
                  <h2 className="font-display italic font-black text-2xl lg:text-4xl tracking-wide uppercase text-white leading-none">
                    {selectedRow?.label}
                  </h2>
                  <p className="mt-3 text-sm text-slate-200/90 leading-relaxed max-w-lg">
                    {selectedRow?.description}
                  </p>
                  {selectedRow?.extraNote && (
                    <p className="mt-2 text-xs text-slate-400">{selectedRow.extraNote}</p>
                  )}
                </div>

                {/* CONTEXTUAL BLOCK BY TAB */}
                {activeTab === 'controls' && (
                  <div className="pt-3 border-t border-white/10 space-y-3 max-w-md">
                    <div className="text-xs font-display font-bold tracking-widest uppercase text-slate-400">
                      Touch HUD Summary
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs bg-black/45 border border-white/10 p-3">
                      <div>
                        <div className="text-slate-400">Buttons</div>
                        <div className="font-mono-tabular font-bold text-white text-sm">
                          {Math.round(
                            (settings.touchControls?.globalButtonScale ?? 1) * 100,
                          )}
                          %
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">Joystick</div>
                        <div className="font-mono-tabular font-bold text-white text-sm">
                          {Math.round(
                            (settings.touchControls?.globalStickScale ?? 1) * 100,
                          )}
                          %
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">Opacity</div>
                        <div className="font-mono-tabular font-bold text-white text-sm">
                          {settings.touchControls?.opacity ?? 95}%
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playUiClick();
                        setCustomizerOpen(true);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#e11d48] hover:bg-[#f43f5e] text-white font-display font-bold uppercase tracking-wider text-base cursor-pointer transition-colors"
                    >
                      <Move className="w-4 h-4" />
                      <span>{t.settings.openEditorBtn}</span>
                    </button>
                  </div>
                )}

                {activeTab === 'gameplay' && (
                  <div className="pt-3 border-t border-white/10 space-y-2.5 max-w-md">
                    <div className="text-xs font-display font-bold tracking-widest uppercase text-slate-400">
                      Ring Control Mapping
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-white/12 border border-white/20 font-mono-tabular font-bold text-amber-300">
                          J
                        </span>
                        <span>for Lead Jab</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-white/12 border border-white/20 font-mono-tabular font-bold text-lime-300">
                          U
                        </span>
                        <span>for Hook</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-white/12 border border-white/20 font-mono-tabular font-bold text-rose-300">
                          K
                        </span>
                        <span>for Heavy Cross</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-white/12 border border-white/20 font-mono-tabular font-bold text-orange-300">
                          L
                        </span>
                        <span>for Uppercut</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-white/12 border border-white/20 font-mono-tabular font-bold text-sky-300">
                          H
                        </span>
                        <span>Hold to Guard / Parry</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-white/12 border border-white/20 font-mono-tabular font-bold text-sky-300">
                          SPC
                        </span>
                        <span>for Head Slip / Dodge</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-white/12 border border-white/20 font-mono-tabular font-bold text-slate-200">
                          B
                        </span>
                        <span>Toggle Head / Body</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-white/12 border border-white/20 font-mono-tabular font-bold text-slate-200">
                          R
                        </span>
                        <span>Clinch &amp; Tie Up</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'graphics' && (
                  <div className="pt-3 border-t border-white/10 space-y-2.5 max-w-md">
                    <div className="text-xs font-display font-bold tracking-widest uppercase text-slate-400">
                      Active Render Pipeline
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs bg-black/45 border border-white/10 p-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Resolution</span>
                        <span className="font-mono-tabular font-semibold text-white">
                          {settings.resolutionScale}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Shadows</span>
                        <span className="font-semibold text-white uppercase">
                          {settings.shadowQuality}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Bloom</span>
                        <span className="font-semibold text-white uppercase">{settings.bloom}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Motion Blur</span>
                        <span className="font-semibold text-white uppercase">
                          {settings.motionBlur}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">FXAA</span>
                        <span className="font-semibold text-white uppercase">
                          {settings.antiAliasing ? 'On' : 'Off'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Crowd</span>
                        <span className="font-semibold text-white uppercase">
                          {settings.crowdDensity}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Lighting</span>
                        <span className="font-semibold text-white uppercase">
                          {settings.lightingQuality}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Exposure</span>
                        <span className="font-mono-tabular font-semibold text-white">
                          {settings.brightness}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'audio' && (
                  <div className="pt-3 border-t border-white/10 space-y-3 max-w-md">
                    <div className="text-xs font-display font-bold tracking-widest uppercase text-slate-400">
                      Sound Test
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playBell(1);
                        }}
                        className="px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer"
                      >
                        Test Ring Bell
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playHit('heavy', true);
                        }}
                        className="px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer"
                      >
                        Test Heavy Punch
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'music' && (
                  <div className="pt-3 border-t border-white/10 space-y-3 max-w-md">
                    <div className="text-xs font-display font-bold tracking-widest uppercase text-slate-400">
                      Arena Jukebox
                    </div>
                    <div className="bg-black/55 border border-white/15 p-3.5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-display font-extrabold text-lg uppercase text-white leading-tight">
                            {activeTrackInfo.title}
                          </div>
                          <div className="text-xs text-slate-400">
                            {activeTrackInfo.subtitle} · {activeTrackInfo.tempo}
                          </div>
                        </div>
                        <span className="font-mono-tabular text-xs font-bold text-[#fb7185]">
                          {settings.muted ? 'MUTED' : `${settings.songVolume}%`}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            const playing = soundEngine.toggleSongPlayback();
                            setMusicPlaying(playing);
                          }}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#e11d48] hover:bg-[#f43f5e] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                        >
                          {musicPlaying && !settings.muted ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>Play Track</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            soundEngine.playUiClick();
                            const ids = TRACK_CATALOG.map((t) => t.id);
                            const next = cycleArray(ids, settings.songTrack, 1);
                            onUpdateSettings({ songTrack: next });
                            setMusicPlaying(true);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                          <span>Next Track</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* BOTTOM ACTION BAR (Back & Reset to Default, matching UFC 5 screenshot) */}
          <footer className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-4 sm:gap-6">
              {onClose && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onClose();
                  }}
                  className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white cursor-pointer"
                >
                  <span className="px-1.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-mono-tabular font-bold">
                    Esc
                  </span>
                  <span>{t.common.back}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetDefaults}
                className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white cursor-pointer"
              >
                <span className="px-1.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-mono-tabular font-bold">
                  R
                </span>
                <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                <span>{resetFlash ? t.settings.defaultsRestored : t.settings.resetDefaults}</span>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-400">
              <span>↑↓ Select</span>
              <span>·</span>
              <span>←→ Adjust</span>
              <span>·</span>
              <span>Q / E Switch Tab</span>
            </div>
          </footer>
        </div>
      </div>

      {customizerOpen && (
        <TouchControlsCustomizer
          config={settings.touchControls ?? DEFAULT_TOUCH_CONTROLS}
          language={settings.language}
          onSave={(nextConfig) => {
            onUpdateSettings({ touchControls: nextConfig });
            setCustomizerOpen(false);
          }}
          onCancel={() => setCustomizerOpen(false)}
        />
      )}
    </div>
  );
};
