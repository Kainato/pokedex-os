import { Database, HeartOff, Monitor, Moon, Sparkles, Sun, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { clearApiCache, getCacheStats } from '../services/cache';
import type { AppSettings, ThemeMode } from '../types/settings';

interface SettingsViewProps {
  settings: AppSettings;
  favoritesCount: number;
  onChangeTheme: (theme: ThemeMode) => void;
  onToggleShinyDefault: (value: boolean) => void;
  onClearFavorites: () => void;
}

export function SettingsView({
  settings,
  favoritesCount,
  onChangeTheme,
  onToggleShinyDefault,
  onClearFavorites,
}: SettingsViewProps) {
  const [cacheStats, setCacheStats] = useState(() => getCacheStats());
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmClearFavs, setConfirmClearFavs] = useState(false);

  const handleClearCache = () => {
    clearApiCache();
    setCacheStats(getCacheStats());
    setFeedback('Cache local da PokéAPI limpo com sucesso.');
  };

  const handleClearFavorites = () => {
    if (!confirmClearFavs) {
      setConfirmClearFavs(true);
      return;
    }
    onClearFavorites();
    setConfirmClearFavs(false);
    setFeedback('Todos os favoritos foram removidos.');
  };

  return (
    <section className="settings-view" aria-label="Configurações">
      <div className="settings-card">
        <h2 className="settings-card__title">Aparência</h2>
        <p className="settings-card__desc">Escolha entre tema claro, escuro ou automático do sistema.</p>
        <div className="theme-options" role="radiogroup" aria-label="Tema">
          <button
            type="button"
            className={`theme-option ${settings.theme === 'light' ? 'is-active' : ''}`}
            onClick={() => onChangeTheme('light')}
          >
            <Sun size={18} />
            Claro
          </button>
          <button
            type="button"
            className={`theme-option ${settings.theme === 'dark' ? 'is-active' : ''}`}
            onClick={() => onChangeTheme('dark')}
          >
            <Moon size={18} />
            Escuro
          </button>
          <button
            type="button"
            className={`theme-option ${settings.theme === 'system' ? 'is-active' : ''}`}
            onClick={() => onChangeTheme('system')}
          >
            <Monitor size={18} />
            Sistema
          </button>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-row">
          <div>
            <h2 className="settings-card__title">
              <Sparkles size={17} /> Exibir versão Shiny por padrão
            </h2>
            <p className="settings-card__desc">
              Mostra a arte oficial Shiny nos cards e ao abrir a tela de detalhes.
            </p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.showShinyByDefault}
              onChange={(e) => onToggleShinyDefault(e.target.checked)}
            />
            <span className="switch__slider" />
          </label>
        </div>
      </div>

      <div className="settings-card">
        <h2 className="settings-card__title">
          <Database size={17} /> Cache e Armazenamento Local
        </h2>
        <p className="settings-card__desc">
          Os dados da PokéAPI (Pokémon, espécies, evoluções e golpes) são armazenados localmente para
          carregamento instantâneo.
        </p>

        <div className="settings-stats">
          <div>
            <span>Entradas em cache</span>
            <strong>{cacheStats.entries}</strong>
          </div>
          <div>
            <span>Espaço ocupado</span>
            <strong>{cacheStats.sizeKb} KB</strong>
          </div>
          <div>
            <span>Favoritos salvos</span>
            <strong>{favoritesCount}</strong>
          </div>
        </div>

        <div className="settings-actions">
          <button type="button" className="btn btn--secondary" onClick={handleClearCache}>
            <Trash2 size={16} />
            Limpar cache da API
          </button>

          {favoritesCount > 0 && (
            <button
              type="button"
              className={`btn ${confirmClearFavs ? 'btn--danger' : 'btn--secondary'}`}
              onClick={handleClearFavorites}
            >
              <HeartOff size={16} />
              {confirmClearFavs ? 'Confirmar exclusão dos favoritos' : 'Limpar favoritos'}
            </button>
          )}
        </div>

        {feedback && <p className="export-feedback export-feedback--banner">{feedback}</p>}
      </div>

      <div className="settings-card">
        <h2 className="settings-card__title">Sobre os dados</h2>
        <p className="settings-card__desc">
          Dados fornecidos pela <strong>PokéAPI v2</strong>. Descrições de Pokémon, habilidades e
          golpes priorizam o idioma Português quando disponível na API, com fallback automático para
          Inglês. Você pode exportar cards em PNG na tela de detalhes ou um poster dos favoritos na
          aba Favoritos.
        </p>
      </div>
    </section>
  );
}
