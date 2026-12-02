import { ArenaId, ArenaInfo } from '../types/game';
import imgIronGarden from '../assets/images/arena_iron_garden_1795859157289.jpg';
import imgOldSchoolGym from '../assets/images/arena_old_school_gym_1795859157999.jpg';
import imgTokyoKorakuen from '../assets/images/arena_tokyo_korakuen_1795859158881.jpg';
import imgVegasGrand from '../assets/images/arena_vegas_grand_1795859159500.jpg';
import imgWarehouse from '../assets/images/arena_warehouse_1795859159358.jpg';
import imgRooftop from '../assets/images/arena_rooftop_skyline_1795859176896.jpg';
import imgBeachfront from '../assets/images/arena_beachfront_resort_1795859177434.jpg';
import imgLondonHall from '../assets/images/arena_london_hall_1795859178352.jpg';
import imgMexicoPlaza from '../assets/images/arena_mexico_plaza_1795859179524.jpg';
import imgCyberDome from '../assets/images/arena_cyber_dome_1795859179699.jpg';

export const ARENA_LIST: ArenaInfo[] = [
  {
    id: 'iron_garden',
    name: 'Iron Ring Garden',
    shortName: 'Main Arena',
    location: 'New York, USA',
    category: 'Grand PPV Stadium',
    description:
      'Packed 4-tier championship bowl with overhead jumbotron, walkout tunnel, and arena spotlights.',
    accentHex: '#ef4444',
    previewColors: ['#0b0f18', '#b91c1c', '#eab308'],
    backdropUrl: imgIronGarden,
  },
  {
    id: 'old_school_gym',
    name: 'Sasana Tinju Klasik',
    shortName: 'Boxing Gym',
    location: 'Heritage Gym',
    category: 'Training Sasana',
    description:
      'Authentic brick-wall boxing gym with hanging leather heavy bags, speed-bag rack, frosted windows, and hardwood floor.',
    accentHex: '#f59e0b',
    previewColors: ['#3b1d14', '#92400e', '#fde68a'],
    backdropUrl: imgOldSchoolGym,
  },
  {
    id: 'tokyo_korakuen',
    name: 'Tokyo Korakuen Hall',
    shortName: 'Korakuen Hall',
    location: 'Tokyo, JPN',
    category: 'Historic Fight Hall',
    description:
      'Iconic crimson-tiered Japanese boxing hall featuring hanging championship banners and crisp halogen ring lighting.',
    accentHex: '#f43f5e',
    previewColors: ['#18181b', '#dc2626', '#f8fafc'],
    backdropUrl: imgTokyoKorakuen,
  },
  {
    id: 'vegas_grand',
    name: 'Vegas Grand Ballroom',
    shortName: 'Vegas Grand',
    location: 'Las Vegas, USA',
    category: 'Luxury Title Night',
    description:
      'Opulent casino ballroom with crystal chandeliers, gold-trimmed canvas, VIP ringside tables, and velvet stanchions.',
    accentHex: '#eab308',
    previewColors: ['#111015', '#b45309', '#fde047'],
    backdropUrl: imgVegasGrand,
  },
  {
    id: 'underground_warehouse',
    name: 'Dockyard Fight Club',
    shortName: 'Warehouse',
    location: 'Harbor District',
    category: 'Underground Pit',
    description:
      'Gritty corrugated steel warehouse with chain-link fencing, steel oil drums, wooden crates, and caged halogen lamps.',
    accentHex: '#fb923c',
    previewColors: ['#1c1917', '#44403c', '#fb923c'],
    backdropUrl: imgWarehouse,
  },
  {
    id: 'rooftop_skyline',
    name: 'Midnight Rooftop Arena',
    shortName: 'Rooftop',
    location: 'Metro Skyline',
    category: 'Open-Air Helipad',
    description:
      'High-rise concrete helipad under the night sky surrounded by lit skyscrapers, HVAC units, and floodlight towers.',
    accentHex: '#38bdf8',
    previewColors: ['#090d1a', '#1e3a8a', '#38bdf8'],
    backdropUrl: imgRooftop,
  },
  {
    id: 'beachfront_resort',
    name: 'Sunset Beach Pavilion',
    shortName: 'Beachfront',
    location: 'Tropical Coast',
    category: 'Outdoor Sunset',
    description:
      'Timber boardwalk pavilion overlooking ocean waves with swaying palm trees, glowing string lights, and tiki torches.',
    accentHex: '#2dd4bf',
    previewColors: ['#4c1d95', '#ea580c', '#2dd4bf'],
    backdropUrl: imgBeachfront,
  },
  {
    id: 'london_historic_hall',
    name: 'London Heritage Hall',
    shortName: 'Royal Hall',
    location: 'London, GBR',
    category: 'Victorian Arena',
    description:
      'Classic mahogany-paneled gallery hall with arched colonnades, ornate brass sconces, and vintage brass ring posts.',
    accentHex: '#c084fc',
    previewColors: ['#1e1410', '#7f1d1d', '#d4af37'],
    backdropUrl: imgLondonHall,
  },
  {
    id: 'mexico_plaza_open',
    name: 'Plaza de Boxeo',
    shortName: 'Plaza Ring',
    location: 'Guadalajara, MEX',
    category: 'Open-Air Colosseum',
    description:
      'Terracotta arched outdoor plaza packed under starry skies with festive overhead pennants and floodlight masts.',
    accentHex: '#10b981',
    previewColors: ['#1c110b', '#059669', '#dc2626'],
    backdropUrl: imgMexicoPlaza,
  },
  {
    id: 'cyber_neon_dome',
    name: 'Neon Cyber Dome',
    shortName: 'Cyber Dome',
    location: 'Neo-Tokyo',
    category: 'Futuristic Arena',
    description:
      'Sleek geodesic carbon dome featuring glowing cyan/magenta floor grids, holographic monoliths, and neon ring trim.',
    accentHex: '#06b6d4',
    previewColors: ['#050814', '#06b6d4', '#e879f9'],
    backdropUrl: imgCyberDome,
  },
];

export function getArenaInfo(id: ArenaId): ArenaInfo {
  return ARENA_LIST.find((a) => a.id === id) ?? ARENA_LIST[0];
}
