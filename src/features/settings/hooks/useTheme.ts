import { useCallback, useEffect, useState } from 'react';
import { loadSettings, saveSettings } from '../../../services/storage';
import type { AppSettings, ThemeMode } from '../../../types/settings';

function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return mode;
}

export function useTheme() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    resolveTheme(loadSettings().theme)
  );

  useEffect(() => {
    saveSettings(settings);
    const apply = () => {
      const active = resolveTheme(settings.theme);
      setResolvedTheme(active);
      document.documentElement.setAttribute('data-theme', active);
    };
    apply();

    if (settings.theme !== 'system') return;

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [settings]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const toggleLightDark = useCallback(() => {
    setSettings((prev) => {
      const current = resolveTheme(prev.theme);
      return { ...prev, theme: current === 'dark' ? 'light' : 'dark' };
    });
  }, []);

  const setShowShinyByDefault = useCallback((showShinyByDefault: boolean) => {
    setSettings((prev) => ({ ...prev, showShinyByDefault }));
  }, []);

  return {
    settings,
    resolvedTheme,
    setTheme,
    toggleLightDark,
    setShowShinyByDefault,
  };
}
