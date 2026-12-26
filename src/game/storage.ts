import type { HeroId, SaveData, SettingsData } from './types';

const SAVE_KEY = 'pahlevan_save_v1';
const SETTINGS_KEY = 'pahlevan_settings_v1';
const VALID_HEROES: HeroId[] = ['porya', 'mofrad', 'safi', 'yavar'];

export const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 1,
  totalCoins: 0,
  bestScores: {},
  bestStars: {},
  lastPlayedLevel: 1,
  selectedHero: 'porya',
  hasStarted: false,
  tourSeen: false,
};

export const DEFAULT_SETTINGS: SettingsData = {
  musicVolume: 0.45,
  sfxVolume: 0.72,
  muted: false,
  touchMode: 'auto',
  language: 'en',
  heroStyle: 'art',
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const hero = VALID_HEROES.includes(parsed.selectedHero as HeroId)
      ? (parsed.selectedHero as HeroId)
      : 'porya';
    return {
      unlockedLevel: Math.max(1, Math.min(5, Number(parsed.unlockedLevel) || 1)),
      totalCoins: Math.max(0, Number(parsed.totalCoins) || 0),
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      bestStars: parsed.bestStars && typeof parsed.bestStars === 'object' ? parsed.bestStars : {},
      lastPlayedLevel: Math.max(1, Math.min(5, Number(parsed.lastPlayedLevel) || 1)),
      selectedHero: hero,
      hasStarted: Boolean(parsed.hasStarted),
      tourSeen: Boolean(parsed.tourSeen),
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSave(save: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSettings(): SettingsData {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<SettingsData>;
    return {
      musicVolume: typeof parsed.musicVolume === 'number' ? Math.max(0, Math.min(1, parsed.musicVolume)) : DEFAULT_SETTINGS.musicVolume,
      sfxVolume: typeof parsed.sfxVolume === 'number' ? Math.max(0, Math.min(1, parsed.sfxVolume)) : DEFAULT_SETTINGS.sfxVolume,
      muted: Boolean(parsed.muted),
      touchMode: parsed.touchMode === 'on' || parsed.touchMode === 'off' ? parsed.touchMode : 'auto',
      language: parsed.language === 'fa' ? 'fa' : 'en',
      heroStyle: parsed.heroStyle === 'pixel' ? 'pixel' : 'art',
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function persistSettings(settings: SettingsData): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
