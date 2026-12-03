import { AppLanguage } from '../types/game';

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: 'English',
  id: 'Bahasa Indonesia',
  ja: '日本語',
  es: 'Español',
};

export interface UiTranslations {
  common: {
    back: string;
    save: string;
    cancel: string;
    reset: string;
    skip: string;
    audioOn: string;
    muted: string;
  };
  start: {
    subtitle: string;
    pressAnyButton: string;
  };
  title: {
    freeFight: string;
    freeFightDesc: string;
    career: string;
    careerNewDesc: string;
    exhibition: string;
    exhibitionDesc: string;
    tournament: string;
    tournamentDesc: string;
    createFighter: string;
    createFighterDesc: string;
    settings: string;
    arenaLabel: string;
    tapToEnter: string;
  };
  settings: {
    sidebarTitle: string;
    tabs: {
      gameplay: string;
      controls: string;
      graphics: string;
      audio: string;
      music: string;
    };
    languageLabel: string;
    languageDesc: string;
    simpleControlsLabel: string;
    cameraStyleLabel: string;
    cameraShakeLabel: string;
    hitStopLabel: string;
    gameplayTipsLabel: string;
    announcerLabel: string;
    customizeControlsRow: string;
    openEditorBtn: string;
    allButtonsSize: string;
    joystickSize: string;
    controlOpacity: string;
    resetControlLayout: string;
    restoreDefault: string;
    resetDefaults: string;
    defaultsRestored: string;
    graphicsPreset: string;
    resolutionScale: string;
    shadowQuality: string;
    bloom: string;
    motionBlur: string;
    antiAliasing: string;
    crowdDensity: string;
    arenaLighting: string;
    brightness: string;
    masterAudio: string;
    sfxVolume: string;
    crowdVolume: string;
    announcerVoiceAudio: string;
    musicVolume: string;
    fightDucking: string;
    musicInFight: string;
  };
  customizer: {
    title: string;
    subtitle: string;
    allButtons: string;
    transparency: string;
    center: string;
    sizeSuffix: string;
  };
  career: {
    tabs: {
      home: string;
      training: string;
      social: string;
      shop: string;
      history: string;
    };
    fightInfo: string;
    contractBonuses: string;
    championshipStatus: string;
    fightHistory: string;
    myRank: string;
    boxerEvolution: string;
    entranceMusic: string;
    trainingCamp: string;
    gearUpgrades: string;
    socialMedia: string;
    fightNightBtn: string;
    backToTitleBtn: string;
    followers: string;
    viralHype: string;
    purseBonus: string;
    postTraining: string;
    calloutOpp: string;
    thankFans: string;
    alreadyPostedWeek: string;
    like: string;
    reply: string;
    replied: string;
    verifiedFighter: string;
  };
  hud: {
    arenaShowcase: string;
    skipArena: string;
    skipPreview: string;
    skipEntrance: string;
    skipReplay: string;
    age: string;
    height: string;
    weight: string;
    reach: string;
    championship: string;
    bout: string;
    boutPaused: string;
    resumeFight: string;
    camera: string;
    customizeControls: string;
    settingsGraphics: string;
    backToTitle: string;
    returnGym: string;
    returnBracket: string;
    victory: string;
    defeat: string;
    rematch: string;
    knockdown: string;
    thirdKdStopped: string;
    tapToGetUp: string;
    cornerStool: string;
    readyNextRound: string;
  };
}

const EN: UiTranslations = {
  common: {
    back: 'Back',
    save: 'Save',
    cancel: 'Cancel',
    reset: 'Reset',
    skip: 'Skip',
    audioOn: 'Audio On',
    muted: 'Muted',
  },
  start: {
    subtitle: 'IRON RING BOXING',
    pressAnyButton: 'PRESS ANY BUTTON',
  },
  title: {
    freeFight: 'FREE FIGHT',
    freeFightDesc: 'Choose from 21 fighters, set custom rounds, and enter the ring.',
    career: 'CAREER',
    careerNewDesc: 'Create your boxer, train weekly, build hype, and win the world title.',
    exhibition: 'EXHIBITION',
    exhibitionDesc: 'Tale of the Tape championship bouts against top contenders.',
    tournament: 'TOURNAMENT',
    tournamentDesc: 'Compete in an 8-fighter knockout cup bracket.',
    createFighter: 'CREATE FIGHTER',
    createFighterDesc: 'Customize stance, build, appearance, and starting stats.',
    settings: 'SETTINGS',
    arenaLabel: 'ARENA',
    tapToEnter: 'Tap to Enter',
  },
  settings: {
    sidebarTitle: 'GAME SETTINGS',
    tabs: {
      gameplay: 'GAMEPLAY',
      controls: 'CONTROLS',
      graphics: 'GRAPHICS',
      audio: 'AUDIO',
      music: 'MUSIC',
    },
    languageLabel: 'LANGUAGE / BAHASA',
    languageDesc:
      'Switch interface language between English, Bahasa Indonesia, Japanese (日本語), and Spanish (Español).',
    simpleControlsLabel: 'SIMPLE CONTROLS',
    cameraStyleLabel: 'CAMERA STYLE',
    cameraShakeLabel: 'CAMERA SHAKE',
    hitStopLabel: 'IMPACT HIT-STOP',
    gameplayTipsLabel: 'GAMEPLAY TIPS & KEY HINTS',
    announcerLabel: 'RING ANNOUNCER',
    customizeControlsRow: 'CUSTOMIZE POSITION & SIZE',
    openEditorBtn: 'Open Editor',
    allButtonsSize: 'ACTION BUTTONS SIZE',
    joystickSize: 'JOYSTICK SIZE',
    controlOpacity: 'CONTROL TRANSPARENCY',
    resetControlLayout: 'RESET CONTROL LAYOUT',
    restoreDefault: 'Restore Default',
    resetDefaults: 'Reset to Default',
    defaultsRestored: 'Defaults Restored!',
    graphicsPreset: 'GRAPHICS PRESET',
    resolutionScale: 'RESOLUTION SCALE',
    shadowQuality: 'SHADOW QUALITY',
    bloom: 'BLOOM',
    motionBlur: 'MOTION BLUR',
    antiAliasing: 'ANTI-ALIASING (FXAA)',
    crowdDensity: 'ARENA CROWD DENSITY',
    arenaLighting: 'ARENA LIGHTING & IBL',
    brightness: 'BRIGHTNESS / EXPOSURE',
    masterAudio: 'MASTER AUDIO',
    sfxVolume: 'SOUND EFFECTS VOLUME',
    crowdVolume: 'ARENA CROWD VOLUME',
    announcerVoiceAudio: 'RING ANNOUNCER VOICE',
    musicVolume: 'MUSIC VOLUME',
    fightDucking: 'FIGHT AUDIO DUCKING',
    musicInFight: 'PLAY MUSIC IN FIGHTS',
  },
  customizer: {
    title: 'Customize Controls',
    subtitle: 'Drag button/joystick to move · Tap to select & resize',
    allButtons: 'All Buttons Size',
    transparency: 'Transparency',
    center: 'Center',
    sizeSuffix: 'Size',
  },
  career: {
    tabs: {
      home: 'HOME',
      training: 'TRAINING CAMP',
      social: 'SOCIAL MEDIA',
      shop: 'GEAR & UPGRADES',
      history: 'FIGHT LOG',
    },
    fightInfo: 'FIGHT INFO',
    contractBonuses: 'CONTRACT BONUSES',
    championshipStatus: 'CHAMPIONSHIP STATUS',
    fightHistory: 'FIGHT HISTORY',
    myRank: 'MY RANK',
    boxerEvolution: 'BOXER EVOLUTION',
    entranceMusic: 'ENTRANCE MUSIC',
    trainingCamp: 'TRAINING CAMP',
    gearUpgrades: 'GEAR & UPGRADES',
    socialMedia: 'SOCIAL FEED',
    fightNightBtn: 'Fight Night',
    backToTitleBtn: 'Back to Title',
    followers: 'Followers',
    viralHype: 'Fight Hype',
    purseBonus: 'Purse Bonus',
    postTraining: 'Post Training Clip',
    calloutOpp: 'Call Out Opponent',
    thankFans: 'Thank Supporters',
    alreadyPostedWeek: 'Posted this week · Train or fight to advance week',
    like: 'Like',
    reply: 'Reply',
    replied: 'Replied',
    verifiedFighter: 'Verified Pro',
  },
  hud: {
    arenaShowcase: 'ARENA SHOWCASE',
    skipArena: 'Skip Intro',
    skipPreview: 'Skip',
    skipEntrance: 'Skip Entrance',
    skipReplay: 'Skip Replay',
    age: 'AGE',
    height: 'HEIGHT',
    weight: 'WEIGHT',
    reach: 'REACH',
    championship: 'CHAMPIONSHIP',
    bout: 'BOUT',
    boutPaused: 'Bout Paused',
    resumeFight: 'Resume Fight',
    camera: 'Camera',
    customizeControls: 'Customize Touch Controls',
    settingsGraphics: 'Settings & Graphics',
    backToTitle: 'Exit to Title Screen',
    returnGym: 'Forfeit & Return to Gym',
    returnBracket: 'Forfeit & Return to Bracket',
    victory: 'VICTORY',
    defeat: 'DEFEAT',
    rematch: 'Rematch',
    knockdown: 'KNOCKDOWN',
    thirdKdStopped: '3rd Knockdown · Fight Stopped',
    tapToGetUp: 'Tap any punch or Dash button to get back up',
    cornerStool: 'CORNER STOOL',
    readyNextRound: 'Ready for Round',
  },
};

const ID: UiTranslations = {
  common: {
    back: 'Kembali',
    save: 'Simpan',
    cancel: 'Batal',
    reset: 'Reset',
    skip: 'Lewati',
    audioOn: 'Audio Aktif',
    muted: 'Senyap',
  },
  start: {
    subtitle: 'IRON RING BOXING',
    pressAnyButton: 'TEKAN TOMBOL APA SAJA',
  },
  title: {
    freeFight: 'PERTANDINGAN BEBAS',
    freeFightDesc: 'Pilih dari 21 petinju, atur jumlah ronde, dan naik ke atas ring.',
    career: 'MODE KARIR',
    careerNewDesc: 'Buat petinju, berlatih mingguan, bangun popularitas, dan rebut sabuk juara.',
    exhibition: 'EKSIBISI',
    exhibitionDesc: 'Laga kejuaraan Tale of the Tape melawan penantang papan atas.',
    tournament: 'TURNAMEN',
    tournamentDesc: 'Bertarung di turnamen sistem gugur 8 petinju.',
    createFighter: 'BUAT PETINJU',
    createFighterDesc: 'Sesuaikan kuda-kuda, postur tubuh, penampilan, dan atribut awal.',
    settings: 'PENGATURAN',
    arenaLabel: 'ARENA',
    tapToEnter: 'Ketuk untuk Masuk',
  },
  settings: {
    sidebarTitle: 'PENGATURAN GAME',
    tabs: {
      gameplay: 'GAMEPLAY',
      controls: 'KONTROL',
      graphics: 'GRAFIS',
      audio: 'AUDIO',
      music: 'MUSIK',
    },
    languageLabel: 'BAHASA / LANGUAGE',
    languageDesc:
      'Ubah bahasa antarmuka antara Bahasa Indonesia, Inggris, Jepang (日本語), dan Spanyol.',
    simpleControlsLabel: 'KONTROL SIMPEL',
    cameraStyleLabel: 'GAYA KAMERA',
    cameraShakeLabel: 'GETARAN KAMERA',
    hitStopLabel: 'EFEK HIT-STOP',
    gameplayTipsLabel: 'PETUNJUK KONTROL',
    announcerLabel: 'PEMBAWA ACARA RING',
    customizeControlsRow: 'ATUR POSISI & UKURAN TOMBOL',
    openEditorBtn: 'Buka Editor',
    allButtonsSize: 'UKURAN SEMUA TOMBOL',
    joystickSize: 'UKURAN ANALOG',
    controlOpacity: 'TRANSPARANSI KONTROL',
    resetControlLayout: 'RESET TATA LETAK KONTROL',
    restoreDefault: 'Kembalikan Awal',
    resetDefaults: 'Reset ke Awal',
    defaultsRestored: 'Pengaturan Direset!',
    graphicsPreset: 'PRESET GRAFIS',
    resolutionScale: 'SKALA RESOLUSI',
    shadowQuality: 'KUALITAS BAYANGAN',
    bloom: 'CAHAYA BLOOM',
    motionBlur: 'MOTION BLUR',
    antiAliasing: 'ANTI-ALIASING (FXAA)',
    crowdDensity: 'KEPADATAN PENONTON',
    arenaLighting: 'PENCAHAYAAN ARENA',
    brightness: 'KECERAHAN LAYAR',
    masterAudio: 'AUDIO UTAMA',
    sfxVolume: 'VOLUME EFEK SUARA',
    crowdVolume: 'VOLUME PENONTON',
    announcerVoiceAudio: 'SUARA ANNOUNCER RING',
    musicVolume: 'VOLUME MUSIK',
    fightDucking: 'PENYESUAIAN MUSIK LAGA',
    musicInFight: 'MUSIK SAAT BERTANDING',
  },
  customizer: {
    title: 'Kustomisasi Kontrol',
    subtitle: 'Seret tombol/analog untuk pindah · Ketuk untuk ubah ukuran',
    allButtons: 'Ukuran Semua Tombol',
    transparency: 'Transparansi',
    center: 'Tengahkan',
    sizeSuffix: 'Ukuran',
  },
  career: {
    tabs: {
      home: 'BERANDA',
      training: 'LATIHAN',
      social: 'MEDIA SOSIAL',
      shop: 'PERLENGKAPAN',
      history: 'RIWAYAT LAGA',
    },
    fightInfo: 'INFO LAGA',
    contractBonuses: 'BONUS KONTRAK',
    championshipStatus: 'STATUS KEJUARAAN',
    fightHistory: 'RIWAYAT PERTANDINGAN',
    myRank: 'PERINGKAT SAYA',
    boxerEvolution: 'EVOLUSI PETINJU',
    entranceMusic: 'MUSIK MASUK RING',
    trainingCamp: 'CAMP LATIHAN',
    gearUpgrades: 'UPGRADE GEAR',
    socialMedia: 'MEDIA SOSIAL',
    fightNightBtn: 'Naik Ring',
    backToTitleBtn: 'Kembali ke Menu',
    followers: 'Pengikut',
    viralHype: 'Hype Laga',
    purseBonus: 'Bonus Bayaran',
    postTraining: 'Posting Video Latihan',
    calloutOpp: 'Tantang Lawan',
    thankFans: 'Sapa Penggemar',
    alreadyPostedWeek: 'Sudah posting minggu ini · Latihan atau tanding untuk minggu baru',
    like: 'Suka',
    reply: 'Balas',
    replied: 'Dibalas',
    verifiedFighter: 'Petinju Terverifikasi',
  },
  hud: {
    arenaShowcase: 'SOROTAN ARENA',
    skipArena: 'Lewati Arena',
    skipPreview: 'Lewati',
    skipEntrance: 'Lewati Walkout',
    skipReplay: 'Lewati Tayangan',
    age: 'USIA',
    height: 'TINGGI',
    weight: 'BERAT',
    reach: 'JANGKAUAN',
    championship: 'KEJUARAAN',
    bout: 'PERTANDINGAN',
    boutPaused: 'Laga Dijeda',
    resumeFight: 'Lanjutkan Laga',
    camera: 'Kamera',
    customizeControls: 'Atur Posisi & Ukuran Kontrol',
    settingsGraphics: 'Pengaturan & Grafis',
    backToTitle: 'Keluar ke Menu Utama',
    returnGym: 'Menyerah & Kembali ke Sasana',
    returnBracket: 'Menyerah & Kembali ke Bagan',
    victory: 'MENANG',
    defeat: 'KALAH',
    rematch: 'Tanding Ulang',
    knockdown: 'KNOCKDOWN',
    thirdKdStopped: 'Knockdown ke-3 · Laga Dihentikan',
    tapToGetUp: 'Ketuk tombol pukul atau Dash untuk bangkit',
    cornerStool: 'SUDUT ISTIRAHAT',
    readyNextRound: 'Siap Ronde',
  },
};

const JA: UiTranslations = {
  common: {
    back: '戻る',
    save: '保存',
    cancel: 'キャンセル',
    reset: 'リセット',
    skip: 'スキップ',
    audioOn: 'サウンドオン',
    muted: 'ミュート',
  },
  start: {
    subtitle: 'IRON RING BOXING',
    pressAnyButton: 'ボタンを押して開始',
  },
  title: {
    freeFight: 'フリーファイト',
    freeFightDesc: '21人の選手から選び、ラウンド数を設定してリングへ。',
    career: 'キャリアモード',
    careerNewDesc: '選手を作成し、トレーニングとSNSで人気を高めて王座を目指せ。',
    exhibition: 'エキシビション',
    exhibitionDesc: 'トップコンテンダーと戦うタイトルマッチ形式の試合。',
    tournament: 'トーナメント',
    tournamentDesc: '8人の選手によるノックアウト杯トーナメント。',
    createFighter: '選手作成',
    createFighterDesc: '構え、体格、外見、初期ステータスをカスタマイズ。',
    settings: '設定',
    arenaLabel: 'アリーナ',
    tapToEnter: 'タップして開始',
  },
  settings: {
    sidebarTitle: 'ゲーム設定',
    tabs: {
      gameplay: 'ゲームプレイ',
      controls: '操作設定',
      graphics: 'グラフィック',
      audio: 'オーディオ',
      music: 'ミュージック',
    },
    languageLabel: '言語 / LANGUAGE',
    languageDesc: '英語、インドネシア語、日本語、スペイン語から表示言語を選択できます。',
    simpleControlsLabel: 'シンプル操作',
    cameraStyleLabel: 'カメラ視点',
    cameraShakeLabel: 'カメラ振動',
    hitStopLabel: 'ヒットストップ演出',
    gameplayTipsLabel: '操作ヒント表示',
    announcerLabel: 'リングアナウンサー',
    customizeControlsRow: 'タッチ操作の位置・サイズ調整',
    openEditorBtn: 'エディタを開く',
    allButtonsSize: 'ボタン全体のサイズ',
    joystickSize: 'スティックのサイズ',
    controlOpacity: '操作ボタンの透明度',
    resetControlLayout: '配置をリセット',
    restoreDefault: '初期状態に戻す',
    resetDefaults: '初期設定に戻す',
    defaultsRestored: 'リセット完了！',
    graphicsPreset: '画質プリセット',
    resolutionScale: '解像度スケール',
    shadowQuality: '影の品質',
    bloom: 'ブルーム効果',
    motionBlur: 'モーションブラー',
    antiAliasing: 'アンチエイリアス',
    crowdDensity: '観客の密度',
    arenaLighting: 'アリーナ照明',
    brightness: '明るさ調整',
    masterAudio: 'マスター音声',
    sfxVolume: '効果音音量',
    crowdVolume: '歓声音量',
    announcerVoiceAudio: 'アナウンサー音声',
    musicVolume: '音楽音量',
    fightDucking: '試合中のBGM自動調整',
    musicInFight: '試合中のBGM再生',
  },
  customizer: {
    title: '操作カスタマイズ',
    subtitle: 'ドラッグで移動 · タップで選択してサイズ変更',
    allButtons: '全ボタンサイズ',
    transparency: '透明度',
    center: '中央戻し',
    sizeSuffix: 'サイズ',
  },
  career: {
    tabs: {
      home: 'ホーム',
      training: 'トレーニング',
      social: 'SNS',
      shop: 'ギア購入',
      history: '戦績',
    },
    fightInfo: '試合情報',
    contractBonuses: 'ファイトマネー',
    championshipStatus: '王座ステータス',
    fightHistory: '試合履歴',
    myRank: 'ランキング',
    boxerEvolution: '能力育成',
    entranceMusic: '入場曲',
    trainingCamp: 'キャンプ練習',
    gearUpgrades: '装備強化',
    socialMedia: 'SNSフィード',
    fightNightBtn: '試合開始',
    backToTitleBtn: 'タイトルへ戻る',
    followers: 'フォロワー',
    viralHype: '注目度',
    purseBonus: '報酬ボーナス',
    postTraining: '練習動画を投稿',
    calloutOpp: '対戦相手を挑発',
    thankFans: 'ファンへ感謝を投稿',
    alreadyPostedWeek: '今週は投稿済み · 練習や試合で次の週へ進みます',
    like: 'いいね',
    reply: '返信',
    replied: '返信済み',
    verifiedFighter: '認証プロ選手',
  },
  hud: {
    arenaShowcase: 'アリーナ紹介',
    skipArena: 'イントロをスキップ',
    skipPreview: 'スキップ',
    skipEntrance: '入場をスキップ',
    skipReplay: 'リプレイをスキップ',
    age: '年齢',
    height: '身長',
    weight: '体重',
    reach: 'リーチ',
    championship: 'タイトルマッチ',
    bout: 'バウト',
    boutPaused: 'ポーズ中',
    resumeFight: '試合を再開',
    camera: 'カメラ',
    customizeControls: 'タッチ操作をカスタマイズ',
    settingsGraphics: '設定・グラフィック',
    backToTitle: 'タイトル画面へ戻る',
    returnGym: '棄権してジムへ戻る',
    returnBracket: '棄権してトーナメントへ戻る',
    victory: '勝利',
    defeat: '敗北',
    rematch: '再戦',
    knockdown: 'ダウン',
    thirdKdStopped: '3度目のダウン · 試合終了',
    tapToGetUp: 'パンチまたはDASHボタン連打で立ち上がれ',
    cornerStool: 'インターバル',
    readyNextRound: '次のラウンドへ',
  },
};

const ES: UiTranslations = {
  common: {
    back: 'Volver',
    save: 'Guardar',
    cancel: 'Cancelar',
    reset: 'Restablecer',
    skip: 'Saltar',
    audioOn: 'Audio Activo',
    muted: 'Silenciado',
  },
  start: {
    subtitle: 'IRON RING BOXING',
    pressAnyButton: 'PULSA CUALQUIER BOTÓN',
  },
  title: {
    freeFight: 'COMBATE LIBRE',
    freeFightDesc: 'Elige entre 21 boxeadores, ajusta los asaltos y sube al ring.',
    career: 'MODO CARRERA',
    careerNewDesc: 'Crea tu boxeador, entrena cada semana, gana fama y conquista el título.',
    exhibition: 'EXHIBICIÓN',
    exhibitionDesc: 'Combates de campeonato Tale of the Tape contra los mejores aspirantes.',
    tournament: 'TORNEO',
    tournamentDesc: 'Compite en una copa eliminatoria de 8 boxeadores.',
    createFighter: 'CREAR BOXEADOR',
    createFighterDesc: 'Personaliza guardia, físico, apariencia y atributos iniciales.',
    settings: 'AJUSTES',
    arenaLabel: 'ESTADIO',
    tapToEnter: 'Toca para Entrar',
  },
  settings: {
    sidebarTitle: 'AJUSTES DEL JUEGO',
    tabs: {
      gameplay: 'JUGABILIDAD',
      controls: 'CONTROLES',
      graphics: 'GRÁFICOS',
      audio: 'AUDIO',
      music: 'MÚSICA',
    },
    languageLabel: 'IDIOMA / LANGUAGE',
    languageDesc: 'Cambia el idioma entre Inglés, Indonesio, Japonés (日本語) y Español.',
    simpleControlsLabel: 'CONTROLES SIMPLES',
    cameraStyleLabel: 'ESTILO DE CÁMARA',
    cameraShakeLabel: 'VIBRACIÓN DE CÁMARA',
    hitStopLabel: 'IMPACTO HIT-STOP',
    gameplayTipsLabel: 'CONSEJOS EN PANTALLA',
    announcerLabel: 'ANUNCIADOR DEL RING',
    customizeControlsRow: 'PERSONALIZAR POSICIÓN Y TAMAÑO',
    openEditorBtn: 'Abrir Editor',
    allButtonsSize: 'TAMAÑO DE BOTONES',
    joystickSize: 'TAMAÑO DEL JOYSTICK',
    controlOpacity: 'TRANSPARENCIA',
    resetControlLayout: 'RESTABLECER CONTROLES',
    restoreDefault: 'Por Defecto',
    resetDefaults: 'Restablecer Todo',
    defaultsRestored: '¡Restablecido!',
    graphicsPreset: 'CALIDAD GRÁFICA',
    resolutionScale: 'ESCALA DE RESOLUCIÓN',
    shadowQuality: 'CALIDAD DE SOMBRAS',
    bloom: 'BRILLO BLOOM',
    motionBlur: 'DESENFOQUE DE MOV.',
    antiAliasing: 'ANTI-ALIASING (FXAA)',
    crowdDensity: 'DENSIDAD DEL PÚBLICO',
    arenaLighting: 'ILUMINACIÓN DEL ESTADIO',
    brightness: 'BRILLO / EXPOSICIÓN',
    masterAudio: 'AUDIO PRINCIPAL',
    sfxVolume: 'VOLUMEN EFECTOS',
    crowdVolume: 'VOLUMEN PÚBLICO',
    announcerVoiceAudio: 'VOZ DEL ANUNCIADOR',
    musicVolume: 'VOLUMEN MÚSICA',
    fightDucking: 'ATENUAR MÚSICA EN PELEA',
    musicInFight: 'MÚSICA EN COMBATES',
  },
  customizer: {
    title: 'Personalizar Controles',
    subtitle: 'Arrastra botones/joystick para mover · Toca para cambiar tamaño',
    allButtons: 'Tamaño de Botones',
    transparency: 'Transparencia',
    center: 'Centrar',
    sizeSuffix: 'Tamaño',
  },
  career: {
    tabs: {
      home: 'INICIO',
      training: 'ENTRENAMIENTO',
      social: 'RED SOCIAL',
      shop: 'EQUIPAMIENTO',
      history: 'HISTORIAL',
    },
    fightInfo: 'INFO DEL COMBATE',
    contractBonuses: 'BONOS DEL CONTRATO',
    championshipStatus: 'ESTADO DEL TÍTULO',
    fightHistory: 'HISTORIAL DE PELEAS',
    myRank: 'MI RANGO',
    boxerEvolution: 'EVOLUCIÓN',
    entranceMusic: 'MÚSICA DE ENTRADA',
    trainingCamp: 'CAMPAMENTO',
    gearUpgrades: 'EQUIPO Y MEJORAS',
    socialMedia: 'RED SOCIAL',
    fightNightBtn: 'Noche de Pelea',
    backToTitleBtn: 'Volver al Menú',
    followers: 'Seguidores',
    viralHype: 'Expectación',
    purseBonus: 'Bono de Bolsa',
    postTraining: 'Publicar Entreno',
    calloutOpp: 'Retar al Rival',
    thankFans: 'Agradecer a Fans',
    alreadyPostedWeek: 'Ya publicaste esta semana · Entrena o pelea para avanzar',
    like: 'Me gusta',
    reply: 'Responder',
    replied: 'Respondido',
    verifiedFighter: 'Verificado',
  },
  hud: {
    arenaShowcase: 'VISTA DEL ESTADIO',
    skipArena: 'Saltar Intro',
    skipPreview: 'Saltar',
    skipEntrance: 'Saltar Entrada',
    skipReplay: 'Saltar Repetición',
    age: 'EDAD',
    height: 'ALTURA',
    weight: 'PESO',
    reach: 'ALCANCE',
    championship: 'CAMPEONATO',
    bout: 'COMBATE',
    boutPaused: 'Combate en Pausa',
    resumeFight: 'Reanudar Pelea',
    camera: 'Cámara',
    customizeControls: 'Personalizar Controles Táctiles',
    settingsGraphics: 'Ajustes y Gráficos',
    backToTitle: 'Salir al Menú Principal',
    returnGym: 'Abandonar y Volver al Gimnasio',
    returnBracket: 'Abandonar y Volver al Cuadro',
    victory: 'VICTORIA',
    defeat: 'DERROTA',
    rematch: 'Revancha',
    knockdown: 'CAÍDA',
    thirdKdStopped: '3.ª Caída · Combate Detenido',
    tapToGetUp: 'Toca un golpe o Dash para levantarte',
    cornerStool: 'ESQUINA DEL RING',
    readyNextRound: 'Listo para Asalto',
  },
};

export const UI_TRANSLATIONS: Record<AppLanguage, UiTranslations> = {
  en: EN,
  id: ID,
  ja: JA,
  es: ES,
};

export function getUiText(lang: AppLanguage = 'en'): UiTranslations {
  return UI_TRANSLATIONS[lang] ?? EN;
}
