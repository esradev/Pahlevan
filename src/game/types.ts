export type GameScreen =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'VICTORY'
  | 'GAME_OVER';

export type Language = 'en' | 'fa';
export type HeroArtStyle = 'art' | 'pixel';

export type HeroId = 'porya' | 'mofrad' | 'safi' | 'yavar';

export interface HeroDef {
  id: HeroId;
  name: string;
  persianName: string;
  role: string;
  description: string;
  specialName: string;
  maxHp: number;
  walkSpeed: number;
  runSpeed: number;
  damageMult: number;
  energyGainMult: number;
  parryWindow: number;
  specialColor: string;
  specialAccent: string;
  stats: {
    power: number;
    speed: number;
    defense: number;
  };
}

export type ModalType = 'NONE' | 'LEVEL_SELECT' | 'CHARACTER' | 'SETTINGS';

export type AnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'punch1'
  | 'punch2'
  | 'punch3'
  | 'kick'
  | 'special'
  | 'block'
  | 'jump'
  | 'fall'
  | 'hurt'
  | 'victory'
  | 'defeat';

export type EnemyKind =
  | 'brawler'
  | 'fast'
  | 'heavy'
  | 'defender'
  | 'ranged'
  | 'captain'
  | 'sangin'
  | 'div';

export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  style: 'wood' | 'stone' | 'awning' | 'roof' | 'carpet';
  oneWay?: boolean;
}

export interface Hazard {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'spikes' | 'brazier';
  damage: number;
}

export interface Breakable {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  kind: 'jar' | 'crate' | 'pot';
  broken: boolean;
  hitFlash: number;
  drops: 'coin' | 'tea' | 'pomegranate' | 'coins3';
}

export interface Interactable {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'merchant' | 'bell' | 'door' | 'sign' | 'morshed';
  label: string;
  message: string;
  used: boolean;
  heals?: boolean;
  grantsEnergy?: boolean;
  completesLevel?: boolean;
  coinCost?: number;
}

export interface CoinItem {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  bobPhase: number;
  collected: boolean;
  kind: 'coin' | 'tea' | 'pomegranate' | 'scroll';
  grounded: boolean;
}

export interface Player {
  heroId: HeroId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  grounded: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  anim: AnimState;
  animTimer: number;
  stateTimer: number;
  attackDuration: number;
  attackHitIds: Set<string>;
  comboStep: number;
  comboWindow: number;
  invulnTimer: number;
  hitFlash: number;
  blockTimer: number;
  parryWindow: number;
  isBlocking: boolean;
  runHoldTimer: number;
  doubleJumpReady: boolean;
  stepTimer: number;
}

export type EnemyAIState =
  | 'idle'
  | 'patrol'
  | 'chase'
  | 'windup'
  | 'attack'
  | 'recover'
  | 'hurt'
  | 'block'
  | 'retreat'
  | 'stunned'
  | 'charge'
  | 'leap'
  | 'dead';

export interface Enemy {
  id: string;
  kind: EnemyKind;
  name: string;
  persianName: string;
  isBoss: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  grounded: boolean;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  reach: number;
  aiState: EnemyAIState;
  stateTimer: number;
  animTimer: number;
  attackCooldown: number;
  attackVariant: number;
  hitFlash: number;
  deathTimer: number;
  hasDealtHit: boolean;
  phase: 1 | 2;
  blockChance: number;
  spawnX: number;
  active: boolean;
  waveIndex: number;
  roared?: boolean;
  shakeOnLand?: boolean;
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  damage: number;
  fromPlayer: boolean;
  kind: 'stone' | 'boulder' | 'shockwave' | 'ember';
  life: number;
  rot: number;
  hit: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'dust' | 'spark' | 'ring' | 'petal' | 'shard' | 'slash' | 'star' | 'sweat';
  rot: number;
  vrot: number;
  strokeColor?: string;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface WaveDef {
  triggerX: number;
  lockLeft: number;
  lockRight: number;
  bannerText?: string;
  enemies: Array<{
    kind: EnemyKind;
    offsetX: number;
    y?: number;
    facing?: 1 | -1;
    name?: string;
    persianName?: string;
    isBoss?: boolean;
  }>;
}

export type LevelTheme = 'bazaar' | 'neighborhood' | 'zurkhaneh' | 'fortress' | 'palace';

export interface LevelDef {
  id: number;
  title: string;
  persianTitle: string;
  subtitle: string;
  theme: LevelTheme;
  width: number;
  groundY: number;
  objective: string;
  bossName?: string;
  platforms: Platform[];
  hazards: Hazard[];
  breakables: Omit<Breakable, 'broken' | 'hitFlash'>[];
  interactables: Omit<Interactable, 'used'>[];
  coins: Array<{ x: number; y: number; value?: number; kind?: 'coin' | 'tea' | 'pomegranate' }>;
  waves: WaveDef[];
  goalX: number;
  tutorialHints?: Array<{ x: number; y: number; key: string; label: string }>;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpPressed: boolean;
  punchPressed: boolean;
  kickPressed: boolean;
  specialPressed: boolean;
  block: boolean;
  blockPressed: boolean;
  interactPressed: boolean;
  pausePressed: boolean;
}

export interface HudSnapshot {
  screen: GameScreen;
  heroId: HeroId;
  heroName: string;
  heroPersianName: string;
  levelId: number;
  levelTitle: string;
  levelPersianTitle: string;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  coins: number;
  score: number;
  comboCount: number;
  objective: string;
  enemiesRemaining: number;
  totalWaveCount: number;
  currentWaveIndex: number;
  areaLocked: boolean;
  advanceHint: boolean;
  nearInteractLabel: string | null;
  dialogueText: string | null;
  bannerText: string | null;
  boss: {
    name: string;
    persianName: string;
    hp: number;
    maxHp: number;
    phase: 1 | 2;
  } | null;
  levelStats: {
    timeSec: number;
    coinsEarned: number;
    enemiesDefeated: number;
    maxCombo: number;
    score: number;
    stars: number;
  };
  progress: number;
}

export interface SettingsData {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  touchMode: 'auto' | 'on' | 'off';
  language: Language;
  heroStyle: HeroArtStyle;
}

export interface SaveData {
  unlockedLevel: number;
  totalCoins: number;
  bestScores: Record<number, number>;
  bestStars: Record<number, number>;
  lastPlayedLevel: number;
  selectedHero: HeroId;
  hasStarted: boolean;
  tourSeen: boolean;
}
