import {
    Download,
    Heart,
    ImageDown,
    Loader2,
    Ruler,
    Sparkles,
    Weight,
    X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
    exportOfficialArtworkImage,
    exportPokemonCardImage,
} from "../../../services/imageExport";
import { ErrorState } from "../../../shared/components/ErrorState";
import { TypeBadge } from "../../../shared/components/TypeBadge";
import type { PokemonSummary } from "../../../types/pokemon";
import {
    formatPokemonName,
    formatPokemonNumber,
} from "../../../utils/formatters";
import { getTypeStyle } from "../../../utils/typeColors";
import { usePokemonDetail } from "../hooks/usePokemonDetail";
import { EvolutionChain } from "./EvolutionChain";
import { MovesSection } from "./MovesSection";
import { StatsBars } from "./StatsBars";

interface PokemonDetailModalProps {
  pokemonId: number | null;
  defaultShiny?: boolean;
  isFavorite: (id: number) => boolean;
  onToggleFavorite: (pokemon: PokemonSummary) => void;
  onSelectPokemon: (id: number) => void;
  onClose: () => void;
}

export function PokemonDetailModal({
  pokemonId,
  defaultShiny = false,
  isFavorite,
  onToggleFavorite,
  onSelectPokemon,
  onClose,
}: PokemonDetailModalProps) {
  const {
    detail,
    summary,
    error,
    retry,
    loadedMoves,
    isMovesLoading,
    movesError,
    hasMoreMoves,
    loadMoreMoves,
  } = usePokemonDetail(pokemonId);

  const [isShiny, setIsShiny] = useState(defaultShiny);
  const [exportStatus, setExportStatus] = useState<"idle" | "card" | "art">(
    "idle",
  );
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  useEffect(() => {
    setIsShiny(defaultShiny);
    setExportMessage(null);
  }, [pokemonId, defaultShiny]);

  useEffect(() => {
    if (pokemonId === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [pokemonId, onClose]);

  if (pokemonId === null) return null;

  // Summary comes from the grid cache, so the hero renders before the full detail arrives.
  const header = detail ?? summary;
  const primaryColor = header
    ? getTypeStyle(header.types[0] ?? "normal").color
    : "#dc2626";
  const secondaryColor = header
    ? getTypeStyle(header.types[1] ?? header.types[0] ?? "normal").color
    : "#ef4444";

  const handleExportCard = async () => {
    if (!detail || exportStatus !== "idle") return;
    setExportStatus("card");
    setExportMessage(null);
    try {
      await exportPokemonCardImage(detail, isShiny);
      setExportMessage("Card PNG exportado com sucesso!");
    } catch (err) {
      setExportMessage(
        err instanceof Error ? err.message : "Erro ao exportar card.",
      );
    } finally {
      setExportStatus("idle");
    }
  };

  const handleExportArt = async () => {
    if (!detail || exportStatus !== "idle") return;
    setExportStatus("art");
    setExportMessage(null);
    try {
      await exportOfficialArtworkImage(detail, isShiny);
      setExportMessage("Arte oficial baixada com sucesso!");
    } catch (err) {
      setExportMessage(
        err instanceof Error ? err.message : "Erro ao baixar imagem.",
      );
    } finally {
      setExportStatus("idle");
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={
        header
          ? `Detalhes de ${formatPokemonName(header.name)}`
          : "Detalhes do Pokémon"
      }
    >
      <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="detail-modal__close"
          onClick={onClose}
          aria-label="Fechar detalhes"
        >
          <X size={20} />
        </button>

        {!header && !error && (
          <div className="detail-skeleton" aria-busy="true">
            <div className="skeleton-box detail-skeleton__hero" />
            <div className="detail-skeleton__body">
              <div className="skeleton-box detail-skeleton__line" />
              <div className="skeleton-box detail-skeleton__line short" />
              <div className="skeleton-box detail-skeleton__block" />
            </div>
          </div>
        )}

        {!header && error && (
          <div className="detail-error-wrap">
            <ErrorState message={error} onRetry={retry} />
          </div>
        )}

        {header && (
          <>
            <header
              className="detail-hero"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              }}
            >
              <div className="detail-hero__meta">
                <div className="detail-hero__top-row">
                  <span className="detail-hero__number">
                    {formatPokemonNumber(header.id)}
                  </span>
                  <div className="detail-hero__actions">
                    <button
                      type="button"
                      className={`hero-icon-btn ${isShiny ? "is-active" : ""}`}
                      onClick={() => setIsShiny((s) => !s)}
                      title="Alternar forma Shiny"
                      aria-label="Alternar forma Shiny"
                    >
                      <Sparkles size={17} />
                    </button>
                    <button
                      type="button"
                      className={`hero-icon-btn ${isFavorite(header.id) ? "is-fav" : ""}`}
                      onClick={() => onToggleFavorite(header)}
                      title={
                        isFavorite(header.id)
                          ? "Remover dos favoritos"
                          : "Favoritar Pokémon"
                      }
                      aria-label={
                        isFavorite(header.id)
                          ? "Remover dos favoritos"
                          : "Favoritar Pokémon"
                      }
                    >
                      <Heart
                        size={17}
                        fill={isFavorite(header.id) ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>

                <h2 className="detail-hero__name">
                  {formatPokemonName(header.name)}
                </h2>
                <p className="detail-hero__genus">
                  {detail ? (
                    detail.genus
                  ) : (
                    <span className="skeleton-box hero-skeleton-text" />
                  )}
                </p>

                <div className="detail-hero__types">
                  {header.types.map((t) => (
                    <TypeBadge key={t} type={t} />
                  ))}
                </div>
              </div>

              <div className="detail-hero__artwork-wrap">
                <img
                  src={isShiny ? header.shinyArtworkUrl : header.artworkUrl}
                  alt={formatPokemonName(header.name)}
                  className="detail-hero__artwork"
                  style={{ viewTransitionName: `pokemon-art-${header.id}` }}
                />
              </div>
            </header>

            {detail ? (
              <div className="detail-body">
                <div className="export-toolbar">
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={handleExportCard}
                    disabled={exportStatus !== "idle"}
                  >
                    {exportStatus === "card" ? (
                      <Loader2 size={16} className="spin" />
                    ) : (
                      <ImageDown size={16} />
                    )}
                    Exportar Card PNG
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={handleExportArt}
                    disabled={exportStatus !== "idle"}
                  >
                    {exportStatus === "art" ? (
                      <Loader2 size={16} className="spin" />
                    ) : (
                      <Download size={16} />
                    )}
                    Baixar Arte PNG
                  </button>
                  {exportMessage && (
                    <span className="export-feedback">{exportMessage}</span>
                  )}
                </div>

                <section className="detail-section">
                  <div className="detail-section__header">
                    <h3>Descrição</h3>
                    <span className="lang-pill">
                      {detail.descriptionLanguage.toUpperCase()}
                    </span>
                  </div>
                  <p className="detail-description">{detail.description}</p>
                </section>

                <section className="detail-metrics">
                  <div className="metric-box">
                    <span className="metric-box__label">
                      <Ruler size={14} /> Altura
                    </span>
                    <strong className="metric-box__value">
                      {detail.heightMeters.toFixed(1)} m
                    </strong>
                  </div>
                  <div className="metric-box">
                    <span className="metric-box__label">
                      <Weight size={14} /> Peso
                    </span>
                    <strong className="metric-box__value">
                      {detail.weightKg.toFixed(1)} kg
                    </strong>
                  </div>
                </section>

                <section className="detail-section">
                  <h3>Habilidades</h3>
                  <div className="abilities-list">
                    {detail.abilities.map((ab) => (
                      <div key={ab.name} className="ability-card">
                        <div className="ability-card__head">
                          <strong>{ab.displayName}</strong>
                          <div className="ability-card__tags">
                            {ab.isHidden && (
                              <span className="hidden-tag">Oculta</span>
                            )}
                            {ab.language && (
                              <span className="lang-pill">
                                {ab.language.toUpperCase()}
                              </span>
                            )}
                          </div>
                        </div>
                        {ab.description && (
                          <p className="ability-card__desc">{ab.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="detail-section">
                  <h3>Stats Base</h3>
                  <StatsBars stats={detail.stats} />
                </section>

                <section className="detail-section">
                  <h3>Cadeia de Evolução</h3>
                  <EvolutionChain
                    root={detail.evolutionChain}
                    currentPokemonId={detail.id}
                    onSelectPokemon={onSelectPokemon}
                  />
                </section>

                <section className="detail-section">
                  <div className="detail-section__header">
                    <h3>Golpes (Moves)</h3>
                    <span className="muted-text">
                      {detail.moves.length} golpes
                    </span>
                  </div>
                  <MovesSection
                    moveRefs={detail.moves}
                    loadedMoves={loadedMoves}
                    isLoading={isMovesLoading}
                    error={movesError}
                    hasMore={hasMoreMoves}
                    onLoadMore={loadMoreMoves}
                  />
                </section>
              </div>
            ) : error ? (
              <div className="detail-error-wrap">
                <ErrorState message={error} onRetry={retry} />
              </div>
            ) : (
              <div className="detail-body" aria-busy="true">
                <div className="skeleton-box detail-skeleton__block" />
                <div className="skeleton-box detail-skeleton__block" />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
