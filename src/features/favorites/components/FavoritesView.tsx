import { Heart, ImageDown, Loader2, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { exportFavoritesPosterImage } from "../../../services/imageExport";
import type { FavoritePokemon, PokemonSummary } from "../../../types/pokemon";
import { getOfficialArtworkUrl, getSpriteUrl } from "../../../utils/formatters";
import { EmptyState } from "../../../shared/components/EmptyState";
import { PokemonCard } from "../../pokedex/components/PokemonCard";

interface FavoritesViewProps {
  favorites: FavoritePokemon[];
  showShiny?: boolean;
  isFavorite: (id: number) => boolean;
  selectedPokemonId?: number | null;
  onToggleFavorite: (pokemon: PokemonSummary) => void;
  onSelectPokemon: (id: number) => void;
  onExplorePokedex: () => void;
}

export function FavoritesView({
  favorites,
  showShiny = false,
  isFavorite,
  selectedPokemonId,
  onToggleFavorite,
  onSelectPokemon,
  onExplorePokedex,
}: FavoritesViewProps) {
  const [query, setQuery] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase().replace(/^#/, "");
    if (!clean) return favorites;
    return favorites.filter(
      (fav) =>
        fav.name.toLowerCase().includes(clean) ||
        String(fav.id).includes(clean) ||
        String(fav.id).padStart(4, "0").includes(clean),
    );
  }, [favorites, query]);

  const handleExportPoster = async () => {
    if (isExporting || favorites.length === 0) return;
    setIsExporting(true);
    setExportMsg(null);
    try {
      await exportFavoritesPosterImage(favorites);
      setExportMsg("Poster de favoritos exportado em PNG!");
    } catch (err) {
      setExportMsg(
        err instanceof Error ? err.message : "Erro ao exportar imagem.",
      );
    } finally {
      setIsExporting(false);
    }
  };

  if (favorites.length === 0) {
    return (
      <EmptyState
        icon={<Heart size={28} />}
        title="Nenhum favorito ainda"
        description="Toque no coração de qualquer Pokémon na Pokédex para salvá-lo aqui no seu dispositivo."
        actionLabel="Explorar Pokédex"
        onAction={onExplorePokedex}
      />
    );
  }

  return (
    <section className="favorites-view">
      <div className="favorites-toolbar">
        <div className="search-input-wrap">
          <Search size={18} className="search-input-wrap__icon" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar favoritos..."
            className="search-input"
            aria-label="Filtrar favoritos"
          />
        </div>

        <button
          type="button"
          className="btn btn--primary"
          onClick={handleExportPoster}
          disabled={isExporting}
        >
          {isExporting ? (
            <Loader2 size={16} className="spin" />
          ) : (
            <ImageDown size={16} />
          )}
          Exportar Poster PNG
        </button>
      </div>

      {exportMsg && (
        <p className="export-feedback export-feedback--banner">{exportMsg}</p>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="Nenhum favorito correspondente"
          description="Nenhum Pokémon salvo corresponde à sua busca."
          actionLabel="Limpar filtro"
          onAction={() => setQuery("")}
        />
      ) : (
        <div className="pokemon-grid">
          {filtered.map((fav) => {
            const summary: PokemonSummary = {
              id: fav.id,
              name: fav.name,
              types: fav.types,
              artworkUrl: fav.artworkUrl || getOfficialArtworkUrl(fav.id),
              spriteUrl: getSpriteUrl(fav.id),
              shinyArtworkUrl: getOfficialArtworkUrl(fav.id, true),
            };
            return (
              <PokemonCard
                key={fav.id}
                pokemon={summary}
                isFavorite={isFavorite(fav.id)}
                showShiny={showShiny}
                hasViewTransitionName={fav.id !== selectedPokemonId}
                onSelect={onSelectPokemon}
                onToggleFavorite={onToggleFavorite}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
