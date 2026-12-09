import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { useLayoutEffect, useRef, useState } from "react";
import { EmptyState } from "../../../shared/components/EmptyState";
import { ErrorState } from "../../../shared/components/ErrorState";
import type { PokemonSummary } from "../../../types/pokemon";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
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
  onToggleFavorite,
  onSelectPokemon,
  onLoadMore,
  onRetry,
  onClearFilters,
}: PokemonGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const nextScrollMargin = grid.getBoundingClientRect().top + window.scrollY;
    setScrollMargin((current) =>
      current === nextScrollMargin ? current : nextScrollMargin,
    );
  });

  useLayoutEffect(() => {
    const updateViewportWidth = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", updateViewportWidth, { passive: true });
    return () => window.removeEventListener("resize", updateViewportWidth);
  }, []);

  const columnCount =
    viewportWidth >= 1520
      ? 7
      : viewportWidth >= 1200
        ? 6
        : viewportWidth >= 900
          ? 5
          : viewportWidth >= 640
            ? 4
            : 3;
  const rowGap =
    columnCount >= 6 ? 16 : columnCount === 5 ? 14 : columnCount === 4 ? 12 : 8;
  const rowCount =
    Math.ceil(items.length / columnCount) + (isLoadingMore ? 1 : 0);
  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => (viewportWidth < 640 ? 185 : 230),
    gap: rowGap,
    overscan: 3,
    scrollMargin,
  });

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
      <div
        ref={gridRef}
        className="pokemon-grid pokemon-grid--virtual"
        style={{
          height: Math.max(0, virtualizer.getTotalSize() - scrollMargin),
        }}
        aria-busy={isLoadingMore}
        aria-label="Lista de Pokémon"
      >
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const rowItems = items.slice(
            virtualRow.index * columnCount,
            (virtualRow.index + 1) * columnCount,
          );
          const isSkeletonRow =
            isLoadingMore && virtualRow.index === rowCount - 1;

          return (
            <div
              key={virtualRow.key}
              ref={virtualizer.measureElement}
              data-index={virtualRow.index}
              className="pokemon-grid__row"
              style={{
                transform: `translateY(${virtualRow.start - scrollMargin}px)`,
              }}
            >
              {rowItems.map((pokemon) => (
                <PokemonCard
                  key={pokemon.id}
                  pokemon={pokemon}
                  isFavorite={isFavorite(pokemon.id)}
                  showShiny={showShiny}
                  onSelect={onSelectPokemon}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
              {isSkeletonRow &&
                Array.from({ length: columnCount }).map((_, idx) => (
                  <PokemonCardSkeleton key={`more-${idx}`} />
                ))}
            </div>
          );
        })}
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
