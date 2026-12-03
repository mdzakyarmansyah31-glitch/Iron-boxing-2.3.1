import { useCallback, useEffect, useRef, useState } from 'react';
import { CareerCreator } from './components/CareerCreator';
import { CareerHub } from './components/CareerHub';
import { FightHUD } from './components/FightHUD';
import { FreeFightSelect } from './components/FreeFightSelect';
import { FreeFightSetup } from './components/FreeFightSetup';
import { BagDrillResult } from './components/GymBagMiniGame';
import { MenuLoadingOverlay } from './components/MenuLoadingOverlay';
import { OfflineIndicator } from './components/PWAInstallButton';
import { StartScreen } from './components/StartScreen';
import { TitleScreen } from './components/TitleScreen';
import { TournamentHub } from './components/TournamentHub';
import { getArenaInfo } from './data/arenas';
import {
  appendPostFightSocialPosts,
  createSocialPostAction,
  ensureCareerSocialState,
  getFighterTapeMeta,
  getSocialPurseBonusPct,
  likeSocialPost,
  replySocialPost,
} from './data/careerSocial';
import {
  buildCareerFighterProfile,
  CAREER_LEAGUES,
  createInitialCareerState,
  fighterToOpponent,
  getEffectiveCareerStats,
  getEnergyRecoveryBonus,
  getFightersByWeightClass,
  getTrainingBonusMultiplier,
  getWeightClassInfo,
  PLAYABLE_FIGHTERS,
} from './data/fighters';
import {
  advanceTournamentAfterPlayerBout,
  createTournamentBracket,
} from './data/tournament';
import { soundEngine } from './engine/audio';
import { BoxingSceneController, FightConfig } from './engine/BoxingScene';
import { normalizeHairStyle } from './engine/hairStrandHelpers';
import { getUiText } from './i18n/translations';
import {
  ArenaId,
  AttackTarget,
  AttackType,
  BoxerAppearance,
  BoxerStats,
  CareerState,
  CombatHudSnapshot,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_TOUCH_CONTROLS,
  FighterProfile,
  GameSettings,
  OpponentProfile,
  SongTrackMode,
  TaleOfTheTapeCorner,
  TaleOfTheTapeData,
  TouchControlId,
  TouchControlsConfig,
  TournamentState,
  TrainingDrill,
  UpgradeItem,
  WeightClassId,
} from './types/game';

const CAREER_STORAGE_KEY = 'iron_ring_career_v1';
const SETTINGS_STORAGE_KEY = 'iron_ring_settings_v1';
const TOURNAMENT_STORAGE_KEY = 'iron_ring_tournament_v1';

const DEFAULT_SETTINGS: GameSettings = DEFAULT_GAME_SETTINGS;

const INITIAL_HUD: CombatHudSnapshot = {
  playerHp: 140,
  playerMaxHp: 140,
  playerStamina: 130,
  playerMaxStamina: 130,
  playerGuard: 115,
  playerMaxGuard: 115,
  playerKnockdowns: 0,
  oppHp: 130,
  oppMaxHp: 130,
  oppStamina: 120,
  oppMaxStamina: 120,
  oppGuard: 100,
  oppMaxGuard: 100,
  oppKnockdowns: 0,
  round: 1,
  maxRounds: 3,
  roundTimer: 75,
  phase: 'intro',
  phaseProgress: 0,
  knockdownTarget: null,
  knockdownCount: 0,
  refereeCountdown: 0,
  calloutText: null,
  calloutTone: 'white',
  playerCombo: 0,
  isCounterWindow: false,
  isPlayerGuarding: false,
  isClinching: false,
  bodyShotsMode: 'head',
  roundScores: [],
  cornerAdvice: null,
  cornerFocusUsed: false,
  betweenRoundsTimer: 0,
  highlightPunch: null,
  highlightAttacker: null,
  highlightIsCounter: false,
  highlightProgress: 0,
  winner: null,
  winMethod: null,
  statsSummary: {
    landed: 0,
    thrown: 0,
    counters: 0,
    blocks: 0,
    dodges: 0,
    oppLanded: 0,
    oppThrown: 0,
    bodyShotsLanded: 0,
    parries: 0,
  },
};

function loadSavedCareer(): CareerState | null {
  try {
    const raw = localStorage.getItem(CAREER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CareerState;
    if (!parsed || typeof parsed.week !== 'number' || !parsed.stats) return null;
    if (parsed.customAppearance) {
      parsed.customAppearance = {
        ...parsed.customAppearance,
        hairStyle: normalizeHairStyle(parsed.customAppearance.hairStyle),
      };
    }
    return parsed;
  } catch {
    return null;
  }
}

function getDeviceAdaptiveDefaultSettings(): GameSettings {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return DEFAULT_SETTINGS;
  }
  const ua = navigator.userAgent || '';
  const isTouchDevice =
    (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  if (!isTouchDevice) {
    return DEFAULT_SETTINGS;
  }

  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 6;
  const mem =
    typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory!
      : 6;

  if (cores <= 4 || mem <= 4) {
    return {
      ...DEFAULT_SETTINGS,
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

  return {
    ...DEFAULT_SETTINGS,
    graphicsQuality: 'medium',
    resolutionScale: 85,
    shadowQuality: 'low',
    bloom: 'off',
    motionBlur: 'off',
    antiAliasing: true,
    crowdDensity: 'medium',
    lightingQuality: 'medium',
  };
}

function loadSavedSettings(): GameSettings {
  const adaptiveDefaults = getDeviceAdaptiveDefaultSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return adaptiveDefaults;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      language:
        parsed.language === 'en' ||
        parsed.language === 'id' ||
        parsed.language === 'ja' ||
        parsed.language === 'es'
          ? parsed.language
          : DEFAULT_SETTINGS.language,
      songVolume:
        typeof parsed.songVolume === 'number'
          ? Math.max(0, Math.min(100, parsed.songVolume))
          : DEFAULT_SETTINGS.songVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? Math.max(0, Math.min(100, parsed.sfxVolume))
          : DEFAULT_SETTINGS.sfxVolume,
      crowdVolume:
        typeof parsed.crowdVolume === 'number'
          ? Math.max(0, Math.min(100, parsed.crowdVolume))
          : DEFAULT_SETTINGS.crowdVolume,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : DEFAULT_SETTINGS.muted,
      songTrack:
        parsed.songTrack === 'sucker_for_pain' ||
        parsed.songTrack === 'body_pata_pata' ||
        parsed.songTrack === 'vendetta_rap' ||
        parsed.songTrack === 'big_youth' ||
        parsed.songTrack === 'number_one_candidate' ||
        parsed.songTrack === 'auto' ||
        parsed.songTrack === 'track1' ||
        parsed.songTrack === 'track2'
          ? parsed.songTrack
          : DEFAULT_SETTINGS.songTrack,
      musicDucking:
        typeof parsed.musicDucking === 'boolean'
          ? parsed.musicDucking
          : DEFAULT_SETTINGS.musicDucking,
      musicInFight:
        typeof parsed.musicInFight === 'boolean'
          ? parsed.musicInFight
          : DEFAULT_SETTINGS.musicInFight,
      announcerVoice:
        typeof parsed.announcerVoice === 'boolean'
          ? parsed.announcerVoice
          : DEFAULT_SETTINGS.announcerVoice,
      graphicsQuality:
        parsed.graphicsQuality === 'low' ||
        parsed.graphicsQuality === 'medium' ||
        parsed.graphicsQuality === 'high' ||
        parsed.graphicsQuality === 'custom'
          ? parsed.graphicsQuality
          : DEFAULT_SETTINGS.graphicsQuality,
      resolutionScale:
        typeof parsed.resolutionScale === 'number'
          ? Math.max(50, Math.min(150, parsed.resolutionScale))
          : DEFAULT_SETTINGS.resolutionScale,
      shadowQuality:
        parsed.shadowQuality === 'off' ||
        parsed.shadowQuality === 'low' ||
        parsed.shadowQuality === 'medium' ||
        parsed.shadowQuality === 'high'
          ? parsed.shadowQuality
          : DEFAULT_SETTINGS.shadowQuality,
      bloom:
        parsed.bloom === 'off' || parsed.bloom === 'low' || parsed.bloom === 'high'
          ? parsed.bloom
          : DEFAULT_SETTINGS.bloom,
      motionBlur:
        parsed.motionBlur === 'off' ||
        parsed.motionBlur === 'low' ||
        parsed.motionBlur === 'high'
          ? parsed.motionBlur
          : DEFAULT_SETTINGS.motionBlur,
      antiAliasing:
        typeof parsed.antiAliasing === 'boolean'
          ? parsed.antiAliasing
          : DEFAULT_SETTINGS.antiAliasing,
      crowdDensity:
        parsed.crowdDensity === 'low' ||
        parsed.crowdDensity === 'medium' ||
        parsed.crowdDensity === 'high'
          ? parsed.crowdDensity
          : DEFAULT_SETTINGS.crowdDensity,
      lightingQuality:
        parsed.lightingQuality === 'low' ||
        parsed.lightingQuality === 'medium' ||
        parsed.lightingQuality === 'high'
          ? parsed.lightingQuality
          : DEFAULT_SETTINGS.lightingQuality,
      brightness:
        typeof parsed.brightness === 'number'
          ? Math.max(75, Math.min(135, parsed.brightness))
          : DEFAULT_SETTINGS.brightness,
      cameraMode:
        parsed.cameraMode === 'broadcast' ||
        parsed.cameraMode === 'closeup' ||
        parsed.cameraMode === 'shoulder'
          ? parsed.cameraMode
          : DEFAULT_SETTINGS.cameraMode,
      cameraShake:
        parsed.cameraShake === 'off' ||
        parsed.cameraShake === 'low' ||
        parsed.cameraShake === 'high'
          ? parsed.cameraShake
          : DEFAULT_SETTINGS.cameraShake,
      hitSlowMo:
        typeof parsed.hitSlowMo === 'boolean'
          ? parsed.hitSlowMo
          : DEFAULT_SETTINGS.hitSlowMo,
      gameplayTips:
        typeof parsed.gameplayTips === 'boolean'
          ? parsed.gameplayTips
          : DEFAULT_SETTINGS.gameplayTips,
      simpleControls:
        typeof parsed.simpleControls === 'boolean'
          ? parsed.simpleControls
          : DEFAULT_SETTINGS.simpleControls,
      touchControls: sanitizeTouchControls(parsed.touchControls),
    };
  } catch {
    return adaptiveDefaults;
  }
}

function sanitizeTouchControls(raw: unknown): TouchControlsConfig {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<TouchControlsConfig>;
  const rawSlots = (src.slots && typeof src.slots === 'object' ? src.slots : {}) as Record<
    string,
    { offsetX?: unknown; offsetY?: unknown; scale?: unknown } | undefined
  >;
  const ids: TouchControlId[] = [
    'stick',
    'block',
    'jab',
    'straight',
    'hookHead',
    'dash',
    'hookBody',
    'uppercut',
  ];
  const slots = { ...DEFAULT_TOUCH_CONTROLS.slots };
  for (const id of ids) {
    const item = rawSlots[id];
    const ox = typeof item?.offsetX === 'number' && Number.isFinite(item.offsetX) ? item.offsetX : 0;
    const oy = typeof item?.offsetY === 'number' && Number.isFinite(item.offsetY) ? item.offsetY : 0;
    const sc =
      typeof item?.scale === 'number' && Number.isFinite(item.scale)
        ? Math.max(0.65, Math.min(1.7, item.scale))
        : 1;
    slots[id] = { offsetX: ox, offsetY: oy, scale: sc };
  }
  return {
    globalButtonScale:
      typeof src.globalButtonScale === 'number' && Number.isFinite(src.globalButtonScale)
        ? Math.max(0.7, Math.min(1.5, src.globalButtonScale))
        : DEFAULT_TOUCH_CONTROLS.globalButtonScale,
    globalStickScale:
      typeof src.globalStickScale === 'number' && Number.isFinite(src.globalStickScale)
        ? Math.max(0.7, Math.min(1.5, src.globalStickScale))
        : DEFAULT_TOUCH_CONTROLS.globalStickScale,
    opacity:
      typeof src.opacity === 'number' && Number.isFinite(src.opacity)
        ? Math.max(35, Math.min(100, src.opacity))
        : DEFAULT_TOUCH_CONTROLS.opacity,
    slots,
  };
}

function normalizeTournamentSlot(
  slot: TournamentState['matches'][number]['fighterA'],
): TournamentState['matches'][number]['fighterA'] {
  if (!slot) return slot;
  return {
    ...slot,
    profile: slot.profile
      ? {
          ...slot.profile,
          appearance: {
            ...slot.profile.appearance,
            hairStyle: normalizeHairStyle(slot.profile.appearance.hairStyle),
          },
        }
      : slot.profile,
    opponent: slot.opponent
      ? {
          ...slot.opponent,
          appearance: {
            ...slot.opponent.appearance,
            hairStyle: normalizeHairStyle(slot.opponent.appearance.hairStyle),
          },
        }
      : slot.opponent,
  };
}

function loadSavedTournament(): TournamentState | null {
  try {
    const raw = localStorage.getItem(TOURNAMENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TournamentState;
    if (!parsed || !Array.isArray(parsed.matches) || parsed.matches.length !== 7) return null;
    parsed.matches = parsed.matches.map((m) => ({
      ...m,
      fighterA: normalizeTournamentSlot(m.fighterA),
      fighterB: normalizeTournamentSlot(m.fighterB),
    }));
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<BoxingSceneController | null>(null);

  const [screen, setScreen] = useState<
    | 'splash'
    | 'title'
    | 'freefight_setup'
    | 'freefight'
    | 'career_create'
    | 'career'
    | 'tournament'
    | 'fighting'
  >('splash');
  const [selectedFighter, setSelectedFighter] = useState<FighterProfile>(PLAYABLE_FIGHTERS[0]);
  const [waitingFighter, setWaitingFighter] = useState<FighterProfile>(PLAYABLE_FIGHTERS[0]);
  const [freeRightFighter, setFreeRightFighter] = useState<FighterProfile>(PLAYABLE_FIGHTERS[3]);
  const [freePlayerCorner, setFreePlayerCorner] = useState<'red' | 'blue'>('red');
  const [freeSetupWeightClass, setFreeSetupWeightClass] = useState<WeightClassId>('middleweight');
  const [freeWeightFilter, setFreeWeightFilter] = useState<WeightClassId | 'all'>('middleweight');
  const [selectedArenaId, setSelectedArenaId] = useState<ArenaId>('iron_garden');
  const [freeRounds, setFreeRounds] = useState<number>(3);
  const [previewOpp, setPreviewOpp] = useState<OpponentProfile>(CAREER_LEAGUES[0].opponents[2]);
  const [career, setCareer] = useState<CareerState | null>(() => loadSavedCareer());
  const [tournament, setTournament] = useState<TournamentState | null>(() =>
    loadSavedTournament(),
  );
  const [settings, setSettings] = useState<GameSettings>(() => loadSavedSettings());
  const [hud, setHud] = useState<CombatHudSnapshot>(INITIAL_HUD);
  const [paused, setPaused] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [dismissOrientationPrompt, setDismissOrientationPrompt] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState<string | null>(null);
  const loadingTimersRef = useRef<{ swap?: number; hide?: number }>({});
  const attractFadeRef = useRef<HTMLDivElement | null>(null);

  const [activeFightMeta, setActiveFightMeta] = useState<{
    fightKind: 'free' | 'career' | 'exhibition' | 'tournament';
    playerProfile: FighterProfile;
    playerName: string;
    opponent: OpponentProfile;
    arenaId: ArenaId;
    lastConfig: FightConfig;
  } | null>(null);

  // Persist & apply audio/graphics/gameplay settings
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota issues
    }
    soundEngine.setSongVolume(settings.songVolume / 100);
    soundEngine.setSfxVolume(settings.sfxVolume / 100);
    soundEngine.setCrowdVolume(settings.crowdVolume / 100);
    soundEngine.setMusicDucking(settings.musicDucking);
    soundEngine.setMusicInFight(settings.musicInFight);
    soundEngine.setMuted(settings.muted);
    sceneRef.current?.applyGraphicsSettings({
      graphicsQuality: settings.graphicsQuality,
      resolutionScale: settings.resolutionScale,
      shadowQuality: settings.shadowQuality,
      bloom: settings.bloom,
      motionBlur: settings.motionBlur,
      antiAliasing: settings.antiAliasing,
      crowdDensity: settings.crowdDensity,
      lightingQuality: settings.lightingQuality,
      brightness: settings.brightness,
    });
    sceneRef.current?.setCameraMode(settings.cameraMode);
    sceneRef.current?.setAnnouncerVoice(settings.announcerVoice);
    sceneRef.current?.setGameplaySettings({
      cameraShake: settings.cameraShake,
      hitSlowMo: settings.hitSlowMo,
      simpleControls: settings.simpleControls,
    });
  }, [settings]);

  // Play Career fighter's custom entrance song ONLY during Career walkouts; restore global songTrack afterward
  useEffect(() => {
    const useCareerEntrance =
      screen === 'fighting' &&
      activeFightMeta?.fightKind === 'career' &&
      hud.phase === 'walkout' &&
      Boolean(career?.entranceTrack);
    soundEngine.setSongTrack(
      useCareerEntrance && career?.entranceTrack ? career.entranceTrack : settings.songTrack,
    );
  }, [screen, activeFightMeta?.fightKind, hud.phase, career?.entranceTrack, settings.songTrack]);

  // Ensure the song softens automatically when entering battle and never gets louder in fights
  useEffect(() => {
    soundEngine.setInBattle(screen === 'fighting');
  }, [screen]);

  // Persist career state whenever it changes
  useEffect(() => {
    if (career) {
      try {
        localStorage.setItem(CAREER_STORAGE_KEY, JSON.stringify(career));
      } catch {
        // Ignore quota issues
      }
    }
  }, [career]);

  // Persist tournament state
  useEffect(() => {
    try {
      if (tournament) {
        localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(tournament));
      } else {
        localStorage.removeItem(TOURNAMENT_STORAGE_KEY);
      }
    } catch {
      // Ignore quota issues
    }
  }, [tournament]);

  // Initialize Three.js Scene once inside isolated ref container
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const controller = new BoxingSceneController(
      container,
      PLAYABLE_FIGHTERS[0],
      CAREER_LEAGUES[0].opponents[2],
      (snapshot) => {
        setHud(snapshot);
      },
      () => {
        setContextLost(true);
      },
    );
    controller.applyGraphicsSettings({
      graphicsQuality: settings.graphicsQuality,
      resolutionScale: settings.resolutionScale,
      shadowQuality: settings.shadowQuality,
      bloom: settings.bloom,
      motionBlur: settings.motionBlur,
      antiAliasing: settings.antiAliasing,
      crowdDensity: settings.crowdDensity,
      lightingQuality: settings.lightingQuality,
      brightness: settings.brightness,
    });
    controller.setCameraMode(settings.cameraMode);
    controller.setAnnouncerVoice(settings.announcerVoice);
    controller.setGameplaySettings({
      cameraShake: settings.cameraShake,
      hitSlowMo: settings.hitSlowMo,
      simpleControls: settings.simpleControls,
    });
    controller.setOnWaitingFighterChange((fighter) => {
      setWaitingFighter(fighter);
    });
    controller.setOnAttractFadeChange((alpha) => {
      if (attractFadeRef.current) {
        attractFadeRef.current.style.opacity = String(alpha);
      }
    });
    sceneRef.current = controller;

    // Support ?autostart=1 (direct fight) and ?screen=title&fighter=morales for instant verification
    const params = new URLSearchParams(window.location.search);
    const fighterParam = params.get('fighter');
    const requestedFighter = fighterParam
      ? PLAYABLE_FIGHTERS.find((f) => f.id === fighterParam) ?? PLAYABLE_FIGHTERS[0]
      : PLAYABLE_FIGHTERS[0];
    if (params.get('autostart') === '1') {
      const oppFighter =
        PLAYABLE_FIGHTERS.find((f) => f.id !== requestedFighter.id) ?? PLAYABLE_FIGHTERS[1];
      const opp = fighterToOpponent(oppFighter);
      const config: FightConfig = {
        playerProfile: requestedFighter,
        playerName: requestedFighter.name,
        playerStats: requestedFighter.baseStats,
        playerSharpness: 75,
        playerEnergy: 100,
        opponent: opp,
        rounds: 3,
        roundSeconds: 75,
        hasCareerBelt: false,
        announcerVoice: settings.announcerVoice,
        arenaId: 'iron_garden',
        playerCorner: 'red',
      };
      setSelectedFighter(requestedFighter);
      setActiveFightMeta({
        fightKind: 'free',
        playerProfile: requestedFighter,
        playerName: requestedFighter.name,
        opponent: opp,
        arenaId: 'iron_garden',
        lastConfig: config,
      });
      controller.startFight(config);
      setScreen('fighting');
    } else if (params.get('screen') === 'title') {
      setSelectedFighter(requestedFighter);
      setWaitingFighter(requestedFighter);
      controller.setupWaitingRoom(requestedFighter, Boolean(fighterParam));
      setScreen('title');
    }

    return () => {
      window.clearTimeout(loadingTimersRef.current.swap);
      window.clearTimeout(loadingTimersRef.current.hide);
      controller.setOnWaitingFighterChange(undefined);
      controller.setOnAttractFadeChange(undefined);
      controller.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Detect portrait mobile viewports to offer Landscape Fullscreen lock
  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth && window.innerWidth < 680;
      setIsPortraitMobile(portrait);
      if (!portrait) setDismissOrientationPrompt(false);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  // Esc key to pause/resume during active fight
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && screen === 'fighting' && hud.phase !== 'finished') {
        setPaused((prev) => {
          const next = !prev;
          sceneRef.current?.setPaused(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, hud.phase]);

  const handleUpdateSettings = useCallback((partial: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleToggleMute = useCallback(() => {
    setSettings((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const navigateWithLoading = useCallback(
    (label: string, action: () => void, swapDelayMs = 150, totalMs = 460) => {
      window.clearTimeout(loadingTimersRef.current.swap);
      window.clearTimeout(loadingTimersRef.current.hide);
      setLoadingLabel(label);
      loadingTimersRef.current.swap = window.setTimeout(() => {
        action();
      }, swapDelayMs);
      loadingTimersRef.current.hide = window.setTimeout(() => {
        setLoadingLabel(null);
      }, totalMs);
    },
    [],
  );

  const enterWaitingRoomTitle = useCallback(() => {
    navigateWithLoading('Returning to Main Menu...', () => {
      const lead = PLAYABLE_FIGHTERS[0];
      setWaitingFighter(lead);
      sceneRef.current?.setupWaitingRoom(lead);
      setScreen('title');
    });
  }, [navigateWithLoading]);

  const handleEnterMenu = useCallback(() => {
    navigateWithLoading('Entering Locker Room...', () => {
      const lead = PLAYABLE_FIGHTERS[0];
      setWaitingFighter(lead);
      sceneRef.current?.setupWaitingRoom(lead);
      setScreen('title');
    });
  }, [navigateWithLoading]);

  const handleConfirmMenuAction = useCallback((action: () => void) => {
    if (sceneRef.current) {
      sceneRef.current.triggerWaitingRoomConfirmPunch(action);
    } else {
      action();
    }
  }, []);

  const handleSelectFighter = useCallback(
    (fighter: FighterProfile) => {
      setSelectedFighter(fighter);
      if (screen === 'title') {
        sceneRef.current?.setupWaitingRoom(fighter);
      } else {
        sceneRef.current?.setupShowcase(fighter, previewOpp);
      }
    },
    [previewOpp, screen],
  );

  const handlePreviewOpponent = useCallback(
    (opp: OpponentProfile) => {
      setPreviewOpp(opp);
      if (screen !== 'title') {
        sceneRef.current?.setupShowcase(selectedFighter, opp);
      }
    },
    [selectedFighter, screen],
  );

  useEffect(() => {
    if (screen === 'freefight' || screen === 'freefight_setup') {
      sceneRef.current?.setupFaceOffShowcase(selectedFighter, freeRightFighter, freePlayerCorner);
    }
  }, [screen, selectedFighter, freeRightFighter, freePlayerCorner]);

  const handleSelectFreeWeightClass = useCallback(
    (wc: WeightClassId | 'all') => {
      setFreeWeightFilter(wc);
      if (wc !== 'all') {
        setFreeSetupWeightClass(wc);
        const divisionPool = getFightersByWeightClass(wc);
        if (divisionPool.length >= 2) {
          const leftInClass = divisionPool.some((f) => f.id === selectedFighter.id);
          const rightInClass = divisionPool.some((f) => f.id === freeRightFighter.id);
          if (!leftInClass) {
            setSelectedFighter(divisionPool[0]);
          }
          if (!rightInClass) {
            setFreeRightFighter(divisionPool[Math.min(3, divisionPool.length - 1)]);
          }
        }
      }
    },
    [selectedFighter.id, freeRightFighter.id],
  );

  const handleOpenFreeFight = useCallback(() => {
    navigateWithLoading('Preparing Match Setup...', () => {
      const divisionPool = getFightersByWeightClass(freeSetupWeightClass);
      const nextLeft = divisionPool.some((f) => f.id === selectedFighter.id)
        ? selectedFighter
        : (divisionPool[0] ?? PLAYABLE_FIGHTERS[0]);
      const nextRight = divisionPool.some((f) => f.id === freeRightFighter.id)
        ? freeRightFighter
        : (divisionPool[Math.min(3, divisionPool.length - 1)] ?? PLAYABLE_FIGHTERS[1]);
      setSelectedFighter(nextLeft);
      setFreeRightFighter(nextRight);
      setFreeWeightFilter(freeSetupWeightClass);
      sceneRef.current?.setupFaceOffShowcase(nextLeft, nextRight, freePlayerCorner);
      setScreen('freefight_setup');
    });
  }, [
    navigateWithLoading,
    freeSetupWeightClass,
    selectedFighter,
    freeRightFighter,
    freePlayerCorner,
  ]);

  const handleContinueFromFreeSetup = useCallback(() => {
    navigateWithLoading('Entering Fighter Selection...', () => {
      sceneRef.current?.setupFaceOffShowcase(selectedFighter, freeRightFighter, freePlayerCorner);
      setScreen('freefight');
    });
  }, [navigateWithLoading, selectedFighter, freeRightFighter, freePlayerCorner]);

  const handleSelectFreeLeft = useCallback((fighter: FighterProfile) => {
    setSelectedFighter(fighter);
  }, []);

  const handleSelectFreeRight = useCallback((fighter: FighterProfile) => {
    setFreeRightFighter(fighter);
  }, []);

  const handleSelectFreeCorner = useCallback(
    (nextCorner: 'red' | 'blue') => {
      if (nextCorner !== freePlayerCorner) {
        setSelectedFighter(freeRightFighter);
        setFreeRightFighter(selectedFighter);
        setFreePlayerCorner(nextCorner);
      }
    },
    [freePlayerCorner, selectedFighter, freeRightFighter],
  );

  const handleSelectArena = useCallback((arenaId: ArenaId) => {
    setSelectedArenaId(arenaId);
    sceneRef.current?.setArena(arenaId);
  }, []);

  const handleOpenCareerCreator = useCallback(() => {
    navigateWithLoading('Loading Boxer Creator...', () => {
      setScreen('career_create');
    });
  }, [navigateWithLoading]);

  const handlePreviewCreatorAppearance = useCallback(
    (appearance: BoxerAppearance, stance: 'Orthodox' | 'Southpaw') => {
      sceneRef.current?.setupCreatorShowcase(appearance, stance);
    },
    [],
  );

  const handleCreateCareer = useCallback(
    (data: {
      customName: string;
      customNickname: string;
      stance: 'Orthodox' | 'Southpaw';
      appearance: BoxerAppearance;
      baseStats: BoxerStats;
      entranceTrack: SongTrackMode;
    }) => {
      const fresh = createInitialCareerState({
        fighter: PLAYABLE_FIGHTERS[0],
        customName: data.customName,
        customNickname: data.customNickname,
        customStance: data.stance,
        customAppearance: data.appearance,
        baseStats: data.baseStats,
        entranceTrack: data.entranceTrack,
      });
      const initialized: CareerState = {
        ...fresh,
        social: ensureCareerSocialState(fresh, CAREER_LEAGUES[0].opponents[0], settings.language),
      };
      setCareer(initialized);
      const customProfile = buildCareerFighterProfile(initialized);
      navigateWithLoading('Entering Career Gym...', () => {
        sceneRef.current?.setupWaitingRoom(customProfile, true);
        setScreen('career');
      });
    },
    [navigateWithLoading, settings.language],
  );

  const handleContinueCareer = useCallback(() => {
    if (career) {
      const customProfile = buildCareerFighterProfile(career);
      navigateWithLoading('Entering Career Gym...', () => {
        sceneRef.current?.setupWaitingRoom(customProfile, true);
        setScreen('career');
      });
    }
  }, [career, navigateWithLoading]);

  const launchBout = useCallback(
    (
      fightKind: 'free' | 'career' | 'exhibition' | 'tournament',
      playerProfile: FighterProfile,
      playerName: string,
      playerStats: BoxerStats,
      playerSharpness: number,
      playerEnergy: number,
      opponent: OpponentProfile,
      rounds: number,
      roundSeconds: number,
      hasCareerBelt = false,
      arenaId: ArenaId = selectedArenaId,
      playerCorner: 'red' | 'blue' = 'red',
    ) => {
      const config: FightConfig = {
        playerProfile,
        playerName,
        playerStats,
        playerSharpness,
        playerEnergy,
        opponent,
        rounds,
        roundSeconds,
        hasCareerBelt: fightKind === 'career' && hasCareerBelt,
        announcerVoice: settings.announcerVoice,
        arenaId,
        playerCorner,
      };
      setPaused(false);
      setActiveFightMeta({
        fightKind,
        playerProfile,
        playerName,
        opponent,
        arenaId,
        lastConfig: config,
      });
      navigateWithLoading(
        'Loading Championship Arena...',
        () => {
          sceneRef.current?.startFight(config);
          setScreen('fighting');
        },
        160,
        520,
      );
    },
    [settings.announcerVoice, selectedArenaId, navigateWithLoading],
  );

  const handleStartFreeFight = useCallback(() => {
    const playerFighter = freePlayerCorner === 'red' ? selectedFighter : freeRightFighter;
    const cpuFighter = freePlayerCorner === 'red' ? freeRightFighter : selectedFighter;
    launchBout(
      'free',
      playerFighter,
      playerFighter.name,
      playerFighter.baseStats,
      68,
      100,
      fighterToOpponent(cpuFighter),
      freeRounds,
      75,
      false,
      selectedArenaId,
      freePlayerCorner,
    );
  }, [selectedFighter, freeRightFighter, freePlayerCorner, freeRounds, selectedArenaId, launchBout]);

  const handleStartExhibition = useCallback(
    (opponent: OpponentProfile) => {
      const league = CAREER_LEAGUES[opponent.leagueId] ?? CAREER_LEAGUES[0];
      launchBout(
        'exhibition',
        selectedFighter,
        selectedFighter.name,
        selectedFighter.baseStats,
        70,
        100,
        opponent,
        league.rounds,
        league.roundSeconds,
        false,
        selectedArenaId,
        'red',
      );
    },
    [selectedFighter, selectedArenaId, launchBout],
  );

  const handleStartCareerBout = useCallback(
    (opponent: OpponentProfile) => {
      if (!career) return;
      const profile = buildCareerFighterProfile(career);
      const league = CAREER_LEAGUES[career.leagueIndex] ?? CAREER_LEAGUES[0];
      const effectiveStats = getEffectiveCareerStats(career);
      const careerVenues: ArenaId[] = [
        'old_school_gym',
        'tokyo_korakuen',
        'vegas_grand',
        'iron_garden',
      ];
      const careerArena = careerVenues[career.leagueIndex] ?? 'iron_garden';
      launchBout(
        'career',
        profile,
        career.customName,
        effectiveStats,
        career.sharpness,
        career.energy,
        opponent,
        league.rounds,
        league.roundSeconds,
        career.beltsWon.length > 0,
        careerArena,
        'red',
      );
    },
    [career, launchBout],
  );

  const handleCreateTournament = useCallback(
    (tierId: 'club' | 'continental' | 'world') => {
      const bracket = createTournamentBracket(selectedFighter, tierId);
      setTournament(bracket);
    },
    [selectedFighter],
  );

  const handleStartTournamentBout = useCallback(
    (opponent: OpponentProfile) => {
      if (!tournament) return;
      const fighterIdRaw = tournament.playerFighterId.replace(/^player_/, '');
      const profile =
        PLAYABLE_FIGHTERS.find((f) => f.id === fighterIdRaw) ?? selectedFighter;
      const tournamentArena: ArenaId =
        tournament.tierId === 'club'
          ? 'old_school_gym'
          : tournament.tierId === 'continental'
            ? 'mexico_plaza_open'
            : 'vegas_grand';
      launchBout(
        'tournament',
        profile,
        profile.name,
        profile.baseStats,
        72,
        100,
        opponent,
        tournament.roundsPerBout,
        tournament.roundSeconds,
        false,
        tournamentArena,
        'red',
      );
    },
    [tournament, selectedFighter, launchBout],
  );

  const handleRunTraining = useCallback((drill: TrainingDrill) => {
    setCareer((prev) => {
      if (!prev) return prev;
      const coachMult = getTrainingBonusMultiplier(prev);
      const recoveryBonus = getEnergyRecoveryBonus(prev);
      const nextStats: BoxerStats = { ...prev.stats };

      for (const [key, gain] of Object.entries(drill.statGains)) {
        const k = key as keyof BoxerStats;
        const delta = Math.max(1, Math.round((gain ?? 0) * coachMult));
        nextStats[k] = Math.min(100, nextStats[k] + delta);
      }

      const energyDelta =
        drill.energyCost < 0 ? -(Math.abs(drill.energyCost) + recoveryBonus) : drill.energyCost;
      const nextEnergy = Math.max(0, Math.min(100, prev.energy - energyDelta));
      const nextSharpness = Math.max(25, Math.min(100, prev.sharpness + drill.sharpnessGain));

      return {
        ...prev,
        week: prev.week + 1,
        money: Math.max(0, prev.money - drill.moneyCost),
        energy: nextEnergy,
        sharpness: nextSharpness,
        stats: nextStats,
      };
    });
  }, []);

  const handleCompleteBagDrill = useCallback((result: BagDrillResult) => {
    setCareer((prev) => {
      if (!prev) return prev;
      const nextStats: BoxerStats = { ...prev.stats };
      for (const [key, gain] of Object.entries(result.statGains)) {
        const k = key as keyof BoxerStats;
        nextStats[k] = Math.min(99, nextStats[k] + (gain ?? 0));
      }
      return {
        ...prev,
        week: prev.week + 1,
        energy: Math.max(0, prev.energy - result.energyCost),
        sharpness: Math.min(100, prev.sharpness + result.sharpnessGain),
        stats: nextStats,
      };
    });
  }, []);

  const handleUpdateEntranceTrack = useCallback((track: SongTrackMode) => {
    setCareer((prev) => (prev ? { ...prev, entranceTrack: track } : prev));
  }, []);

  const handleBuyUpgrade = useCallback((item: UpgradeItem) => {
    setCareer((prev) => {
      if (!prev || prev.money < item.cost) return prev;
      return {
        ...prev,
        money: prev.money - item.cost,
        ownedUpgrades: {
          ...prev.ownedUpgrades,
          [item.category]: item.tier,
        },
      };
    });
  }, []);

  const handleExitFight = useCallback(() => {
    setPaused(false);
    sceneRef.current?.setPaused(false);

    if (activeFightMeta?.fightKind === 'career' && career) {
      if (hud.phase === 'finished' && hud.winner) {
        const opp = activeFightMeta.opponent;
        const league = CAREER_LEAGUES[career.leagueIndex] ?? CAREER_LEAGUES[0];
        const won = hud.winner === 'player';
        const isKo = hud.winMethod === 'KO' || hud.winMethod === 'TKO';
        const hypeBonusPct = getSocialPurseBonusPct(career.social?.hype ?? 0);
        const basePurseEarned =
          opp.purse + (won ? opp.winBonus : 0) + (won && isKo ? opp.koBonus : 0);
        const purseEarned = Math.round(basePurseEarned * (1 + hypeBonusPct / 100));

        setCareer((prev) => {
          if (!prev) return prev;
          let nextLeagueIdx = prev.leagueIndex;
          let nextOppIdx = prev.opponentIndexInLeague;
          const nextBelts = [...prev.beltsWon];
          let nextHall = prev.isHallOfFame;

          if (won && !prev.isHallOfFame) {
            if (prev.opponentIndexInLeague < 2) {
              nextOppIdx = prev.opponentIndexInLeague + 1;
            } else {
              if (!nextBelts.includes(league.beltName)) {
                nextBelts.push(league.beltName);
              }
              if (prev.leagueIndex < CAREER_LEAGUES.length - 1) {
                nextLeagueIdx = prev.leagueIndex + 1;
                nextOppIdx = 0;
              } else {
                nextHall = true;
              }
            }
          }

          return {
            ...prev,
            week: prev.week + 1,
            money: prev.money + purseEarned,
            energy: Math.max(15, prev.energy - 18),
            sharpness: Math.min(100, prev.sharpness + 4),
            wins: prev.wins + (won ? 1 : 0),
            losses: prev.losses + (won ? 0 : 1),
            kos: prev.kos + (won && isKo ? 1 : 0),
            leagueIndex: nextLeagueIdx,
            opponentIndexInLeague: nextOppIdx,
            beltsWon: nextBelts,
            isHallOfFame: nextHall,
            social: appendPostFightSocialPosts(
              prev,
              opp,
              won,
              hud.winMethod ?? 'UD',
              hud.round,
              settings.language,
            ),
            history: [
              {
                id: `${prev.week}-${opp.id}-${Date.now()}`,
                week: prev.week,
                opponentName: opp.name,
                opponentNickname: opp.nickname,
                leagueName: league.name,
                result: won ? 'WIN' : 'LOSS',
                method: hud.winMethod ?? 'UD',
                round: hud.round,
                purseEarned,
              },
              ...prev.history,
            ],
          };
        });
      }

      const profile = buildCareerFighterProfile(career);
      navigateWithLoading('Returning to Career Hub...', () => {
        sceneRef.current?.setupWaitingRoom(profile, true);
        setScreen('career');
      });
    } else if (activeFightMeta?.fightKind === 'tournament' && tournament) {
      if (hud.phase === 'finished' && hud.winner) {
        const won = hud.winner === 'player';
        setTournament((prev) =>
          prev
            ? advanceTournamentAfterPlayerBout(prev, won, hud.winMethod ?? 'UD')
            : prev,
        );
      }
      navigateWithLoading('Returning to Bracket...', () => {
        sceneRef.current?.setupShowcase(selectedFighter, activeFightMeta.opponent);
        setScreen('tournament');
      });
    } else if (activeFightMeta?.fightKind === 'free') {
      navigateWithLoading('Returning to Face-Off...', () => {
        sceneRef.current?.setupFaceOffShowcase(selectedFighter, freeRightFighter, freePlayerCorner);
        setScreen('freefight');
      });
    } else {
      enterWaitingRoomTitle();
    }
  }, [
    activeFightMeta,
    career,
    tournament,
    hud.phase,
    hud.winner,
    hud.winMethod,
    hud.round,
    selectedFighter,
    freeRightFighter,
    freePlayerCorner,
    settings.language,
    enterWaitingRoomTitle,
    navigateWithLoading,
  ]);

  const handleSocialAction = useCallback(
    (action: 'training' | 'callout' | 'fans', nextOpp: OpponentProfile) => {
      setCareer((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          social: createSocialPostAction(prev, action, nextOpp, settings.language),
        };
      });
    },
    [settings.language],
  );

  const handleLikeSocialPost = useCallback(
    (postId: string, nextOpp: OpponentProfile) => {
      setCareer((prev) => {
        if (!prev) return prev;
        const currentSocial = ensureCareerSocialState(prev, nextOpp, settings.language);
        return {
          ...prev,
          social: likeSocialPost(currentSocial, postId),
        };
      });
    },
    [settings.language],
  );

  const handleReplySocialPost = useCallback(
    (postId: string, nextOpp: OpponentProfile) => {
      setCareer((prev) => {
        if (!prev) return prev;
        const currentSocial = ensureCareerSocialState(prev, nextOpp, settings.language);
        return {
          ...prev,
          social: replySocialPost(currentSocial, postId, prev.customName, settings.language),
        };
      });
    },
    [settings.language],
  );

  const handleRematch = useCallback(() => {
    if (!activeFightMeta) return;
    setPaused(false);
    navigateWithLoading(
      'Resetting Championship Ring...',
      () => {
        sceneRef.current?.startFight(activeFightMeta.lastConfig);
      },
      150,
      460,
    );
  }, [activeFightMeta, navigateWithLoading]);

  const handleTogglePause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      sceneRef.current?.setPaused(next);
      return next;
    });
  }, []);

  const handleAnalogChange = useCallback((x: number, y: number) => {
    sceneRef.current?.setAnalogInput(x, y);
  }, []);

  const handleAttack = useCallback((type: AttackType, targetOverride?: AttackTarget) => {
    sceneRef.current?.triggerAttack(type, targetOverride);
  }, []);

  const handleDodge = useCallback(() => {
    sceneRef.current?.triggerDodge();
  }, []);

  const handleGuardChange = useCallback((active: boolean) => {
    sceneRef.current?.setGuarding(active);
  }, []);

  const handleSkipArenaIntro = useCallback(() => {
    sceneRef.current?.skipArenaIntro();
  }, []);

  const handleSkipTaleOfTheTape = useCallback(() => {
    sceneRef.current?.skipTaleOfTheTape();
  }, []);

  const handleSkipHighlight = useCallback(() => {
    sceneRef.current?.skipHighlight();
  }, []);

  const handleSkipWalkout = useCallback(() => {
    sceneRef.current?.skipWalkout();
  }, []);

  const handleSkipCelebration = useCallback(() => {
    sceneRef.current?.skipCelebration();
  }, []);

  const handleToggleBodyTarget = useCallback(() => {
    sceneRef.current?.toggleBodyShotsMode();
  }, []);

  const handleClinch = useCallback(() => {
    sceneRef.current?.triggerClinch();
  }, []);

  const handleCornerFocus = useCallback((focus: 'stamina' | 'guard' | 'damage') => {
    sceneRef.current?.applyCornerFocus(focus);
  }, []);

  const handleSkipBetweenRounds = useCallback(() => {
    sceneRef.current?.skipBetweenRounds();
  }, []);

  const handleFaceOffParallax = useCallback((nx: number, ny: number) => {
    sceneRef.current?.setFaceOffParallax(nx, ny);
  }, []);

  return (
    <div data-state={screen} className="relative w-screen h-screen overflow-hidden bg-[#090b10]">
      {/* Isolated WebGL Canvas Container */}
      <div ref={canvasMountRef} className="fixed inset-0 z-0" />

      {contextLost && (
        <div className="fixed inset-0 z-50 bg-[#090b10] flex flex-col items-center justify-center p-6 text-center">
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            3D Graphics Context Suspended
          </h1>
          <p className="text-sm text-slate-400 mb-4 max-w-md">
            Your browser temporarily released WebGL graphics memory. Reload the page to re-enter the ring.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-display font-bold text-base cursor-pointer"
          >
            Reload Arena
          </button>
        </div>
      )}

      {screen === 'splash' && (
        <>
          <div
            ref={attractFadeRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[15] bg-[#020205]"
            style={{ opacity: 0 }}
          />
          <StartScreen
            language={settings.language}
            muted={settings.muted}
            onToggleMute={handleToggleMute}
            onEnterMenu={handleEnterMenu}
            blockInput={(isPortraitMobile && !dismissOrientationPrompt) || Boolean(loadingLabel)}
          />
        </>
      )}

      {screen === 'title' && (
        <TitleScreen
          selectedFighter={selectedFighter}
          waitingFighterName={waitingFighter.name}
          onSelectFighter={handleSelectFighter}
          onPreviewOpponent={handlePreviewOpponent}
          savedCareer={career}
          savedTournament={tournament}
          selectedArenaId={selectedArenaId}
          onSelectArena={handleSelectArena}
          onConfirmMenuAction={handleConfirmMenuAction}
          onOpenFreeFight={handleOpenFreeFight}
          onOpenCareerCreator={handleOpenCareerCreator}
          onContinueCareer={handleContinueCareer}
          onStartExhibition={handleStartExhibition}
          onOpenTournament={() => {
            navigateWithLoading('Loading Tournament Bracket...', () => {
              setScreen('tournament');
            });
          }}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
        />
      )}

      {screen === 'freefight_setup' && (
        <FreeFightSetup
          playerCorner={freePlayerCorner}
          selectedArenaId={selectedArenaId}
          selectedWeightClass={freeSetupWeightClass}
          rounds={freeRounds}
          onSelectCorner={handleSelectFreeCorner}
          onSelectArena={handleSelectArena}
          onSelectWeightClass={handleSelectFreeWeightClass}
          onChangeRounds={setFreeRounds}
          onContinue={handleContinueFromFreeSetup}
          onBack={enterWaitingRoomTitle}
        />
      )}

      {screen === 'freefight' && (
        <FreeFightSelect
          leftFighter={selectedFighter}
          rightFighter={freeRightFighter}
          playerCorner={freePlayerCorner}
          selectedArenaId={selectedArenaId}
          weightClass={freeWeightFilter}
          rounds={freeRounds}
          onSelectLeft={handleSelectFreeLeft}
          onSelectRight={handleSelectFreeRight}
          onChangeWeightClass={handleSelectFreeWeightClass}
          onChangeRounds={setFreeRounds}
          onSelectCorner={handleSelectFreeCorner}
          onSelectArena={handleSelectArena}
          onParallaxChange={handleFaceOffParallax}
          onStartFight={handleStartFreeFight}
          onBackToSetup={() => setScreen('freefight_setup')}
          onBack={enterWaitingRoomTitle}
        />
      )}

      {screen === 'career_create' && (
        <CareerCreator
          onPreviewAppearance={handlePreviewCreatorAppearance}
          onCreateCareer={handleCreateCareer}
          onBack={enterWaitingRoomTitle}
        />
      )}

      {screen === 'career' && career && (
        <CareerHub
          career={career}
          language={settings.language}
          muted={settings.muted}
          onToggleMute={handleToggleMute}
          onRunTraining={handleRunTraining}
          onCompleteBagDrill={handleCompleteBagDrill}
          onUpdateEntranceTrack={handleUpdateEntranceTrack}
          onBuyUpgrade={handleBuyUpgrade}
          onSocialAction={handleSocialAction}
          onLikeSocialPost={handleLikeSocialPost}
          onReplySocialPost={handleReplySocialPost}
          onStartNextBout={handleStartCareerBout}
          onExitToTitle={enterWaitingRoomTitle}
        />
      )}

      {screen === 'tournament' && (
        <TournamentHub
          tournament={tournament}
          selectedFighter={selectedFighter}
          onSelectFighter={handleSelectFighter}
          onCreateTournament={handleCreateTournament}
          onResetTournament={() => setTournament(null)}
          onFightMatch={handleStartTournamentBout}
          onBackToMenu={enterWaitingRoomTitle}
        />
      )}

      {screen === 'fighting' && activeFightMeta && (() => {
        const arena = getArenaInfo(activeFightMeta.arenaId);
        const uiText = getUiText(settings.language);
        const isBlueCorner = (activeFightMeta.lastConfig.playerCorner ?? 'red') === 'blue';
        const playerTape = getFighterTapeMeta(
          activeFightMeta.playerProfile,
          activeFightMeta.fightKind === 'career' ? career : null,
        );
        const oppTape = getFighterTapeMeta(activeFightMeta.opponent);
        const playerCornerInfo: TaleOfTheTapeCorner = {
          name: activeFightMeta.playerName,
          origin: playerTape.origin,
          record: playerTape.record,
          age: playerTape.age,
          heightDisplay: activeFightMeta.playerProfile.heightDisplay,
          weightDisplay: activeFightMeta.playerProfile.weightDisplay,
          reachDisplay: activeFightMeta.playerProfile.reachDisplay,
        };
        const oppCornerInfo: TaleOfTheTapeCorner = {
          name: activeFightMeta.opponent.name,
          origin: oppTape.origin,
          record: oppTape.record,
          age: oppTape.age,
          heightDisplay: activeFightMeta.opponent.heightDisplay,
          weightDisplay: activeFightMeta.opponent.weightDisplay,
          reachDisplay: activeFightMeta.opponent.reachDisplay,
        };
        const isTitleBout =
          activeFightMeta.fightKind === 'career'
            ? activeFightMeta.opponent.rankInLeague === 1
            : activeFightMeta.fightKind === 'exhibition' &&
              activeFightMeta.opponent.rankInLeague === 1;
        const divisionInfo = getWeightClassInfo(activeFightMeta.playerProfile.weightClass);
        const tapeData: TaleOfTheTapeData = {
          divisionTitle: divisionInfo.name.toUpperCase(),
          isTitleBout,
          boutSubtitle: isTitleBout ? uiText.hud.championship : uiText.hud.bout,
          arenaName: arena.name,
          arenaLocation: arena.location,
          arenaCategory: arena.category,
          left: isBlueCorner ? oppCornerInfo : playerCornerInfo,
          right: isBlueCorner ? playerCornerInfo : oppCornerInfo,
        };
        const hypeMult =
          activeFightMeta.fightKind === 'career' && career
            ? 1 + getSocialPurseBonusPct(career.social?.hype ?? 0) / 100
            : 1;

        return (
          <FightHUD
            hud={hud}
            playerName={activeFightMeta.playerName}
            opponentName={activeFightMeta.opponent.name}
            opponentNickname={activeFightMeta.opponent.nickname}
            playerCorner={activeFightMeta.lastConfig.playerCorner ?? 'red'}
            isCareerFight={activeFightMeta.fightKind === 'career'}
            isTournamentFight={activeFightMeta.fightKind === 'tournament'}
            purseInfo={
              activeFightMeta.fightKind === 'career'
                ? {
                    purse: Math.round(activeFightMeta.opponent.purse * hypeMult),
                    winBonus: Math.round(activeFightMeta.opponent.winBonus * hypeMult),
                    koBonus: Math.round(activeFightMeta.opponent.koBonus * hypeMult),
                  }
                : undefined
            }
            tapeData={tapeData}
            paused={paused}
            muted={settings.muted}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onToggleMute={handleToggleMute}
            onTogglePause={handleTogglePause}
            onAnalogChange={handleAnalogChange}
            onAttack={handleAttack}
            onToggleBodyTarget={handleToggleBodyTarget}
            onClinch={handleClinch}
            onCornerFocus={handleCornerFocus}
            onSkipBetweenRounds={handleSkipBetweenRounds}
            onDodge={handleDodge}
            onGuardChange={handleGuardChange}
            onSkipArenaIntro={handleSkipArenaIntro}
            onSkipTaleOfTheTape={handleSkipTaleOfTheTape}
            onSkipHighlight={handleSkipHighlight}
            onSkipWalkout={handleSkipWalkout}
            onSkipCelebration={handleSkipCelebration}
            onFinishExit={handleExitFight}
            onRematch={handleRematch}
          />
        );
      })()}

      {isPortraitMobile && !dismissOrientationPrompt && (
        <div className="fixed inset-0 z-40 bg-[#090b10]/95 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-10 rounded-lg border-2 border-amber-400 flex items-center justify-center mb-4">
            <span className="font-display font-bold text-xs text-amber-300">16:9</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-white tracking-wide mb-2">
            Switch to Landscape Mode
          </h2>
          <p className="text-xs text-slate-300 max-w-xs mb-6 leading-relaxed">
            Iron Ring Boxing is built for wide landscape combat so your analog stick, punch cluster, and broadcast camera have full room.
          </p>
          <div className="flex flex-col gap-2.5 w-full max-w-xs">
            <button
              type="button"
              onClick={async () => {
                try {
                  if (document.documentElement.requestFullscreen) {
                    await document.documentElement.requestFullscreen();
                  }
                  const orient = window.screen?.orientation as unknown as {
                    lock?: (mode: string) => Promise<void>;
                  };
                  if (orient?.lock) {
                    await orient.lock('landscape');
                  }
                } catch {
                  // Ignore if browser blocks orientation lock outside PWA/fullscreen
                }
                setDismissOrientationPrompt(true);
              }}
              className="w-full py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-extrabold text-lg cursor-pointer"
            >
              Enter Landscape Fullscreen
            </button>
            <button
              type="button"
              onClick={() => setDismissOrientationPrompt(true)}
              className="w-full py-2.5 px-4 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium cursor-pointer"
            >
              Continue Anyway
            </button>
          </div>
        </div>
      )}

      <MenuLoadingOverlay visible={Boolean(loadingLabel)} label={loadingLabel} />
      <OfflineIndicator />
    </div>
  );
}
