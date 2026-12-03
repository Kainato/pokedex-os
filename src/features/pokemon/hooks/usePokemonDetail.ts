import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import {
    fetchMoveDetail,
    fetchPokemonDetail,
    fetchPokemonSummary,
} from "../../../services/pokeapi";
import type { PokemonMoveDetail } from "../../../types/pokemon";

const MOVES_BATCH = 8;
const DETAIL_STALE_MS = 5 * 60 * 1000;

export const pokemonDetailQueryOptions = (id: number) => ({
  queryKey: ["pokemon", id] as const,
  queryFn: () => fetchPokemonDetail(id),
  staleTime: DETAIL_STALE_MS,
});

export function usePokemonDetail(pokemonId: number | null) {
  // Summary is usually cached by the grid, so it resolves almost instantly.
  const summaryQuery = useQuery({
    queryKey: ["pokemon-summary", pokemonId],
    queryFn: () => fetchPokemonSummary(pokemonId as number),
    enabled: pokemonId !== null,
    staleTime: Infinity,
  });
  const query = useQuery({
    ...pokemonDetailQueryOptions(pokemonId as number),
    enabled: pokemonId !== null,
  });
  const detail = query.data ?? null;
  const summary = summaryQuery.data ?? null;
  const isLoading = query.isLoading;
  const error = query.error
    ? query.error instanceof Error
      ? query.error.message
      : "Erro ao carregar detalhes do Pokémon."
    : null;
  const retry = useCallback(() => {
    void query.refetch();
  }, [query]);

  const [loadedMoves, setLoadedMoves] = useState<PokemonMoveDetail[]>([]);
  const [isMovesLoading, setIsMovesLoading] = useState(false);
  const [movesError, setMovesError] = useState<string | null>(null);

  useEffect(() => {
    setLoadedMoves([]);
    setMovesError(null);
  }, [pokemonId]);

  // Load initial batch of moves once detail arrives
  useEffect(() => {
    if (!detail || detail.moves.length === 0) return;

    let active = true;
    const firstBatch = detail.moves.slice(0, MOVES_BATCH);
    setIsMovesLoading(true);
    setMovesError(null);

    Promise.all(firstBatch.map((m) => fetchMoveDetail(m.name)))
      .then((movesData) => {
        if (!active) return;
        setLoadedMoves(movesData);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setMovesError(
          err instanceof Error ? err.message : "Erro ao carregar golpes.",
        );
      })
      .finally(() => {
        if (active) setIsMovesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [detail]);

  const loadMoreMoves = useCallback(async () => {
    if (!detail || isMovesLoading) return;
    const nextBatch = detail.moves.slice(
      loadedMoves.length,
      loadedMoves.length + MOVES_BATCH,
    );
    if (nextBatch.length === 0) return;

    setIsMovesLoading(true);
    setMovesError(null);
    try {
      const more = await Promise.all(
        nextBatch.map((m) => fetchMoveDetail(m.name)),
      );
      setLoadedMoves((prev) => [...prev, ...more]);
    } catch (err: unknown) {
      setMovesError(
        err instanceof Error ? err.message : "Erro ao carregar mais golpes.",
      );
    } finally {
      setIsMovesLoading(false);
    }
  }, [detail, isMovesLoading, loadedMoves.length]);

  return {
    detail,
    summary,
    isLoading,
    error,
    retry,
    loadedMoves,
    isMovesLoading,
    movesError,
    hasMoreMoves: detail ? loadedMoves.length < detail.moves.length : false,
    loadMoreMoves,
  };
}
