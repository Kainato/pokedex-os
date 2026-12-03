import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import type { PokemonSummary } from "../../../types/pokemon";
import { EmptyState } from "../../../shared/components/EmptyState";
import { ErrorState } from "../../../shared/components/ErrorState";
import { PokemonCard } from "./PokemonCard";
import { PokemonCardSkeleton } from "./PokemonCardSkeleton";

interface PokemonGridProps {
  items: PokemonSummary[];
  isInitialLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  showShiny?: boolean;
  isFavorite: (id: number) => boolean;
  selectedPokemonId?: number | null;
  onToggleFavorite: (pokemon: PokemonSummary) => void;
  onSelectPokemon: (id: number) => void;
  onLoadMore: () => void;
  onRetry: () => void;
  onClearFilters?: () => void;
}

export function PokemonGrid({
  items,
  isInitialLoading,
  isLoadingMore,
  hasMore,
  error,
  showShiny = false,
  isFavorite,
  selectedPokemonId,
  onToggleFavorite,
  onSelectPokemon,
  onLoadMore,
  onRetry,
  onClearFilters,
}: PokemonGridProps) {
  const sentinelRef = useInfiniteScroll({
    hasMore,
    isLoading: isInitialLoading || isLoadingMore,
    onLoadMore,
  });

  if (isInitialLoading) {
    return (
      <div
        className="pokemon-grid"
        aria-busy="true"
        aria-label="Carregando Pokémon"
      >
        {Array.from({ length: 18 }).map((_, idx) => (
          <PokemonCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (error && items.length === 0) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Nenhum Pokémon encontrado"
        description="Tente buscar por outro nome ou número, ou remova o filtro de tipo selecionado."
        actionLabel={onClearFilters ? "Limpar filtros" : undefined}
        onAction={onClearFilters}
      />
    );
  }

  return (
    <>
      <div className="pokemon-grid">
        {items.map((pokemon) => (
          <PokemonCard
            key={pokemon.id}
            pokemon={pokemon}
            isFavorite={isFavorite(pokemon.id)}
            showShiny={showShiny}
            hasViewTransitionName={pokemon.id !== selectedPokemonId}
            onSelect={onSelectPokemon}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
        {isLoadingMore &&
          Array.from({ length: 6 }).map((_, idx) => (
            <PokemonCardSkeleton key={`more-${idx}`} />
          ))}
      </div>

      {error && items.length > 0 && (
        <div className="inline-error">
          <ErrorState
            title="Falha ao carregar mais Pokémon"
            message={error}
            onRetry={onRetry}
          />
        </div>
      )}

      {hasMore && !error && (
        <div ref={sentinelRef} className="scroll-sentinel" aria-hidden="true" />
      )}
    </>
  );
}
