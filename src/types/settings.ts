export type ThemeMode = 'light' | 'dark' | 'system';

export type BottomTab = 'pokedex' | 'favorites' | 'settings';

export interface AppSettings {
  theme: ThemeMode;
  showShinyByDefault: boolean;
}
