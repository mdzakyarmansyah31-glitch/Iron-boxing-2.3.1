import * as THREE from 'three';
import { ArenaId, BeardStyle } from '../types/game';

function shiftHex(hex: string, amount: number): string {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, amount > 0 ? -0.04 : 0.05, amount);
  return `#${c.getHexString()}`;
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const c = new THREE.Color(hexA).lerp(new THREE.Color(hexB), THREE.MathUtils.clamp(t, 0, 1));
  return `#${c.getHexString()}`;
}

export interface FaceTextureConfig {
  eyeSpreadNorm?: number; // ~0.34 default (sinA of eye center)
  browArch?: number; // -0.5 .. 1.0
  browThickness?: number; // 0.8 .. 1.3
  mouthWidthNorm?: number; // ~0.22 default
  lipFullness?: number; // 0.8 .. 1.3
  noseWidthNorm?: number; // ~0.16 default
}

interface RingCanvasTheme {
  centerBg: string;
  midBg: string;
  edgeBg: string;
  borderHex: string;
  accentHex: string;
  title: string;
  subtitle: string;
  apronTop: string;
  apronBot: string;
  apronStripe: string;
  apronText: string;
  apronSub: string;
}

const RING_THEMES: Record<ArenaId, RingCanvasTheme> = {
  iron_garden: {
    centerBg: '#253042',
    midBg: '#1a2232',
    edgeBg: '#111722',
    borderHex: 'rgba(229, 169, 60, 0.52)',
    accentHex: 'rgba(229, 169, 60, 0.58)',
    title: 'IRON RING',
    subtitle: 'BOXING CHAMPIONSHIP',
    apronTop: '#141b29',
    apronBot: '#070a10',
    apronStripe: '#e5a93c',
    apronText: 'IRON RING FIGHT NIGHT',
    apronSub: 'TITLE BOUT',
  },
  old_school_gym: {
    centerBg: '#8c7d65',
    midBg: '#746652',
    edgeBg: '#5a4e3d',
    borderHex: 'rgba(185, 28, 28, 0.62)',
    accentHex: 'rgba(28, 25, 23, 0.55)',
    title: 'SASANA GARUDA',
    subtitle: 'EST. 1978 · BOXING GYM',
    apronTop: '#5c261b',
    apronBot: '#29120d',
    apronStripe: '#d97706',
    apronText: 'SASANA TINJU KLASIK',
    apronSub: 'SPARRING CLUB',
  },
  tokyo_korakuen: {
    centerBg: '#cbd5e1',
    midBg: '#94a3b8',
    edgeBg: '#64748b',
    borderHex: 'rgba(220, 38, 38, 0.72)',
    accentHex: 'rgba(15, 23, 42, 0.55)',
    title: 'KORAKUEN HALL',
    subtitle: 'TOKYO PRO BOXING',
    apronTop: '#7f1d1d',
    apronBot: '#18181b',
    apronStripe: '#f8fafc',
    apronText: 'TOKYO FIGHT NIGHT',
    apronSub: 'KORAKUEN',
  },
  vegas_grand: {
    centerBg: '#18181b',
    midBg: '#111114',
    edgeBg: '#09090b',
    borderHex: 'rgba(234, 179, 8, 0.78)',
    accentHex: 'rgba(250, 204, 21, 0.72)',
    title: 'LAS VEGAS',
    subtitle: 'GRAND CASINO TITLE BOUT',
    apronTop: '#29210c',
    apronBot: '#090806',
    apronStripe: '#facc15',
    apronText: 'VEGAS GRAND CHAMPIONSHIP',
    apronSub: 'VIP MAIN EVENT',
  },
  underground_warehouse: {
    centerBg: '#3f3f46',
    midBg: '#27272a',
    edgeBg: '#18181b',
    borderHex: 'rgba(249, 115, 22, 0.68)',
    accentHex: 'rgba(251, 146, 60, 0.65)',
    title: 'DOCKYARD PIT',
    subtitle: 'UNDERGROUND FIGHT CLUB',
    apronTop: '#292524',
    apronBot: '#0c0a09',
    apronStripe: '#f97316',
    apronText: 'HARBOR FIGHT CLUB',
    apronSub: 'NO RULES',
  },
  rooftop_skyline: {
    centerBg: '#1e293b',
    midBg: '#0f172a',
    edgeBg: '#090d16',
    borderHex: 'rgba(56, 189, 248, 0.62)',
    accentHex: 'rgba(125, 211, 252, 0.62)',
    title: 'SKYLINE HELIPAD',
    subtitle: 'MIDNIGHT ROOFTOP SERIES',
    apronTop: '#0c2340',
    apronBot: '#050b16',
    apronStripe: '#38bdf8',
    apronText: 'ROOFTOP SHOWDOWN',
    apronSub: 'LIVE SKYLINE',
  },
  beachfront_resort: {
    centerBg: '#e2e8f0',
    midBg: '#cbd5e1',
    edgeBg: '#94a3b8',
    borderHex: 'rgba(13, 148, 136, 0.74)',
    accentHex: 'rgba(15, 118, 110, 0.66)',
    title: 'SUNSET PAVILION',
    subtitle: 'TROPICAL COAST CLASSIC',
    apronTop: '#0f766e',
    apronBot: '#134e4a',
    apronStripe: '#fb923c',
    apronText: 'BEACHFRONT FIGHT NIGHT',
    apronSub: 'ISLAND SERIES',
  },
  london_historic_hall: {
    centerBg: '#d6ccb8',
    midBg: '#bfb299',
    edgeBg: '#9e8f75',
    borderHex: 'rgba(127, 29, 29, 0.72)',
    accentHex: 'rgba(120, 53, 15, 0.64)',
    title: 'ROYAL HALL',
    subtitle: 'LONDON HERITAGE BOXING',
    apronTop: '#450a0a',
    apronBot: '#1c0606',
    apronStripe: '#d4af37',
    apronText: 'LONDON HERITAGE TITLE',
    apronSub: 'QUEENSBERRY',
  },
  mexico_plaza_open: {
    centerBg: '#283645',
    midBg: '#1c2733',
    edgeBg: '#111822',
    borderHex: 'rgba(16, 185, 129, 0.7)',
    accentHex: 'rgba(239, 68, 68, 0.65)',
    title: 'PLAZA DE BOXEO',
    subtitle: 'NOCHE DE CAMPEONES',
    apronTop: '#064e3b',
    apronBot: '#052e16',
    apronStripe: '#ef4444',
    apronText: 'GUADALAJARA FIESTA',
    apronSub: 'GRAN PELEA',
  },
  cyber_neon_dome: {
    centerBg: '#0b1020',
    midBg: '#070a14',
    edgeBg: '#04060d',
    borderHex: 'rgba(6, 182, 212, 0.85)',
    accentHex: 'rgba(232, 121, 249, 0.78)',
    title: 'CYBER DOME',
    subtitle: 'NEO-TOKYO COMBAT LEAGUE',
    apronTop: '#08182e',
    apronBot: '#050814',
    apronStripe: '#06b6d4',
    apronText: 'NEON COMBAT ARENA',
    apronSub: 'CYBER PPV',
  },
};

export function createRingCanvasTexture(
  maxAnisotropy: number,
  arenaId: ArenaId = 'iron_garden',
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const theme = RING_THEMES[arenaId] ?? RING_THEMES.iron_garden;

  const bg = ctx.createRadialGradient(size / 2, size / 2, 40, size / 2, size / 2, size * 0.7);
  bg.addColorStop(0, theme.centerBg);
  bg.addColorStop(0.62, theme.midBg);
  bg.addColorStop(1, theme.edgeBg);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Fine woven canvas fabric grid
  ctx.strokeStyle =
    arenaId === 'old_school_gym' || arenaId === 'london_historic_hall' || arenaId === 'beachfront_resort'
      ? 'rgba(0, 0, 0, 0.045)'
      : 'rgba(255, 255, 255, 0.028)';
  ctx.lineWidth = 1;
  for (let i = 0; i < size; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Subtle stitched canvas panel seams & scuff patina
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.lineWidth = 2;
  for (const offset of [size * 0.25, size * 0.5, size * 0.75]) {
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset, size);
    ctx.stroke();
  }
  const scuffCount = arenaId === 'old_school_gym' || arenaId === 'underground_warehouse' ? 620 : 380;
  for (let i = 0; i < scuffCount; i++) {
    const px = ((i * 197) % 860) + 82;
    const py = ((i * 313) % 860) + 82;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.022)' : 'rgba(10,14,22,0.075)';
    ctx.beginPath();
    ctx.ellipse(px, py, 8 + (i % 14), 3 + (i % 6), (i * 0.4) % Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = theme.borderHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(56, 56, size - 112, size - 112);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 76, size - 152, size - 152);

  ctx.fillStyle = 'rgba(185, 28, 28, 0.46)';
  ctx.beginPath();
  ctx.moveTo(56, 56);
  ctx.lineTo(210, 56);
  ctx.lineTo(56, 210);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(29, 78, 216, 0.46)';
  ctx.beginPath();
  ctx.moveTo(size - 56, size - 56);
  ctx.lineTo(size - 210, size - 56);
  ctx.lineTo(size - 56, size - 210);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(size / 2, size / 2);

  ctx.strokeStyle = theme.accentHex;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 178, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 152, 0, Math.PI * 2);
  ctx.stroke();

  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * 155, Math.sin(ang) * 155);
    ctx.lineTo(Math.cos(ang) * 174, Math.sin(ang) * 174);
    ctx.stroke();
  }

  const lightCanvas =
    arenaId === 'tokyo_korakuen' || arenaId === 'london_historic_hall' || arenaId === 'beachfront_resort';
  ctx.fillStyle = lightCanvas ? 'rgba(15, 23, 42, 0.36)' : 'rgba(248, 250, 252, 0.34)';
  ctx.font = '800 50px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(theme.title, 0, -18);

  ctx.fillStyle = theme.accentHex;
  ctx.font = '800 24px sans-serif';
  ctx.fillText(theme.subtitle, 0, 28);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createApronTexture(
  maxAnisotropy: number,
  arenaId: ArenaId = 'iron_garden',
): THREE.CanvasTexture {
  const width = 1024;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const theme = RING_THEMES[arenaId] ?? RING_THEMES.iron_garden;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, theme.apronTop);
  grad.addColorStop(0.55, theme.apronBot);
  grad.addColorStop(1, '#05070b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle vertical vinyl tension folds
  for (let x = 24; x < width; x += 64) {
    const fold = ctx.createLinearGradient(x - 10, 0, x + 10, 0);
    fold.addColorStop(0, 'rgba(0,0,0,0)');
    fold.addColorStop(0.5, 'rgba(255,255,255,0.035)');
    fold.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fold;
    ctx.fillRect(x - 10, 12, 20, height - 20);
  }

  ctx.fillStyle = theme.apronStripe;
  ctx.fillRect(0, 0, width, 11);
  ctx.fillRect(0, height - 8, width, 8);

  // Flanking badge plates
  for (const bx of [118, width - 118]) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(bx - 78, height / 2 - 42, 156, 84);
    ctx.strokeStyle = theme.apronStripe;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx - 78, height / 2 - 42, 156, 84);
    ctx.fillStyle = theme.apronStripe;
    ctx.font = '800 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('IRON RING', bx, height / 2 - 11);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 14px sans-serif';
    ctx.fillText(theme.apronSub, bx, height / 2 + 18);
  }

  ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
  ctx.font = '800 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(theme.apronText, width / 2, height / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createArenaPosterTexture(
  variant: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 512;
  const h = 720;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const palettes = [
    { bgTop: '#24090f', bgBot: '#090b12', accent: '#ef4444', gold: '#fbbf24', tag: 'MAIN EVENT', titleA: 'DRAGO', titleB: 'VS REYES', sub: 'HEAVYWEIGHT WORLD TITLE' },
    { bgTop: '#0d1b38', bgBot: '#070a12', accent: '#38bdf8', gold: '#eab308', tag: 'CHAMPIONSHIP SERIES', titleA: 'IRON RING', titleB: 'UNDISPUTED', sub: 'LIVE CHAMPIONSHIP ARENA' },
    { bgTop: '#2b1808', bgBot: '#090b12', accent: '#f59e0b', gold: '#fde68a', tag: 'FRIDAY FIGHT NIGHT', titleA: 'KNOCKOUT', titleB: 'KINGS', sub: '12 ROUNDS • NO MERCY' },
    { bgTop: '#1c102b', bgBot: '#080910', accent: '#f43f5e', gold: '#e2e8f0', tag: 'WORLD FEDERATION', titleA: 'CHAMPIONS', titleB: 'LEGACY', sub: 'LAS VEGAS • TOKYO • LONDON' },
  ];
  const p = palettes[((variant % palettes.length) + palettes.length) % palettes.length];

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, p.bgTop);
  bg.addColorStop(0.55, '#111521');
  bg.addColorStop(1, p.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Diagonal arena spotlight rays behind poster graphic
  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.moveTo(w * 0.12, 0);
  ctx.lineTo(w * 0.42, 0);
  ctx.lineTo(w * 0.78, h * 0.75);
  ctx.lineTo(w * 0.26, h * 0.75);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.gold;
  ctx.globalAlpha = 0.14;
  ctx.beginPath();
  ctx.moveTo(w * 0.62, 0);
  ctx.lineTo(w * 0.88, 0);
  ctx.lineTo(w * 0.45, h * 0.78);
  ctx.lineTo(w * 0.18, h * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Outer border & top banner bar
  ctx.strokeStyle = p.gold;
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  ctx.fillStyle = p.accent;
  ctx.fillRect(34, 38, w - 68, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.tag, w / 2, 60);

  // Center championship emblem / silhouette artwork
  ctx.save();
  ctx.translate(w / 2, h * 0.44);
  ctx.strokeStyle = p.gold;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 128, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(8, 11, 18, 0.72)';
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.fill();

  if (variant % 2 === 0) {
    // Facing fighter silhouettes
    for (const side of [-1, 1]) {
      ctx.fillStyle = side < 0 ? 'rgba(248, 250, 252, 0.85)' : p.accent;
      ctx.beginPath();
      ctx.ellipse(side * 46, -26, 26, 33, side * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(side * 16, 18);
      ctx.lineTo(side * 90, 12);
      ctx.lineTo(side * 96, 86);
      ctx.lineTo(side * 10, 86);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Championship belt star & gloves crest
    ctx.fillStyle = p.gold;
    ctx.beginPath();
    ctx.ellipse(0, 4, 88, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(0, 4, 64, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.accent;
    ctx.font = '900 30px sans-serif';
    ctx.fillText('CHAMP', 0, 6);
  }
  ctx.restore();

  // Main headline typography
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 62px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.titleA, w / 2, h * 0.71);

  ctx.fillStyle = p.gold;
  ctx.font = '900 54px sans-serif';
  ctx.fillText(p.titleB, w / 2, h * 0.79);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.84)';
  ctx.font = '700 21px sans-serif';
  ctx.fillText(p.sub, w / 2, h * 0.88);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createFasciaBannerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#0b1020');
  grad.addColorStop(0.25, '#3b0a18');
  grad.addColorStop(0.5, '#111827');
  grad.addColorStop(0.75, '#0f2347');
  grad.addColorStop(1, '#0b1020');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#e5a93c';
  ctx.fillRect(0, 0, w, 6);
  ctx.fillRect(0, h - 6, w, 6);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('IRON RING CHAMPIONSHIP   •   LIVE MAIN EVENT   •   PPV', w / 2, h / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createJumbotronTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.5, '#1e293b');
  bg.addColorStop(1, '#090d16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, w * 0.5, 14);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(w * 0.5, 0, w * 0.5, 14);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, h - 10, w, 10);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 58px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('IRON RING', w / 2, h * 0.42);

  ctx.fillStyle = '#eab308';
  ctx.font = '800 26px sans-serif';
  ctx.fillText('WORLD CHAMPIONSHIP ARENA', w / 2, h * 0.72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createWalkoutSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#450a0a');
  grad.addColorStop(0.32, '#0f172a');
  grad.addColorStop(0.68, '#0f172a');
  grad.addColorStop(1, '#172554');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 66px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FIGHTERS ENTRANCE', w / 2, h * 0.43);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 28px sans-serif';
  ctx.fillText('WALKOUT TUNNEL  •  EXIT TO LOCKER ROOMS', w / 2, h * 0.76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createArenaFloorTexture(
  maxAnisotropy: number,
  arenaId: ArenaId = 'iron_garden',
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  if (arenaId === 'old_school_gym' || arenaId === 'london_historic_hall' || arenaId === 'beachfront_resort') {
    return createWoodFloorTexture(
      maxAnisotropy,
      arenaId === 'london_historic_hall' ? 'mahogany' : arenaId === 'beachfront_resort' ? 'deck' : 'oak',
    );
  }

  if (arenaId === 'cyber_neon_dome') {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.32)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(32, 32, size - 64, size - 64);
  } else if (arenaId === 'underground_warehouse' || arenaId === 'rooftop_skyline') {
    ctx.fillStyle = arenaId === 'rooftop_skyline' ? '#1e2430' : '#18181b';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 3;
    for (let y = 0; y < size; y += 128) {
      for (let x = 0; x < size; x += 128) {
        ctx.strokeRect(x, y, 128, 128);
      }
    }
    for (let i = 0; i < 2200; i++) {
      const px = (i * 83) % size;
      const py = (i * 137) % size;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.22)';
      ctx.fillRect(px, py, 3, 3);
    }
  } else if (arenaId === 'mexico_plaza_open') {
    ctx.fillStyle = '#2d1c14';
    ctx.fillRect(0, 0, size, size);
    const step = 64;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const shade = ((x / step + y / step) % 2 === 0 ? 48 : 38);
        ctx.fillStyle = `rgb(${shade + 14}, ${shade}, ${shade - 8})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  } else {
    ctx.fillStyle = arenaId === 'vegas_grand' ? '#17090d' : '#0d111a';
    ctx.fillRect(0, 0, size, size);
    const step = 64;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const shade = ((x / step + y / step) % 2 === 0 ? 14 : 18);
        ctx.fillStyle =
          arenaId === 'vegas_grand'
            ? `rgb(${shade + 18}, ${shade + 4}, ${shade + 8})`
            : `rgb(${shade}, ${shade + 3}, ${shade + 10})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
    for (let i = 0; i < 1600; i++) {
      const px = (i * 97) % size;
      const py = (i * 151) % size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(px, py, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createBrickWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#332b26';
  ctx.fillRect(0, 0, size, size);

  const brickH = 32;
  const brickW = 64;
  const rows = size / brickH;
  const cols = size / brickW;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (brickW / 2);
    for (let c = -1; c <= cols; c++) {
      const bx = c * brickW + offset;
      const by = r * brickH;
      const seed = (r * 31 + (c + 3) * 17) % 23;
      const red = 88 + seed;
      const green = 42 + (seed >> 1);
      const blue = 32 + (seed >> 2);
      ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
      ctx.fillRect(bx + 2, by + 2, brickW - 4, brickH - 4);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(bx + 2, by + brickH - 6, brickW - 4, 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWoodFloorTexture(
  maxAnisotropy: number,
  style: 'oak' | 'mahogany' | 'deck' = 'oak',
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const baseR = style === 'mahogany' ? 58 : style === 'deck' ? 92 : 112;
  const baseG = style === 'mahogany' ? 32 : style === 'deck' ? 62 : 76;
  const baseB = style === 'mahogany' ? 22 : style === 'deck' ? 40 : 44;

  ctx.fillStyle = `rgb(${baseR - 14}, ${baseG - 10}, ${baseB - 6})`;
  ctx.fillRect(0, 0, size, size);

  const plankH = 32;
  for (let y = 0; y < size; y += plankH) {
    const row = y / plankH;
    const xOff = (row % 2) * 80;
    for (let x = -128; x < size; x += 128) {
      const v = ((row * 13 + ((x + 128) / 128) * 7) % 18) - 9;
      ctx.fillStyle = `rgb(${baseR + v}, ${baseG + Math.round(v * 0.7)}, ${baseB + Math.round(v * 0.5)})`;
      ctx.fillRect(x + xOff + 1, y + 1, 126, plankH - 2);
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(x + xOff + 1, y + plankH * 0.45, 126, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCorrugatedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  for (let x = 0; x < size; x += 16) {
    const g = ctx.createLinearGradient(x, 0, x + 16, 0);
    g.addColorStop(0, '#1e2229');
    g.addColorStop(0.35, '#3b424f');
    g.addColorStop(0.7, '#252a33');
    g.addColorStop(1, '#181b21');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 16, size);
  }
  // Rust streaks & panel seam
  ctx.fillStyle = 'rgba(124, 45, 18, 0.18)';
  ctx.fillRect(0, size * 0.72, size, size * 0.28);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSkyscraperWindowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, w, h);

  for (let y = 10; y < h - 10; y += 14) {
    for (let x = 8; x < w - 8; x += 14) {
      const seed = (x * 19 + y * 37) % 11;
      if (seed < 4) {
        ctx.fillStyle = seed === 0 ? '#fde68a' : seed === 1 ? '#bae6fd' : '#38bdf8';
        ctx.fillRect(x, y, 8, 7);
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x, y, 8, 7);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSkyDomeTexture(
  topHex: string,
  midHex: string,
  botHex: string,
  sunGlowHex?: string,
  hasStars = false,
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, topHex);
  g.addColorStop(0.55, midHex);
  g.addColorStop(1, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  if (hasStars) {
    for (let i = 0; i < 190; i++) {
      const sx = (i * 131) % w;
      const sy = (i * 59) % Math.round(h * 0.62);
      ctx.fillStyle = i % 4 === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(226,232,240,0.45)';
      ctx.fillRect(sx, sy, i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 2 : 1);
    }
  }

  if (sunGlowHex) {
    const sun = ctx.createRadialGradient(w * 0.5, h * 0.68, 6, w * 0.5, h * 0.68, w * 0.24);
    sun.addColorStop(0, sunGlowHex);
    sun.addColorStop(0.35, 'rgba(251, 146, 60, 0.45)');
    sun.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLightBeamTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(255, 245, 220, 0.85)');
  grad.addColorStop(0.25, 'rgba(255, 243, 214, 0.42)');
  grad.addColorStop(0.7, 'rgba(255, 243, 214, 0.14)');
  grad.addColorStop(1, 'rgba(255, 243, 214, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    8,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export interface AnatomicalTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  alphaMap?: THREE.CanvasTexture;
}

/**
 * Generates realistic UV-aligned torso skin albedo + anatomical muscle bump map
 * u = 0.5 is front center (+Z), v = 1 is top shoulders/collarbone, v = 0 is waist.
 */
export function createTorsoSkinTextures(
  baseSkinHex: string,
  maxAnisotropy: number,
): AnatomicalTextureSet {
  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const shadowTone = shiftHex(baseSkinHex, -0.14);
  const deepCrease = shiftHex(baseSkinHex, -0.2);
  const highlightTone = shiftHex(baseSkinHex, 0.1);
  const warmFlush = mixHex(baseSkinHex, '#b8503c', 0.18);
  const coolHollow = mixHex(baseSkinHex, '#424c62', 0.09);

  ctx.fillStyle = baseSkinHex;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle organic melanin & hemoglobin tonal clouds across torso (fades cleanly near top/bottom seams)
  for (let i = 0; i < 18; i++) {
    const px = size * (0.14 + ((i * 73) % 72) / 100);
    const py = size * (0.14 + ((i * 41) % 72) / 100);
    const rad = 32 + (i % 4) * 14;
    const tone = i % 3 === 0 ? warmFlush : i % 3 === 1 ? highlightTone : coolHollow;
    const cloud = ctx.createRadialGradient(px, py, 2, px, py, rad);
    cloud.addColorStop(0, tone);
    cloud.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cloud;
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const cx = size * 0.5;

  // Soft anatomical suprasternal hollow & subtle upper-chest warmth (no hard drawn lines)
  const hollowGrad = ctx.createRadialGradient(cx, size * 0.142, 1, cx, size * 0.142, 14);
  hollowGrad.addColorStop(0, shadowTone);
  hollowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hollowGrad;
  ctx.globalAlpha = 0.24;
  ctx.beginPath();
  ctx.ellipse(cx, size * 0.142, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Gentle upper-chest warm tone flush that blends back to baseSkinHex at top seam (y = 0)
  const chestShade = ctx.createLinearGradient(0, size * 0.02, 0, size * 0.48);
  chestShade.addColorStop(0, baseSkinHex);
  chestShade.addColorStop(0.28, warmFlush);
  chestShade.addColorStop(1, baseSkinHex);
  ctx.fillStyle = chestShade;
  ctx.globalAlpha = 0.24;
  ctx.fillRect(size * 0.14, size * 0.02, size * 0.72, size * 0.46);
  ctx.globalAlpha = 1;

  // Soft sculpted pectoral highlights (light/shadow volume comes cleanly from 3D geometry without dark stroke lines)
  for (const side of [-1, 1]) {
    const px = cx + side * 46;
    const py = size * 0.295;
    const pecGrad = ctx.createRadialGradient(px - side * 4, py - 10, 6, px, py + 6, 48);
    pecGrad.addColorStop(0, highlightTone);
    pecGrad.addColorStop(0.68, baseSkinHex);
    pecGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pecGrad;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.ellipse(px, py, 45, 35, side * -0.1, 0, Math.PI * 2);
    ctx.fill();

    const bGrad = bCtx.createRadialGradient(px, py - 5, 4, px, py, 44);
    bGrad.addColorStop(0, '#aaaaaa');
    bGrad.addColorStop(0.75, '#868686');
    bGrad.addColorStop(1, '#808080');
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.ellipse(px, py, 42, 32, 0, 0, Math.PI * 2);
    bCtx.fill();

    // Realistic muted areola detail
    ctx.globalAlpha = 0.44;
    ctx.fillStyle = deepCrease;
    ctx.beginPath();
    ctx.arc(cx + side * 56, size * 0.335, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Soft abdominal highlight fullness without dark outline rings or sternum lines
  for (let row = 0; row < 3; row++) {
    const ay = size * (0.48 + row * 0.112);
    for (const side of [-1, 1]) {
      const ax = cx + side * 21;
      const abGrad = ctx.createRadialGradient(ax, ay - 3, 2, ax, ay, 22);
      abGrad.addColorStop(0, highlightTone);
      abGrad.addColorStop(0.65, baseSkinHex);
      abGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = abGrad;
      ctx.globalAlpha = 0.26;
      ctx.beginPath();
      ctx.ellipse(ax, ay, 18, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      const abBump = bCtx.createRadialGradient(ax, ay - 2, 2, ax, ay, 20);
      abBump.addColorStop(0, '#9c9c9c');
      abBump.addColorStop(0.75, '#848484');
      abBump.addColorStop(1, '#808080');
      bCtx.fillStyle = abBump;
      bCtx.beginPath();
      bCtx.ellipse(ax, ay, 17, 14, 0, 0, Math.PI * 2);
      bCtx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Soft navel shadow (no hard rim)
  const navelGrad = ctx.createRadialGradient(cx, size * 0.805, 0.5, cx, size * 0.805, 4.5);
  navelGrad.addColorStop(0, deepCrease);
  navelGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = navelGrad;
  ctx.globalAlpha = 0.52;
  ctx.beginPath();
  ctx.ellipse(cx, size * 0.805, 3.2, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Subtle organic skin pore & sweat sheen grain
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.032)';
    ctx.fillRect(x, y, 1.4, 1.4);
    if (i % 3 === 0) {
      bCtx.fillStyle = i % 2 === 0 ? '#888888' : '#787878';
      bCtx.fillRect(x, y, 1.4, 1.4);
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates smooth, natural athletic skin texture with subtle tonal variation & micro-pores
 * for neck, arms, and legs without artificial vertical stripes or dark vein strokes.
 */
export function createLimbSkinTextures(
  baseSkinHex: string,
  maxAnisotropy: number,
): AnatomicalTextureSet {
  const size = 256;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const highlightTone = shiftHex(baseSkinHex, 0.085);
  const shadowTone = shiftHex(baseSkinHex, -0.075);
  const warmTone = mixHex(baseSkinHex, '#b8503c', 0.14);

  ctx.fillStyle = baseSkinHex;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle organic skin undertone variation (soft vascular warmth + smooth muscular highlight clouds)
  for (let i = 0; i < 16; i++) {
    const px = ((i * 59) % (size - 40)) + 20;
    const py = ((i * 83) % (size - 40)) + 20;
    const r = 28 + (i % 3) * 14;
    const g = ctx.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, i % 3 === 0 ? warmTone : i % 3 === 1 ? highlightTone : shadowTone);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.globalAlpha = 0.13;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Soft anatomical highlight ridge & joint warmth (seamless across u=0..1, no drawn lines)
  const frontHighlight = ctx.createRadialGradient(size * 0.5, size * 0.45, 8, size * 0.5, size * 0.45, size * 0.34);
  frontHighlight.addColorStop(0, highlightTone);
  frontHighlight.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = frontHighlight;
  ctx.globalAlpha = 0.14;
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 1;

  // Organic skin micro-pores
  for (let i = 0; i < 2200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.026)' : 'rgba(0,0,0,0.028)';
    ctx.fillRect(x, y, 1.3, 1.3);
    if (i % 2 === 0) {
      bCtx.fillStyle = i % 4 === 0 ? '#898989' : '#777777';
      bCtx.fillRect(x, y, 1.3, 1.3);
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates high-detail UV-aligned human face texture (u = 0.5 is face front, v = 1 is crown / canvas y = 0).
 * Coordinates match buildSculptedHeadGeometry vertex positions 1:1.
 */
export function createFaceTextures(
  baseSkinHex: string,
  hairHex: string,
  beardStyle: BeardStyle,
  maxAnisotropy: number,
  config: FaceTextureConfig = {},
): AnatomicalTextureSet {
  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const shadowTone = shiftHex(baseSkinHex, -0.15);
  const deepTone = shiftHex(baseSkinHex, -0.26);
  const warmFlush = mixHex(baseSkinHex, '#b54e3c', 0.16);
  const highlightTone = shiftHex(baseSkinHex, 0.12);

  const eyeSpreadNorm = config.eyeSpreadNorm ?? 0.34;
  const browArch = config.browArch ?? 0.3;
  const browThick = config.browThickness ?? 1.0;
  const mouthWidthNorm = config.mouthWidthNorm ?? 0.22;
  const lipFull = config.lipFullness ?? 1.0;
  const noseWidthNorm = config.noseWidthNorm ?? 0.16;

  // Convert normalized sinA (~u offset) to exact canvas pixels
  const sinToPx = (s: number) => (Math.asin(THREE.MathUtils.clamp(s, -0.98, 0.98)) / (Math.PI * 2)) * size;
  const eyeCenterPx = sinToPx(eyeSpreadNorm); // ~28 px
  const mouthHalfPx = sinToPx(mouthWidthNorm); // ~18 px
  const noseWingPx = sinToPx(noseWidthNorm * 0.65); // ~8.5 px

  // Exact v -> canvas Y alignment with buildSculptedHeadGeometry
  const eyeY = size * 0.5; // v = 0.50
  const browY = size * 0.43; // v = 0.57
  const noseBaseY = size * 0.66; // v = 0.34
  const mouthY = size * 0.775; // v = 0.225

  ctx.fillStyle = baseSkinHex;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const cx = size * 0.5;

  // Forehead highlight & smooth natural skin radiance (v ~ 0.64..0.78 -> y = 0.22..0.36)
  const fhGrad = ctx.createRadialGradient(cx, size * 0.28, 6, cx, size * 0.28, 58);
  fhGrad.addColorStop(0, highlightTone);
  fhGrad.addColorStop(1, baseSkinHex);
  ctx.fillStyle = fhGrad;
  ctx.globalAlpha = 0.48;
  ctx.fillRect(cx - 64, size * 0.16, 128, 84);

  // Subtle nasal bridge & malar capillary warmth
  const noseWarm = ctx.createRadialGradient(cx, size * 0.61, 2, cx, size * 0.61, 17);
  noseWarm.addColorStop(0, warmFlush);
  noseWarm.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = noseWarm;
  ctx.globalAlpha = 0.24;
  ctx.beginPath();
  ctx.arc(cx, size * 0.61, 17, 0, Math.PI * 2);
  ctx.fill();

  // Subtle natural orbital shading & feathered groomed eyebrows (clean realistic look matching portrait photos)
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeCenterPx;
    const orbGrad = ctx.createRadialGradient(ex, eyeY - 1.5, 3, ex, eyeY, 19);
    orbGrad.addColorStop(0, shadowTone);
    orbGrad.addColorStop(0.65, shadowTone);
    orbGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = orbGrad;
    ctx.globalAlpha = 0.30;
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 16.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gentle glabella contour between brows (subtle, not harsh)
    ctx.strokeStyle = shadowTone;
    ctx.lineWidth = 1.25;
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.moveTo(cx + side * 4.5, browY - 2);
    ctx.lineTo(cx + side * 3.8, browY + 5);
    ctx.stroke();

    // Soft sculpted brow undertone + 36 fine feathered eyebrow hair strokes
    const browColor = mixHex(hairHex, '#181412', 0.3);
    ctx.strokeStyle = browColor;
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.75 * browThick;
    ctx.globalAlpha = 0.48;
    ctx.beginPath();
    ctx.moveTo(cx + side * (eyeCenterPx - 12.5), browY + 0.5);
    ctx.quadraticCurveTo(
      cx + side * (eyeCenterPx + 0.5),
      browY - (2.4 + browArch * 1.9),
      cx + side * (eyeCenterPx + 14.5),
      browY + 0.9,
    );
    ctx.stroke();

    ctx.lineCap = 'round';
    ctx.lineWidth = 1.12 * browThick;
    ctx.globalAlpha = 0.9;
    const hairCount = 36;
    for (let h = 0; h < hairCount; h++) {
      const t = h / (hairCount - 1);
      const hx = cx + side * (eyeCenterPx - 13.5 + t * 28.5);
      const arch = Math.sin(t * Math.PI) * (2.3 + browArch * 2.0) - t * 1.1;
      const hy = browY - arch;
      const strokeHalfH = (2.25 - t * 0.75) * browThick;
      ctx.beginPath();
      ctx.moveTo(hx, hy + strokeHalfH);
      ctx.lineTo(hx + side * (1.8 + t * 1.3), hy - strokeHalfH);
      ctx.stroke();

      bCtx.strokeStyle = '#aeaeae';
      bCtx.lineWidth = 1.2;
      bCtx.beginPath();
      bCtx.moveTo(hx, hy + strokeHalfH);
      bCtx.lineTo(hx + side * 2.0, hy - strokeHalfH);
      bCtx.stroke();
    }
  }

  // Cheekbone vascular warmth, malar highlight & crisp jawline taper shading
  for (const side of [-1, 1]) {
    const malarX = cx + side * 34;
    const chGrad = ctx.createRadialGradient(malarX, size * 0.58, 3, malarX, size * 0.58, 25);
    chGrad.addColorStop(0, warmFlush);
    chGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = chGrad;
    ctx.globalAlpha = 0.34;
    ctx.beginPath();
    ctx.ellipse(malarX, size * 0.59, 25, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheekbone top specular edge
    ctx.fillStyle = highlightTone;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.ellipse(malarX, size * 0.562, 16, 6.5, side * -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Sub-cheek hollow & temple contour
    const hollowGrad = ctx.createRadialGradient(
      cx + side * 43,
      size * 0.71,
      2,
      cx + side * 43,
      size * 0.71,
      24,
    );
    hollowGrad.addColorStop(0, shadowTone);
    hollowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hollowGrad;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.ellipse(cx + side * 43, size * 0.71, 22, 13, side * -0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted nasal bridge highlight, clean sidewall gradient & soft alar contour
  ctx.fillStyle = highlightTone;
  ctx.globalAlpha = 0.44;
  ctx.beginPath();
  ctx.ellipse(cx, size * 0.555, 3.3, 22.5, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const side of [-1, 1]) {
    // Lateral nose sidewall shadow
    const nwGrad = ctx.createLinearGradient(cx + side * 3, 0, cx + side * 13, 0);
    nwGrad.addColorStop(0, 'rgba(0,0,0,0)');
    nwGrad.addColorStop(0.55, shadowTone);
    nwGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = nwGrad;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(cx + (side > 0 ? 3 : -13), size * 0.46, 10, size * 0.19);

    // Alar nostril crease
    ctx.strokeStyle = shadowTone;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.arc(cx + side * noseWingPx, noseBaseY - 4, 4.4, side > 0 ? -0.4 : Math.PI - 1.2, side > 0 ? 1.2 : Math.PI + 0.4);
    ctx.stroke();

    // Subtle recessed underside nostril shadow
    ctx.fillStyle = deepTone;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.ellipse(cx + side * (noseWingPx * 0.65), noseBaseY + 1.5, 2.8, 1.55, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft Nasolabial contour & Philtrum columns
  ctx.strokeStyle = shadowTone;
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.14;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * (noseWingPx + 3), noseBaseY - 2);
    ctx.quadraticCurveTo(cx + side * (mouthHalfPx + 4), size * 0.72, cx + side * (mouthHalfPx + 2), mouthY + 8);
    ctx.stroke();
  }
  ctx.strokeStyle = highlightTone;
  ctx.lineWidth = 1.35;
  ctx.globalAlpha = 0.38;
  ctx.beginPath();
  ctx.moveTo(cx - 2.5, noseBaseY + 4);
  ctx.lineTo(cx - 2.1, mouthY - 8);
  ctx.moveTo(cx + 2.5, noseBaseY + 4);
  ctx.lineTo(cx + 2.1, mouthY - 8);
  ctx.stroke();

  // Realistic Photo-Matched Natural Lips (clean Cupid's bow & hydrated cushion, no dark cartoon line)
  const lipUpperHex = mixHex(shiftHex(baseSkinHex, -0.11), '#8c4743', 0.30);
  const lipLowerHex = mixHex(shiftHex(baseSkinHex, -0.04), '#a85e58', 0.32);
  const upperLipH = 4.4 * lipFull;
  const lowerLipH = 5.2 * lipFull;

  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = lipUpperHex;
  ctx.beginPath();
  ctx.moveTo(cx - mouthHalfPx, mouthY);
  ctx.quadraticCurveTo(cx - mouthHalfPx * 0.42, mouthY - upperLipH * 1.15, cx, mouthY - upperLipH * 0.66);
  ctx.quadraticCurveTo(cx + mouthHalfPx * 0.42, mouthY - upperLipH * 1.15, cx + mouthHalfPx, mouthY);
  ctx.quadraticCurveTo(cx, mouthY + 1.2, cx - mouthHalfPx, mouthY);
  ctx.fill();

  const lowerGrad = ctx.createRadialGradient(
    cx,
    mouthY + lowerLipH * 0.55,
    1.5,
    cx,
    mouthY + lowerLipH * 0.5,
    mouthHalfPx * 0.9,
  );
  lowerGrad.addColorStop(0, lipLowerHex);
  lowerGrad.addColorStop(0.72, lipLowerHex);
  lowerGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lowerGrad;
  ctx.globalAlpha = 0.68;
  ctx.beginPath();
  ctx.ellipse(cx, mouthY + 0.9, mouthHalfPx * 0.88, lowerLipH, 0, 0, Math.PI);
  ctx.fill();

  // Subtle lower-lip cushion highlight
  ctx.fillStyle = highlightTone;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.ellipse(cx, mouthY + lowerLipH * 0.42, mouthHalfPx * 0.44, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp natural lip parting crease & soft commissures
  ctx.strokeStyle = deepTone;
  ctx.lineWidth = 1.35;
  ctx.globalAlpha = 0.56;
  ctx.beginPath();
  ctx.moveTo(cx - mouthHalfPx, mouthY + 0.3);
  ctx.quadraticCurveTo(cx - mouthHalfPx * 0.35, mouthY - 0.5, cx, mouthY + 0.45);
  ctx.quadraticCurveTo(cx + mouthHalfPx * 0.35, mouthY - 0.5, cx + mouthHalfPx, mouthY + 0.3);
  ctx.stroke();

  ctx.fillStyle = deepTone;
  ctx.globalAlpha = 0.26;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * (mouthHalfPx + 0.7), mouthY + 0.5, 2.2, 1.25, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft mentolabial fold shadow between lower lip and chin
  ctx.fillStyle = shadowTone;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.ellipse(cx, mouthY + lowerLipH + 8, mouthHalfPx * 0.7, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Facial hair with groomed underlying shadow + layered dense hair/stubble strokes
  if (beardStyle !== 'none') {
    const beardBaseHex = mixHex(hairHex, '#1c1512', 0.16);
    const beardLightHex = shiftHex(hairHex, 0.08);
    const drawSoftBeardBase = (
      areaX: number,
      areaY: number,
      rx: number,
      ry: number,
      alpha: number,
    ) => {
      const grad = ctx.createRadialGradient(areaX, areaY, rx * 0.2, areaX, areaY, Math.max(rx, ry));
      grad.addColorStop(0, beardBaseHex);
      grad.addColorStop(0.75, beardBaseHex);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.ellipse(areaX, areaY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Carve clean mouth opening back out via soft lower-lip contrast preservation
      ctx.fillStyle = lipLowerHex;
      ctx.globalAlpha = 0.32;
      ctx.beginPath();
      ctx.ellipse(cx, mouthY + 1.0, mouthHalfPx * 0.88, lowerLipH * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawWhiskers = (
      areaX: number,
      areaY: number,
      rx: number,
      ry: number,
      count: number,
      alpha: number,
      len: number,
      excludeMouth = false,
      strokeW = 1.35,
    ) => {
      ctx.lineWidth = strokeW;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.sqrt(Math.random());
        const px = areaX + Math.cos(ang) * rx * rad;
        const py = areaY + Math.sin(ang) * ry * rad;
        if (
          excludeMouth &&
          Math.abs(px - cx) < mouthHalfPx + 2.5 &&
          py > mouthY - upperLipH - 1.5 &&
          py < mouthY + lowerLipH + 2.5
        ) {
          continue;
        }
        ctx.strokeStyle = i % 5 === 0 ? beardLightHex : beardBaseHex;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + (Math.random() - 0.5) * 1.4, py + len);
        ctx.stroke();

        bCtx.fillStyle = '#ababab';
        bCtx.fillRect(px, py, 1.5, len * 0.78);
      }
    };

    if (beardStyle === 'stubble') {
      drawSoftBeardBase(cx, size * 0.875, 42, 28, 0.16);
      drawWhiskers(cx, size * 0.726, 17, 4.5, 210, 0.4, 2.3, true);
      drawWhiskers(cx, size * 0.87, 46, 32, 720, 0.34, 2.6, true);
    } else if (beardStyle === 'goatee') {
      drawSoftBeardBase(cx, size * 0.724, 18, 4.5, 0.38);
      drawSoftBeardBase(cx, size * 0.88, 22, 22, 0.48);
      drawWhiskers(cx, size * 0.726, 19, 5, 380, 0.74, 3.6, true, 1.45);
      drawWhiskers(cx, size * 0.88, 22, 23, 660, 0.78, 4.2, true, 1.5);
    } else if (beardStyle === 'full') {
      // Sculpted full beard undertone along jaw, cheeks & chin (e.g. Finn Gallagher)
      drawSoftBeardBase(cx, size * 0.724, 20, 5.2, 0.48);
      drawSoftBeardBase(cx, size * 0.865, 58, 40, 0.64);
      drawWhiskers(cx, size * 0.726, 20.5, 5.6, 440, 0.82, 3.8, true, 1.5);
      drawWhiskers(cx, size * 0.865, 59, 43, 1750, 0.84, 4.8, true, 1.55);
    }
  }
  ctx.globalAlpha = 1;

  // Natural skin pores & micro-variation
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.032)';
    ctx.fillRect(x, y, 1.3, 1.3);
    if (i % 3 === 0) {
      bCtx.fillStyle = i % 2 === 0 ? '#8a8a8a' : '#747474';
      bCtx.fillRect(x, y, 1.3, 1.3);
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates realistic textured human iris + limbal ring + radial stroma + pupil texture
 */
export function createIrisTexture(irisHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size * 0.5;
  const cy = size * 0.5;
  const outerR = size * 0.48;
  const limbalDark = shiftHex(irisHex, -0.24);
  const brightStroma = shiftHex(irisHex, 0.14);
  const amberRing = mixHex(irisHex, '#b47a32', 0.35);

  ctx.fillStyle = limbalDark;
  ctx.fillRect(0, 0, size, size);

  // Base iris radial gradient with dark outer limbal ring
  const rad = ctx.createRadialGradient(cx, cy, outerR * 0.25, cx, cy, outerR);
  rad.addColorStop(0, amberRing);
  rad.addColorStop(0.28, brightStroma);
  rad.addColorStop(0.75, irisHex);
  rad.addColorStop(0.92, limbalDark);
  rad.addColorStop(1, '#09090b');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();

  // Radial stroma fibers
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
    ctx.strokeStyle = i % 2 === 0 ? brightStroma : limbalDark;
    ctx.globalAlpha = i % 3 === 0 ? 0.34 : 0.22;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * outerR * 0.28, cy + Math.sin(a) * outerR * 0.28);
    ctx.lineTo(cx + Math.cos(a) * outerR * 0.9, cy + Math.sin(a) * outerR * 0.9);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Deep central pupil
  ctx.fillStyle = '#070709';
  ctx.beginPath();
  ctx.arc(cx, cy, outerR * 0.36, 0, Math.PI * 2);
  ctx.fill();

  // Subtle top eyelid shadow across top edge of iris
  const lidShadow = ctx.createLinearGradient(0, 0, 0, size * 0.55);
  lidShadow.addColorStop(0, 'rgba(0,0,0,0.45)');
  lidShadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lidShadow;
  ctx.fillRect(0, 0, size, size * 0.55);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates directional fibrous hair texture & normal/bump relief for realistic hair strands
 */
export function createHairTextures(
  hairHex: string,
  maxAnisotropy: number,
): AnatomicalTextureSet {
  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const alpha = document.createElement('canvas');
  alpha.width = size;
  alpha.height = size;
  const aCtx = alpha.getContext('2d')!;

  const baseHsl = { h: 0, s: 0, l: 0 };
  new THREE.Color(hairHex).getHSL(baseHsl);
  const darkHairFactor = THREE.MathUtils.clamp(baseHsl.l / 0.28, 0.35, 1.0);
  const rootTone = shiftHex(hairHex, -0.14 * darkHairFactor);
  const darkStrand = shiftHex(hairHex, -0.09 * darkHairFactor);
  const sheenStrand = shiftHex(hairHex, 0.08 * darkHairFactor);
  const fineAccent = shiftHex(hairHex, 0.14 * darkHairFactor);

  ctx.fillStyle = hairHex;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#747474';
  bCtx.fillRect(0, 0, size, size);

  // Subtle root-to-tip sheen gradient so individual locks catch studio specular cleanly without washing out black hair
  const sheenBand = ctx.createLinearGradient(0, 0, 0, size);
  sheenBand.addColorStop(0, rootTone);
  sheenBand.addColorStop(0.26, hairHex);
  sheenBand.addColorStop(0.54, sheenStrand);
  sheenBand.addColorStop(0.84, hairHex);
  sheenBand.addColorStop(1, fineAccent);
  ctx.fillStyle = sheenBand;
  ctx.globalAlpha = 0.24;
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 1;

  // High-density ultra-fine individual hair fibers (2600 micro-hairs for albedo + anisotropic bump relief)
  for (let i = 0; i < 2600; i++) {
    const x = (i / 2600) * size + Math.sin(i * 19.7) * 3.8;
    const isFineRim = i % 13 === 0;
    const isHighlight = i % 3 === 0;
    ctx.strokeStyle = isFineRim ? fineAccent : isHighlight ? sheenStrand : darkStrand;
    ctx.globalAlpha = isFineRim ? 0.34 : isHighlight ? 0.32 : 0.56;
    ctx.lineWidth = isFineRim ? 0.55 : 0.65 + (i % 4) * 0.22;
    const bend = Math.sin(i * 2.3) * 10;
    const endX = x + Math.cos(i * 3.1) * 7;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + bend, size * 0.52, endX, size);
    ctx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? '#dadada' : '#282828';
    bCtx.lineWidth = 1.0;
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.quadraticCurveTo(x + bend, size * 0.52, endX, size);
    bCtx.stroke();
  }
  ctx.globalAlpha = 1;

  // Clean multi-wisp strand cutout alphaMap (v=1 top/root y=0 -> v=0 bottom/tip y=size)
  // Using 18 cleanly spaced tapered wisps prevents subpixel mipmap stippling on narrow ribbons
  aCtx.fillStyle = '#000000';
  aCtx.fillRect(0, 0, size, size);

  const rootGrad = aCtx.createLinearGradient(0, 0, 0, size * 0.14);
  rootGrad.addColorStop(0, '#ffffff');
  rootGrad.addColorStop(0.6, '#e2e2e2');
  rootGrad.addColorStop(1, '#000000');
  aCtx.fillStyle = rootGrad;
  aCtx.fillRect(size * 0.06, 0, size * 0.88, size * 0.14);

  const filamentCount = 18;
  for (let f = 0; f < filamentCount; f++) {
    const frac = (f + 0.5) / filamentCount;
    const edgeFactor = 1 - Math.abs(frac - 0.5) * 2;
    const startX = THREE.MathUtils.lerp(size * 0.08, size * 0.92, frac);
    const tipY = size * (0.62 + edgeFactor * 0.31 + (Math.sin(f * 3.7) * 0.5 + 0.5) * 0.05);
    const endX = startX + (frac - 0.5) * size * 0.04 + Math.sin(f * 2.1) * 5;
    const baseW = 12.0 + edgeFactor * 6.0;
    const tipHalfW = 2.4 + edgeFactor * 1.2;

    aCtx.fillStyle = '#ffffff';
    aCtx.beginPath();
    aCtx.moveTo(startX - baseW * 0.5, 0);
    aCtx.lineTo(startX + baseW * 0.5, 0);
    aCtx.quadraticCurveTo(
      startX + baseW * 0.28 + Math.sin(f * 1.9) * 4,
      tipY * 0.54,
      endX + tipHalfW,
      tipY,
    );
    aCtx.lineTo(endX, Math.min(size - 1, tipY + 12));
    aCtx.lineTo(endX - tipHalfW, tipY);
    aCtx.quadraticCurveTo(
      startX - baseW * 0.28 + Math.sin(f * 1.9) * 4,
      tipY * 0.54,
      startX - baseW * 0.5,
      0,
    );
    aCtx.closePath();
    aCtx.fill();
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  const alphaMap = new THREE.CanvasTexture(alpha);
  alphaMap.anisotropy = maxAnisotropy;
  alphaMap.needsUpdate = true;

  return { map, bumpMap, alphaMap };
}

export interface ShortsTextureOptions {
  sideStripeMode?: 'both' | 'left_outer' | 'right_outer';
  sideStripeWidth?: number;
  legEmblemText?: string;
}

/**
 * Generates athletic boxing shorts fabric texture with vertical drape folds, elastic waistband,
 * optional outer side stripes, and optional varsity leg emblem.
 */
export function createShortsTextures(
  trunksHex: string,
  trimHex: string,
  maxAnisotropy: number,
  includeWaistband = true,
  options: ShortsTextureOptions = {},
): AnatomicalTextureSet {
  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const foldDark = shiftHex(trunksHex, -0.19);
  const foldLight = shiftHex(trunksHex, 0.12);

  ctx.fillStyle = trunksHex;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Fine satin/twill athletic fabric weave across shorts
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let i = -size; i < size * 2; i += 7) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size * 0.5, size);
    ctx.stroke();
  }
  bCtx.strokeStyle = '#909090';
  bCtx.lineWidth = 1;
  for (let y = 0; y < size; y += 6) {
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  const foldTop = includeWaistband ? 60 : 0;

  // Vertical fabric drape folds & natural satin creases
  for (let i = 0; i < 32; i++) {
    const x = (i / 32) * size + Math.sin(i * 3.1) * 7;
    const w = 10 + (i % 4) * 4;
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, foldDark);
    grad.addColorStop(0.5, foldLight);
    grad.addColorStop(1, foldDark);
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(x, foldTop, w, size - foldTop);

    const bGrad = bCtx.createLinearGradient(x, 0, x + w, 0);
    bGrad.addColorStop(0, '#444444');
    bGrad.addColorStop(0.5, '#c6c6c6');
    bGrad.addColorStop(1, '#444444');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x, foldTop, w, size - foldTop);
  }
  ctx.globalAlpha = 1;

  // Elastic gathered waistband at top (pelvis mesh only)
  if (includeWaistband) {
    ctx.fillStyle = foldDark;
    ctx.fillRect(0, 0, size, 64);
    for (let x = 0; x < size; x += 10) {
      ctx.fillStyle = 'rgba(255,255,255,0.11)';
      ctx.fillRect(x, 4, 4, 56);
      bCtx.fillStyle = '#c8c8c8';
      bCtx.fillRect(x, 0, 5, 64);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(size, 62);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Side accent trim stripes
  const stripeMode = options.sideStripeMode ?? 'both';
  const stripeW = options.sideStripeWidth ?? 8;
  const stripeY = includeWaistband ? 68 : 0;
  const stripeH = size - (includeWaistband ? 80 : 12);

  ctx.fillStyle = trimHex;
  ctx.globalAlpha = stripeW > 12 ? 0.94 : 0.72;
  if (stripeMode === 'both' || stripeMode === 'right_outer') {
    ctx.fillRect(size * 0.25 - stripeW * 0.5, stripeY, stripeW, stripeH);
  }
  if (stripeMode === 'both' || stripeMode === 'left_outer') {
    ctx.fillRect(size * 0.75 - stripeW * 0.5, stripeY, stripeW, stripeH);
  }
  ctx.globalAlpha = 1;

  // Optional leg emblem (e.g. varsity "J" on lower front-outer left thigh)
  if (options.legEmblemText) {
    const emblemX = size * 0.625;
    const emblemY = size * 0.74;
    ctx.save();
    ctx.font = '900 128px "Barlow Condensed", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(10, 18, 38, 0.52)';
    ctx.strokeText(options.legEmblemText, emblemX, emblemY);
    ctx.fillStyle = trimHex;
    ctx.fillText(options.legEmblemText, emblemX, emblemY);

    bCtx.font = '900 128px "Barlow Condensed", "Arial Black", sans-serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.fillStyle = '#b8b8b8';
    bCtx.fillText(options.legEmblemText, emblemX, emblemY);
    ctx.restore();
  }

  // Bottom stitched hem
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(0, size - 14);
  ctx.lineTo(size, size - 14);
  ctx.stroke();

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export interface UnifiedShortsTextureOptions {
  waistbandColor?: string;
  waistbandPatch?: boolean;
  sideStripeWidth?: number;
  legEmblemText?: string;
}

/**
 * Generates a unified texture atlas for the seamless skinned boxing shorts:
 * - v = 0.84..1.00 (canvas y = 0..82): Elastic waistband + ribs + optional center front patch
 * - v = 0.04..0.84 (canvas y = 82..492): Satin shorts trunk + continuous thigh sleeves, outer side stripes, & front-outer emblem
 * - v = 0.00..0.04 (canvas y = 492..512): Folded inner-hem cuff shadow
 */
export function createUnifiedShortsTextures(
  trunksHex: string,
  trimHex: string,
  maxAnisotropy: number,
  options: UnifiedShortsTextureOptions = {},
): AnatomicalTextureSet {
  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const foldDark = shiftHex(trunksHex, -0.18);
  const foldLight = shiftHex(trunksHex, 0.13);
  const waistH = Math.round(size * 0.16); // v = 0.84..1.00
  const hemFoldY = Math.round(size * 0.96); // v = 0.00..0.04

  ctx.fillStyle = trunksHex;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle satin/twill diagonal weave across main garment
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.028)';
  ctx.lineWidth = 1;
  for (let i = -size; i < size * 2; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, waistH);
    ctx.lineTo(i + size * 0.45, hemFoldY);
    ctx.stroke();
  }
  bCtx.strokeStyle = '#8e8e8e';
  bCtx.lineWidth = 1;
  for (let y = waistH; y < hemFoldY; y += 5) {
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  // Soft vertical satin drape & natural fabric sheen highlights (kept clear of inner-thigh seams u≈0,0.5,1)
  for (let i = 0; i < 24; i++) {
    const x = (i / 24) * size + Math.sin(i * 2.7) * 5;
    const w = 12 + (i % 3) * 5;
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, foldDark);
    grad.addColorStop(0.5, foldLight);
    grad.addColorStop(1, foldDark);
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.24;
    ctx.fillRect(x, waistH, w, hemFoldY - waistH);

    const bGrad = bCtx.createLinearGradient(x, 0, x + w, 0);
    bGrad.addColorStop(0, '#626262');
    bGrad.addColorStop(0.5, '#a8a8a8');
    bGrad.addColorStop(1, '#626262');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x, waistH, w, hemFoldY - waistH);
  }
  ctx.globalAlpha = 1;

  // Continuous outer side trim stripes along -X (u=0.25) and +X (u=0.75) from below waistband down to hem
  const stripeW = options.sideStripeWidth ?? 10;
  ctx.fillStyle = trimHex;
  ctx.globalAlpha = stripeW > 12 ? 0.94 : 0.78;
  ctx.fillRect(size * 0.25 - stripeW * 0.5, waistH + 2, stripeW, hemFoldY - waistH - 8);
  ctx.fillRect(size * 0.75 - stripeW * 0.5, waistH + 2, stripeW, hemFoldY - waistH - 8);
  ctx.globalAlpha = 1;

  // Subtle piping stitch beside side stripes
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  for (const cx of [size * 0.25, size * 0.75]) {
    ctx.beginPath();
    ctx.moveTo(cx - stripeW * 0.5 - 2, waistH + 3);
    ctx.lineTo(cx - stripeW * 0.5 - 2, hemFoldY - 8);
    ctx.moveTo(cx + stripeW * 0.5 + 2, waistH + 3);
    ctx.lineTo(cx + stripeW * 0.5 + 2, hemFoldY - 8);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Optional leg emblem (e.g. varsity "J" on lower front-outer +X thigh, u ≈ 0.635, v ≈ 0.24)
  if (options.legEmblemText) {
    const emblemX = size * 0.635;
    const emblemY = size * 0.76;
    ctx.save();
    ctx.font = '900 96px "Barlow Condensed", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(10, 18, 38, 0.54)';
    ctx.strokeText(options.legEmblemText, emblemX, emblemY);
    ctx.fillStyle = trimHex;
    ctx.fillText(options.legEmblemText, emblemX, emblemY);

    bCtx.font = '900 96px "Barlow Condensed", "Arial Black", sans-serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.fillStyle = '#bcbcbc';
    bCtx.fillText(options.legEmblemText, emblemX, emblemY);
    ctx.restore();
  }

  // Elastic gathered waistband (v = 0.84..1.0 -> y = 0..waistH)
  const baseLuma = new THREE.Color(trunksHex).getHSL({ h: 0, s: 0, l: 0 }).l;
  const defaultWb =
    baseLuma < 0.32 ? mixHex(shiftHex(trunksHex, 0.08), '#e2e8f0', 0.12) : shiftHex(trunksHex, -0.09);
  const wbHex = options.waistbandColor ?? defaultWb;
  const wbDark = shiftHex(wbHex, -0.09);
  const wbLight = shiftHex(wbHex, 0.11);
  ctx.fillStyle = wbHex;
  ctx.fillRect(0, 0, size, waistH);

  // Soft seamless elastic pleats around waistband (periodic across width so u=0 joins u=1 seamlessly)
  const pleatCount = 32;
  const pleatW = size / pleatCount;
  for (let p = 0; p < pleatCount; p++) {
    const px = p * pleatW;
    const pGrad = ctx.createLinearGradient(px, 0, px + pleatW, 0);
    pGrad.addColorStop(0, wbDark);
    pGrad.addColorStop(0.5, wbLight);
    pGrad.addColorStop(1, wbDark);
    ctx.fillStyle = pGrad;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(px, 2, pleatW, waistH - 4);

    const pbGrad = bCtx.createLinearGradient(px, 0, px + pleatW, 0);
    pbGrad.addColorStop(0, '#505050');
    pbGrad.addColorStop(0.5, '#c8c8c8');
    pbGrad.addColorStop(1, '#505050');
    bCtx.fillStyle = pbGrad;
    bCtx.fillRect(px, 0, pleatW, waistH);
  }
  ctx.globalAlpha = 1;

  // Crisp subtle trim piping stripe along upper & lower elastic waistband channels
  ctx.fillStyle = trimHex;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(0, 7, size, 3.5);
  ctx.fillRect(0, waistH - 11, size, 3.5);
  ctx.globalAlpha = 1;

  // Center front waistband patch (e.g. Joe Yabuki classic flat label patch) or subtle stitched tie grommets
  if (options.waistbandPatch) {
    const patchW = size * 0.12;
    const patchX = size * 0.5 - patchW * 0.5;
    ctx.fillStyle = wbLight;
    ctx.fillRect(patchX, 8, patchW, waistH - 16);
    ctx.strokeStyle = wbDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(patchX, 8, patchW, waistH - 16);
    bCtx.fillStyle = '#b0b0b0';
    bCtx.fillRect(patchX, 8, patchW, waistH - 16);
  } else {
    // Clean woven center label tab & subtle tucked drawstring eyelets (never protrudes as solid spikes)
    const tabW = size * 0.095;
    const tabX = size * 0.5 - tabW * 0.5;
    ctx.fillStyle = wbLight;
    ctx.fillRect(tabX, waistH * 0.24, tabW, waistH * 0.52);
    ctx.strokeStyle = trimHex;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(tabX, waistH * 0.24, tabW, waistH * 0.52);
  }

  // Waistband horizontal top/bottom stitched seams
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(0, waistH - 2);
  ctx.lineTo(size, waistH - 2);
  ctx.moveTo(0, 5);
  ctx.lineTo(size, 5);
  ctx.stroke();

  // Bottom thigh hem double-stitch line & subtle inner-fold darkening
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(0, hemFoldY - 7);
  ctx.lineTo(size, hemFoldY - 7);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = foldDark;
  ctx.fillRect(0, hemFoldY, size, size - hemFoldY);

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates pebbled leather boxing glove texture with stitched seams & knuckle padding creases
 */
export function createGloveTextures(
  gloveHex: string,
  trimHex: string,
  maxAnisotropy: number,
  hideBrandPatch = false,
): AnatomicalTextureSet {
  const size = 256;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const creaseDark = shiftHex(gloveHex, -0.2);
  const leatherSheen = shiftHex(gloveHex, 0.11);

  ctx.fillStyle = gloveHex;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle sculpted knuckle-cushion tonal gradient so gloves feel stuffed & supple
  const cushion = ctx.createRadialGradient(size * 0.5, size * 0.25, 10, size * 0.5, size * 0.3, size * 0.55);
  cushion.addColorStop(0, leatherSheen);
  cushion.addColorStop(0.68, gloveHex);
  cushion.addColorStop(1, creaseDark);
  ctx.fillStyle = cushion;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 1;

  // Rich pebbled leather micro-grain + subtle panel wrinkles
  for (let i = 0; i < 2800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.075)';
    ctx.fillRect(x, y, 1.8, 1.8);
    bCtx.fillStyle = i % 2 === 0 ? '#a4a4a4' : '#5e5e5e';
    bCtx.fillRect(x, y, 1.8, 1.8);
  }

  // Leather stitching & knuckle fold seam across finger box
  ctx.strokeStyle = creaseDark;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(14, size * 0.42);
  ctx.quadraticCurveTo(size * 0.5, size * 0.48, size - 14, size * 0.42);
  ctx.stroke();

  bCtx.strokeStyle = '#3c3c3c';
  bCtx.lineWidth = 4;
  bCtx.beginPath();
  bCtx.moveTo(14, size * 0.42);
  bCtx.quadraticCurveTo(size * 0.5, size * 0.48, size - 14, size * 0.42);
  bCtx.stroke();

  // Piped leather seam accent & vertical thumb panel stitching
  ctx.strokeStyle = hideBrandPatch ? creaseDark : trimHex;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(18, size * 0.45);
  ctx.quadraticCurveTo(size * 0.5, size * 0.51, size - 18, size * 0.45);
  ctx.stroke();
  for (const sx of [size * 0.24, size * 0.76]) {
    ctx.beginPath();
    ctx.moveTo(sx, size * 0.14);
    ctx.lineTo(sx, size * 0.42);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Brand cuff patch accent (omitted on classic laced leather gloves)
  if (!hideBrandPatch) {
    ctx.fillStyle = trimHex;
    ctx.fillRect(size * 0.32, size * 0.76, size * 0.36, 28);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('IRON', size * 0.5, size * 0.76 + 14);
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates textured leather & athletic suede boxing boot textures with stitched quarter-panel seams
 */
export function createBootTextures(
  bootHex: string,
  trimHex: string,
  maxAnisotropy: number,
): AnatomicalTextureSet {
  const size = 256;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const bootLuma = new THREE.Color(bootHex).getHSL({ h: 0, s: 0, l: 0 }).l;
  const seamDark = shiftHex(bootHex, bootLuma < 0.2 ? -0.06 : -0.15);
  const highlightPanel = shiftHex(bootHex, 0.1);
  const meshBase = shiftHex(bootHex, -0.05);

  ctx.fillStyle = bootHex;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Breathable perforated boxing shoe mesh weave across side & vamp quarters
  ctx.fillStyle = meshBase;
  ctx.fillRect(size * 0.12, size * 0.14, size * 0.76, size * 0.72);
  for (let y = size * 0.14; y < size * 0.86; y += 6) {
    for (let x = size * 0.12; x < size * 0.88; x += 6) {
      const offset = ((Math.round(y / 6) % 2) * 3);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + offset, y, 2.2, 2.2);
      bCtx.fillStyle = '#5a5a5a';
      bCtx.fillRect(x + offset, y, 2.2, 2.2);
    }
  }

  // Full-grain leather & suede micro-pebble across mudguard & heel counter
  for (let i = 0; i < 1800; i++) {
    const x = (i * 73) % size;
    const y = (i * 139) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(x, y, 1.8, 1.8);
    bCtx.fillStyle = i % 2 === 0 ? '#989898' : '#686868';
    bCtx.fillRect(x, y, 1.8, 1.8);
  }

  // Quarter-panel athletic suede overlays & athletic side speed-stripes
  ctx.fillStyle = highlightPanel;
  ctx.globalAlpha = 0.44;
  ctx.fillRect(size * 0.14, size * 0.2, size * 0.16, size * 0.66);
  ctx.fillRect(size * 0.7, size * 0.2, size * 0.16, size * 0.66);
  ctx.globalAlpha = 1;

  // Contrast side racing trim piping
  ctx.fillStyle = trimHex;
  ctx.globalAlpha = 0.78;
  ctx.fillRect(size * 0.21, size * 0.22, 4, size * 0.58);
  ctx.fillRect(size * 0.77, size * 0.22, 4, size * 0.58);
  ctx.globalAlpha = 1;

  for (const sx of [size * 0.14, size * 0.3, size * 0.7, size * 0.86]) {
    ctx.strokeStyle = seamDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, size * 0.16);
    ctx.lineTo(sx, size * 0.88);
    ctx.stroke();

    bCtx.strokeStyle = '#505050';
    bCtx.lineWidth = 2.8;
    bCtx.beginPath();
    bCtx.moveTo(sx, size * 0.16);
    bCtx.lineTo(sx, size * 0.88);
    bCtx.stroke();

    // Fine double contrast stitch line
    ctx.strokeStyle = trimHex;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(sx + 3, size * 0.18);
    ctx.lineTo(sx + 3, size * 0.86);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  // Toe-box flex creases & reinforced toe cap curve
  ctx.strokeStyle = seamDark;
  ctx.globalAlpha = 0.32;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(size * 0.18, size * 0.8);
  ctx.quadraticCurveTo(size * 0.5, size * 0.74, size * 0.82, size * 0.8);
  ctx.stroke();
  ctx.globalAlpha = 1;

  for (let c = 0; c < 3; c++) {
    const cy = size * (0.64 + c * 0.045);
    ctx.strokeStyle = seamDark;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(size * 0.28, cy);
    ctx.quadraticCurveTo(size * 0.5, cy + 3, size * 0.72, cy);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates a soft, organic contusion/erythema decal texture shared across fighter face and body bruises.
 */
export function createBruiseOverlayTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size * 0.5;
  const cy = size * 0.5;
  ctx.clearRect(0, 0, size, size);

  // Outer warm redness/swelling halo -> deeper purplish-crimson contusion center
  const baseGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.46);
  baseGrad.addColorStop(0, 'rgba(92, 22, 46, 0.88)');
  baseGrad.addColorStop(0.42, 'rgba(138, 28, 36, 0.68)');
  baseGrad.addColorStop(0.75, 'rgba(182, 44, 42, 0.28)');
  baseGrad.addColorStop(1, 'rgba(182, 44, 42, 0)');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Organic mottled sub-dermal capillary spots
  for (let i = 0; i < 16; i++) {
    const ang = i * 1.9;
    const dist = 6 + (i % 5) * 7.5;
    const bx = cx + Math.cos(ang) * dist;
    const by = cy + Math.sin(ang) * dist * 0.72;
    const r = 8 + (i % 4) * 5;
    const spot = ctx.createRadialGradient(bx, by, 1, bx, by, r);
    spot.addColorStop(0, i % 2 === 0 ? 'rgba(72, 16, 40, 0.35)' : 'rgba(164, 34, 34, 0.26)');
    spot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates warm distressed brown stitched leather texture & bump relief for heavy punching bags.
 */
export function createLeatherBagTextures(maxAnisotropy: number): AnatomicalTextureSet {
  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  // Rich chestnut-brown vintage heavy-bag leather gradient
  const baseGrad = ctx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0, '#462b1c');
  baseGrad.addColorStop(0.24, '#5e3924');
  baseGrad.addColorStop(0.58, '#4e2e1d');
  baseGrad.addColorStop(0.88, '#382014');
  baseGrad.addColorStop(1, '#2a180f');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Scuffed patina & warm mid-bag striking wear clouds
  for (let i = 0; i < 24; i++) {
    const px = ((i * 97) % (size - 60)) + 30;
    const py = ((i * 151) % (size - 60)) + 30;
    const r = 36 + (i % 4) * 18;
    const cloud = ctx.createRadialGradient(px, py, 2, px, py, r);
    cloud.addColorStop(0, i % 2 === 0 ? 'rgba(130, 82, 48, 0.22)' : 'rgba(26, 14, 9, 0.28)');
    cloud.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cloud;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dense pebbled leather grain
  for (let i = 0; i < 6500; i++) {
    const x = (i * 173) % size;
    const y = (i * 257) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,220,185,0.045)' : 'rgba(12,6,3,0.08)';
    ctx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
    bCtx.fillRect(x, y, 2, 2);
  }

  // Horizontal upper reinforced leather collar & vertical stitched panel seams
  ctx.fillStyle = '#361e13';
  ctx.fillRect(0, size * 0.16, size, 28);
  ctx.strokeStyle = '#7c5338';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.16 + 4);
  ctx.lineTo(size, size * 0.16 + 4);
  ctx.moveTo(0, size * 0.16 + 24);
  ctx.lineTo(size, size * 0.16 + 24);
  ctx.stroke();

  bCtx.fillStyle = '#a4a4a4';
  bCtx.fillRect(0, size * 0.16, size, 28);

  for (const sx of [size * 0.25, size * 0.75]) {
    ctx.strokeStyle = 'rgba(24, 12, 7, 0.7)';
    ctx.lineWidth = 3;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, size);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(186, 134, 96, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(sx + 4, 0);
    ctx.lineTo(sx + 4, size);
    ctx.stroke();

    bCtx.strokeStyle = '#484848';
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    bCtx.moveTo(sx, 0);
    bCtx.lineTo(sx, size);
    bCtx.stroke();
  }
  ctx.setLineDash([]);

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

