import type { FavoritePokemon } from '../types/pokemon';
import type { AppSettings } from '../types/settings';

const FAVORITES_KEY = 'pokedex_favorites_v1';
const SETTINGS_KEY = 'pokedex_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  showShinyByDefault: false,
};

export function loadFavorites(): FavoritePokemon[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites: FavoritePokemon[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // Ignore quota error
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota error
  }
}
