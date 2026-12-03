import {
  AppLanguage,
  CareerSocialState,
  CareerState,
  FighterProfile,
  OpponentProfile,
  SocialPost,
} from '../types/game';

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getFighterTapeMeta(
  fighter: FighterProfile,
  career?: CareerState | null,
): { age: number; record: string; origin: string } {
  const h = hashString(fighter.id || fighter.name);
  const age = 22 + (h % 13); // 22..34
  if (career) {
    return {
      age,
      record: `${career.wins}-${career.losses}-0`,
      origin: fighter.origin || 'Las Vegas, USA',
    };
  }
  const ovr = Math.round(
    (fighter.baseStats.power +
      fighter.baseStats.speed +
      fighter.baseStats.defense +
      fighter.baseStats.footwork +
      fighter.baseStats.stamina +
      fighter.baseStats.chin) /
      6,
  );
  const wins = Math.max(4, Math.round((ovr - 32) * 0.55) + (h % 5));
  const losses = ovr >= 86 ? (h % 2) : Math.max(0, Math.min(8, Math.round((88 - ovr) * 0.16) + (h % 3)));
  const draws = h % 7 === 0 ? 1 : 0;
  return {
    age,
    record: `${wins}-${losses}-${draws}`,
    origin: fighter.origin || 'Las Vegas, USA',
  };
}

export function formatFollowers(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 10_000) return `${(count / 1_000).toFixed(1)}K`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return String(Math.max(0, Math.round(count)));
}

export function getSocialPurseBonusPct(hype: number): number {
  return Math.max(0, Math.min(35, Math.round(hype * 0.35)));
}

function makeHandle(name: string): string {
  const clean = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  return `@${clean || 'ironringpro'}`;
}

export function ensureCareerSocialState(
  career: CareerState,
  nextOpp: OpponentProfile,
  lang: AppLanguage = 'en',
): CareerSocialState {
  if (career.social && Array.isArray(career.social.posts)) {
    return career.social;
  }

  const handle = makeHandle(career.customName);
  const baseFollowers = Math.max(1250, 1250 + career.wins * 4200 + career.kos * 2800);
  const baseHype = Math.min(85, 18 + career.wins * 8);

  const welcomeText: Record<AppLanguage, string> = {
    en: `Fight Week #${career.week} locked in! ${career.customName} steps up against ${nextOpp.name} "${nextOpp.nickname}". Who takes it?`,
    id: `Pekan Pertandingan #${career.week} resmi dibuka! ${career.customName} siap menghadapi ${nextOpp.name} "${nextOpp.nickname}". Siapa pemenangnya?`,
    ja: `第${career.week}週ファイトウィーク決定！${career.customName} が ${nextOpp.name}「${nextOpp.nickname}」と激突。勝者はどちらか？`,
    es: `¡Semana #${career.week} confirmada! ${career.customName} se enfrenta a ${nextOpp.name} "${nextOpp.nickname}". ¿Quién se lleva la victoria?`,
  };

  const oppText: Record<AppLanguage, string> = {
    en: `Hope ${handle} is putting in the roadwork. When the bell rings, talk won't save that chin.`,
    id: `Semoga ${handle} benar-benar berlatih keras. Saat bel berbunyi, kata-kata tidak akan menyelamatkan rahangmu.`,
    ja: `${handle}、しっかり走り込んでいるといいな。ゴングが鳴ったら口先だけじゃ通用しないぞ。`,
    es: `Espero que ${handle} esté entrenando duro. Cuando suene la campana, hablar no salvará esa mandíbula.`,
  };

  const fanComment: Record<AppLanguage, string> = {
    en: 'Cannot wait for Fight Night! Looking sharp in camp.',
    id: 'Gak sabar nunggu Fight Night! Kelihatan makin tajam di latihan.',
    ja: '試合が待ちきれない！キャンプでかなり仕上がってるな。',
    es: '¡No puedo esperar a la noche de pelea! Se ve muy afilado.',
  };

  const initialPosts: SocialPost[] = [
    {
      id: `init-opp-${career.week}`,
      week: career.week,
      authorName: nextOpp.name,
      authorHandle: makeHandle(nextOpp.name),
      authorRole: 'opponent',
      verified: true,
      text: oppText[lang],
      likes: 184 + career.leagueIndex * 420,
      comments: 28 + career.leagueIndex * 45,
      tag: 'RIVALRY',
      sampleComments: [
        {
          id: 'c-init-1',
          author: 'RingSide Daily',
          handle: '@ringsidedaily',
          text: fanComment[lang],
          verified: true,
        },
      ],
    },
    {
      id: `init-promo-${career.week}`,
      week: career.week,
      authorName: 'Iron Ring Network',
      authorHandle: '@ironringtv',
      authorRole: 'media',
      verified: true,
      text: welcomeText[lang],
      likes: 410 + career.leagueIndex * 850,
      comments: 54 + career.leagueIndex * 70,
      tag: 'OFFICIAL',
      sampleComments: [],
    },
  ];

  return {
    handle,
    followers: baseFollowers,
    hype: baseHype,
    lastPostedWeek: 0,
    posts: initialPosts,
  };
}

export function createSocialPostAction(
  career: CareerState,
  action: 'training' | 'callout' | 'fans',
  nextOpp: OpponentProfile,
  lang: AppLanguage = 'en',
): CareerSocialState {
  const social = ensureCareerSocialState(career, nextOpp, lang);
  if (social.lastPostedWeek >= career.week) {
    return social;
  }

  const oppHandle = makeHandle(nextOpp.name);
  const playerTexts: Record<typeof action, Record<AppLanguage, string>> = {
    training: {
      en: `Late night bag work and footwork drills at the gym. ${career.sharpness}% sharp and ready to bring fireworks! #IronRing #FightCamp`,
      id: `Lembur pukul samsak dan latihan footwork malam ini. Ketajaman ${career.sharpness}% dan siap meledak di atas ring! #IronRing #FightCamp`,
      ja: `ジムで深夜のサンドバッグ＆フットワーク特訓。キレは${career.sharpness}%、試合で爆発させる準備は万端だ！ #IronRing`,
      es: `Trabajo nocturno en el saco y juego de pies en el gimnasio. ¡${career.sharpness}% de precisión y listos para brillar! #IronRing`,
    },
    callout: {
      en: `Hey ${oppHandle}, keep your hands high when we step inside the ring. Nobody stops my march to the belt!`,
      id: `Hei ${oppHandle}, angkat guard-mu tinggi-tinggi saat kita masuk ring nanti. Tidak ada yang bisa menghentikanku merebut sabuk juara!`,
      ja: `おい ${oppHandle}、リングに上がったらガードを上げとけよ。俺の王座への進撃は誰にも止められない！`,
      es: `Oye ${oppHandle}, mantén la guardia alta cuando subamos al ring. ¡Nadie frenará mi camino al cinturón!`,
    },
    fans: {
      en: `Huge love to all ${formatFollowers(social.followers)} supporters backing this camp. We win together on Fight Night!`,
      id: `Terima kasih sebesar-besarnya untuk ${formatFollowers(social.followers)} pendukung yang selalu mengawal camp latihan ini. Kita menang bersama di Fight Night!`,
      ja: `いつも応援してくれる${formatFollowers(social.followers)}人のファンに感謝！ファイトナイトはみんなで勝ち取ろう！`,
      es: `Gracias infinitas a los ${formatFollowers(social.followers)} seguidores que apoyan este campamento. ¡Ganamos juntos en la Noche de Pelea!`,
    },
  };

  const clapbackTexts: Record<AppLanguage, string> = {
    en: `Keep talking ${social.handle}. You're walking straight into a brick wall on fight night.`,
    id: `Terus saja bicara ${social.handle}. Kau sedang berjalan menabrak tembok baja di malam pertandingan.`,
    ja: `よく吠えるな ${social.handle}。試合当日は鉄の壁にぶつかることになるぞ。`,
    es: `Sigue hablando ${social.handle}. Vas directo contra un muro de ladrillo en la noche de pelea.`,
  };

  const fanReplies: Record<typeof action, Record<AppLanguage, string>> = {
    training: {
      en: 'Hand speed looks scary fast!',
      id: 'Kecepatan tangannya ngeri banget!',
      ja: 'ハンドスピードがエグい！',
      es: '¡Esa velocidad de manos asusta!',
    },
    callout: {
      en: 'Ohhh this rivalry is heating up! PPV worthy!',
      id: 'Waduh makin panas nih rivalitasnya! Wajib nonton!',
      ja: 'おおっ、一気にヒートアップしてきた！神試合の予感！',
      es: '¡Uff cómo se calienta esta rivalidad! Imperdible.',
    },
    fans: {
      en: 'Day one fan right here! Bring the belt home!',
      id: 'Pendukung garis keras dari hari pertama! Bawa pulang sabuknya!',
      ja: '初日からのファンです！ベルトを持ち帰ってください！',
      es: '¡Fan desde el día uno! ¡Trae ese cinturón a casa!',
    },
  };

  const followerGain =
    action === 'callout'
      ? 950 + career.leagueIndex * 1400
      : action === 'training'
        ? 620 + career.leagueIndex * 900
        : 780 + career.leagueIndex * 1100;
  const hypeGain = action === 'callout' ? 16 : action === 'training' ? 11 : 12;

  const newPosts: SocialPost[] = [
    {
      id: `player-${career.week}-${Date.now()}`,
      week: career.week,
      authorName: career.customName,
      authorHandle: social.handle,
      authorRole: 'player',
      verified: career.wins >= 2 || career.beltsWon.length > 0,
      text: playerTexts[action][lang],
      likes: Math.round(followerGain * 0.28),
      comments: Math.max(8, Math.round(followerGain * 0.03)),
      tag: action === 'callout' ? 'CALLOUT' : action === 'training' ? 'CAMP' : 'FANS',
      sampleComments: [
        {
          id: `fc-${Date.now()}`,
          author: 'Boxing Pulse',
          handle: '@boxingpulse',
          text: fanReplies[action][lang],
          verified: false,
        },
      ],
    },
  ];

  if (action === 'callout') {
    newPosts.unshift({
      id: `opp-reply-${career.week}-${Date.now()}`,
      week: career.week,
      authorName: nextOpp.name,
      authorHandle: oppHandle,
      authorRole: 'opponent',
      verified: true,
      text: clapbackTexts[lang],
      likes: Math.round(followerGain * 0.22),
      comments: Math.max(6, Math.round(followerGain * 0.025)),
      tag: 'CLAPBACK',
      sampleComments: [],
    });
  }

  return {
    ...social,
    followers: social.followers + followerGain,
    hype: Math.min(100, social.hype + hypeGain),
    lastPostedWeek: career.week,
    posts: [...newPosts, ...social.posts].slice(0, 18),
  };
}

export function likeSocialPost(
  social: CareerSocialState,
  postId: string,
): CareerSocialState {
  let hypeDelta = 0;
  const posts = social.posts.map((p) => {
    if (p.id !== postId) return p;
    const nextLiked = !p.likedByPlayer;
    if (nextLiked) hypeDelta = 1;
    return {
      ...p,
      likedByPlayer: nextLiked,
      likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)),
    };
  });
  return {
    ...social,
    hype: Math.min(100, social.hype + hypeDelta),
    posts,
  };
}

export function replySocialPost(
  social: CareerSocialState,
  postId: string,
  playerName: string,
  lang: AppLanguage = 'en',
): CareerSocialState {
  const replyText: Record<AppLanguage, string> = {
    en: 'See you under the bright lights. Ready for war.',
    id: 'Sampai jumpa di bawah sorot lampu arena. Siap tempur!',
    ja: 'アリーナのライトの下で会おう。準備はできている。',
    es: 'Nos vemos bajo las luces del estadio. Listos para la batalla.',
  };

  let added = false;
  const posts = social.posts.map((p) => {
    if (p.id !== postId || p.repliedByPlayer) return p;
    added = true;
    return {
      ...p,
      repliedByPlayer: true,
      comments: p.comments + 1,
      sampleComments: [
        ...(p.sampleComments ?? []),
        {
          id: `reply-${Date.now()}`,
          author: playerName,
          handle: social.handle,
          text: replyText[lang],
          verified: true,
        },
      ],
    };
  });

  if (!added) return social;
  return {
    ...social,
    followers: social.followers + 140,
    hype: Math.min(100, social.hype + 3),
    posts,
  };
}

export function appendPostFightSocialPosts(
  career: CareerState,
  opp: OpponentProfile,
  won: boolean,
  method: 'KO' | 'TKO' | 'UD',
  round: number,
  lang: AppLanguage = 'en',
): CareerSocialState {
  const social = ensureCareerSocialState(career, opp, lang);
  const isKo = method === 'KO' || method === 'TKO';
  const followerGain = won
    ? (isKo ? 4200 : 2600) + career.leagueIndex * 3200 + Math.round(social.hype * 35)
    : 650 + career.leagueIndex * 400;
  const nextHype = won ? Math.min(100, Math.round(social.hype * 0.45) + (isKo ? 28 : 18)) : Math.max(10, Math.round(social.hype * 0.5));

  const mediaText: Record<AppLanguage, string> = won
    ? {
        en: `BREAKING: ${career.customName} defeats ${opp.name} via ${method} in Round ${round}! Arena crowd goes wild as stock skyrockets.`,
        id: `BERITA TERKINI: ${career.customName} menaklukkan ${opp.name} lewat ${method} di Ronde ${round}! Sorakan penonton menggema di seluruh arena.`,
        ja: `速報：${career.customName} が第${round}ラウンド ${method} で ${opp.name} を撃破！会場は熱狂の渦に。`,
        es: `ÚLTIMA HORA: ¡${career.customName} vence a ${opp.name} por ${method} en el Asalto ${round}! El público estalla en el estadio.`,
      }
    : {
        en: `RESULT: ${opp.name} takes the ${method} win over ${career.customName} in Round ${round}. Time to regroup in the gym.`,
        id: `HASIL LAGA: ${opp.name} meraih kemenangan ${method} atas ${career.customName} di Ronde ${round}. Waktunya bangkit di sasana.`,
        ja: `試合結果：${opp.name} が第${round}ラウンド ${method} で ${career.customName} に勝利。ジムで立て直しへ。`,
        es: `RESULTADO: ${opp.name} gana por ${method} ante ${career.customName} en el Asalto ${round}. Hora de volver al gimnasio.`,
      };

  const mediaPost: SocialPost = {
    id: `postfight-${career.week}-${Date.now()}`,
    week: career.week + 1,
    authorName: 'Iron Ring Network',
    authorHandle: '@ironringtv',
    authorRole: 'media',
    verified: true,
    text: mediaText[lang],
    likes: Math.round(followerGain * 0.55),
    comments: Math.max(18, Math.round(followerGain * 0.06)),
    tag: won ? (isKo ? 'VIRAL KO' : 'VICTORY') : 'REMATCH?',
    sampleComments: [],
  };

  return {
    ...social,
    followers: social.followers + followerGain,
    hype: nextHype,
    posts: [mediaPost, ...social.posts].slice(0, 18),
  };
}
