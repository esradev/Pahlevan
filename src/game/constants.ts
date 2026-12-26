import type { EnemyKind, HeroDef, HeroId, LevelTheme } from './types';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;
export const GROUND_Y = 580;
export const GRAVITY = 1950;
export const INK_COLOR = '#241A16';

export const PLAYER_CONFIG = {
  w: 62,
  h: 124,
  walkSpeed: 295,
  runSpeed: 425,
  jumpForce: -755,
  doubleJumpForce: -680,
  maxHp: 120,
  maxEnergy: 100,
  specialCost: 35,
  coyoteTime: 0.11,
  jumpBufferTime: 0.12,
  comboWindow: 0.45,
};

export const HERO_IMAGE_SRCS: Record<HeroId, string> = {
  porya: '/assets/aistudio/poriya_6e16ae24.jpg',
  safi: '/assets/aistudio/safi_0c39d698.webp',
  yavar: '/assets/aistudio/yavar_74c4a954.webp',
  mofrad: '/assets/aistudio/mofrad_d1a7b229.jpeg',
};

export const HERO_DEFS: Record<HeroId, HeroDef> = {
  porya: {
    id: 'porya',
    name: 'Porya',
    persianName: 'پوریا',
    role: 'Balanced Master',
    description: 'The wise elder master of the Zurkhaneh in his lavender qaba and plum sash. Strong fundamentals and a golden spinning slam.',
    specialName: 'Fan-e Pahlevani',
    maxHp: 125,
    walkSpeed: 300,
    runSpeed: 430,
    damageMult: 1.0,
    energyGainMult: 1.0,
    parryWindow: 0.25,
    specialColor: '#F2C14E',
    specialAccent: '#9A8CC4',
    stats: { power: 4, speed: 4, defense: 4 },
  },
  mofrad: {
    id: 'mofrad',
    name: 'Mofrad',
    persianName: 'مفرد',
    role: 'Swift Striker',
    description: 'Quick, clever youth in a golden tunic, crimson vest, and rust scarf. Darts past foes, chains fast combos, and builds spirit rapidly.',
    specialName: 'Gardbad-e Mofrad',
    maxHp: 105,
    walkSpeed: 355,
    runSpeed: 500,
    damageMult: 0.92,
    energyGainMult: 1.35,
    parryWindow: 0.28,
    specialColor: '#F2B830',
    specialAccent: '#C9382E',
    stats: { power: 3, speed: 5, defense: 3 },
  },
  safi: {
    id: 'safi',
    name: 'Safi',
    persianName: 'صفی',
    role: 'Sturdy Defender',
    description: 'Broad, powerful brawler in a striped khaki vest and crimson sash. High toughness, dependable parries, and heavy ground slams.',
    specialName: 'Koub-e Safi',
    maxHp: 145,
    walkSpeed: 270,
    runSpeed: 385,
    damageMult: 1.08,
    energyGainMult: 0.95,
    parryWindow: 0.34,
    specialColor: '#C93A2E',
    specialAccent: '#E2C382',
    stats: { power: 4, speed: 3, defense: 5 },
  },
  yavar: {
    id: 'yavar',
    name: 'Yavar',
    persianName: 'یاور',
    role: 'Heavy Champion',
    description: 'Bold champion in a teal tunic, ochre belt, and jade stone pendant. Unmatched raw strength that breaks right through enemy shields.',
    specialName: 'Zarbat-e Yavar',
    maxHp: 155,
    walkSpeed: 260,
    runSpeed: 370,
    damageMult: 1.24,
    energyGainMult: 0.9,
    parryWindow: 0.24,
    specialColor: '#3BA3AD',
    specialAccent: '#E5A23C',
    stats: { power: 5, speed: 2, defense: 5 },
  },
};

export const HERO_LIST: HeroDef[] = [
  HERO_DEFS.porya,
  HERO_DEFS.mofrad,
  HERO_DEFS.safi,
  HERO_DEFS.yavar,
];

export interface EnemyArchetype {
  name: string;
  persianName: string;
  w: number;
  h: number;
  hp: number;
  damage: number;
  speed: number;
  reach: number;
  blockChance: number;
  score: number;
  isBoss?: boolean;
}

export const ENEMY_ARCHETYPES: Record<EnemyKind, EnemyArchetype> = {
  brawler: {
    name: 'Street Brawler',
    persianName: 'شلوغ‌گر بازار',
    w: 60,
    h: 118,
    hp: 65,
    damage: 11,
    speed: 145,
    reach: 82,
    blockChance: 0.08,
    score: 120,
  },
  fast: {
    name: 'Alley Sprinter',
    persianName: 'تندرو',
    w: 50,
    h: 112,
    hp: 48,
    damage: 9,
    speed: 255,
    reach: 74,
    blockChance: 0.05,
    score: 150,
  },
  heavy: {
    name: 'Iron Bruiser',
    persianName: 'گردن‌کلفت',
    w: 84,
    h: 140,
    hp: 135,
    damage: 20,
    speed: 105,
    reach: 104,
    blockChance: 0.15,
    score: 260,
  },
  defender: {
    name: 'Shield Guard',
    persianName: 'سپربه‌دست',
    w: 66,
    h: 114,
    hp: 95,
    damage: 13,
    speed: 120,
    reach: 84,
    blockChance: 0.48,
    score: 210,
  },
  ranged: {
    name: 'Stone Slinger',
    persianName: 'سنگ‌انداز',
    w: 54,
    h: 118,
    hp: 55,
    damage: 10,
    speed: 130,
    reach: 420,
    blockChance: 0.04,
    score: 175,
  },
  sangin: {
    name: 'Pahlevan Sangin',
    persianName: 'پهلوان سنگین',
    w: 98,
    h: 158,
    hp: 360,
    damage: 22,
    speed: 135,
    reach: 120,
    blockChance: 0.25,
    score: 1000,
    isBoss: true,
  },
  captain: {
    name: 'Captain Darogheh',
    persianName: 'داروغه دژ',
    w: 88,
    h: 144,
    hp: 400,
    damage: 23,
    speed: 150,
    reach: 126,
    blockChance: 0.34,
    score: 1200,
    isBoss: true,
  },
  div: {
    name: 'The Iron Div',
    persianName: 'دیو آهنین',
    w: 118,
    h: 186,
    hp: 560,
    damage: 26,
    speed: 162,
    reach: 146,
    blockChance: 0.14,
    score: 2500,
    isBoss: true,
  },
};

export interface ThemePalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  mountainFar: string;
  mountainNear: string;
  buildingFar: string;
  buildingMid: string;
  wallMain: string;
  wallShadow: string;
  wallTrim: string;
  dome: string;
  domeAccent: string;
  groundTop: string;
  groundMid: string;
  groundBottom: string;
  accent: string;
  ambientGlow: string;
  dustColor: string;
}

export const THEME_PALETTES: Record<LevelTheme, ThemePalette> = {
  bazaar: {
    skyTop: '#5FA6C8',
    skyMid: '#9FD0DA',
    skyBottom: '#F5DFB0',
    mountainFar: '#93A9AF',
    mountainNear: '#AE9D82',
    buildingFar: '#C8B088',
    buildingMid: '#B9986E',
    wallMain: '#D8BD8D',
    wallShadow: '#B59564',
    wallTrim: '#7D5B3B',
    dome: '#2A8C92',
    domeAccent: '#E2B44F',
    groundTop: '#CEAF7B',
    groundMid: '#A98758',
    groundBottom: '#6D5234',
    accent: '#C94B38',
    ambientGlow: 'rgba(255, 224, 150, 0.22)',
    dustColor: '#EBD3A2',
  },
  neighborhood: {
    skyTop: '#6A83A8',
    skyMid: '#C79B82',
    skyBottom: '#F4C684',
    mountainFar: '#8B7B86',
    mountainNear: '#9D7B63',
    buildingFar: '#C08D6A',
    buildingMid: '#AD7A58',
    wallMain: '#CE9B6F',
    wallShadow: '#9F6D48',
    wallTrim: '#63412B',
    dome: '#2A7A86',
    domeAccent: '#E0A948',
    groundTop: '#C49A6E',
    groundMid: '#966E49',
    groundBottom: '#5D4029',
    accent: '#2D8893',
    ambientGlow: 'rgba(255, 190, 110, 0.24)',
    dustColor: '#E5BD8C',
  },
  zurkhaneh: {
    skyTop: '#243542',
    skyMid: '#375061',
    skyBottom: '#5D564B',
    mountainFar: '#2B3E4C',
    mountainNear: '#45433D',
    buildingFar: '#5A4A3D',
    buildingMid: '#6E5845',
    wallMain: '#A6835C',
    wallShadow: '#7A5B3D',
    wallTrim: '#4E3724',
    dome: '#237B84',
    domeAccent: '#DDA944',
    groundTop: '#BD9B71',
    groundMid: '#8C6A47',
    groundBottom: '#533B25',
    accent: '#E2A63B',
    ambientGlow: 'rgba(255, 232, 165, 0.16)',
    dustColor: '#DEC49C',
  },
  fortress: {
    skyTop: '#4A6880',
    skyMid: '#7896A6',
    skyBottom: '#B5C5C4',
    mountainFar: '#607484',
    mountainNear: '#586670',
    buildingFar: '#7B8890',
    buildingMid: '#6A757D',
    wallMain: '#97A0A4',
    wallShadow: '#6F7980',
    wallTrim: '#454D54',
    dome: '#3D8291',
    domeAccent: '#D9AE4E',
    groundTop: '#8C908E',
    groundMid: '#666B6B',
    groundBottom: '#3E4244',
    accent: '#3F8EA3',
    ambientGlow: 'rgba(195, 224, 235, 0.15)',
    dustColor: '#C5CED1',
  },
  palace: {
    skyTop: '#2D2A42',
    skyMid: '#563D5E',
    skyBottom: '#A15F56',
    mountainFar: '#3B2F4A',
    mountainNear: '#543A4E',
    buildingFar: '#62566D',
    buildingMid: '#70637A',
    wallMain: '#8A8494',
    wallShadow: '#605A6D',
    wallTrim: '#3C3649',
    dome: '#4F8B98',
    domeAccent: '#E3B04B',
    groundTop: '#7D7482',
    groundMid: '#5A5061',
    groundBottom: '#352D3B',
    accent: '#D14F42',
    ambientGlow: 'rgba(235, 130, 82, 0.2)',
    dustColor: '#C9B3B8',
  },
};

export const HERO_PORTRAIT_SRC = '/assets/aistudio/images__5__c13fcb86.jpeg';
export const SCENE_REFERENCE_SRC = '/assets/aistudio/Pahlevanan_08db2adc.png';
