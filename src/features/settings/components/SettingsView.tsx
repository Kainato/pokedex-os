import {
    Database,
    Download,
    FileText,
    HeartOff,
    Monitor,
    Moon,
    ShieldCheck,
    Sparkles,
    Sun,
    Trash2,
} from "lucide-react";
import { useState } from "react";
import { clearApiCache, getCacheStats } from "../../../services/cache";
import type { PrivacyConsent } from "../../../types/privacy";
import type { LegalDocument } from "../../privacy/components/LegalModal";
import { useSettings } from "../context/SettingsContext";

const megabyteFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

interface SettingsViewProps {
  favoritesCount: number;
  privacyConsent: PrivacyConsent | null;
  onClearFavorites: () => void;
  onOpenLegal: (document: LegalDocument) => void;
  onRevokeConsent: () => void;
  onExportData: () => void;
  onDeleteAllData: () => void;
}

export function SettingsView({
  favoritesCount,
  privacyConsent,
  onClearFavorites,
  onOpenLegal,
  onRevokeConsent,
  onExportData,
  onDeleteAllData,
}: SettingsViewProps) {
  const { settings, setTheme, setShowShinyByDefault } = useSettings();
  const [cacheStats, setCacheStats] = useState(() => getCacheStats());
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmClearFavs, setConfirmClearFavs] = useState(false);
  const [confirmDeleteData, setConfirmDeleteData] = useState(false);

  const handleClearCache = () => {
    clearApiCache();
    setCacheStats(getCacheStats());
    setFeedback("Cache local da PokéAPI limpo com sucesso.");
  };

  const handleClearFavorites = () => {
    if (!confirmClearFavs) {
      setConfirmClearFavs(true);
      return;
    }
    onClearFavorites();
    setConfirmClearFavs(false);
    setFeedback("Todos os favoritos foram removidos.");
  };

  return (
    <section className="settings-view" aria-label="Configurações">
      <div className="settings-card">
        <h2 className="settings-card__title">Aparência</h2>
        <p className="settings-card__desc">
          Escolha entre tema claro, escuro ou automático do sistema.
        </p>
        <div className="theme-options" role="radiogroup" aria-label="Tema">
          <button
            type="button"
            className={`theme-option ${settings.theme === "light" ? "is-active" : ""}`}
            onClick={() => setTheme("light")}
          >
            <Sun size={18} />
            Claro
          </button>
          <button
            type="button"
            className={`theme-option ${settings.theme === "dark" ? "is-active" : ""}`}
            onClick={() => setTheme("dark")}
          >
            <Moon size={18} />
            Escuro
          </button>
          <button
            type="button"
            className={`theme-option ${settings.theme === "system" ? "is-active" : ""}`}
            onClick={() => setTheme("system")}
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
              Mostra a arte oficial Shiny nos cards e ao abrir a tela de
              detalhes.
            </p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.showShinyByDefault}
              onChange={(e) => setShowShinyByDefault(e.target.checked)}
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
          Os dados da PokéAPI (Pokémon, espécies, evoluções e golpes) são
          armazenados localmente para carregamento instantâneo.
        </p>

        <div className="settings-stats">
          <div>
            <span>Entradas em cache</span>
            <strong>{cacheStats.entries}</strong>
          </div>
          <div>
            <span>Espaço ocupado</span>
            <strong>{megabyteFormatter.format(cacheStats.sizeMb)} MB</strong>
          </div>
          <div>
            <span>Favoritos salvos</span>
            <strong>{favoritesCount}</strong>
          </div>
        </div>

        <div className="settings-actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleClearCache}
          >
            <Trash2 size={16} />
            Limpar cache da API
          </button>

          {favoritesCount > 0 && (
            <button
              type="button"
              className={`btn ${confirmClearFavs ? "btn--danger" : "btn--secondary"}`}
              onClick={handleClearFavorites}
            >
              <HeartOff size={16} />
              {confirmClearFavs
                ? "Confirmar exclusão dos favoritos"
                : "Limpar favoritos"}
            </button>
          )}
        </div>

        {feedback && (
          <p className="export-feedback export-feedback--banner">{feedback}</p>
        )}
      </div>

      <div className="settings-card">
        <h2 className="settings-card__title">Sobre os dados</h2>
        <p className="settings-card__desc">
          Dados fornecidos pela <strong>PokéAPI v2</strong>. Descrições de
          Pokémon, habilidades e golpes priorizam o idioma Português quando
          disponível na API, com fallback automático para Inglês. Você pode
          exportar cards em PNG na tela de detalhes ou um poster dos favoritos
          na aba Favoritos.
        </p>
      </div>

      <div className="settings-card">
        <h2 className="settings-card__title">
          <ShieldCheck size={17} /> Privacidade e dados
        </h2>
        <p className="settings-card__desc">
          O armazenamento local contém apenas preferências, favoritos, cache e o
          registro do seu consentimento. O cache expira em 7 dias; os demais
          dados ficam no dispositivo até serem removidos.
        </p>
        {privacyConsent ? (
          <p className="privacy-consent-status">
            Aceite registrado em{" "}
            {new Date(privacyConsent.acceptedAt).toLocaleString("pt-BR")} •
            versão {privacyConsent.termsVersion}
          </p>
        ) : (
          <p className="privacy-consent-status">
            Nenhum consentimento registrado.
          </p>
        )}
        <div className="settings-actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onExportData}
          >
            <Download size={16} /> Baixar meus dados
          </button>
          {privacyConsent && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onRevokeConsent}
            >
              Rever consentimento
            </button>
          )}
          <button
            type="button"
            className={`btn ${confirmDeleteData ? "btn--danger" : "btn--secondary"}`}
            onClick={() => {
              if (confirmDeleteData) onDeleteAllData();
              else setConfirmDeleteData(true);
            }}
          >
            <Trash2 size={16} />
            {confirmDeleteData
              ? "Confirmar exclusão total"
              : "Excluir todos os meus dados"}
          </button>
        </div>
        <div className="legal-links" aria-label="Documentos legais">
          <button type="button" onClick={() => onOpenLegal("privacy")}>
            <FileText size={15} /> Privacidade
          </button>
          <button type="button" onClick={() => onOpenLegal("terms")}>
            <FileText size={15} /> Termos de Uso
          </button>
          <button type="button" onClick={() => onOpenLegal("licenses")}>
            <FileText size={15} /> Licenças
          </button>
        </div>
      </div>
    </section>
  );
}
