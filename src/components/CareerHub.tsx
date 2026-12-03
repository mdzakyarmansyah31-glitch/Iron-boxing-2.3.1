import React, { useState } from 'react';
import {
  BadgeCheck,
  ArrowLeft,
  Award,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flame,
  Heart,
  History,
  Megaphone,
  MessageCircle,
  Music,
  ShoppingBag,
  Star,
  Swords,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  buildCareerFighterProfile,
  CAREER_LEAGUES,
  getEffectiveCareerStats,
  getEnergyRecoveryBonus,
  getTrainingBonusMultiplier,
  TRAINING_DRILLS,
  UPGRADE_ITEMS,
} from '../data/fighters';
import {
  ensureCareerSocialState,
  formatFollowers,
  getSocialPurseBonusPct,
} from '../data/careerSocial';
import {
  AppLanguage,
  BoxerStats,
  CareerState,
  OpponentProfile,
  SongTrackMode,
  TrainingDrill,
  UpgradeCategory,
  UpgradeItem,
} from '../types/game';
import { getUiText } from '../i18n/translations';
import { soundEngine } from '../engine/audio';
import { BagDrillResult, GymBagMiniGame } from './GymBagMiniGame';

interface CareerHubProps {
  career: CareerState;
  language?: AppLanguage;
  muted: boolean;
  onToggleMute: () => void;
  onRunTraining: (drill: TrainingDrill) => void;
  onCompleteBagDrill: (result: BagDrillResult) => void;
  onUpdateEntranceTrack: (track: SongTrackMode) => void;
  onBuyUpgrade: (item: UpgradeItem) => void;
  onSocialAction: (action: 'training' | 'callout' | 'fans', nextOpp: OpponentProfile) => void;
  onLikeSocialPost: (postId: string, nextOpp: OpponentProfile) => void;
  onReplySocialPost: (postId: string, nextOpp: OpponentProfile) => void;
  onStartNextBout: (opponent: OpponentProfile) => void;
  onExitToTitle: () => void;
}

const ENTRANCE_TRACK_OPTIONS: { id: SongTrackMode; label: string }[] = [
  { id: 'sucker_for_pain', label: 'Sucker for Pain' },
  { id: 'body_pata_pata', label: 'Body Pata Pata' },
  { id: 'vendetta_rap', label: 'Vendetta Rap' },
  { id: 'big_youth', label: 'Big Youth (feat. El-P)' },
  { id: 'number_one_candidate', label: 'Number One Candidate' },
  { id: 'auto', label: 'Auto Mix' },
  { id: 'track1', label: 'Rap 1 · Cypher' },
  { id: 'track2', label: 'Rap 2 · Trap' },
];

type CareerTab = 'home' | 'training' | 'social' | 'shop' | 'history';

const STAT_KEYS: { key: keyof BoxerStats; label: string }[] = [
  { key: 'power', label: 'Power' },
  { key: 'speed', label: 'Speed' },
  { key: 'defense', label: 'Defense' },
  { key: 'footwork', label: 'Footwork' },
  { key: 'stamina', label: 'Stamina' },
  { key: 'chin', label: 'Chin' },
];

const UPGRADE_CATEGORIES: { key: UpgradeCategory; label: string }[] = [
  { key: 'gloves', label: 'Fight Gloves' },
  { key: 'boots', label: 'Ring Footwear' },
  { key: 'coach', label: 'Corner Team' },
  { key: 'conditioning', label: 'Conditioning Lab' },
];

function computeHalfStars(overall: number): number {
  const raw = 2.5 + ((overall - 45) / 50) * 2.5;
  return Math.max(2.5, Math.min(5, Math.round(raw * 2) / 2));
}

export const CareerHub: React.FC<CareerHubProps> = ({
  career,
  language = 'en',
  muted,
  onToggleMute,
  onRunTraining,
  onCompleteBagDrill,
  onUpdateEntranceTrack,
  onBuyUpgrade,
  onSocialAction,
  onLikeSocialPost,
  onReplySocialPost,
  onStartNextBout,
  onExitToTitle,
}) => {
  const [activeTab, setActiveTab] = useState<CareerTab>('home');
  const [campMessage, setCampMessage] = useState<string | null>(null);
  const [bagCampOpen, setBagCampOpen] = useState(false);
  const [modalView, setModalView] = useState<'stats' | 'league' | 'music' | null>(null);

  const t = getUiText(language);
  const tabList: { id: CareerTab; label: string }[] = [
    { id: 'home', label: t.career.tabs.home },
    { id: 'training', label: t.career.tabs.training },
    { id: 'social', label: t.career.tabs.social },
    { id: 'shop', label: t.career.tabs.shop },
    { id: 'history', label: t.career.tabs.history },
  ];

  const baseProfile = buildCareerFighterProfile(career);
  const currentLeague = CAREER_LEAGUES[career.leagueIndex] ?? CAREER_LEAGUES[0];
  const nextOpponent =
    currentLeague.opponents[career.opponentIndexInLeague] ?? currentLeague.opponents[0];
  const socialState = ensureCareerSocialState(career, nextOpponent, language);
  const purseBonusPct = getSocialPurseBonusPct(socialState.hype);
  const postedThisWeek = socialState.lastPostedWeek >= career.week;
  const effectiveStats = getEffectiveCareerStats(career);
  const overallRating = Math.round(
    (effectiveStats.power +
      effectiveStats.speed +
      effectiveStats.defense +
      effectiveStats.footwork +
      effectiveStats.stamina +
      effectiveStats.chin) /
      6,
  );
  const oppOverall = Math.round(
    (nextOpponent.baseStats.power +
      nextOpponent.baseStats.speed +
      nextOpponent.baseStats.defense +
      nextOpponent.baseStats.footwork +
      nextOpponent.baseStats.stamina +
      nextOpponent.baseStats.chin) /
      6,
  );

  const coachMult = getTrainingBonusMultiplier(career);
  const recoveryBonus = getEnergyRecoveryBonus(career);
  const fighterStars = computeHalfStars(overallRating);
  const activeTrackLabel =
    ENTRANCE_TRACK_OPTIONS.find(
      (tr) => tr.id === (career.entranceTrack ?? 'sucker_for_pain'),
    )?.label ?? 'Sucker for Pain';

  const cycleTab = (dir: -1 | 1) => {
    soundEngine.playUiClick();
    const idx = tabList.findIndex((tb) => tb.id === activeTab);
    const next = tabList[(idx + dir + tabList.length) % tabList.length];
    setActiveTab(next.id);
  };

  const handleDrillClick = (drill: TrainingDrill) => {
    if (drill.energyCost > 0 && career.energy < drill.energyCost) {
      setCampMessage('Energy rendah. Jalankan Active Rest & Recovery dulu.');
      return;
    }
    if (drill.moneyCost > career.money) {
      setCampMessage(`Dana tidak cukup ($${drill.moneyCost} dibutuhkan).`);
      return;
    }
    soundEngine.playUiClick();
    onRunTraining(drill);
    if (drill.id === 'rest') {
      setCampMessage(`Week ${career.week + 1}: Pemulihan selesai, energy kembali terisi.`);
    } else {
      setCampMessage(`Week ${career.week + 1}: Sesi ${drill.name} selesai.`);
    }
  };

  const handleBuyClick = (item: UpgradeItem) => {
    if (career.money < item.cost) {
      setCampMessage(`Butuh $${(item.cost - career.money).toLocaleString()} lagi untuk ${item.name}.`);
      return;
    }
    soundEngine.playUiClick();
    onBuyUpgrade(item);
    setCampMessage(`${item.name} terpasang! Atribut petinju meningkat permanen.`);
  };

  const nameParts = (career.customName || baseProfile.name).trim().split(/\s+/);
  const firstName = nameParts.length > 1 ? nameParts[0].toUpperCase() : '';
  const lastName =
    nameParts.length > 1
      ? nameParts.slice(1).join(' ').toUpperCase()
      : (nameParts[0] ?? 'BOXER').toUpperCase();

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(90deg, rgba(6,8,14,0.92) 0%, rgba(7,10,18,0.78) 48%, rgba(7,10,18,0.16) 66%, transparent 86%)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* TOP BAR: Left Console Nav Tabs + Right Floating Telemetry Bar */}
      <header className="shrink-0 px-3 sm:px-6 pt-2 sm:pt-3.5 pb-1.5 flex items-center justify-between gap-3">
        {/* Left Navigation Strip ([LB] [RB] HOME TRAINING CAMP ...) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => cycleTab(-1)}
            title="Previous Tab"
            className="px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-slate-950 font-black text-[9px] sm:text-[10px] tracking-wider cursor-pointer shrink-0 flex items-center"
          >
            <ChevronLeft className="w-2.5 h-2.5" />
            <span>LB</span>
          </button>
          <button
            type="button"
            onClick={() => cycleTab(1)}
            title="Next Tab"
            className="px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-slate-950 font-black text-[9px] sm:text-[10px] tracking-wider cursor-pointer shrink-0 flex items-center"
          >
            <span>RB</span>
            <ChevronRight className="w-2.5 h-2.5" />
          </button>

          <nav className="flex items-center gap-3 sm:gap-5 ml-1">
            {tabList.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setActiveTab(tab.id);
                  }}
                  className={`font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-white border-b-2 border-red-500'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Telemetry Status Strip (Floating cleanly above the 3D Boxer) */}
        <div className="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3.5 py-1 rounded-xs bg-[#090c14]/90 border border-white/15 shrink-0 font-mono-tabular text-[10px] sm:text-xs">
          <div className="flex items-center gap-1 text-slate-200" title="Career Week">
            <span className="text-slate-400 font-sans text-[9px] uppercase">WK</span>
            <span className="font-bold">{career.week}</span>
          </div>
          <span className="text-white/15">|</span>
          <div className="flex items-center gap-1 text-amber-300" title="Money">
            <span className="font-bold">${career.money.toLocaleString()}</span>
          </div>
          <span className="text-white/15 hidden sm:inline">|</span>
          <div
            className={`hidden sm:flex items-center gap-1 ${
              career.energy < 35 ? 'text-red-400' : 'text-sky-300'
            }`}
            title="Camp Energy"
          >
            <span className="text-slate-400 font-sans text-[9px] uppercase">NRG</span>
            <span className="font-bold">{career.energy}%</span>
          </div>
          <span className="text-white/15 hidden md:inline">|</span>
          <div className="hidden md:flex items-center gap-1 text-emerald-300" title="Sharpness">
            <span className="text-slate-400 font-sans text-[9px] uppercase">SHP</span>
            <span className="font-bold">{career.sharpness}%</span>
          </div>
          <span className="text-white/15">|</span>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* MAIN SPLIT BODY: LEFT BENTO TILES (7 cols) | RIGHT LIVE 3D BOXER IN GYM (5 cols) */}
      <main className="flex-1 min-h-0 px-3 sm:px-6 py-1 sm:py-2 flex">
        <div className="w-full max-w-[1400px] mx-auto grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 h-full">
          {/* LEFT COLUMN: BENTO CAREER GRID / ACTIVE TAB */}
          <div className="sm:col-span-7 h-full overflow-y-auto career-scroll pr-1 flex flex-col justify-between gap-2.5">
            {campMessage && (
              <div className="px-3 py-1.5 rounded bg-amber-500/15 border border-amber-400/40 text-[11px] text-amber-200 font-medium shrink-0">
                {campMessage}
              </div>
            )}

            {career.isHallOfFame && activeTab === 'home' && (
              <div className="px-3 py-2 rounded bg-amber-500/18 border border-amber-400/50 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 text-amber-300 font-display font-bold text-sm uppercase">
                  <Award className="w-4 h-4 shrink-0" />
                  <span>Undisputed World Champion · Hall of Fame</span>
                </div>
                <span className="text-[10px] font-mono-tabular text-amber-200">
                  {career.beltsWon.length}/4 Belts
                </span>
              </div>
            )}

            {/* ── TAB 1: HOME (UFC 5 2-COLUMN BENTO DASHBOARD) ── */}
            {activeTab === 'home' && (
              <div className="space-y-2 sm:space-y-2.5">
                {/* ROW 1: FIGHT INFO (RED HERO CARD) + CONTRACT BONUSES */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                  {/* FIGHT INFO RED CARD */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onStartNextBout(nextOpponent);
                    }}
                    className="relative group text-left rounded-xs p-3 sm:p-4 border border-red-400/70 bg-gradient-to-br from-[#dc2626] via-[#991b1b] to-[#320810] hover:brightness-110 transition-all cursor-pointer overflow-hidden min-h-[118px] sm:min-h-[146px] flex flex-col justify-between shadow-[0_10px_28px_rgba(220,38,38,0.28)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-display font-black italic text-xl sm:text-3xl text-white leading-[0.88] tracking-tight uppercase">
                          FIGHT
                          <br />
                          INFO
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-xs bg-black/45 border border-white/25 text-[9px] sm:text-[10px] font-display font-extrabold text-white tracking-wider uppercase">
                        {currentLeague.rounds} ROUNDS
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-0.5">
                      <div className="text-[10px] sm:text-xs font-extrabold text-white tracking-wide uppercase truncate">
                        VS: {nextOpponent.name} · OVR {oppOverall}
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-200">
                        <span>
                          {nextOpponent.rankInLeague === 1
                            ? `TITLE: ${currentLeague.beltName}`
                            : `RANK #${nextOpponent.rankInLeague} CONTENDER`}
                        </span>
                        <span className="inline-flex items-center gap-1 text-white">
                          <Swords className="w-3 h-3" />
                          FIGHT
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* CONTRACT BONUSES CARD */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setModalView('league');
                    }}
                    className="relative text-left rounded-xs p-3 sm:p-4 border border-white/14 bg-[#0d121d]/92 hover:border-white/35 transition-colors cursor-pointer min-h-[118px] sm:min-h-[146px] flex flex-col justify-between"
                  >
                    <div>
                      <div className="font-display font-black text-base sm:text-xl text-white leading-[0.95] tracking-wide uppercase">
                        CONTRACT
                        <br />
                        BONUSES
                      </div>
                      <div className="mt-2 text-[10px] sm:text-xs text-slate-300 space-y-0.5 font-mono-tabular">
                        <div>Show Purse: ${nextOpponent.purse.toLocaleString()}</div>
                        <div className="text-emerald-400">
                          Win: +${nextOpponent.winBonus.toLocaleString()} · KO: +$
                          {nextOpponent.koBonus.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10">
                      <div className="flex items-center justify-between text-[10px] text-slate-300 font-semibold">
                        <span className="truncate">{currentLeague.name}</span>
                        <span className="font-mono-tabular text-amber-300 shrink-0">
                          Bout {Math.min(3, career.opponentIndexInLeague + 1)}/3
                        </span>
                      </div>
                      <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full bg-amber-400"
                          style={{
                            width: `${Math.min(100, ((career.opponentIndexInLeague + 1) / 3) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </button>
                </div>

                {/* ROW 2: CHAMPIONSHIP STATUS (LEFT) + FIGHT HISTORY & MY RANK STACK (RIGHT) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                  {/* CHAMPIONSHIP / G.O.A.T. STATUS CARD */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setModalView('league');
                    }}
                    className="relative text-left rounded-xs p-3 sm:p-4 border border-white/14 bg-[#0d121d]/92 hover:border-amber-400/50 transition-colors cursor-pointer flex flex-col justify-between min-h-[112px]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-display font-black text-base sm:text-xl text-white leading-[0.95] tracking-wide uppercase">
                        CHAMPIONSHIP
                        <br />
                        STATUS
                      </div>
                      <Trophy className="w-6 h-6 text-amber-400/80 shrink-0" />
                    </div>

                    <div className="mt-3 text-[11px] sm:text-xs text-slate-300 space-y-0.5 font-mono-tabular">
                      <div className="flex items-center justify-between">
                        <span className="font-sans text-slate-400">Belts Won</span>
                        <span className="font-bold text-amber-300">
                          {career.beltsWon.length}/{CAREER_LEAGUES.length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-sans text-slate-400">KO Finishes</span>
                        <span className="font-bold text-white">
                          {career.kos}/{Math.max(1, career.wins)}
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* RIGHT STACK: FIGHT HISTORY + MY RANK */}
                  <div className="flex flex-col gap-2 sm:gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setActiveTab('history');
                      }}
                      className="text-left rounded-xs px-3 sm:px-4 py-2.5 border border-white/14 bg-[#0d121d]/92 hover:border-white/35 transition-colors cursor-pointer flex-1 flex flex-col justify-between"
                    >
                      <div className="font-display font-extrabold text-sm sm:text-base text-white tracking-wide uppercase">
                        FIGHT HISTORY
                      </div>
                      <div className="font-mono-tabular text-xs font-bold text-slate-200 mt-1">
                        {career.wins} W - {career.losses} L - {career.kos} KO
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setModalView('league');
                      }}
                      className="text-left rounded-xs px-3 sm:px-4 py-2.5 border border-white/14 bg-[#0d121d]/92 hover:border-white/35 transition-colors cursor-pointer flex-1 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-display font-extrabold text-sm sm:text-base text-white tracking-wide uppercase">
                          MY RANK
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {currentLeague.tierLabel}
                        </div>
                      </div>
                      <div className="px-2.5 py-1 rounded-xs bg-white/10 border border-white/15 font-mono-tabular font-black text-sm text-white">
                        #{nextOpponent.rankInLeague}
                      </div>
                    </button>
                  </div>
                </div>

                {/* ROW 3: COMPACT ACTION GRID (BOXER EVOLUTION, ENTRANCE MUSIC, TRAINING CAMP, GEAR, SOCIAL MEDIA) */}
                <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setModalView('stats');
                    }}
                    className="text-left rounded-xs px-3 py-2 border border-white/12 bg-[#0d121d]/90 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs sm:text-sm text-white tracking-wider uppercase truncate">
                        {t.career.boxerEvolution}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono-tabular">
                        OVR {overallRating} · 6 Attributes
                      </div>
                    </div>
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setModalView('music');
                    }}
                    className="text-left rounded-xs px-3 py-2 border border-white/12 bg-[#0d121d]/90 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs sm:text-sm text-white tracking-wider uppercase truncate">
                        {t.career.entranceMusic}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {activeTrackLabel}
                      </div>
                    </div>
                    <Music className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setActiveTab('training');
                    }}
                    className="text-left rounded-xs px-3 py-2 border border-white/12 bg-[#0d121d]/90 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs sm:text-sm text-white tracking-wider uppercase truncate">
                        {t.career.trainingCamp}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        Drills &amp; 14s Bag Camp
                      </div>
                    </div>
                    <Dumbbell className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setActiveTab('social');
                    }}
                    className="text-left rounded-xs px-3 py-2 border border-sky-400/30 bg-sky-950/35 hover:border-sky-400/70 transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs sm:text-sm text-white tracking-wider uppercase truncate">
                        {t.career.socialMedia}
                      </div>
                      <div className="text-[10px] text-sky-300 font-mono-tabular truncate">
                        {formatFollowers(socialState.followers)} · +{purseBonusPct}% Purse
                      </div>
                    </div>
                    <Megaphone className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setActiveTab('shop');
                    }}
                    className="col-span-2 text-left rounded-xs px-3 py-2 border border-white/12 bg-[#0d121d]/90 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs sm:text-sm text-white tracking-wider uppercase truncate">
                        {t.career.gearUpgrades}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono-tabular truncate">
                        ${career.money.toLocaleString()} Funds
                      </div>
                    </div>
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </button>
                </div>
              </div>
            )}

            {/* ── TAB 2B: SOCIAL MEDIA FEED & FIGHT HYPE ── */}
            {activeTab === 'social' && (
              <div className="bg-[#0d121d]/94 border border-white/12 rounded-xs p-3 sm:p-4 space-y-3">
                {/* Social Fighter Banner */}
                <div className="p-3 rounded-xs bg-black/50 border border-sky-400/30 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display font-black text-base sm:text-lg text-white uppercase tracking-wide truncate">
                        {career.customName}
                      </span>
                      <BadgeCheck className="w-4 h-4 text-sky-400 shrink-0" />
                    </div>
                    <div className="text-xs text-sky-300 font-mono-tabular">
                      {socialState.handle} · {t.career.verifiedFighter}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                        <Users className="w-3 h-3 text-sky-400" />
                        <span>{t.career.followers}</span>
                      </div>
                      <div className="font-mono-tabular font-bold text-sm text-white">
                        {formatFollowers(socialState.followers)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase">{t.career.viralHype}</div>
                      <div className="font-mono-tabular font-bold text-sm text-amber-300">
                        {socialState.hype}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase">{t.career.purseBonus}</div>
                      <div className="font-mono-tabular font-bold text-sm text-emerald-400">
                        +{purseBonusPct}%
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hype Progress Meter */}
                <div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500 transition-[width] duration-300"
                      style={{ width: `${socialState.hype}%` }}
                    />
                  </div>
                </div>

                {/* Post Actions */}
                <div className="space-y-1.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={postedThisWeek}
                      onClick={() => {
                        soundEngine.playUiClick();
                        onSocialAction('training', nextOpponent);
                      }}
                      className="py-2 px-2.5 rounded-xs border border-sky-400/35 bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-bold text-sky-100 uppercase tracking-wide cursor-pointer transition-colors"
                    >
                      {t.career.postTraining}
                    </button>
                    <button
                      type="button"
                      disabled={postedThisWeek}
                      onClick={() => {
                        soundEngine.playUiClick();
                        onSocialAction('callout', nextOpponent);
                      }}
                      className="py-2 px-2.5 rounded-xs border border-rose-400/40 bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-bold text-rose-100 uppercase tracking-wide cursor-pointer transition-colors"
                    >
                      {t.career.calloutOpp}
                    </button>
                    <button
                      type="button"
                      disabled={postedThisWeek}
                      onClick={() => {
                        soundEngine.playUiClick();
                        onSocialAction('fans', nextOpponent);
                      }}
                      className="py-2 px-2.5 rounded-xs border border-amber-400/35 bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-bold text-amber-100 uppercase tracking-wide cursor-pointer transition-colors"
                    >
                      {t.career.thankFans}
                    </button>
                  </div>
                  {postedThisWeek && (
                    <div className="text-[11px] text-slate-400 text-center">
                      {t.career.alreadyPostedWeek}
                    </div>
                  )}
                </div>

                {/* Feed Posts */}
                <div className="space-y-2 max-h-[260px] overflow-y-auto career-scroll pr-1">
                  {socialState.posts.map((post) => (
                    <div
                      key={post.id}
                      className="p-3 rounded-xs bg-black/45 border border-white/10 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-display font-bold text-sm text-white truncate">
                            {post.authorName}
                          </span>
                          {post.verified && (
                            <BadgeCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          )}
                          <span className="text-[11px] text-slate-400 truncate">
                            {post.authorHandle} · W{post.week}
                          </span>
                        </div>
                        {post.tag && (
                          <span
                            className={`px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase rounded-xs shrink-0 ${
                              post.authorRole === 'opponent'
                                ? 'bg-rose-500/25 text-rose-300 border border-rose-400/40'
                                : post.authorRole === 'media'
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                                  : 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                            }`}
                          >
                            {post.tag}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed">{post.text}</p>

                      {post.sampleComments && post.sampleComments.length > 0 && (
                        <div className="pl-2.5 border-l-2 border-white/12 space-y-1">
                          {post.sampleComments.map((c) => (
                            <div key={c.id} className="text-[11px] text-slate-300">
                              <span className="font-semibold text-white">{c.author}</span>{' '}
                              <span className="text-slate-500">{c.handle}:</span> {c.text}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-4 pt-1 border-t border-white/8 text-[11px]">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            onLikeSocialPost(post.id, nextOpponent);
                          }}
                          className={`flex items-center gap-1 cursor-pointer transition-colors ${
                            post.likedByPlayer
                              ? 'text-rose-400 font-bold'
                              : 'text-slate-400 hover:text-rose-300'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              post.likedByPlayer ? 'fill-rose-400' : ''
                            }`}
                          />
                          <span className="font-mono-tabular">{post.likes.toLocaleString()}</span>
                          <span>{t.career.like}</span>
                        </button>

                        <button
                          type="button"
                          disabled={post.repliedByPlayer}
                          onClick={() => {
                            soundEngine.playUiClick();
                            onReplySocialPost(post.id, nextOpponent);
                          }}
                          className={`flex items-center gap-1 cursor-pointer transition-colors ${
                            post.repliedByPlayer
                              ? 'text-sky-300 font-semibold cursor-default'
                              : 'text-slate-400 hover:text-sky-300'
                          }`}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span className="font-mono-tabular">{post.comments}</span>
                          <span>
                            {post.repliedByPlayer ? t.career.replied : t.career.reply}
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── TAB 2: TRAINING CAMP ── */}
            {activeTab === 'training' && (
              <div className="bg-[#0d121d]/94 border border-white/12 rounded-xs p-3 sm:p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 border-b border-white/10 pb-2">
                  <span>
                    Coach Bonus:{' '}
                    <span className="text-amber-300 font-mono-tabular font-bold">
                      +{Math.round((coachMult - 1) * 100)}%
                    </span>
                  </span>
                  <span>
                    Rest Bonus:{' '}
                    <span className="text-sky-300 font-mono-tabular font-bold">
                      +{recoveryBonus}%
                    </span>
                  </span>
                </div>

                {/* Interactive Bag Camp Mini-Game */}
                <div className="p-3 rounded-xs bg-amber-500/12 border border-amber-400/45 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <div className="flex items-center gap-1.5 font-display font-bold text-sm sm:text-base text-amber-200 uppercase">
                      <Flame className="w-4 h-4 text-amber-400" />
                      <span>Interactive Bag Camp · 14s Rhythm Drill</span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Latih kombo samsak langsung untuk menaikkan Power, Speed, Footwork &amp; Sharpness (-18% Energy).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setBagCampOpen(true);
                    }}
                    className="shrink-0 px-3.5 py-1.5 rounded-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-black text-xs sm:text-sm tracking-wider uppercase cursor-pointer whitespace-nowrap"
                  >
                    OPEN BAG DRILL
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TRAINING_DRILLS.map((drill) => {
                    const isRest = drill.energyCost < 0;
                    const gains = Object.entries(drill.statGains)
                      .map(([k, v]) => `+${Math.round((v ?? 0) * coachMult)} ${k}`)
                      .join(' · ');

                    return (
                      <button
                        key={drill.id}
                        type="button"
                        onClick={() => handleDrillClick(drill)}
                        className="text-left p-3 rounded-xs bg-black/45 border border-white/10 hover:border-amber-400/60 hover:bg-white/[0.04] transition-colors cursor-pointer"
                      >
                        <div className="flex items-baseline justify-between gap-2 mb-0.5">
                          <span className="font-display font-bold text-base text-white">
                            {drill.name}
                          </span>
                          <span className="font-mono-tabular text-xs font-semibold text-slate-300">
                            {drill.moneyCost > 0 ? `$${drill.moneyCost}` : 'Free'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mb-2">{drill.subtitle}</p>
                        <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-white/8">
                          <span
                            className={
                              isRest ? 'text-sky-400 font-semibold' : 'text-amber-300 font-medium'
                            }
                          >
                            {isRest
                              ? `+${Math.abs(drill.energyCost) + recoveryBonus}% Energy`
                              : gains}
                          </span>
                          <span className="font-mono-tabular text-slate-400">
                            {isRest
                              ? '1 Week'
                              : `-${drill.energyCost}% NRG · +${drill.sharpnessGain}% SHP`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── TAB 3: GEAR & UPGRADES ── */}
            {activeTab === 'shop' && (
              <div className="bg-[#0d121d]/94 border border-white/12 rounded-xs p-3 sm:p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {UPGRADE_CATEGORIES.map((cat) => {
                    const currentTier = career.ownedUpgrades[cat.key];
                    const nextItem = UPGRADE_ITEMS.find(
                      (u) => u.category === cat.key && u.tier === currentTier + 1,
                    );
                    const ownedItem = UPGRADE_ITEMS.find(
                      (u) => u.category === cat.key && u.tier === currentTier,
                    );

                    const bonusText = nextItem
                      ? Object.entries(nextItem.statBonuses)
                          .map(([k, v]) => `+${v} ${k}`)
                          .join(' · ')
                      : '';

                    return (
                      <div
                        key={cat.key}
                        className="p-3 rounded-xs bg-black/45 border border-white/10 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                            <span>{cat.label}</span>
                            <span className="font-mono-tabular">Tier {currentTier}/3</span>
                          </div>
                          {nextItem ? (
                            <>
                              <h3 className="font-display font-bold text-base text-white">
                                {nextItem.name}
                              </h3>
                              <p className="text-[11px] text-slate-400 mt-0.5 mb-1.5">
                                {nextItem.description}
                              </p>
                              <div className="text-[11px] text-amber-300 font-medium mb-2.5">
                                {bonusText}
                              </div>
                            </>
                          ) : (
                            <>
                              <h3 className="font-display font-bold text-base text-emerald-400">
                                {ownedItem?.name ?? 'Maxed Out'}
                              </h3>
                              <p className="text-[11px] text-slate-400 mt-1 mb-2.5">
                                Maximum tier equipped.
                              </p>
                            </>
                          )}
                        </div>

                        {nextItem ? (
                          <button
                            type="button"
                            onClick={() => handleBuyClick(nextItem)}
                            disabled={career.money < nextItem.cost}
                            className={`w-full py-1.5 px-3 rounded-xs text-xs font-bold font-mono-tabular transition-colors cursor-pointer ${
                              career.money >= nextItem.cost
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                            }`}
                          >
                            Upgrade · ${nextItem.cost.toLocaleString()}
                          </button>
                        ) : (
                          <div className="w-full py-1.5 px-3 rounded-xs text-center text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                            Max Tier Equipped
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── TAB 4: FIGHT HISTORY LOG ── */}
            {activeTab === 'history' && (
              <div className="bg-[#0d121d]/94 border border-white/12 rounded-xs p-3 sm:p-4">
                <div className="flex items-center gap-2 border-b border-white/10 pb-2 mb-2.5">
                  <History className="w-4 h-4 text-amber-400" />
                  <h2 className="font-display font-extrabold text-base text-white uppercase tracking-wide">
                    Official Career Fight Log ({career.history.length})
                  </h2>
                </div>
                {career.history.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Belum ada pertandingan resmi. Tekan Fight Info untuk naik ring!
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead className="text-slate-400 border-b border-white/10">
                      <tr>
                        <th className="py-1.5 pr-2 font-medium">Wk</th>
                        <th className="py-1.5 pr-2 font-medium">Opponent</th>
                        <th className="py-1.5 pr-2 font-medium">League</th>
                        <th className="py-1.5 pr-2 font-medium">Result</th>
                        <th className="py-1.5 text-right font-medium">Purse</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {career.history.map((entry) => (
                        <tr key={entry.id}>
                          <td className="py-1.5 pr-2 font-mono-tabular text-slate-400">
                            {entry.week}
                          </td>
                          <td className="py-1.5 pr-2 text-white font-medium">
                            {entry.opponentName}
                          </td>
                          <td className="py-1.5 pr-2 text-slate-400">{entry.leagueName}</td>
                          <td className="py-1.5 pr-2 font-mono-tabular">
                            <span
                              className={
                                entry.result === 'WIN'
                                  ? 'text-emerald-400 font-bold'
                                  : 'text-red-400 font-bold'
                              }
                            >
                              {entry.result}
                            </span>{' '}
                            <span className="text-slate-400">
                              ({entry.method} R{entry.round})
                            </span>
                          </td>
                          <td className="py-1.5 text-right font-mono-tabular text-amber-300">
                            +${entry.purseEarned.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: OPEN 3D BOXER IN GYM + LOWER-RIGHT NAMEPLATE OVERLAY */}
          <div className="hidden sm:flex sm:col-span-5 flex-col justify-end items-end pb-2 pointer-events-none">
            <div className="text-right max-w-full">
              {/* Nickname Blue Tag (like social handle tag in screenshot) */}
              <div className="inline-block px-2 py-0.5 rounded-xs bg-sky-600/90 text-white font-bold text-[10px] sm:text-xs tracking-wide mb-1 shadow">
                “{career.customNickname || baseProfile.nickname}”
              </div>

              {firstName && (
                <div className="font-display font-bold text-xs sm:text-sm tracking-[0.14em] text-slate-200 leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                  {firstName}
                </div>
              )}
              <div className="font-display font-black italic text-2xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-[0.88] drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] truncate">
                {lastName}
              </div>

              {/* Division + 5-Star Rating */}
              <div className="flex items-center justify-end gap-2 mt-1.5">
                <span className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-slate-200">
                  {currentLeague.tierLabel.split('·')[0].trim()} · {baseProfile.styleLabel}
                </span>
                <div className="flex items-center gap-0.5 bg-black/55 px-1.5 py-0.5 rounded-xs">
                  {[1, 2, 3, 4, 5].map((n) => {
                    const filled = fighterStars >= n;
                    const half = !filled && fighterStars >= n - 0.5;
                    return (
                      <Star
                        key={n}
                        className={`w-3 h-3 ${
                          filled
                            ? 'text-white fill-white'
                            : half
                              ? 'text-slate-300 fill-slate-400/60'
                              : 'text-slate-600'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Bottom Career Nameplate Strip */}
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-[#090c14]/90 border-r-2 border-red-500 text-[10px] sm:text-xs font-mono-tabular text-slate-200 shadow-lg">
                <span className="text-amber-300 font-bold">OVR {overallRating}</span>
                <span className="text-white/25">|</span>
                <span>
                  {career.wins}W-{career.losses}L ({career.kos} KO)
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* BOTTOM CONSOLE ACTION BAR ([A] Fight Night | [B] Back to Title) */}
      <footer className="shrink-0 px-3 sm:px-6 pb-2 sm:pb-3 pt-1 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onStartNextBout(nextOpponent);
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xs bg-red-600 hover:bg-red-500 text-white font-display font-black text-xs sm:text-sm tracking-wider uppercase shadow-[0_0_16px_rgba(220,38,38,0.45)] cursor-pointer whitespace-nowrap"
          >
            <span className="w-4 h-4 rounded-full bg-white text-slate-950 flex items-center justify-center font-black text-[9px]">
              A
            </span>
            <span>{t.career.fightNightBtn} ({currentLeague.rounds}R)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onExitToTitle();
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-black/55 hover:bg-black/80 border border-white/15 text-xs font-semibold text-slate-200 hover:text-white cursor-pointer whitespace-nowrap"
          >
            <span className="w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center font-black text-[9px]">
              <ArrowLeft className="w-2.5 h-2.5" />
            </span>
            <span>{t.career.backToTitleBtn}</span>
          </button>
        </div>

        <div className="sm:hidden text-[10px] font-mono-tabular text-amber-300 font-bold">
          {career.customName} · OVR {overallRating}
        </div>
      </footer>

      {/* MODAL: BOXER EVOLUTION / 6 ATTRIBUTES */}
      {modalView === 'stats' && (
        <div className="fixed inset-0 z-30 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#0c101b] border border-white/15 rounded-lg p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <h3 className="font-display font-extrabold text-xl text-white uppercase">
                  BOXER EVOLUTION &amp; ATTRIBUTES
                </h3>
                <p className="text-xs text-slate-400">
                  {career.customName} (OVR {overallRating}) vs {nextOpponent.name} (OVR {oppOverall})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalView(null)}
                className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 mb-4">
              {STAT_KEYS.map(({ key, label }) => {
                const mine = effectiveStats[key];
                const theirs = nextOpponent.baseStats[key];
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-200">{label}</span>
                      <span className="font-mono-tabular">
                        <span className="font-bold text-white">{mine}</span>
                        <span className="text-slate-500"> vs {theirs}</span>
                      </span>
                    </div>
                    <div className="relative h-2 bg-black/55 rounded-sm overflow-hidden border border-white/10">
                      <div className="h-full bg-amber-400" style={{ width: `${mine}%` }} />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-sky-400"
                        style={{ left: `${theirs}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setModalView(null);
                  setActiveTab('training');
                }}
                className="px-4 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm uppercase cursor-pointer"
              >
                Go to Training Camp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: LEAGUE PROGRESSION & TROPHY SHELF */}
      {modalView === 'league' && (
        <div className="fixed inset-0 z-30 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#0c101b] border border-white/15 rounded-lg p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3 shrink-0">
              <div>
                <h3 className="font-display font-extrabold text-xl text-white uppercase">
                  LEAGUE LADDER &amp; CHAMPIONSHIP BELTS
                </h3>
                <p className="text-xs text-slate-400">
                  {career.beltsWon.length}/{CAREER_LEAGUES.length} Championship Belts Claimed
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalView(null)}
                className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto career-scroll space-y-2.5 pr-1">
              {CAREER_LEAGUES.map((lg, idx) => {
                const isCurrent = idx === career.leagueIndex;
                const isWon = career.beltsWon.includes(lg.beltName);
                return (
                  <div
                    key={lg.id}
                    className={`p-3 rounded border ${
                      isCurrent
                        ? 'bg-white/[0.06] border-amber-400/50'
                        : isWon
                          ? 'bg-emerald-500/[0.07] border-emerald-500/30'
                          : 'bg-black/30 border-white/8 opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display font-bold text-base text-white">
                          {lg.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {lg.tierLabel} · {lg.rounds} Rounds · Belt: {lg.beltName}
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          isWon
                            ? 'text-emerald-400'
                            : isCurrent
                              ? 'text-amber-400'
                              : 'text-slate-500'
                        }`}
                      >
                        {isWon ? 'Belt Won' : isCurrent ? 'Active' : 'Locked'}
                      </span>
                    </div>

                    {isCurrent && (
                      <div className="grid grid-cols-3 gap-1.5 mt-2.5 pt-2.5 border-t border-white/10">
                        {lg.opponents.map((opp, oIdx) => {
                          const defeated =
                            career.isHallOfFame || oIdx < career.opponentIndexInLeague;
                          const isNext =
                            !career.isHallOfFame && oIdx === career.opponentIndexInLeague;
                          return (
                            <div
                              key={opp.id}
                              className={`px-2 py-1.5 rounded text-[11px] border ${
                                isNext
                                  ? 'bg-red-600/20 border-red-400/60 text-white font-semibold'
                                  : defeated
                                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                    : 'bg-black/30 border-white/8 text-slate-400'
                              }`}
                            >
                              <div className="truncate">
                                #{opp.rankInLeague} {opp.name}
                              </div>
                              <div className="text-[10px] opacity-80">
                                {defeated ? 'Cleared' : isNext ? 'Next Bout' : 'Queued'}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: WALKOUT ENTRANCE MUSIC */}
      {modalView === 'music' && (
        <div className="fixed inset-0 z-30 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0c101b] border border-white/15 rounded-lg p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-amber-400" />
                <h3 className="font-display font-extrabold text-xl text-white uppercase">
                  WALKOUT ENTRANCE MUSIC
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalView(null)}
                className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ENTRANCE_TRACK_OPTIONS.map((t) => {
                const active = (career.entranceTrack ?? 'sucker_for_pain') === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onUpdateEntranceTrack(t.id);
                      setCampMessage(`Walkout entrance song: ${t.label}.`);
                      setModalView(null);
                    }}
                    className={`py-2 px-3 rounded border text-xs font-semibold text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-amber-500 border-amber-300 text-slate-950 font-bold'
                        : 'bg-black/40 border-white/10 text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {bagCampOpen && (
        <GymBagMiniGame
          coachMultiplier={coachMult}
          campEnergy={career.energy}
          onCancel={() => setBagCampOpen(false)}
          onComplete={(result) => {
            setBagCampOpen(false);
            onCompleteBagDrill(result);
            setCampMessage(
              `Week ${career.week + 1}: Bag Camp (${result.hits} hits, ${result.maxCombo}x combo) complete!`,
            );
          }}
        />
      )}
    </div>
  );
};
